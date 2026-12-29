import { describe, it, expect } from 'vitest';
import { dedupe, mergeLists, mergeHotel, filterByRooms, sortByRooms, primaryProvider } from '../src/core/merge';
import type { Hotel } from '../src/core/types';

function hotel(partial: Partial<Hotel> & { id: string; name: string }): Hotel {
  return {
    city: null,
    citySlug: null,
    region: null,
    address: null,
    rooms: null,
    hotelType: null,
    category: null,
    status: null,
    ownerName: null,
    ownerInn: null,
    ownerOgrn: null,
    operator: null,
    registerRecord: null,
    registerRecordDate: null,
    sources: [{ provider: 'seed', date: '2026-12-29' }],
    firstSeenAt: '2026-12-29',
    updatedAt: '2026-12-29',
    ...partial,
  } as Hotel;
}

describe('mergeHotel', () => {
  it('приоритет fsa над seed для реестровых полей', () => {
    const fsa = hotel({
      id: 'fsa:1', name: 'Космос', rooms: 1777, category: '3★', ownerInn: '7701001234',
      sources: [{ provider: 'fsa', date: '2026-12-29' }],
    });
    const seed = hotel({
      id: 'seed:moskva-kosmos', name: 'Гостиница «Космос»', city: 'Москва', operator: 'Cosmos Hotel Group',
    });
    const m = mergeHotel(fsa, seed);
    expect(m.rooms).toBe(1777);
    expect(m.ownerInn).toBe('7701001234');
    // поле, отсутствующее в fsa, берётся из seed
    expect(m.operator).toBe('Cosmos Hotel Group');
    expect(m.city).toBe('Москва');
    expect(primaryProvider(m)).toBe('fsa');
    expect(m.sources).toHaveLength(2);
  });

  it('seed не затирает non-empty значение fsa', () => {
    const fsa = hotel({ id: 'fsa:2', name: 'Дельта', city: 'Москва', sources: [{ provider: 'fsa', date: '2026-12-29' }] });
    const seed = hotel({ id: 'seed:x', name: 'Измайлово Дельта', city: 'Москва (Измайлово)' });
    const m = mergeHotel(fsa, seed);
    expect(m.city).toBe('Москва');
  });
});

describe('dedupe / mergeLists', () => {
  it('дедуплицирует по названию+городу', () => {
    const list = [
      hotel({ id: 'a', name: 'Гостиница «Космос»', city: 'Москва', rooms: 1777 }),
      hotel({ id: 'b', name: 'Отель Космос', city: 'Москва', rooms: 1700 }),
      hotel({ id: 'c', name: 'Космос', city: 'Санкт-Петербург', rooms: 100 }),
    ];
    const d = dedupe(list);
    expect(d).toHaveLength(2);
    const moscow = d.find((h) => h.city === 'Москва');
    // первая запись списка побеждает внутри одного списка
    expect(moscow?.rooms).toBe(1777);
  });

  it('mergeLists объединяет два списка без дублей', () => {
    const reg = [hotel({ id: 'fsa:1', name: 'Космос', city: 'Москва', rooms: 1777, sources: [{ provider: 'fsa', date: '2026-12-29' }] })];
    const seed = [hotel({ id: 'seed:1', name: 'Гостиница Космос', city: 'Москва', operator: 'Cosmos' })];
    expect(mergeLists(reg, seed)).toHaveLength(1);
  });
});

describe('filterByRooms / sortByRooms', () => {
  it('фильтр воронки', () => {
    const list = [
      hotel({ id: '1', name: 'A', rooms: 50 }),
      hotel({ id: '2', name: 'B', rooms: 100 }),
      hotel({ id: '3', name: 'C', rooms: 131 }),
    ];
    expect(filterByRooms(list, 100)).toHaveLength(2);
    expect(filterByRooms(list, 131)).toHaveLength(1);
  });

  it('сортировка по номерам DESC', () => {
    const list = [
      hotel({ id: '1', name: 'A', rooms: 100 }),
      hotel({ id: '2', name: 'B', rooms: 500 }),
    ];
    expect(sortByRooms(list).map((h) => h.id)).toEqual(['2', '1']);
  });
});
