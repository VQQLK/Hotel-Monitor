/** Ручные соответствия «запись seed → объекты реестра» (data/seed-matches.json): убирают двойной счёт. */
import type { Hotel } from './types';

export interface SeedMatch {
  seed: string; // точное название записи seed
  fsa: string[]; // id объектов реестра (один или несколько корпусов)
}

export function applySeedMatches(hotels: Hotel[], matches: SeedMatch[]): Hotel[] {
  const byId = new Map(hotels.map((h) => [h.id, h]));
  const drop = new Set<string>();
  for (const m of matches) {
    const record = hotels.find((h) => h.name === m.seed && !h.id.startsWith('fsa:'));
    const parts = m.fsa.map((id) => byId.get(`fsa:${id}`));
    // убираем seed только если в снимке есть все указанные объекты реестра
    if (!record || parts.some((p) => !p)) continue;
    drop.add(record.id);
    for (const part of parts as Hotel[]) {
      const extra = record.sources.filter((s) => !part.sources.some((x) => x.provider === s.provider && x.url === s.url));
      byId.set(part.id, { ...part, operator: part.operator ?? record.operator, sources: [...part.sources, ...extra] });
    }
  }
  return hotels.filter((h) => !drop.has(h.id)).map((h) => byId.get(h.id) ?? h);
}
