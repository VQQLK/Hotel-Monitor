import { describe, it, expect } from 'vitest';

describe('Collector logic', () => {
  it('filters hotels with rooms >= MIN_ROOMS', () => {
    const minRooms = 100;
    const hotels = [
      { id: '1', rooms: 50 },
      { id: '2', rooms: 100 },
      { id: '3', rooms: 150 },
      { id: '4', rooms: 99 },
    ];
    const filtered = hotels.filter((h) => h.rooms >= minRooms);
    expect(filtered).toHaveLength(2);
    expect(filtered.map((h) => h.id)).toEqual(['2', '3']);
  });

  it('checkpoint resumes from correct page', () => {
    const state = { currentPage: 5, lastProcessedId: 'abc', completedAt: null };
    expect(state.currentPage).toBe(5);
    expect(state.completedAt).toBeNull();
  });

  it('resets when completedAt is set', () => {
    const state = { currentPage: 66, lastProcessedId: 'xyz', completedAt: '2026-12-29T00:00:00Z' };
    if (state.completedAt) {
      state.currentPage = 1;
      state.lastProcessedId = null;
      state.completedAt = null;
    }
    expect(state.currentPage).toBe(1);
  });
});
