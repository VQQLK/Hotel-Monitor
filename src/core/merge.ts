import type { Hotel, SourceRef } from './types';
import { matchKey, todayIso } from './normalize';

/**
 * Слияние списков отелей из разных провайдеров.
 *
 * Правила:
 * 1. Дедупликация по matchKey (нормализованное название + город) внутри списка.
 * 2. Слияние списков: поля провайдера «авторитетнее», если у него больше фактов.
 *    Приоритет провайдеров задаётся явно (fsa > ota > seed > manual).
 * 3. Источники объединяются (union), обновление даты firstSeen/updatedAt.
 */
export function providerPriority(provider: string): number {
  switch (provider) {
    case 'fsa': return 40;
    case 'ota101': return 30;
    case 'seed': return 20;
    case 'manual': return 10;
    default: return 0;
  }
}

function bestSource(h: Hotel): SourceRef {
  return [...(h.sources ?? [])].sort((a, b) => providerPriority(b.provider) - providerPriority(a.provider))[0]
    ?? { provider: 'unknown', date: todayIso() };
}

/** Ключ основного провайдера записи — по приоритету источников. */
export function primaryProvider(h: Hotel): string {
  return bestSource(h)?.provider ?? 'unknown';
}

function preferValue<T>(a: T | null | undefined, b: T | null | undefined, pa: number, pb: number, nonEmpty?: (v: T) => boolean): T | null {
  const av = (a ?? null) as T | null;
  const bv = (b ?? null) as T | null;
  const aOk = av !== null && (!nonEmpty || nonEmpty(av));
  const bOk = bv !== null && (!nonEmpty || nonEmpty(bv));
  if (aOk && bOk) return pa >= pb ? av : bv;
  if (aOk) return av;
  if (bOk) return bv;
  return null;
}

const isNonEmpty = (v: unknown) => typeof v === 'string' && v.trim().length > 0;

/** Слияние двух записей об одном отеле. */
export function mergeHotel(a: Hotel, b: Hotel): Hotel {
  const pa = providerPriority(bestSource(a).provider);
  const pb = providerPriority(bestSource(b).provider);
  // базой считаем запись более приоритетного провайдера (для id/firstSeen)
  const base = pa >= pb ? a : b;
  const other = pa >= pb ? b : a;
  const mergedSources: SourceRef[] = [];
  const seen = new Set<string>();
  for (const s of [...(base.sources ?? []), ...(other.sources ?? [])]) {
    const k = `${s.provider}|${s.url ?? ''}|${s.date}`;
    if (!seen.has(k)) { seen.add(k); mergedSources.push(s); }
  }
  return {
    ...base,
    name: preferValue(base.name, other.name, pa, pb, isNonEmpty as (v: string) => boolean)!,
    shortName: preferValue(base.shortName, other.shortName, pa, pb, isNonEmpty as (v: string) => boolean),
    city: preferValue(base.city, other.city, pa, pb, isNonEmpty as (v: string) => boolean),
    citySlug: preferValue(base.citySlug, other.citySlug, pa, pb, isNonEmpty as (v: string) => boolean),
    region: preferValue(base.region, other.region, pa, pb, isNonEmpty as (v: string) => boolean),
    regionId: preferValue(base.regionId ?? null, other.regionId ?? null, pa, pb),
    address: preferValue(base.address, other.address, pa, pb, isNonEmpty as (v: string) => boolean),
    rooms: preferValue(base.rooms ?? null, other.rooms ?? null, pa, pb),
    hotelType: preferValue(base.hotelType, other.hotelType, pa, pb, isNonEmpty as (v: string) => boolean),
    category: preferValue(base.category, other.category, pa, pb, isNonEmpty as (v: string) => boolean),
    status: preferValue(base.status, other.status, pa, pb, isNonEmpty as (v: string) => boolean),
    ownerName: preferValue(base.ownerName, other.ownerName, pa, pb, isNonEmpty as (v: string) => boolean),
    ownerInn: preferValue(base.ownerInn, other.ownerInn, pa, pb, isNonEmpty as (v: string) => boolean),
    ownerOgrn: preferValue(base.ownerOgrn, other.ownerOgrn, pa, pb, isNonEmpty as (v: string) => boolean),
    operator: preferValue(base.operator, other.operator, pa, pb, isNonEmpty as (v: string) => boolean),
    registerRecord: preferValue(base.registerRecord, other.registerRecord, pa, pb, isNonEmpty as (v: string) => boolean),
    registerRecordDate: preferValue(base.registerRecordDate, other.registerRecordDate, pa, pb, isNonEmpty as (v: string) => boolean),
    photoId: preferValue(base.photoId ?? null, other.photoId ?? null, pa, pb),
    sources: mergedSources,
    firstSeenAt: [base.firstSeenAt, other.firstSeenAt].sort()[0],
    updatedAt: [base.updatedAt, other.updatedAt].sort().at(-1)!,
  };
}

/** Дедупликация одного списка. */
export function dedupe(hotels: Hotel[]): Hotel[] {
  const byKey = new Map<string, Hotel>();
  for (const h of hotels) {
    const key = matchKey(h.name, h.city);
    const existing = byKey.get(key);
    byKey.set(key, existing ? mergeHotel(existing, h) : h);
  }
  return [...byKey.values()];
}

/** Слияние двух списков (например, старый снимок + новый сбор). */
export function mergeLists(primary: Hotel[], fallback: Hotel[]): Hotel[] {
  return dedupe([...primary, ...fallback]);
}

/** Фильтр воронки: фонд >= minRooms (перенесено из collector.ts как чистая функция). */
export function filterByRooms(hotels: Hotel[], minRooms: number): Hotel[] {
  return hotels.filter((h) => (h.rooms ?? 0) >= minRooms);
}

/** Сортировка для топа: по номерам DESC, затем по названию. */
export function sortByRooms(hotels: Hotel[]): Hotel[] {
  return [...hotels].sort((a, b) => (b.rooms ?? 0) - (a.rooms ?? 0) || a.name.localeCompare(b.name, 'ru'));
}
