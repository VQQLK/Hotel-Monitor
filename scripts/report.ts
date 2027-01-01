/**
 * Генератор отчёта: обновляет README.md между маркерами
 * <!-- REPORT:START --> и <!-- REPORT:END --> и создаёт SVG-визуализации
 * в assets/ (KPI-панель, топ-30, города, сети).
 *
 *   npx tsx scripts/report.ts
 */
import { analyticsSection } from './report-analytics';
import { SEGMENTS, bySegment } from '../src/core/segments';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';
import { parse as parseYaml } from 'yaml';
import type { Hotel, ReportStats, CollectRunStats } from '../src/core/types';
import { buildStats } from '../src/core/stats';

const ROOT = resolve(dirname(fileURLToPath(import.meta.url)), '..');
const DATA_DIR = resolve(ROOT, process.env.HM_DATA_DIR ?? 'data');
const HOTELS_PATH = resolve(DATA_DIR, 'hotels.json');
const RUN_PATH = resolve(DATA_DIR, 'last-run.json');
const README_PATH = resolve(ROOT, 'README.md');
const ASSETS_DIR = resolve(ROOT, 'assets');

interface Snapshot {
  updatedAt: string;
  hotels: Hotel[];
}

function fmt(n: number | null | undefined): string {
  if (n === null || n === undefined) return '—';
  return n.toLocaleString('ru-RU').replace(/\u00a0/g, ' ');
}

function esc(s: string): string {
  return s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
}

// ---------- SVG ----------

const C = {
  bg: '#0d1117',
  card: '#161b22',
  border: '#30363d',
  text: '#e6edf3',
  subtext: '#8b949e',
  accent: '#1f6feb',
  accent2: '#3fb27f',
  accent3: '#d29922',
  barFrom: '#1f6feb',
  barTo: '#3fb27f',
};

