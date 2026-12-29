/**
 * CLI-сборщик: автономный пайплайн без Cloudflare.
 *
 *   npx tsx scripts/collect.ts [--provider auto|fsa|seed] [--out data/hotels.json]
 *
 * auto: пробует реестр ФСА (короткая проба); при недоступности — seed + предыдущий снимок.
 * Результат: data/hotels.json, data/hotels.csv, data/last-run.json.
 */
import { mkdirSync, readFileSync, writeFileSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import type { CollectRunStats, Hotel } from '../src/core/types';
import { mergeLists, sortByRooms, filterByRooms } from '../src/core/merge';
import { diffSnapshots } from '../src/core/stats';
import { loadSeedFile, enrichFromSeed } from '../src/providers/seed';
import { collectFsa, type FsaClientConfig } from '../src/providers/fsa';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DATA_DIR = resolve(ROOT, process.env.HM_DATA_DIR ?? 'data');
const SEED_PATH = resolve(DATA_DIR, 'seed/hotels.yaml');
const HOTELS_PATH = resolve(DATA_DIR, 'hotels.json');
const CSV_PATH = resolve(DATA_DIR, 'hotels.csv');
const RUN_PATH = resolve(DATA_DIR, 'last-run.json');

// Воронка: в БД/снимок попадают объекты с фондом >= FUNNEL_MIN.
// Целевой порог проекта — 131 номер (методология); воронка шире, 100,
// чтобы видеть соседние кандидаты 100-130 (см. docs/methodology.md).
const FUNNEL_MIN = Number(process.env.MIN_ROOMS ?? 100);
const FSA_ORIGIN = process.env.FSA_ORIGIN ?? 'https://tourism.fsa.gov.ru';
const FSA_PROXY_URL = process.env.FSA_PROXY_URL ?? '';
const HOTEL_TYPE_ID = Number(process.env.HOTEL_TYPE_ID ?? 100);
const PAGE_SIZE = Number(process.env.PAGE_SIZE ?? 500);
const REQUEST_DELAY_MS = Number(process.env.REQUEST_DELAY_MS ?? 200);
const FSA_PROBE_TIMEOUT_MS = Number(process.env.FSA_PROBE_TIMEOUT_MS ?? 8000);
const FSA_MAX_PAGES = Number(process.env.FSA_MAX_PAGES ?? 200);

function log(msg: string): void {
  console.log(`[${new Date().toISOString()}] ${msg}`);
}

interface Snapshot {
  updatedAt: string;
  hotels: Hotel[];
}

function readSnapshot(): Hotel[] {
  if (!existsSync(HOTELS_PATH)) return [];
  try {
    const parsed = JSON.parse(readFileSync(HOTELS_PATH, 'utf-8')) as Snapshot | Hotel[];
    const hotels = Array.isArray(parsed) ? parsed : parsed.hotels;
    return (hotels ?? []).filter((h) => h && typeof h.id === 'string' && Array.isArray(h.sources));
  } catch (e) {
    console.warn('Снимок повреждён, начинаем с пустого:', e instanceof Error ? e.message : e);
    return [];
  }
}

async function probeFsa(config: FsaClientConfig): Promise<boolean> {
  // Любой HTTP-ответ (в т.ч. 4xx) = хост достижим; гео-блокировка выглядит как таймаут TCP.
  try {
    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), FSA_PROBE_TIMEOUT_MS);
    const res = await fetch(
      `${config.origin}/api/v1/resorts/hotels/showcase?page=1&limit=1&hotelTypeIdList=${HOTEL_TYPE_ID}`,
      { headers: { Accept: 'application/json', 'User-Agent': 'HotelMonitor/0.2' }, signal: controller.signal },
    );
    clearTimeout(timer);
    return res.status < 600;
  } catch {
    return false;
  }
}

