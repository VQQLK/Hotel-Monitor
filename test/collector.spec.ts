import { describe, it, expect } from 'vitest';
import { parseSeedYaml, seedToHotels } from '../src/providers/seed';

describe('seed provider', () => {
  const sample = `
meta:
  compiled_at: "2026-12-29"
  note: "тестовый набор"
hotels:
  - name: "Гостиница «Космос»"
    city: "Москва"
    region: "Москва"
    rooms: 1777
    category: "3★"
    type: "Гостиница"
    operator: "Cosmos Hotel Group"
    status: "verified"
    sources:
      - { url: "https://example.com/cosmos", date: "2026-12-29", note: "пример" }
  - name: "Отель без источника"
    city: "Сочи"
    rooms: 500
`;

  it('парсит YAML и возвращает массив hotels', () => {
    const seed = parseSeedYaml(sample);
    expect(seed.hotels).toHaveLength(2);
    expect(seed.meta.compiled_at).toBe('2026-12-29');
  });

  it('конвертирует в модель Hotel с провенансом', () => {
    const hotels = seedToHotels(parseSeedYaml(sample));
    expect(hotels).toHaveLength(2);
    expect(hotels[0].id).toContain('seed:moskva');
    expect(hotels[0].rooms).toBe(1777);
    expect(hotels[0].operator).toBe('Cosmos Hotel Group');
    expect(hotels[0].sources[0].provider).toBe('seed');
    expect(hotels[0].sources[0].url).toBe('https://example.com/cosmos');
  });

  it('запись без URL получает placeholder-источник (правило достоверности)', () => {
    const hotels = seedToHotels(parseSeedYaml(sample));
    expect(hotels[1].sources).toHaveLength(1);
    expect(hotels[1].sources[0].note).toContain('кураторский');
  });

  it('бросает ошибку на битой структуре', () => {
    expect(() => parseSeedYaml('hotels: 42')).toThrow();
    expect(() => parseSeedYaml('')).toThrow();
  });
});
