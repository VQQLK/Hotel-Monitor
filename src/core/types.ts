/**
 * Единая модель данных Hotel Monitor.
 * Один тип Hotel используется всеми провайдерами (fsa, seed, ota*),
 * CLI-сборщиком, Worker'ом и генератором отчётов.
 */

/** Ссылка на источник факта (правило достоверности: значение + источник + дата). */
export interface SourceRef {
  /** Провайдер: fsa | seed | ota101 | manual */
  provider: string;
  /** URL источника, если есть */
  url?: string;
  /** Дата обращения/снимка, ISO YYYY-MM-DD */
  date: string;
  note?: string;
}

export interface Hotel {
  /** Стабильный id: fsa:<реестровый id> | seed:<citySlug>-<nameSlug> */
  id: string;
  name: string;
  shortName?: string | null;
  city: string | null;
  citySlug: string | null;
  region: string | null;
  regionId?: number | null;
  address: string | null;
  /** Номерной фонд */
  rooms: number | null;
  hotelType: string | null;
  /** Категория (например "3★") */
  category: string | null;
  /** работает / строится / заявлен / закрыт */
  status: string | null;
  ownerName: string | null;
  ownerInn: string | null;
  ownerOgrn: string | null;
  /** Оператор / УК / бренд */
  operator: string | null;
  registerRecord: string | null;
  registerRecordDate: string | null;
  photoId?: string | null;
  /** Провенанс: каждый факт сопровождается источником */
  sources: SourceRef[];
  firstSeenAt: string;
  updatedAt: string;
}

/** Результат прогона сборщика (data/last-run.json). */
export interface CollectRunStats {
  startedAt: string;
  finishedAt: string;
  durationMs: number;
  providers: Array<{
    provider: string;
    ok: boolean;
    hotels: number;
    error?: string;
    durationMs: number;
  }>;
  total: number;
  /** Изменения относительно предыдущего снимка */
  diff: {
    added: number;
    removed: number;
    roomsChanged: number;
    details?: {
      added: string[];
      removed: string[];
      roomsChanged: Array<{ name: string; city: string | null; from: number; to: number }>;
    };
  };
}

/** Данные для генератора отчётов (README). */
export interface ReportStats {
  totalHotels: number;
  totalRooms: number;
  medianRooms: number;
  /** Число уникальных городов в снимке */
  citiesCovered: number;
  /** Число уникальных регионов в снимке */
  regionsCovered: number;
  byProvider: Record<string, number>;
  byRegionTop: Array<{ name: string; hotels: number; rooms: number }>;
  byCityTop: Array<{ name: string; hotels: number; rooms: number }>;
  byOperatorTop: Array<{ name: string; hotels: number; rooms: number }>;
  byCategory: Record<string, number>;
  top30: Hotel[];
  updatedAt: string;
}
