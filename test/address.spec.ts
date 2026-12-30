import { describe, it, expect } from 'vitest';
import { cityFromAddress } from '../src/core/normalize';
import { applySeedMatches } from '../src/core/matches';
import type { Hotel } from '../src/core/types';

describe('город из настоящих адресов реестра', () => {
  it.each([
    ['354340, Краснодарский Край, ф.т. Сириус, пгт. Сириус, ул Голубая', null, 'Сочи'],
    ['354392, Краснодарский Край, г.о. город-курорт Сочи, с Эстосадок, ул Горная карусель', null, 'Сочи'],
    ['105613, Москва Город, вн.тер.г. муниципальный округ Измайлово', null, 'Москва'],
    ['Российская Федерация 105613, Москва, Измайловское шоссе д. 71', null, 'Москва'],
    ['г Москва, проспект Мира, дом 150', null, 'Москва'],
    ['192102, Санкт-Петербург Город, вн.тер.г. округ Волковское', 'г. Санкт-Петербург', 'Санкт-Петербург'],
    ['РФ, Республика Крым, г.о. Ялта, ул. Дражинского', null, 'Ялта'],
    ['Татарстан Республика, м.р-н Елабужский, г.п. город Елабуга, тер. ОЭЗ Алабуга', null, 'Елабуга'],
    ['МОСКОВСКАЯ ОБЛАСТЬ, ГОРОД ХИМКИ, МЕЖДУНАРОДНОЕ ШОССЕ', null, 'Химки'],
    ['690922, Приморский Край, г.о. Владивостокский, остров Русский, п Аякс', null, 'Владивосток'],
    ['353456, Краснодарский Край, м.о. город-курорт Анапа, г Анапа, пр-кт Пионерский', null, 'Анапа'],
    ['Нижегородская область, г. Нижний Новгород, ул. Заломова', null, 'Нижний Новгород'],
    ['Ленинградская область, р-н Кингисеппский, территория комплекса', null, null],
    ['Московская Область, г.о. Мытищи, с Марфино', null, 'Мытищи'],
  ])('%s', (address, region, city) => {
    expect(cityFromAddress(address, region)).toBe(city);
  });
});

describe('соответствия seed и реестра', () => {
  const h = (id: string, name: string, operator: string | null = null): Hotel => ({
    id, name, city: null, citySlug: null, region: null, address: null, rooms: 100, hotelType: null,
    category: null, status: null, ownerName: null, ownerInn: null, ownerOgrn: null, operator,
    registerRecord: null, registerRecordDate: null, sources: [{ provider: id.split(':')[0], date: '2026-12-30' }],
    firstSeenAt: '2026-12-30', updatedAt: '2026-12-30',
  });
  const match = [{ seed: 'Комплекс', fsa: ['a', 'b'] }];

  it('убирает запись seed и переносит оператора на корпуса', () => {
    const r = applySeedMatches([h('seed:x', 'Комплекс', 'УК'), h('fsa:a', 'Корпус A'), h('fsa:b', 'Корпус B')], match);
    expect(r.map((x) => x.id)).toEqual(['fsa:a', 'fsa:b']);
    expect(r[0].operator).toBe('УК');
  });
  it('оставляет seed, если части объектов в реестре нет', () => {
    expect(applySeedMatches([h('seed:x', 'Комплекс'), h('fsa:a', 'Корпус A')], match)).toHaveLength(2);
  });
});
