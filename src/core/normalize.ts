/**
 * Нормализация названий, slug'и и ключи сопоставления.
 * Чистые функции — покрываются тестами (test/normalize.spec.ts).
 */

const TRANSLIT: Record<string, string> = {
  а: 'a', б: 'b', в: 'v', г: 'g', д: 'd', е: 'e', ё: 'e', ж: 'zh', з: 'z',
  и: 'i', й: 'y', к: 'k', л: 'l', м: 'm', н: 'n', о: 'o', п: 'p', р: 'r',
  с: 's', т: 't', у: 'u', ф: 'f', х: 'h', ц: 'c', ч: 'ch', ш: 'sh', щ: 'sch',
  ъ: '', ы: 'y', ь: '', э: 'e', ю: 'yu', я: 'ya',
};

/** Транслитерация + slug: "Нижний Новгород" -> "nizhniy_novgorod" */
export function slugify(input: string): string {
  const lowered = input.toLowerCase().trim();
  let out = '';
  for (const ch of lowered) {
    if (TRANSLIT[ch] !== undefined) out += TRANSLIT[ch];
    else if (/[a-z0-9]/.test(ch)) out += ch;
    else if (/[\s\-—–,.:;()/«»"'’]/.test(ch)) out += '_';
  }
  return out.replace(/_+/g, '_').replace(/^_+|_+$/g, '').slice(0, 80);
}

const TYPE_WORDS = new Set([
  'otel', 'gostinica', 'gostinitsa', 'gostevoy', 'dom', 'sanatoriy', 'sanatorium',
  'kurort', 'resort', 'hotel', 'spa', 'family', 'glavnyy', 'glavny',
  'kompleks', 'grand', 'park', 'kongress', 'congress', 'apart',
]);

/**
 * Ключ сопоставления: нормализованное название + город.
 * Убирает типовые слова и пунктуацию, чтобы «Отель «Бархатные сезоны — Русский дом»»
 * и «Бархатные сезоны — Русский дом» совпали.
 */
export function matchKey(name: string, city?: string | null): string {
  const translit = (s: string) => {
    let out = '';
    for (const ch of s.toLowerCase()) out += TRANSLIT[ch] ?? ch;
    return out;
  };
  const words = translit(name).replace(/[^a-z0-9\s]/g, ' ').split(/\s+/).filter(Boolean);
  const meaningful = words.filter((w) => w.length > 1 && !TYPE_WORDS.has(w));
  // «Парк Отель» и «Гранд Отель» состоят из типовых слов — тогда берём название целиком
  const norm = (meaningful.length ? meaningful : words).join(' ');
  // всё до скобки/запятой: «Сочи (пгт Сириус)» -> sochi, «Нижний Новгород» -> nizhniynovgorod
  const cityPart = city ? translit(city.split(/[(,]/)[0]).replace(/[^a-z0-9]/g, '') : '';
  return `${norm}|${cityPart}`;
}

const FEDERAL_CITIES = ['Москва', 'Санкт-Петербург', 'Севастополь'];
const titleCase = (s: string) => (s === s.toUpperCase() ? s.toLowerCase().replace(/(^|[ -])([а-яё])/g, (_m, a, b) => a + b.toUpperCase()) : s);

/** Город по региону и адресу реестра. Если не распознан — null (не угадываем). */
export function cityFromAddress(address?: string | null, region?: string | null): string | null {
  const text = address ?? '';
  for (const c of FEDERAL_CITIES) if (region === c || region === `г. ${c}`) return c;
  // Сириус — отдельная федеральная территория; в охвате проекта считается вместе с Сочи
  if (region === 'Федеральная территория Сириус' || /ф\.т\.\s*Сириус/.test(text)) return 'Сочи';
  for (const c of FEDERAL_CITIES) {
    if (new RegExp(`(?:^|[,;]\\s*)(?:\\d{6},?\\s+)?(?:г\\.\\s*|г\\s+|город\\s+)?${c}(?:\\s+город)?\\s*(?=[,;.]|$)`, 'i').test(text)) return c;
  }
  const direct = text.match(/(?<![а-яё.-])(?:город-курорт\s+|город\s+|г\.\s*|г\s+)([а-яё]+(?:[ -][а-яё]+)*?)(?=\s*(?:[,;]|$))/i);
  if (direct && /^[А-ЯЁ]/.test(direct[1])) return titleCase(direct[1]);
  const okrug = text.match(/г\.о\.\s+([А-ЯЁ][а-яё-]+)(?=\s*(?:[,;]|$))/);
  if (!okrug) return null;
  if (okrug[1] === 'Владивостокский') return 'Владивосток';
  return /(ский|ской)$/.test(okrug[1]) ? null : okrug[1];
}

/** Текущая дата в ISO (YYYY-MM-DD), безопасно для тестов через параметр. */
export function todayIso(now: Date = new Date()): string {
  return now.toISOString().slice(0, 10);
}
