/**
 * Провайдер «Единый реестр классификации» (tourism.fsa.gov.ru).
 * Авторитетный источник: номерной фонд, категория, собственник из анкеты.
 *
 * Ограничение: реестр отвечает только с российских IP — при запуске вне РФ
 * используйте FSA_PROXY_URL (прокси с российским выходом) или seed-провайдер.
 */
import type { Hotel, SourceRef } from '../core/types';
import { todayIso } from '../core/normalize';

const MAX_RETRIES = 3;
const RETRY_BASE_MS = 1000;
const DEFAULT_TIMEOUT_MS = 15_000;
// total реестра может быть больше числа выдаваемых объектов: пустая страница после 99% — конец списка.
const END_TOLERANCE = 0.99;
const UA =
  'HotelMonitor/0.2 (+https://github.com/VQQLK/Hotel-Monitor; research of public classification registry)';

export interface FsaClientConfig {
  origin: string;
  delayMs: number;
  timeoutMs?: number;
}

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

/** fetch с retry, rate-limit, jitter и таймаутом. */
export async function fsaFetch(path: string, config: FsaClientConfig): Promise<unknown> {
  const url = `${config.origin}${path}`;
  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    if (attempt > 0) {
      // экспоненциальная задержка + небольшой jitter, чтобы не попасть в 429
      await sleep(RETRY_BASE_MS * Math.pow(2, attempt - 1) + Math.random() * 250);
    }
    await sleep(config.delayMs + Math.random() * 100);

    try {
      const init: RequestInit = {
        headers: { Accept: 'application/json', 'User-Agent': UA },
        signal: AbortSignal.timeout(config.timeoutMs ?? DEFAULT_TIMEOUT_MS),
      };
      // Workers fetch не знает dispatchToProxy; в CLI прокси обрабатывается отдельно.
      const res = await fetch(url, init);

      if (res.status === 429) {
        lastError = new Error(`Rate limited on ${path}`);
        continue;
      }
      if (res.status >= 500) {
        lastError = new Error(`Server error ${res.status} on ${path}`);
        continue;
      }
      if (!res.ok) {
        throw new Error(`HTTP ${res.status} on ${path}: ${(await res.text()).slice(0, 300)}`);
      }
      return await res.json();
    } catch (e) {
      const error = e instanceof Error ? e : new Error(String(e));

      // 408 is potentially transient. Other 4xx responses are permanent.
      if (
        /^HTTP 4\d{2}\b/.test(error.message) &&
        !/^HTTP 408\b/.test(error.message)
      ) {
        throw error;
      }

      lastError = error;
    }
  }
  throw lastError ?? new Error(`Failed after ${MAX_RETRIES} retries: ${path}`);
}

export interface ShowcaseItem {
  id: string;
  fullName: string;
  shortName?: string;
  hotelType: { id: number; name: string };
  category: { id: number; name: string };
  region: { id: number; name: string };
  addressList: Array<{ id: string | null; name: string }>;
  ownerInn: string;
  ownerName: string;
  ownerOgrn: string;
  registerRecord: string;
  registerRecordDate: string;
  status: { id: number; name: string; endDate?: string };
  photoId?: string;
}

export interface ShowcaseResponse {
  data: ShowcaseItem[];
  total: number;
}

export interface DrawerResponse {
  summaryApartmentCount: number;
  roomInfoList?: Array<{
    roomCategory: { id: number; name: string };
    apartmentCount: number;
    numberSeats: number;
  }>;
}

export async function fetchShowcasePage(
  page: number,
  pageSize: number,
  hotelTypeId: number,
  config: FsaClientConfig,
): Promise<ShowcaseResponse> {
  const path = `/api/v1/resorts/hotels/showcase?page=${page}&limit=${pageSize}&hotelTypeIdList=${hotelTypeId}`;
  return (await fsaFetch(path, config)) as ShowcaseResponse;
}

