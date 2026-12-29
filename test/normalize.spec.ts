import { describe, it, expect } from 'vitest';
import { slugify, matchKey, todayIso } from '../src/core/normalize';

describe('slugify', () => {
  it('транслитерирует кириллицу', () => {
    expect(slugify('Нижний Новгород')).toBe('nizhniy_novgorod');
  });

  it('убирает пунктуацию и повторные подчёркивания', () => {
    expect(slugify('Сочи (вкл. Адлер)')).toBe('sochi_vkl_adler');
  });

  it('пустая строка', () => {
    expect(slugify('')).toBe('');
  });
});

describe('matchKey', () => {
  it('совпадают записи с типовыми словами и кавычками', () => {
    const a = matchKey('Отель «Бархатные сезоны — Русский дом»', 'Сочи');
    const b = matchKey('Бархатные сезоны - Русский дом', 'Сочи');
    expect(a).toBe(b);
  });

  it('разные города дают разные ключи', () => {
    expect(matchKey('Космос', 'Москва')).not.toBe(matchKey('Космос', 'Пенза'));
  });

  it('игнорирует слова-типы (отель, гостиница, санаторий)', () => {
    expect(matchKey('Гостиница Космос', 'Москва')).toBe(matchKey('Космос', 'Москва'));
  });
});

describe('todayIso', () => {
  it('форматирует дату ISO', () => {
    expect(todayIso(new Date('2026-12-29T10:00:00Z'))).toBe('2026-12-29');
  });
});
