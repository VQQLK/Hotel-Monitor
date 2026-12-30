import { describe, it, expect } from 'vitest';
import { dedupe, mergeHotel } from '../src/core/merge';
import type { Hotel } from '../src/core/types';

const h = (id: string, provider: string, over: Partial<Hotel> = {}): Hotel => ({
  id, name: 'Азимут', city: null, citySlug: null, region: null, address: null, rooms: 200,
  hotelType: null, category: null, status: null, ownerName: null, ownerInn: null, ownerOgrn: null,
  operator: null, registerRecord: null, registerRecordDate: null,
  sources: [{ provider, date: '2026-12-29' }], firstSeenAt: '2026-12-29', updatedAt: '2026-12-29', ...over,
});

describe('регрессии', () => {
  it('реестр приоритетнее seed при любом порядке аргументов', () => {
    const fsa = h('fsa:1', 'fsa', { rooms: 500 });
    const seed = h('seed:1', 'seed', { rooms: 400 });
    expect(mergeHotel(fsa, seed).rooms).toBe(500);
    expect(mergeHotel(seed, fsa).rooms).toBe(500);
  });
  it('разные реестровые id не склеиваются', () => {
    expect(dedupe([h('fsa:1', 'fsa'), h('fsa:2', 'fsa')])).toHaveLength(2);
  });
  it('один реестровый id после переименования не дублируется', () => {
    const r = dedupe([h('fsa:1', 'fsa', { name: 'Новое имя' }), h('fsa:1', 'fsa')]);
    expect(r).toHaveLength(1);
    expect(r[0].name).toBe('Новое имя');
  });
  it('названия из одних типовых слов различаются', () => {
    const a = h('seed:a', 'seed', { name: 'Парк Отель', city: 'Москва' });
    const b = h('seed:b', 'seed', { name: 'Гранд Отель', city: 'Москва' });
    expect(dedupe([a, b])).toHaveLength(2);
  });
  it('Нижний Новгород и Нижний Тагил — разные города', () => {
    const a = h('seed:a', 'seed', { city: 'Нижний Новгород' });
    const b = h('seed:b', 'seed', { city: 'Нижний Тагил' });
    expect(dedupe([a, b])).toHaveLength(2);
  });
  it('город берётся из адреса реестра и совпадает с seed', () => {
    const fsa = h('fsa:1', 'fsa', { address: '119000, г. Москва, ул. Тестовая, 1' });
    const seed = h('seed:1', 'seed', { city: 'Москва', operator: 'Azimut' });
    const r = dedupe([fsa, seed]);
    expect(r).toHaveLength(1);
    expect(r[0].city).toBe('Москва');
  });
});
