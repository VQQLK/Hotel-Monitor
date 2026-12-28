// FSA API клиент с retry, rate-limit, delay
const MAX_RETRIES = 3;
const RETRY_BASE_MS = 1000;

export interface FsaClientConfig {
  origin: string;
  delayMs: number;
}

async function sleep(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

export async function fsaFetch(
  path: string,
  config: FsaClientConfig,
): Promise<unknown> {
  const url = `${config.origin}${path}`;
  let lastError: Error | null = null;

  for (let attempt = 0; attempt <= MAX_RETRIES; attempt++) {
    if (attempt > 0) {
      await sleep(RETRY_BASE_MS * Math.pow(2, attempt - 1));
    }
    await sleep(config.delayMs);

    try {
      const res = await fetch(url, {
        headers: { Accept: 'application/json' },
      });

      if (res.status === 429) {
        lastError = new Error(`Rate limited on ${path}`);
        continue;
      }
      if (res.status >= 500) {
        lastError = new Error(`Server error ${res.status} on ${path}`);
        continue;
      }
      if (!res.ok) {
        throw new Error(`HTTP ${res.status} on ${path}: ${await res.text()}`);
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
    return null; // drawer может отсутствовать для некоторых объектов
  }
}