export async function fetchDrawer(
  resortId: string,
  config: FsaClientConfig,
): Promise<DrawerResponse | null> {
  try {
    const path = `/api/v1/resorts/hotels/${encodeURIComponent(resortId)}/drawer`;
    return (await fsaFetch(path, config)) as DrawerResponse;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);

    if (/^HTTP 404\b/.test(message)) {
      return null;
    }

    // Реестр закрывает чтение отдельных объектов: фонд неизвестен, обход продолжается.
    // Любой другой 403 (блокировка клиента) по-прежнему останавливает сбор.
    if (/^HTTP 403\b/.test(message) && message.includes('"code":"EXTERNAL-APP-0004"') && message.includes('Чтение объекта')) {
      console.warn(`[fsa] restricted ${resortId}`);
      return null;
    }

    throw error;
  }
}


const REGISTRY_PAGE = 'https://tourism.fsa.gov.ru/ru/resorts/showcase/hotels';

export function fsaItemToHotel(item: ShowcaseItem, rooms: number | null, date: string = todayIso()): Hotel {
  return {
    id: `fsa:${item.id}`,
    name: item.fullName,
    shortName: item.shortName ?? null,
    city: null, // адрес в реестре без разбора на город; уточняется при обогащении
    citySlug: null,
    region: item.region?.name ?? null,
    regionId: item.region?.id ?? null,
    address: item.addressList.map((a) => a.name).join('; ') || null,
    rooms,
    hotelType: item.hotelType?.name ?? null,
    category: item.category?.name || null,
    status: item.status?.name ?? null,
    ownerName: item.ownerName || null,
    ownerInn: item.ownerInn || null,
    ownerOgrn: item.ownerOgrn || null,
    operator: null,
    registerRecord: item.registerRecord || null,
    registerRecordDate: item.registerRecordDate || null,
    photoId: item.photoId ?? null,
    sources: [
      {
        provider: 'fsa',
        url: `${REGISTRY_PAGE}`,
        date,
        note: `Единый реестр классификации, id=${item.id}`,
      } satisfies SourceRef,
    ],
    firstSeenAt: date,
    updatedAt: date,
  };
}


export interface FsaProgress {
  page: number;
  nextPage: number;
  completed: boolean;
  processed: number;
  candidates: number;
  processedPages: number;
  processedHotels: number;
  errors: number;
  hotels: Hotel[];
}

export interface CollectFsaOptions {
  config: FsaClientConfig;
  pageSize: number;
  hotelTypeId: number;
  minRoomsFunnel: number;
  maxPages?: number;
  startPage?: number;
  initialHotels?: Hotel[];
  initialProcessedPages?: number;
  initialProcessedHotels?: number;
  onProgress?: (progress: FsaProgress) => Promise<void> | void;
}

export interface CollectFsaResult {
  hotels: Hotel[];
  processedPages: number;
  processedHotels: number;
  errors: number;
  completed: boolean;
}

// Страницы по 500 не отдают конец списка (проверено 30.12.2026): дочитываем его страницами по 100.
async function sweepTail(options: CollectFsaOptions, processed: number, add: (h: Hotel) => void): Promise<number> {
  const { config, pageSize, hotelTypeId } = options;
  const small = Math.min(100, pageSize);
  const last = Math.ceil(processed / pageSize);
  const from = Math.max(1, last - 1);
  const seen = new Set<string>();
  for (let p = from; p <= last; p++) {
    for (const item of (await fetchShowcasePage(p, pageSize, hotelTypeId, config)).data) seen.add(item.id);
  }
  let found = 0;
  const first = Math.floor(((from - 1) * pageSize) / small) + 1;
  for (let p = first; p < first + 100; p++) {
    const { data } = await fetchShowcasePage(p, small, hotelTypeId, config);
    if (data.length === 0) break;
    for (const item of data) {
      if (seen.has(item.id)) continue;
      seen.add(item.id);
      found++;
      const rooms = (await fetchDrawer(item.id, config))?.summaryApartmentCount ?? null;
      if (rooms !== null && Number.isFinite(rooms)) add(fsaItemToHotel(item, rooms));
    }
  }
  console.warn(`[fsa] хвост списка: дочитано ${found} объектов`);
  return found;
}

