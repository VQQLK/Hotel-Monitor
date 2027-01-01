/** Разделы «Целевой рынок», «Операторы», «Портфели», «Насыщенность», «Изменения» + CSV. */
import { existsSync, mkdirSync, readFileSync, readdirSync, writeFileSync } from 'node:fs';
import { resolve } from 'node:path';
import { parse as parseYaml } from 'yaml';
import { brandInName, cityKey, inPlaces, operatorLists, portfolios, saturation } from '../src/core/analytics';
import { SEGMENTS, bySegment } from '../src/core/segments';
import type { Hotel } from '../src/core/types';

const n = (v: number) => v.toLocaleString('ru-RU');
const md = (v: unknown) => String(v ?? '').replace(/\|/g, '\\|').replace(/\s+/g, ' ').replace(/</g, '&lt;').trim() || '—';
const table = (head: string[], rows: unknown[][]) =>
  [`| ${head.join(' | ')} |`, `|${head.map(() => '---').join('|')}|`, ...rows.map((r) => `| ${r.map(md).join(' | ')} |`)].join('\n');
const details = (title: string, body: string) => `<details><summary><b>${title}</b></summary>\n\n${body}\n\n</details>`;

function writeCsv(path: string, head: string[], rows: unknown[][]): void {
  const q = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  writeFileSync(path, '\uFEFF' + [head.join(','), ...rows.map((r) => r.map(q).join(','))].join('\n') + '\n', 'utf-8');
}

export function analyticsSection(hotels: Hotel[], root: string, dataDir: string): string {
  const yaml = <T>(file: string) => parseYaml(readFileSync(resolve(root, file), 'utf-8')) as T;
  const { cities } = yaml<{ cities: Array<{ name: string; population: number }> }>('config/cities.yaml');
  const { territories } = yaml<{ territories: Array<{ includes: string[] }> }>('config/territories.yaml');
  const citySet = new Set(cities.map((c) => cityKey(c.name)));
  const resortSet = new Set(territories.flatMap((t) => t.includes.map(cityKey)).filter((p) => !citySet.has(p)));
  mkdirSync(resolve(dataDir, 'target'), { recursive: true });
  mkdirSync(resolve(dataDir, 'analytics'), { recursive: true });
  const out: string[] = [];

  // 1. Целевой рынок
  const inCity = bySegment(hotels.filter((h) => (h.rooms ?? 0) >= 131 && inPlaces(h, citySet)));
  const inResort = bySegment(hotels.filter((h) => (h.rooms ?? 0) >= 131 && inPlaces(h, resortSet)));
  const sum = (l: Hotel[]) => n(l.reduce((a, h) => a + (h.rooms ?? 0), 0));
  out.push(`### 🎯 Целевой рынок: ${cities.length} городов и курортные территории, 131+ номеров\n`);
  out.push(table(['Категория', 'Объектов в городах', 'Номеров в городах', 'Объектов на курортах вне этих городов', 'Номеров там'],
    SEGMENTS.map(({ key, label }) => [label, n(inCity[key].length), sum(inCity[key]), n(inResort[key].length), sum(inResort[key])])));

  // 2. Списки для управляющей компании
  const lists = operatorLists(hotels, citySet);
  const head = ['id', 'name', 'city', 'rooms', 'category', 'operator', 'brand_in_name', 'owner_name', 'owner_inn'];
  for (const l of lists) {
    writeCsv(resolve(dataDir, 'target', `${l.key}.csv`), head,
      l.list.map((h) => [h.id, h.name, h.city, h.rooms, h.category, h.operator, brandInName(h.name), h.ownerName, h.ownerInn]));
  }
  out.push(`\n### 📋 Списки для управляющей компании (отели 3–5★ в ${cities.length} городах)\n`);
  out.push(table(['Список', 'Объектов', 'Номеров'], lists.map((l) => [l.label, n(l.list.length), sum(l.list)])));
  out.push('\n' + lists.map((l) => `[${l.label} (CSV)](data/target/${l.key}.csv)`).join(' · '));
  out.push('\nПустое поле «оператор» не означает, что оператора нет: списки проверяются вручную. «Бренд в названии» — только подсказка.\n');
  for (const l of lists) {
    out.push(details(`${l.label}: крупнейшие 15`, table(['Отель', 'Город', 'Номеров', 'Оператор', 'Бренд в названии', 'Заявитель'],
      l.list.slice(0, 15).map((h) => [h.name, h.city, h.rooms, h.operator, brandInName(h.name), h.ownerName]))) + '\n');
  }

  // 3. Портфели по ИНН
  const pf = portfolios(hotels);
  writeCsv(resolve(dataDir, 'analytics', 'portfolios.csv'), ['inn', 'owner', 'objects', 'rooms', 'cities'], pf.map((p) => [p.inn, p.owner, p.objects, p.rooms, p.cities]));
  out.push(`### 🏢 Портфели заявителей (ИНН с 2+ объектами: ${n(pf.length)})\n`);
  out.push('Заявитель классификации не равен собственнику здания. Кампусы, общежития и хостелы не учитываются. [CSV](data/analytics/portfolios.csv)\n');
  out.push(details('Крупнейшие 20', table(['Заявитель', 'ИНН', 'Объектов', 'Номеров', 'Города'], pf.slice(0, 20).map((p) => [p.owner, p.inn, p.objects, p.rooms, p.cities]))));

  // 4. Насыщенность
  const sat = saturation(hotels, cities);
  writeCsv(resolve(dataDir, 'analytics', 'saturation.csv'), ['city', 'population', 'objects', 'rooms', 'rooms_per_1000'], sat.map((s) => [s.city, s.population, s.objects, s.rooms, s.per1000]));
  out.push(`\n### 🌡 Насыщенность городов крупным предложением\n`);
  out.push('Номера объектов 100+ на 1000 жителей (номера / население × 1000). Это предложение, не спрос; мелкие объекты не учтены. [CSV](data/analytics/saturation.csv)\n');
  out.push(details(`Все ${cities.length} городов`, table(['Город', 'Население', 'Объектов', 'Номеров', 'На 1000 жителей'], sat.map((s) => [s.city, n(s.population), s.objects, n(s.rooms), s.per1000]))));

  // 5. Изменения реестра
  const dir = resolve(dataDir, 'changes');
  const last = existsSync(dir) ? readdirSync(dir).filter((f) => f.endsWith('.csv')).sort().at(-1) : undefined;
  out.push(`\n### 🔔 Изменения реестра\n`);
  if (!last) out.push('Журнал появится после следующего полного сбора реестра.');
  else {
    const count = readFileSync(resolve(dir, last), 'utf-8').trim().split('\n').length - 1;
    out.push(`Последнее сравнение: ${last.replace('.csv', '')}, событий: ${n(count)}. [Открыть CSV](data/changes/${last})`);
  }
  return out.join('\n') + '\n';
}