async function collect(): Promise<{ hotels: Hotel[]; providers: CollectRunStats['providers'] }> {
  const providers: CollectRunStats['providers'] = [];
  let hotels: Hotel[] = [];

  const config: FsaClientConfig = {
    origin: FSA_ORIGIN,
    delayMs: REQUEST_DELAY_MS,
    proxyUrl: FSA_PROXY_URL || undefined,
  };
  const provider = process.argv.includes('--seed') ? 'seed' : process.argv.includes('--fsa') ? 'fsa' : 'auto';

  if (provider === 'fsa' || provider === 'auto') {
    const t0 = Date.now();
    const reachable = await probeFsa(config);
    if (!reachable) {
      providers.push({ provider: 'fsa', ok: false, hotels: 0, error: `недоступен (проба ${FSA_PROBE_TIMEOUT_MS} мс; реестр отвечает только с РФ-IP)`, durationMs: Date.now() - t0 });
      if (provider === 'fsa') throw new Error('FSA недоступен; запустите из РФ или через FSA_PROXY_URL');
    } else {
      log('FSA доступен — запускаю полный обход витрины…');
      const result = await collectFsa({
        config,
        pageSize: PAGE_SIZE,
        hotelTypeId: HOTEL_TYPE_ID,
        minRoomsFunnel: FUNNEL_MIN,
        maxPages: FSA_MAX_PAGES,
        onProgress: (p) => log(`страница ${p.page}: ${p.processed} обработано, ${p.candidates} кандидатов`),
      });
      providers.push({ provider: 'fsa', ok: result.completed, hotels: result.hotels.length, error: result.errors ? `ошибок: ${result.errors}` : undefined, durationMs: Date.now() - t0 });
      hotels = mergeLists(hotels, result.hotels);
    }
  }

  if (existsSync(SEED_PATH)) {
    const t0 = Date.now();
    const seedHotels = loadSeedFile(SEED_PATH);
    if (provider === 'seed' || (provider === 'auto' && hotels.length === 0)) {
      // seed как источник данных
      providers.push({ provider: 'seed', ok: true, hotels: seedHotels.length, durationMs: Date.now() - t0 });
      hotels = mergeLists(hotels, seedHotels);
      log(`seed: ${seedHotels.length} отелей`);
    } else {
      // seed как обогащение реестра (оператор/город там, где реестр не даёт)
      const before = hotels.length;
      hotels = enrichFromSeed(hotels, seedHotels);
      providers.push({ provider: 'seed', ok: true, hotels: 0, error: undefined, durationMs: Date.now() - t0 });
      log(`seed: обогащение реестра (${before} записей, seed ${seedHotels.length})`);
    }
  } else if (provider === 'seed' || provider === 'auto') {
    providers.push({ provider: 'seed', ok: false, hotels: 0, error: `нет файла ${SEED_PATH}`, durationMs: 0 });
    if (provider === 'seed') throw new Error(`нет seed-файла: ${SEED_PATH}`);
  }

  // Продолжаем прошлый снимок: сохраняем ранее собранные объекты (история не теряется)
  const prev = readSnapshot();
  hotels = mergeLists(hotels, prev);

  return { hotels, providers };
}

function toCsv(hotels: Hotel[]): string {
  const esc = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const header = ['id', 'name', 'city', 'region', 'rooms', 'hotel_type', 'category', 'status', 'operator', 'owner_name', 'owner_inn', 'providers'].join(',');
  const rows = sortByRooms(hotels).map((h) =>
    [
      h.id, h.name, h.city, h.region, h.rooms, h.hotelType, h.category, h.status,
      h.operator, h.ownerName, h.ownerInn,
      [...new Set(h.sources.map((s) => s.provider))].join('|'),
    ].map(esc).join(','),
  );
  return [header, ...rows].join('\n');
}

function writeDiffDetails(prev: Hotel[], next: Hotel[]): CollectRunStats['diff'] {
  const { added, removed, roomsChanged } = diffSnapshots(prev, next);
  return {
    added: added.length,
    removed: removed.length,
    roomsChanged: roomsChanged.length,
    details: {
      added: added.map((h) => `${h.name} (${h.city ?? h.region ?? '?'}) — ${h.rooms ?? '?'} номеров`),
      removed: removed.map((h) => `${h.name} (${h.city ?? h.region ?? '?'})`),
      roomsChanged,
    },
  };
}

async function main(): Promise<void> {
  const startedAt = new Date().toISOString();
  const t0 = Date.now();
  log(`старт: провайдер auto, воронка >= ${FUNNEL_MIN} номеров`);

  const prev = readSnapshot();
  const { hotels, providers } = await collect();
  const funnel = filterByRooms(hotels, FUNNEL_MIN);

  mkdirSync(dirname(HOTELS_PATH), { recursive: true });
  writeFileSync(HOTELS_PATH, JSON.stringify({ updatedAt: startedAt, hotels: sortByRooms(funnel) }, null, 2), 'utf-8');
  writeFileSync(CSV_PATH, toCsv(funnel), 'utf-8');

  const run: CollectRunStats = {
    startedAt,
    finishedAt: new Date().toISOString(),
    durationMs: Date.now() - t0,
    providers,
    total: funnel.length,
    diff: writeDiffDetails(prev, funnel),
  };
  writeFileSync(RUN_PATH, JSON.stringify(run, null, 2), 'utf-8');
  log(`готово: ${funnel.length} отелей, ${run.diff.added} добавлено, ${run.diff.removed} удалено, ${run.durationMs} мс`);
  log(`файлы: ${HOTELS_PATH}, ${CSV_PATH}, ${RUN_PATH}`);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