export async function collectFsa(
  options: CollectFsaOptions,
): Promise<CollectFsaResult> {
  const {
    config,
    pageSize,
    hotelTypeId,
    minRoomsFunnel,
  } = options;

  const maxPages = options.maxPages ?? 200;
  const startPage = options.startPage ?? 1;

  if (!Number.isInteger(startPage) || startPage < 1) {
    throw new Error("startPage must be a positive integer");
  }

  if (!Number.isInteger(maxPages) || maxPages < 1) {
    throw new Error("maxPages must be a positive integer");
  }

  if (!Number.isInteger(pageSize) || pageSize < 1) {
    throw new Error("pageSize must be a positive integer");
  }

  const hotels: Hotel[] = [...(options.initialHotels ?? [])];
  const byId = new Map<string, Hotel>(
    hotels.map((hotel) => [hotel.id, hotel]),
  );

  let processedPages = options.initialProcessedPages ?? 0;
  let processedHotels = options.initialProcessedHotels ?? 0;
  let errors = 0;
  let completed = false;

  for (let page = startPage; page < startPage + maxPages; page++) {
    let response: ShowcaseResponse;

    try {
      response = await fetchShowcasePage(
        page,
        pageSize,
        hotelTypeId,
        config,
      );

      if (!response || !Array.isArray(response.data)) {
        throw new Error(`Invalid FSA response on page ${page}`);
      }

      if (response.data.length === 0 && typeof response.total === "number" && response.total > processedHotels) {
        processedHotels += await sweepTail(options, processedHotels, (hotel) => {
          const index = hotels.findIndex((h) => h.id === hotel.id);
          if (index >= 0) hotels[index] = hotel;
          else hotels.push(hotel);
        });
      }

      if (
        response.data.length === 0 &&
        typeof response.total === "number" &&
        processedHotels < response.total * END_TOLERANCE
      ) {
        throw new Error(`Unexpected empty FSA page ${page}: получено ${processedHotels} из total=${response.total}`);
      }
      if (response.data.length === 0) {
        console.warn(`[fsa] конец списка: получено ${processedHotels}, total=${response.total ?? 'нет'}`);
      }

      processedPages++;
    } catch (error) {
      errors++;
      console.error(
        `[fsa] page ${page} failed:`,
        error instanceof Error ? error.message : error,
      );
      break;
    }

    let pageFailed = false;
    let withoutCard = 0;

    for (const item of response.data) {
      processedHotels++;

      try {
        const drawer = await fetchDrawer(item.id, config);
        const rooms = drawer?.summaryApartmentCount ?? null;
        if (drawer === null) withoutCard++;

        // Порог применяет collect.ts (filterByRooms); здесь не отсекаем,
        // иначе при падении фонда ниже порога остаётся старое значение.
        if (rooms !== null && Number.isFinite(rooms)) {
          const hotel = fsaItemToHotel(item, rooms);
          const index = hotels.findIndex((h) => h.id === hotel.id);

          if (index >= 0) {
            hotels[index] = hotel;
          } else {
            hotels.push(hotel);
          }

          byId.set(hotel.id, hotel);
        }
      } catch (error) {
        errors++;
        pageFailed = true;

        console.error(
          `[fsa] item ${item.id} failed:`,
          error instanceof Error ? error.message : error,
        );

        break;
      }
    }

    // Ни одной доступной карточки на странице — это уже не единичный запрет.
    if (!pageFailed && response.data.length >= 10 && withoutCard === response.data.length) {
      errors++;
      pageFailed = true;
      console.error(`[fsa] page ${page}: все карточки недоступны`);
    }

    // Do not advance past a page that was not fully processed.
    if (pageFailed) {
      break;
    }

    const hasTotal =
      typeof response.total === "number" &&
      Number.isFinite(response.total) &&
      response.total > 0;

    const isLast =
      response.data.length === 0 ||
      (hasTotal ? processedHotels >= response.total : response.data.length < pageSize);

    await options.onProgress?.({
      page,
      nextPage: page + 1,
      completed: isLast,
      processed: processedHotels,
      candidates: hotels.length,
      processedPages,
      processedHotels,
      errors,
      hotels: [...hotels],
    });

    if (isLast) {
      completed = true;
      break;
    }
  }

  return {
    hotels,
    processedPages,
    processedHotels,
    errors,
    completed,
  };
}