/** KPI-панель: 4 карточки с ключевыми показателями. */
function svgKpi(stats: ReportStats): string {
  const cards = [
    { label: 'Отелей в мониторинге', value: fmt(stats.totalHotels), color: C.accent },
    { label: 'Номерной фонд, всего', value: fmt(stats.totalRooms), color: C.accent2 },
    { label: 'Городов присутствия', value: fmt(stats.citiesCovered), color: C.accent3 },
    { label: 'Медианный фонд', value: fmt(stats.medianRooms), color: C.accent },
  ];
  const W = 740, H = 116, CARD_W = 176, GAP = 12, X0 = 4, Y0 = 4, CARD_H = 108;
  const parts: string[] = [];
  cards.forEach((c, i) => {
    const x = X0 + i * (CARD_W + GAP);
    parts.push(`
  <rect x="${x}" y="${Y0}" width="${CARD_W}" height="${CARD_H}" rx="10" fill="${C.card}" stroke="${C.border}"/>
  <rect x="${x}" y="${Y0}" width="4" height="${CARD_H}" rx="2" fill="${c.color}"/>
  <text x="${x + 16}" y="${Y0 + 30}" font-family="sans-serif" font-size="12" fill="${C.subtext}">${esc(c.label)}</text>
  <text x="${x + 16}" y="${Y0 + 66}" font-family="sans-serif" font-size="26" font-weight="700" fill="${C.text}">${esc(c.value)}</text>`);
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<rect width="${W}" height="${H}" rx="12" fill="${C.bg}"/>${parts.join('\n')}
</svg>\n`;
}

/** Горизонтальный бар-чарт топ-N отелей по номерному фонду. */
function svgTopChart(stats: ReportStats, topN = 30): string {
  const rows = stats.top30.slice(0, topN);
  const maxRooms = Math.max(...rows.map((r) => r.rooms ?? 0), 1);
  const rowH = 26, W = 760, labelW = 390, barMax = 190, topPad = 34, bottomPad = 14;
  const H = topPad + rows.length * rowH + bottomPad;
  const parts: string[] = [];
  rows.forEach((h, i) => {
    const y = topPad + i * rowH;
    const w = Math.max(4, Math.round(((h.rooms ?? 0) / maxRooms) * barMax));
    const city = (h.city ?? h.region ?? '').length > 18 ? (h.city ?? h.region ?? '').slice(0, 17) + '…' : (h.city ?? h.region ?? '');
    parts.push(`
  <text x="10" y="${y + 15}" font-family="sans-serif" font-size="11.5" fill="${C.text}">${i + 1}. ${esc(h.name.length > 44 ? h.name.slice(0, 43) + '…' : h.name)}</text>
  <text x="${labelW + w + 10}" y="${y + 15}" font-family="sans-serif" font-size="11.5" font-weight="600" fill="${C.subtext}">${fmt(h.rooms)}</text>
  <rect x="${labelW}" y="${y + 4}" width="${w}" height="15" rx="4" fill="url(#grad)"/>
  <text x="${W - 12}" y="${y + 15}" text-anchor="end" font-family="sans-serif" font-size="10.5" fill="${C.subtext}">${esc(city)}</text>`);
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<defs><linearGradient id="grad" x1="0" y1="0" x2="1" y2="0"><stop offset="0" stop-color="${C.barFrom}"/><stop offset="1" stop-color="${C.barTo}"/></linearGradient></defs>
<rect width="${W}" height="${H}" rx="12" fill="${C.bg}"/>
<text x="14" y="22" font-family="sans-serif" font-size="14" font-weight="700" fill="${C.text}">Топ-${Math.min(topN, rows.length)} отелей 3–5★ по номерному фонду</text>${parts.join('\n')}
</svg>\n`;
}

/** Столбчатая диаграмма: отели по городам. */
function svgByCity(stats: ReportStats, topN = 14): string {
  const rows = stats.byCityTop.slice(0, topN);
  const maxRooms = Math.max(...rows.map((r) => r.rooms), 1);
  const rowH = 26, W = 760, labelW = 150, barMax = 380;
  const H = 34 + rows.length * rowH + 14;
  const parts: string[] = [];
  rows.forEach((r, i) => {
    const y = 34 + i * rowH;
    const w = Math.max(4, Math.round((r.rooms / maxRooms) * barMax));
    parts.push(`
  <text x="10" y="${y + 15}" font-family="sans-serif" font-size="12" fill="${C.text}">${esc(r.name)}</text>
  <rect x="${labelW}" y="${y + 4}" width="${w}" height="15" rx="4" fill="${C.accent}"/>
  <text x="${labelW + w + 10}" y="${y + 15}" font-family="sans-serif" font-size="11.5" fill="${C.subtext}">${fmt(r.rooms)} номеров · ${r.hotels} отел. · медиана ${fmt(Math.round(r.rooms / Math.max(r.hotels, 1)))}</text>`);
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<rect width="${W}" height="${H}" rx="12" fill="${C.bg}"/>
<text x="14" y="22" font-family="sans-serif" font-size="14" font-weight="700" fill="${C.text}">Номерной фонд по городам (топ-${rows.length})</text>${parts.join('\n')}
</svg>\n`;
}

/** Диаграмма сетей/операторов. */
function svgByOperator(stats: ReportStats): string {
  const rows = stats.byOperatorTop.filter((r) => r.name && r.name !== 'null').slice(0, 10);
  const maxRooms = Math.max(...rows.map((r) => r.rooms), 1);
  const rowH = 26, W = 760, labelW = 250, barMax = 320;
  const H = 34 + rows.length * rowH + 14;
  const parts: string[] = [];
  rows.forEach((r, i) => {
    const y = 34 + i * rowH;
    const w = Math.max(4, Math.round((r.rooms / maxRooms) * barMax));
    parts.push(`
  <text x="10" y="${y + 15}" font-family="sans-serif" font-size="12" fill="${C.text}">${esc(r.name.length > 30 ? r.name.slice(0, 29) + '…' : r.name)}</text>
  <rect x="${labelW}" y="${y + 4}" width="${w}" height="15" rx="4" fill="${C.accent2}"/>
  <text x="${labelW + w + 10}" y="${y + 15}" font-family="sans-serif" font-size="11.5" fill="${C.subtext}">${fmt(r.rooms)} номеров · ${r.hotels} отел.</text>`);
  });
  return `<svg xmlns="http://www.w3.org/2000/svg" width="${W}" height="${H}" viewBox="0 0 ${W} ${H}">
<rect width="${W}" height="${H}" rx="12" fill="${C.bg}"/>
<text x="14" y="22" font-family="sans-serif" font-size="14" font-weight="700" fill="${C.text}">Операторы / сети: номерной фонд под управлением</text>${parts.join('\n')}
</svg>\n`;
}

// ---------- Категории ----------

function segmentSection(stats: ReportStats, hotels: Hotel[]): string {
  const groups = bySegment(hotels);
  const total = hotels.reduce((n, h) => n + (h.rooms ?? 0), 0);
  const rows = SEGMENTS.map(({ key, label }) => {
    const list = groups[key];
    const rooms = list.reduce((n, h) => n + (h.rooms ?? 0), 0);
    return `| ${label} | ${fmt(list.length)} | ${fmt(rooms)} | ${total ? ((rooms / total) * 100).toFixed(1) : '0.0'}% | [CSV](data/segments/${key}.csv) |`;
  });
  const details = SEGMENTS.filter((x) => x.key !== 'stars345').map(
    ({ key, label }) => `<details><summary><b>${label}: топ-30 по номерному фонду</b></summary>\n\n${top30Table({ ...stats, top30: groups[key].slice(0, 30) })}\n\n</details>`,
  );
  return `| Категория | Объекты | Номера | Доля номеров | Полный список |
|---|---:|---:|---:|---|
${rows.join('\n')}
| **Всего** | **${fmt(hotels.length)}** | **${fmt(total)}** | 100% | |

Звёзды — по полю «категория» реестра (или seed-файла), кампусы, общежития и хостелы — по названию и списку в src/core/segments.ts (даже при наличии звёзд); апартаменты — по названию (даже при наличии звёзд); остальное — «другие». Выборка: объекты с фондом 100+ номеров; из реестра запрашивается только тип «Гостиница».

${details.join('\n\n')}
`;
}

/** Полные списки по категориям (CSV с BOM для Excel). */
function writeSegmentCsv(hotels: Hotel[]): void {
  const dir = resolve(dirname(HOTELS_PATH), 'segments');
  mkdirSync(dir, { recursive: true });
  const q = (v: unknown) => `"${String(v ?? '').replace(/"/g, '""')}"`;
  const groups = bySegment(hotels);
  for (const { key } of SEGMENTS) {
    const rows = groups[key].map((h) => [h.id, h.name, h.city, h.region, h.rooms, h.category, h.operator, h.ownerName, h.ownerInn].map(q).join(','));
    writeFileSync(resolve(dir, `${key}.csv`), '\uFEFF' + ['id,name,city,region,rooms,category,operator,owner_name,owner_inn', ...rows].join('\n') + '\n', 'utf-8');
  }
}

// ---------- Markdown ----------

/** Уровень подтверждения факта: реестр > 2+ источника (verified) > 1 источник (reported). */
function confidence(h: Hotel): string {
  if (h.sources.some((s) => s.provider === 'fsa')) return 'реестр';
  return h.status === 'verified' || h.status === 'reported' ? h.status : '—';
}

/** Кликабельные ссылки на первоисточники строки. */
function sourceLinks(h: Hotel): string {
  const urls = [...new Set(h.sources.map((s) => s.url).filter((u): u is string => Boolean(u)))];
  const safe = (u: string) => u.replace(/ /g, '%20').replace(/\(/g, '%28').replace(/\)/g, '%29').replace(/\|/g, '%7C');
  return urls.map((u, i) => `[${i + 1}](${safe(u)})`).join(' ') || '—';
}

function qualitySection(hotels: Hotel[]): string {
  const total = hotels.reduce((n, h) => n + (h.rooms ?? 0), 0);
  const groups = new Map<string, { hotels: number; rooms: number }>();
  for (const h of hotels) {
    const g = groups.get(confidence(h)) ?? { hotels: 0, rooms: 0 };
    g.hotels++;
    g.rooms += h.rooms ?? 0;
    groups.set(confidence(h), g);
  }
  const rows = [...groups].map(([k, g]) => `| ${k} | ${g.hotels} | ${fmt(g.rooms)} | ${total ? ((g.rooms / total) * 100).toFixed(1) : '0.0'}% |`);
  return `| Уровень подтверждения | Отели | Номера | Доля номеров |
|---|---:|---:|---:|
${rows.join('\n')}

\`реестр\` — Единый реестр классификации; \`verified\` — 2+ источника по правилу seed-файла (не обязательно первичные); \`reported\` — 1 источник. Расхождения и исключения описаны в [data/seed/hotels.yaml](data/seed/hotels.yaml).
`;
}

function bar(rooms: number | null, max: number, width = 12): string {
  if (!rooms) return '—';
  const filled = Math.max(1, Math.round((rooms / max) * width));
  return '`' + '█'.repeat(filled).padEnd(width, '░') + '`';
}

function top30Table(stats: ReportStats): string {
  const maxRooms = Math.max(...stats.top30.map((h) => h.rooms ?? 0), 1);
  const head = `| № | Отель | Город / регион | Номерной фонд | Кат. | Оператор / УК | Достоверность | Источники |
|---:|---|---|---|---|---|---|---|`;
  const rows = stats.top30.map((h, i) => {
    const op = h.operator ?? (h.ownerName && h.ownerName.length < 60 ? h.ownerName : '—');
    return `| ${i + 1} | **${esc(h.name)}** | ${esc(h.city ?? h.region ?? '—')} | \`${fmt(h.rooms)}\` ${bar(h.rooms, maxRooms)} | ${esc(h.category ?? '—')} | ${esc(op)} | ${confidence(h)} | ${sourceLinks(h)} |`;
  });
  return [head, ...rows].join('\n');
}

function cityTable(stats: ReportStats): string {
  const head = `| Город | Отели ≥ порога | Номерной фонд | Средний фонд |
|---|---:|---:|---:|`;
  const rows = stats.byCityTop.map((r) =>
    `| ${esc(r.name)} | ${r.hotels} | \`${fmt(r.rooms)}\` | ${fmt(Math.round(r.rooms / Math.max(r.hotels, 1)))} |`,
  );
  return [head, ...rows].join('\n');
}

function operatorTable(stats: ReportStats): string {
  const head = `| Оператор / сеть | Отели | Номерной фонд |
|---|---:|---:|`;
  const rows = stats.byOperatorTop
    .filter((r) => r.name && r.name !== 'null')
    .map((r) => `| ${esc(r.name)} | ${r.hotels} | \`${fmt(r.rooms)}\` |`);
  return [head, ...rows].join('\n');
}

function runSection(run: CollectRunStats | null): string {
  if (!run) return '_Прогон сборщика ещё не выполнялся._\n';
  const prov = run.providers
    .map((p) => `| ${p.provider} | ${p.ok ? '✅' : '⚠️'} | ${p.hotels} | ${p.error ? esc(p.error) : '—'} |`)
    .join('\n');
  const diff = run.diff;
  const changed = [
    diff.added ? `добавлено ${diff.added}` : null,
    diff.removed ? `выбыло ${diff.removed}` : null,
    diff.roomsChanged ? `изменили фонд ${diff.roomsChanged}` : null,
  ].filter(Boolean).join(' · ') || 'без изменений';
  return `| Провайдер | Статус | Отелей | Примечание |
|---|---|---:|---|
${prov}

**Прогон:** ${run.finishedAt.slice(0, 16).replace('T', ' ')} UTC · ${changed}.`;
}

function coverageSection(stats: ReportStats): string {
  // Города проекта из config/cities.yaml + покрытие данными
  let cities: Array<{ name: string }> = [];
  try {
    const yamlPath = resolve(ROOT, 'config/cities.yaml');
    if (existsSync(yamlPath)) {
      const cfg = parseYaml(readFileSync(yamlPath, 'utf-8')) as { cities: Array<{ name: string }> };
      cities = cfg.cities ?? [];
    }
  } catch { /* coverage опционален */ }
  if (!cities.length) return '';
  // полная агрегация по всем городам датасета (не только топ)
  const fullAgg = new Map<string, { hotels: number; rooms: number }>();
  try {
    const snap = JSON.parse(readFileSync(HOTELS_PATH, 'utf-8')) as Snapshot;
    for (const h of snap.hotels) {
      if (!h.city) continue;
      const cur = fullAgg.get(h.city) ?? { hotels: 0, rooms: 0 };
      cur.hotels++; cur.rooms += h.rooms ?? 0;
      fullAgg.set(h.city, cur);
    }
  } catch { /* ignore */ }
  // Префиксное сопоставление: «Сочи (пгт Сириус)» покрывает город проекта «Сочи».
  // Суффикс после названия города должен начинаться с разделителя (пробел/скобка),
  // чтобы «Кировск» не засчитался за «Киров». Суммируются ВСЕ совпавшие
  // варианты города (Сочи, Сочи (пгт Сириус), Сочи (пос. Дагомыс)…).
  const cityNames = [...fullAgg.keys()];
  const findCoverage = (project: string): { hotels: number; rooms: number } | null => {
    let hotels = 0, rooms = 0, matched = false;
    for (const ds of cityNames) {
      if (ds === project || (ds.startsWith(project) && /^[\s(/\-—–]/.test(ds.slice(project.length)))) {
        const a = fullAgg.get(ds)!;
        hotels += a.hotels; rooms += a.rooms; matched = true;
      }
    }
    return matched ? { hotels, rooms } : null;
  };
  const chips = cities.map((c) => {
    const a = findCoverage(c.name);
    return a ? `✅ ${esc(c.name)} (${a.hotels})` : `⬜ ${esc(c.name)}`;
  });
  const covered = cities.filter((c) => findCoverage(c.name) !== null).length;
  return `_${covered} из ${cities.length} городов списка заказчика имеют отели в текущем снимке данных._

${chips.join(' · ')}
`;
}

function generateReport(stats: ReportStats, run: CollectRunStats | null, hotels: Hotel[]): string {
  const parts: string[] = [];
  parts.push(`## 📊 Показатели мониторинга

_Снимок от **${stats.updatedAt}** · отелей с фондом 131+: ${fmt(hotels.filter((h) => (h.rooms ?? 0) >= 131).length)} из ${fmt(hotels.length)}. Это не полный рынок: в снимке только перечисленные объекты_

<p align="center"><img src="assets/stats.svg" alt="KPI" width="740"></p>

`);
  parts.push(`### 🏆 Топ-30 отелей 3–5 звёзд по номерному фонду

<p align="center"><img src="assets/top30.svg" alt="Топ-30" width="760"></p>

${top30Table(stats)}

> Ссылки в колонке «Источники» ведут на страницы, указанные как источник в data/seed/hotels.yaml.
`);
  parts.push(`### 🗂 Категории объектов размещения\n\n${segmentSection(stats, hotels)}\n`);
  parts.push(analyticsSection(hotels, ROOT, dirname(HOTELS_PATH)));
  if (stats.byCityTop.length) {
    parts.push(`### 🏙 География: города и фонды

<p align="center"><img src="assets/by-city.svg" alt="По городам" width="760"></p>

${cityTable(stats)}

`);
  }
  if (stats.byOperatorTop.some((r) => r.name && r.name !== 'null')) {
    parts.push(`### 🏢 Операторы и сети

<p align="center"><img src="assets/by-operator.svg" alt="По сетям" width="760"></p>

${operatorTable(stats)}

`);
  }
  parts.push(`### 🔎 Качество данных\n\n${qualitySection(hotels)}\n`);
  parts.push(`### 🗺 Покрытие городов проекта\n\n${coverageSection(stats)}\n`);
  parts.push(`### ⚙️ Последний сбор данных\n\n${runSection(run)}\n`);
  return parts.join('\n');
}

function main(): void {
  if (!existsSync(HOTELS_PATH)) {
    console.error('Нет data/hotels.json — сначала запустите scripts/collect.ts');
    process.exit(1);
  }
  const snap = JSON.parse(readFileSync(HOTELS_PATH, 'utf-8')) as Snapshot;
  const run: CollectRunStats | null = existsSync(RUN_PATH)
    ? (JSON.parse(readFileSync(RUN_PATH, 'utf-8')) as CollectRunStats)
    : null;
  const stats = buildStats(snap.hotels, 30);
  stats.top30 = bySegment(snap.hotels).stars345.slice(0, 30); // главный рейтинг — только 3–5★
  writeSegmentCsv(snap.hotels);

  mkdirSync(ASSETS_DIR, { recursive: true });
  writeFileSync(resolve(ASSETS_DIR, 'stats.svg'), svgKpi(stats), 'utf-8');
  writeFileSync(resolve(ASSETS_DIR, 'top30.svg'), svgTopChart(stats, 30), 'utf-8');
  writeFileSync(resolve(ASSETS_DIR, 'by-city.svg'), svgByCity(stats), 'utf-8');
  writeFileSync(resolve(ASSETS_DIR, 'by-operator.svg'), svgByOperator(stats), 'utf-8');

  stats.updatedAt = snap.updatedAt.slice(0, 10); // дата данных, а не дата генерации
  const reportMd = generateReport(stats, run, snap.hotels);
  const readme = readFileSync(README_PATH, 'utf-8');
  const START = '<!-- REPORT:START -->';
  const END = '<!-- REPORT:END -->';
  let next: string;
  if (readme.includes(START) && readme.includes(END)) {
    const pre = readme.slice(0, readme.indexOf(START));
    const post = readme.slice(readme.indexOf(END) + END.length);
    next = `${pre}${START}\n${reportMd}${END}${post}`;
  } else {
    next = `${readme}\n${START}\n${reportMd}${END}\n`;
  }
  writeFileSync(README_PATH, next, 'utf-8');
  console.log(`README обновлён: ${stats.totalHotels} отелей, топ-${stats.top30.length}; SVG в assets/`);
}

main();
