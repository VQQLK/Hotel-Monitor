import { describe, it, expect } from 'vitest';
import { operatorLists, portfolios, registryChanges, saturation, brandInName } from '../src/core/analytics';
import type { Hotel } from '../src/core/types';

const h = (id: string, over: Partial<Hotel> = {}): Hotel => ({
  id, name: 'Отель', city: 'Москва', citySlug: null, region: null, address: null, rooms: 200, hotelType: null,
  category: 'три звезды', status: null, ownerName: 'ООО', ownerInn: null, ownerOgrn: null, operator: null,
  registerRecord: null, registerRecordDate: null, sources: [], firstSeenAt: '2027-01-01', updatedAt: '2027-01-01', ...over,
});

describe('аналитика', () => {
  it('раскладывает отели по четырём спискам и не берёт кампусы и другие города', () => {
    const r = operatorLists([
      h('a', { rooms: 131 }), h('b', { rooms: 130 }), h('c', { operator: 'УК' }), h('d', { rooms: 100, operator: 'УК' }),
      h('e', { name: 'Хостел' }), h('f', { city: 'Кировск' }), h('g', { category: 'нет категории' }),
    ], new Set(['москва']));
    expect(r.map((l) => l.list.map((x) => x.id))).toEqual([['a'], ['b'], ['c'], ['d']]);
  });
  it('портфель — два и более объекта одного ИНН', () => {
    const r = portfolios([h('a', { ownerInn: '1' }), h('b', { ownerInn: '1' }), h('c', { ownerInn: '2' })]);
    expect(r).toMatchObject([{ inn: '1', objects: 2, rooms: 400 }]);
  });
  it('номера на 1000 жителей', () => {
    expect(saturation([h('a')], [{ name: 'Москва', population: 100000 }])[0].per1000).toBe(2);
  });
  it('находит новые, пропавшие и изменённые записи реестра', () => {
    const prev = [h('fsa:1'), h('fsa:2'), h('seed:x')];
    const next = [h('fsa:1', { rooms: 90 }), h('fsa:3'), h('fsa:4', { rooms: 20 })];
    expect(registryChanges(prev, next).map((c) => `${c.type}:${c.id}`)).toEqual(['номера:fsa:1', 'пропал из выгрузки:fsa:2', 'новый:fsa:3']);
  });
  it('бренд в названии — только по целому слову', () => {
    expect(brandInName('AZIMUT Сити Отель')).toBe('AZIMUT');
    expect(brandInName('Гостиница «Космонавт»')).toBe('');
  });
});
