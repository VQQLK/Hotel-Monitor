/** Аналитика поверх снимка: списки по операторам, портфели по ИНН, насыщенность, изменения реестра. */
import { segmentOf } from './segments';
import type { Hotel } from './types';

export const cityKey = (s: string) => s.split('(')[0].trim().toLowerCase().replace(/ё/g, 'е');
export const inPlaces = (h: Hotel, places: Set<string>) => Boolean(h.city) && places.has(cityKey(h.city!));
const byRooms = (a: Hotel, b: Hotel) => (b.rooms ?? 0) - (a.rooms ?? 0) || a.name.localeCompare(b.name, 'ru');

// Бренд в названии — подсказка для ручной проверки, не подтверждённый оператор.
const BRANDS = 'azimut|азимут|cosmos|космос|marins|маринс|radisson|рэдиссон|alean|алеан|mantera|мантера|movenpick|hilton|хилтон|hampton|ramada|рамада|park inn|cort inn|amaks|амакс|heliopark|гелиопарк|ibis|ибис|novotel|новотель|mercure|holiday inn|marriott|марриотт|sheraton|шератон|wyndham';
const BRAND_RE = new RegExp(`(?<![a-zа-яё])(${BRANDS})(?![a-zа-яё])`, 'i');
export const brandInName = (name: string) => name.match(BRAND_RE)?.[1] ?? '';

export const OPERATOR_LISTS = [
  { key: 'no-operator-131', label: '131+ номеров, оператор не указан', min: 131, max: Infinity, withOperator: false },
  { key: 'no-operator-100-130', label: '100–130 номеров, оператор не указан', min: 100, max: 130, withOperator: false },
  { key: 'operator-131', label: '131+ номеров, оператор указан', min: 131, max: Infinity, withOperator: true },
  { key: 'operator-100-130', label: '100–130 номеров, оператор указан', min: 100, max: 130, withOperator: true },
] as const;

/** Отели 3–5★ в городах проекта, разложенные по четырём спискам. */
export function operatorLists(hotels: Hotel[], cities: Set<string>) {
  const base = hotels.filter((h) => segmentOf(h) === 'stars345' && inPlaces(h, cities)).sort(byRooms);
  return OPERATOR_LISTS.map((def) => ({
    ...def,
    list: base.filter((h) => (h.rooms ?? 0) >= def.min && (h.rooms ?? 0) <= def.max && Boolean(h.operator) === def.withOperator),
  }));
}

/** Юрлица-заявители с двумя и более объектами (без кампусов, общежитий и хостелов). */
export function portfolios(hotels: Hotel[]) {
  const groups = new Map<string, Hotel[]>();
  for (const h of hotels) {
    if (!h.ownerInn || segmentOf(h) === 'hostel') continue;
    groups.set(h.ownerInn, [...(groups.get(h.ownerInn) ?? []), h]);
  }
  return [...groups]
    .filter(([, list]) => list.length > 1)
    .map(([inn, list]) => ({
      inn,
      owner: list[0].ownerName ?? '',
      objects: list.length,
      rooms: list.reduce((n, h) => n + (h.rooms ?? 0), 0),
      cities: [...new Set(list.map((h) => h.city).filter(Boolean))].join('; '),
    }))
    .sort((a, b) => b.rooms - a.rooms || a.inn.localeCompare(b.inn));
}

/** Номера крупных объектов (100+) на 1000 жителей. */
export function saturation(hotels: Hotel[], cities: Array<{ name: string; population: number }>) {
  const market = hotels.filter((h) => segmentOf(h) !== 'hostel');
  return cities
    .map((c) => {
      const list = market.filter((h) => inPlaces(h, new Set([cityKey(c.name)])));
      const rooms = list.reduce((n, h) => n + (h.rooms ?? 0), 0);
      return { city: c.name, population: c.population, objects: list.length, rooms, per1000: Math.round((rooms / c.population) * 100000) / 100 };
    })
    .sort((a, b) => b.per1000 - a.per1000 || a.city.localeCompare(b.city, 'ru'));
}

export interface RegistryChange {
  type: 'новый' | 'пропал из выгрузки' | 'номера' | 'категория' | 'ИНН заявителя';
  id: string;
  name: string;
  before: string;
  after: string;
}

/**
 * Сравнение прошлого снимка с полной свежей выгрузкой реестра (до отсечения по порогу).
 * «Пропал» — нет в выгрузке: исключён, закрыта карточка или пропуск пагинации.
 */
export function registryChanges(prev: Hotel[], next: Hotel[], min = 100): RegistryChange[] {
  const before = new Map(prev.filter((h) => h.id.startsWith('fsa:')).map((h) => [h.id, h]));
  if (!before.size) return [];
  const after = new Map(next.map((h) => [h.id, h]));
  const out: RegistryChange[] = [];
  const add = (type: RegistryChange['type'], h: Hotel, a: unknown, b: unknown) =>
    out.push({ type, id: h.id, name: h.name, before: String(a ?? ''), after: String(b ?? '') });
  for (const [id, old] of before) {
    const now = after.get(id);
    if (!now) {
      add('пропал из выгрузки', old, old.rooms, '');
      continue;
    }
    if (old.rooms !== now.rooms) add('номера', now, old.rooms, now.rooms);
    if (now.category && old.category !== now.category) add('категория', now, old.category, now.category);
    if (now.ownerInn && old.ownerInn !== now.ownerInn) add('ИНН заявителя', now, old.ownerInn, now.ownerInn);
  }
  for (const [id, h] of after) if (!before.has(id) && (h.rooms ?? 0) >= min) add('новый', h, '', h.rooms);
  return out;
}
