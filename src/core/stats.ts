import type { Hotel, ReportStats } from './types';
import { primaryProvider, sortByRooms } from './merge';

function median(values: number[]): number {
  if (values.length === 0) return 0;
  const s = [...values].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? s[mid] : Math.round((s[mid - 1] + s[mid]) / 2);
}

function topBy<T>(items: Array<[string, T]>, limit: number, score: (v: T) => number): Array<{ name: string; hotels?: number; rooms?: number }> {
  return items
    .sort((a, b) => score(b[1]) - score(a[1]))
    .slice(0, limit)
    .map(([name, v]) => ({ name, ...v }));
}

interface Agg { hotels: number; rooms: number }

function aggregate(hotels: Hotel[], keyFn: (h: Hotel) => string | null, limit: number): Array<{ name: string; hotels: number; rooms: number }> {
  const map = new Map<string, Agg>();
  for (const h of hotels) {
    const key = keyFn(h);
    if (!key) continue;
    const cur = map.get(key) ?? { hotels: 0, rooms: 0 };
    cur.hotels += 1;
    cur.rooms += h.rooms ?? 0;
    map.set(key, cur);
  }
  return topBy([...map.entries()], limit, (v) => v.rooms) as Array<{ name: string; hotels: number; rooms: number }>;
}

/** Полная статистика для отчёта. */
export function buildStats(hotels: Hotel[], topN = 30): ReportStats {
  const roomsList = hotels.map((h) => h.rooms ?? 0).filter((r) => r > 0);
  const byProvider: Record<string, number> = {};
  for (const h of hotels) {
    const p = primaryProvider(h);
    byProvider[p] = (byProvider[p] ?? 0) + 1;
  }
  const byCategory: Record<string, number> = {};
  for (const h of hotels) {
    const c = h.category ?? 'без категории';
    byCategory[c] = (byCategory[c] ?? 0) + 1;
  }
  return {
    totalHotels: hotels.length,
    totalRooms: roomsList.reduce((a, b) => a + b, 0),
    medianRooms: median(roomsList),
    citiesCovered: new Set(hotels.map((h) => h.city).filter(Boolean)).size,
    regionsCovered: new Set(hotels.map((h) => h.region).filter(Boolean)).size,
    byProvider,
    byRegionTop: aggregate(hotels, (h) => h.region, 10),
    byCityTop: aggregate(hotels, (h) => h.city, 15),
    byOperatorTop: aggregate(hotels, (h) => h.operator, 12),
    byCategory,
    top30: sortByRooms(hotels).slice(0, topN),
    updatedAt: new Date().toISOString().slice(0, 10),
  };
}

/** Дифф двух снимков — для дайджеста изменений. */
export function diffSnapshots(oldList: Hotel[], newList: Hotel[]): { added: Hotel[]; removed: Hotel[]; roomsChanged: Array<{ name: string; city: string | null; from: number; to: number }> } {
  const oldById = new Map(oldList.map((h) => [h.id, h]));
  const newById = new Map(newList.map((h) => [h.id, h]));
  const added = newList.filter((h) => !oldById.has(h.id));
  const removed = oldList.filter((h) => !newById.has(h.id));
  const roomsChanged: Array<{ name: string; city: string | null; from: number; to: number }> = [];
  for (const h of newList) {
    const prev = oldById.get(h.id);
    if (prev && prev.rooms !== null && h.rooms !== null && prev.rooms !== h.rooms) {
      roomsChanged.push({ name: h.name, city: h.city, from: prev.rooms, to: h.rooms });
    }
  }
  return { added, removed, roomsChanged };
}
