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
const UA =
  'HotelMonitor/0.2 (+https://github.com/VQQLK/Hotel-Monitor; research of public classification registry)';

export interface FsaClientConfig {
  origin: string;
  delayMs: number;
  timeoutMs?: number;
  /** HTTP(S)-прокси для доступа из-за пределов РФ (необязательно) */
  proxyUrl?: string;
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
      lastError = e instanceof Error ? e : new Error(String(e));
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
    const path = `/api/v1/resorts/hotels/${resortId}/drawer`;
    return (await fsaFetch(path, config)) as DrawerResponse;
  } catch {
    return null; // drawer отсутствует для части объектов — фонд считаем неизвестным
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

export interface CollectFsaOptions {
  config: FsaClientConfig;
  pageSize: number;
  hotelTypeId: number;
  /** Воронка: сохраняем объекты с фондом >= minRoomsFunnel */
  minRoomsFunnel: number;
  /** Макс. страниц за прогон (checkpoint возобновляет с последней) */
  maxPages?: number;
  /** Колбэк прогресса (для checkpoint'а и логов) */
  onProgress?: (done: { page: number; completed: boolean; processed: number; candidates: number }) => Promise<void> | void;
}

export interface CollectFsaResult {
  hotels: Hotel[];
  processedPages: number;
  processedHotels: number;
  errors: number;
  completed: boolean;
}

/**
 * Полный обход витрины реестра (страницы по pageSize, drawer для каждого объекта).
 * Устойчив к ошибкам: страница с ошибкой не роняет прогон, ошибки считаются.
 */
export async function collectFsa(options: CollectFsaOptions): Promise<CollectFsaResult> {
  const { config, pageSize, hotelTypeId, minRoomsFunnel } = options;
  const maxPages = options.maxPages ?? 200;

  const hotels: Hotel[] = [];
  const byId = new Map<string, Hotel>();
  let processedPages = 0;
  let processedHotels = 0;
  let errors = 0;
  let completed = false;

  for (let page = 1; page <= maxPages; page++) {
    let response: ShowcaseResponse;
    try {
      response = await fetchShowcasePage(page, pageSize, hotelTypeId, config);
      processedPages++;
    } catch (e) {
      errors++;
      console.error(`[fsa] page ${page} failed:`, e instanceof Error ? e.message : e);
      break; // checkpoint продолжит с этой страницы на следующем прогоне
    }

    for (const item of response.data) {
      processedHotels++;
      try {
        const drawer = await fetchDrawer(item.id, config);
        const rooms = drawer?.summaryApartmentCount ?? null;
        if (rooms !== null && rooms >= minRoomsFunnel) {
          const hotel = fsaItemToHotel(item, rooms);
          if (!byId.has(hotel.id)) { byId.set(hotel.id, hotel); hotels.push(hotel); }
        }
      } catch (e) {
        errors++;
        console.error(`[fsa] item ${item.id} failed:`, e instanceof Error ? e.message : e);
      }
    }

    const isLast = response.data.length < pageSize;
    await options.onProgress?.({ page, completed: isLast, processed: processedHotels, candidates: hotels.length });
    if (isLast) { completed = true; break; }
  }

  return { hotels, processedPages, processedHotels, errors, completed };
}
