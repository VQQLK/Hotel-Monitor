import type { Hotel, SourceRef } from './types';
import { cityFromAddress, matchKey, slugify, todayIso } from './normalize';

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
  const hi = Math.max(pa, pb);
  const lo = Math.min(pa, pb);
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
    name: preferValue(base.name, other.name, hi, lo, isNonEmpty as (v: string) => boolean)!,
    shortName: preferValue(base.shortName, other.shortName, hi, lo, isNonEmpty as (v: string) => boolean),
    city: preferValue(base.city, other.city, hi, lo, isNonEmpty as (v: string) => boolean),
    citySlug: preferValue(base.citySlug, other.citySlug, hi, lo, isNonEmpty as (v: string) => boolean),
    region: preferValue(base.region, other.region, hi, lo, isNonEmpty as (v: string) => boolean),
    regionId: preferValue(base.regionId ?? null, other.regionId ?? null, hi, lo),
    address: preferValue(base.address, other.address, hi, lo, isNonEmpty as (v: string) => boolean),
    rooms: preferValue(base.rooms ?? null, other.rooms ?? null, hi, lo),
    hotelType: preferValue(base.hotelType, other.hotelType, hi, lo, isNonEmpty as (v: string) => boolean),
    category: preferValue(base.category, other.category, hi, lo, isNonEmpty as (v: string) => boolean),
    status: preferValue(base.status, other.status, hi, lo, isNonEmpty as (v: string) => boolean),
    ownerName: preferValue(base.ownerName, other.ownerName, hi, lo, isNonEmpty as (v: string) => boolean),
    ownerInn: preferValue(base.ownerInn, other.ownerInn, hi, lo, isNonEmpty as (v: string) => boolean),
    ownerOgrn: preferValue(base.ownerOgrn, other.ownerOgrn, hi, lo, isNonEmpty as (v: string) => boolean),
    operator: preferValue(base.operator, other.operator, hi, lo, isNonEmpty as (v: string) => boolean),
    registerRecord: preferValue(base.registerRecord, other.registerRecord, hi, lo, isNonEmpty as (v: string) => boolean),
    registerRecordDate: preferValue(base.registerRecordDate, other.registerRecordDate, hi, lo, isNonEmpty as (v: string) => boolean),
    photoId: preferValue(base.photoId ?? null, other.photoId ?? null, hi, lo),
    sources: mergedSources,
    firstSeenAt: [base.firstSeenAt, other.firstSeenAt].sort()[0],
    updatedAt: [base.updatedAt, other.updatedAt].sort().at(-1)!,
  };
}

/**
 * Дедупликация одного списка.
 * Один реестровый id — всегда один отель; разные реестровые id никогда не склеиваются.
 */
export function dedupe(hotels: Hotel[]): Hotel[] {
  const byKey = new Map<string, Hotel>();
  const keyById = new Map<string, string>();
  const isRegistry = (h: Hotel) => h.id.startsWith('fsa:');
  for (const raw of hotels) {
    const h = withCity(raw);
    let key = keyById.get(h.id);
    if (key === undefined) {
      const base = matchKey(h.name, h.city);
      key = base;
      for (let n = 2; ; n++) {
        const found = byKey.get(key);
        if (!found || !isRegistry(found) || !isRegistry(h)) break;
        key = `${base}#${n}`;
      }
    }
    const existing = byKey.get(key);
    const merged = existing ? mergeHotel(existing, h) : h;
    byKey.set(key, merged);
    keyById.set(h.id, key);
    keyById.set(merged.id, key);
  }
  return [...byKey.values()];
}

/** Реестр даёт только адрес — заполняем пустой город из «г. …». */
function withCity(h: Hotel): Hotel {
  const registry = h.id.startsWith('fsa:');
  if (h.city && !registry) return h;
  // для реестровых записей город пересчитывается при каждом сборе
  const city = cityFromAddress(h.address, h.region) ?? h.city;
  return city ? { ...h, city, citySlug: slugify(city) } : h;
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
