/**
 * Seed-провайдер: кураторский набор крупнейших отелей из открытых источников.
 * Работает везде (не зависит от гео-блокировок), служит стартовым снимком данных
 * и обогащает реестр ФСА операторами/брендами. Каждый факт — с URL и датой.
 */
import { readFileSync } from 'node:fs';
import { parse as parseYaml } from 'yaml';
import type { Hotel, SourceRef } from '../core/types';
import { slugify, todayIso } from '../core/normalize';
import { matchKey } from '../core/normalize';
import { mergeHotel } from '../core/merge';

export interface SeedEntry {
  name: string;
  city: string | null;
  region: string | null;
  rooms: number | null;
  category: string | null;
  type: string | null;
  operator: string | null;
  status?: string | null;
  address?: string | null;
  sources?: Array<{ url?: string; date?: string; note?: string }>;
}

export interface SeedFile {
  meta: { compiled_at?: string; note?: string; [k: string]: unknown };
  hotels: SeedEntry[];
}

export function parseSeedYaml(text: string): SeedFile {
  const parsed = parseYaml(text) as SeedFile;
  if (!parsed || !Array.isArray(parsed.hotels)) {
    throw new Error('seed YAML: ожидается корневой объект с массивом hotels');
  }
  return parsed;
}

export function seedToHotels(seed: SeedFile, date: string = todayIso()): Hotel[] {
  // Стабильные id (город+название, БЕЗ индекса строки): пересортировка или
  // редактирование seed не должно «удалять/добавлять» отели в диффе.
  const used = new Map<string, number>();
  return seed.hotels.map((e) => {
    const sources: SourceRef[] = (e.sources ?? [])
      .filter((s) => s && s.url)
      .map((s) => ({ provider: 'seed', url: s.url!, date: s.date ?? seed.meta.compiled_at ?? date, note: s.note }));
    if (sources.length === 0) {
      sources.push({ provider: 'seed', date: seed.meta.compiled_at ?? date, note: 'кураторский источник без URL' });
    }
    const citySlug = e.city ? slugify(e.city) : null;
    const base = `seed:${citySlug ?? 'no-city'}-${slugify(e.name)}`;
    const n = (used.get(base) ?? 0) + 1;
    used.set(base, n);
    return {
      id: n === 1 ? base : `${base}-${n}`,
      name: e.name,
      shortName: null,
      city: e.city,
      citySlug,
      region: e.region,
      regionId: null,
      address: e.address ?? null,
      rooms: e.rooms,
      hotelType: e.type,
      category: e.category,
      status: e.status ?? 'работает',
      ownerName: null,
      ownerInn: null,
      ownerOgrn: null,
      operator: e.operator,
      registerRecord: null,
      registerRecordDate: null,
      photoId: null,
      sources,
      firstSeenAt: date,
      updatedAt: date,
    } satisfies Hotel;
  });
}

export function loadSeedFile(path: string): Hotel[] {
  const text = readFileSync(path, 'utf-8');
  return seedToHotels(parseSeedYaml(text));
}

/**
 * Обогащение: дополняет записи реестра данными seed (оператор, город).
 * Сопоставление по matchKey; поля seed не затирают поля реестра
 * (мерж по приоритету провайдеров из core/merge).
 */
export function enrichFromSeed(registry: Hotel[], seedHotels: Hotel[]): Hotel[] {
  const byKey = new Map(seedHotels.map((s) => [matchKey(s.name, s.city), s]));
  return registry.map((h) => {
    const seed = byKey.get(matchKey(h.name, h.city ?? h.region));
    return seed ? mergeHotel(h, seed) : h;
  });
}
