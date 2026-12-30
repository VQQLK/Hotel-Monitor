/** Категории объектов размещения. Только по явным признакам: название (кампус/общежитие/хостел/коливинг), список CAMPUS_IDS и поле «категория». */
import type { Hotel } from './types';

export const SEGMENTS = [
  { key: 'stars345', label: 'Отели 3, 4, 5 звёзд' },
  { key: 'stars12', label: 'Отели 1, 2 звезды' },
  { key: 'hostel', label: 'Кампусы, общежития и хостелы' },
  { key: 'other', label: 'Другие объекты размещения' },
] as const;

export type SegmentKey = (typeof SEGMENTS)[number]['key'];

// Кампусы без слова «кампус» в названии — по решению владельца проекта (30.12.2026)
const CAMPUS_IDS = new Set([
  'fsa:c393f981-c607-11ef-92da-7502b1ba9436', // комплекс ДВФУ, корпуса 1.8–11, о. Русский
]);

export function segmentOf(h: Pick<Hotel, 'name' | 'category'> & { id?: string }): SegmentKey {
  // кампусы, общежития и хостелы не попадают в отели, даже если у них есть звёзды
  if ((h.id && CAMPUS_IDS.has(h.id)) || /кампус|campus|общежити|хостел|hostel|коливинг|coliving/i.test(h.name)) return 'hostel';
  const c = (h.category ?? '').trim().toLowerCase();
  if (/^(три|четыре|пять) зв|^[345]\s*[★*]/.test(c)) return 'stars345';
  if (/^(одна|две) зв|^[12]\s*[★*]/.test(c)) return 'stars12';
  return 'other';
}

export function bySegment(hotels: Hotel[]): Record<SegmentKey, Hotel[]> {
  const out: Record<SegmentKey, Hotel[]> = { stars345: [], stars12: [], hostel: [], other: [] };
  for (const h of hotels) out[segmentOf(h)].push(h);
  for (const list of Object.values(out)) list.sort((a, b) => (b.rooms ?? 0) - (a.rooms ?? 0) || a.name.localeCompare(b.name, 'ru'));
  return out;
}
