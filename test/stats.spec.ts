import { describe, it, expect } from 'vitest';
import { buildStats, diffSnapshots } from '../src/core/stats';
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

describe('buildStats', () => {
  const list = [
    hotel({ id: '1', name: 'A', city: 'Сочи', region: 'Краснодарский край', rooms: 1000, operator: 'Сеть 1', category: '4★' }),
    hotel({ id: '2', name: 'B', city: 'Сочи', region: 'Краснодарский край', rooms: 500, operator: 'Сеть 1', category: '3★' }),
    hotel({ id: '3', name: 'C', city: 'Москва', region: 'Москва', rooms: 1777, operator: null, category: '3★' }),
  ];

  it('считает totals и медиану', () => {
    const s = buildStats(list, 30);
    expect(s.totalHotels).toBe(3);
    expect(s.totalRooms).toBe(3277);
    expect(s.medianRooms).toBe(1000);
  });

  it('агрегирует по городам и сетям', () => {
    const s = buildStats(list, 30);
    // сортировка по суммарному номерному фонду DESC
    expect(s.byCityTop[0].name).toBe('Москва');
    expect(s.byCityTop[0].rooms).toBe(1777);
    expect(s.byCityTop[1].name).toBe('Сочи');
    expect(s.byCityTop[1].rooms).toBe(1500);
    expect(s.byOperatorTop[0].name).toBe('Сеть 1');
    expect(s.byOperatorTop[0].rooms).toBe(1500);
  });

  it('топ-30 отсортирован по номерам', () => {
    const s = buildStats(list, 30);
    expect(s.top30.map((h) => h.rooms)).toEqual([1777, 1000, 500]);
  });
});

describe('diffSnapshots', () => {
  it('находит добавленные, удалённые и изменившие фонд', () => {
    const old = [
      hotel({ id: '1', name: 'A', city: 'Сочи', rooms: 1000 }),
      hotel({ id: '2', name: 'B', city: 'Сочи', rooms: 500 }),
    ];
    const next = [
      hotel({ id: '1', name: 'A', city: 'Сочи', rooms: 1200 }),
      hotel({ id: '3', name: 'C', city: 'Москва', rooms: 300 }),
    ];
    const d = diffSnapshots(old, next);
    expect(d.added.map((h) => h.id)).toEqual(['3']);
    expect(d.removed.map((h) => h.id)).toEqual(['2']);
    expect(d.roomsChanged).toEqual([{ name: 'A', city: 'Сочи', from: 1000, to: 1200 }]);
  });
});
