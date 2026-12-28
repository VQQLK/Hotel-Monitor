import {
  fetchShowcasePage,
  fetchDrawer,
  type FsaClientConfig,
  type ShowcaseItem,
} from './fsa-client';

interface SyncState {
  currentPage: number;
  lastProcessedId: string | null;
  completedAt: string | null;
}

async function getSyncState(db: D1Database): Promise<SyncState> {
  const row = await db
    .prepare('SELECT value FROM _sync_state WHERE key = ?')
    .bind('collector_progress')
    .first<{ value: string }>();
  if (row?.value) {
    return JSON.parse(row.value) as SyncState;
  }
  return { currentPage: 1, lastProcessedId: null, completedAt: null };
}

async function saveSyncState(db: D1Database, state: SyncState): Promise<void> {
  await db
    .prepare(
      'INSERT OR REPLACE INTO _sync_state (key, value, updated_at) VALUES (?, ?, datetime(\'now\'))',
    )
    .bind('collector_progress', JSON.stringify(state))
    .run();
}

function buildAddress(item: ShowcaseItem): string {
  return item.addressList.map((a) => a.name).join('; ') || '';
}

async function upsertCandidate(
  db: D1Database,
  item: ShowcaseItem,
  roomsCount: number,
): Promise<void> {
  await db
    .prepare(
      `INSERT INTO candidates (
        id, full_name, short_name, region_id, region_name, address,
        rooms_count, hotel_type_id, hotel_type_name, category_id, category_name,
        owner_inn, owner_name, owner_ogrn, register_record, register_record_date,
        status_id, status_name, photo_id, last_updated_at
      ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, datetime('now'))
      ON CONFLICT(id) DO UPDATE SET
        full_name=excluded.full_name, short_name=excluded.short_name,
        region_id=excluded.region_id, region_name=excluded.region_name,
        address=excluded.address, rooms_count=excluded.rooms_count,
        hotel_type_id=excluded.hotel_type_id, hotel_type_name=excluded.hotel_type_name,
        category_id=excluded.category_id, category_name=excluded.category_name,
        owner_inn=excluded.owner_inn, owner_name=excluded.owner_name,
        owner_ogrn=excluded.owner_ogrn, register_record=excluded.register_record,
        register_record_date=excluded.register_record_date,
        status_id=excluded.status_id, status_name=excluded.status_name,
        photo_id=excluded.photo_id, last_updated_at=datetime('now')`,
    )
    .bind(
      item.id,
      item.fullName,
      item.shortName ?? null,
      item.region.id,
      item.region.name,
      buildAddress(item),
      roomsCount,
      item.hotelType.id,
      item.hotelType.name,
      item.category.id,
      item.category.name,
      item.ownerInn,
      item.ownerName,
      item.ownerOgrn,
      item.registerRecord,
      item.registerRecordDate,
      item.status.id,
      item.status.name,
      item.photoId ?? null,
    )
    .run();
}

export interface CollectorResult {
  processedPages: number;
  processedHotels: number;
  candidatesFound: number;
  errors: number;
  completed: boolean;
}

export async function runCollector(env: Env): Promise<CollectorResult> {
  const config: FsaClientConfig = {
    origin: env.FSA_ORIGIN,
    delayMs: Number(env.REQUEST_DELAY_MS),
  };
  const pageSize = Number(env.PAGE_SIZE);
  const minRooms = Number(env.MIN_ROOMS);
  const hotelTypeId = Number(env.HOTEL_TYPE_ID);

  const state = await getSyncState(env.DB);

  // Если предыдущий прогон завершён, начинаем заново
  if (state.completedAt) {
    state.currentPage = 1;
    state.lastProcessedId = null;
    state.completedAt = null;
  }

  let processedPages = 0;
  let processedHotels = 0;
  let candidatesFound = 0;
  let errors = 0;

  // Ограничение: один cron-прогон обрабатывает максимум 15 страниц (~7500 отелей)
  // чтобы уложиться в CPU-лимит Workers Free (10 мс CPU / запрос, но scheduled не ограничен так строго;
  // ограничим по времени: ~20 мин макс на прогон при 200 мс delay)
  const MAX_PAGES_PER_RUN = 15;
  const startPage = state.currentPage;
  const endPage = startPage + MAX_PAGES_PER_RUN;

  for (let page = startPage; page < endPage; page++) {
    try {
      const response = await fetchShowcasePage(page, pageSize, hotelTypeId, config);
      processedPages++;

      for (const item of response.data) {
        processedHotels++;
        try {
          const drawer = await fetchDrawer(item.id, config);
          const rooms = drawer?.summaryApartmentCount ?? 0;

          if (rooms >= minRooms) {
            await upsertCandidate(env.DB, item, rooms);
            candidatesFound++;
          }
        } catch (e) {
          errors++;
          console.error(`Error processing hotel ${item.id}:`, e);
        }
      }

      state.currentPage = page + 1;
      state.lastProcessedId = response.data.at(-1)?.id ?? null;
      await saveSyncState(env.DB, state);

      // Если дошли до конца
      if (response.data.length < pageSize) {
        state.completedAt = new Date().toISOString();
        await saveSyncState(env.DB, state);
        return { processedPages, processedHotels, candidatesFound, errors, completed: true };
      }
    } catch (e) {
      errors++;
      console.error(`Error fetching page ${page}:`, e);
      // Сохраняем прогресс и выходим; следующий cron продолжит
      await saveSyncState(env.DB, state);
      return { processedPages, processedHotels, candidatesFound, errors, completed: false };
    }
  }

  await saveSyncState(env.DB, state);
  return { processedPages, processedHotels, candidatesFound, errors, completed: false };
}
