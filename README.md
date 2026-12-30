# 🏨 Hotel-Monitor

**Профессиональный инструмент мониторинга гостиниц в РФ.**

Автономно собирает и сводит данные по всем отелям страны: номерной фонд, категории, собственники, операторы/УК, география. Полностью без оплаты: открытые источники + GitHub Actions + опциональный Cloudflare Workers.

[![Автономный сбор](https://github.com/VQQLK/Hotel-Monitor/actions/workflows/monitor.yml/badge.svg)](https://github.com/VQQLK/Hotel-Monitor/actions/workflows/monitor.yml)
![Node](https://img.shields.io/badge/Node-22%2B-1f6feb)
![Воронка](https://img.shields.io/badge/воронка-%E2%89%A5100%20номеров-3fb27f)
![Целевой рынок](https://img.shields.io/badge/целевой%20рынок-%E2%89%A5131%20номеров-d29922)

**Что даёт инвестору:**
- 🎯 **Карта рынка** — где крупный фонд, у кого он и кто им управляет (цели для покупки/управления);
- 🏢 **Мозаика сетей** — фонды операторов (AZIMUT, Cosmos, AMaKS, Mantera…) для стратегии захвата;
- 🗺 **Покрытие 67 городов** + курортные побережья: Чёрное море, Крым, Севастополь, Калининград;
- 📈 **Дайджест изменений** — новые отели, выбытие, изменение фонда, смена собственника;
- 🔎 **Провенанс каждого факта** — значение + источник + дата (правило достоверности).

<!-- REPORT:START -->
## 📊 Показатели мониторинга

_Снимок от **2026-12-29** · отелей с фондом 131+: 33 из 33. Это не полный рынок: в снимке только перечисленные объекты_

<p align="center"><img src="assets/stats.svg" alt="KPI" width="740"></p>


### 🏆 Топ-30 отелей России по номерному фонду

<p align="center"><img src="assets/top30.svg" alt="Топ-30" width="760"></p>

| № | Отель | Город / регион | Номерной фонд | Кат. | Оператор / УК | Достоверность | Источники |
|---:|---|---|---|---|---|---|---|
| 1 | **Город-отель «Бархатные сезоны» — «Русский дом» (Спортивный + Семейный кварталы)** | Сочи (пгт Сириус, Имеретинская низменность) | `3 456` `████████████` | 3★ | Город-отель «Бархатные сезоны» | verified | [1](https://ru.wikipedia.org/wiki/Список_крупнейших_гостиниц_мира) [2](https://bh-s.ru) [3](https://b-h-s.ru) [4](https://buyingbusinesstravel.com.ru/news/oteli/samyy-bolshoy-otel-rossii-nakhoditsya-v-sochi) |
| 2 | **Город-отель «Бархатные сезоны» — «Александровский сад» (апарт-квартал)** | Сочи (пгт Сириус) | `2 908` `██████████░░` | 3★ | Город-отель «Бархатные сезоны» | reported | [1](https://buyingbusinesstravel.com.ru/news/oteli/samyy-bolshoy-otel-rossii-nakhoditsya-v-sochi) [2](https://travel.ru/hotel/russia/adler_sochi/apartamenty_aleksandrovskii_sad) [3](https://aleksandrovskij-sad.ru) |
| 3 | **Гостинично-оздоровительный комплекс «Сочи Парк Отель»** | Сочи (пгт Сириус, Имеретинская низменность) | `2 880` `██████████░░` | 3★ | Mantera Group | verified | [1](https://sochiparkhotel.ru/about) [2](https://mantera.ru/active/hotels/sochi-park-hotel/) [3](https://sochi-park-otel.ru) |
| 4 | **Гостиница «Космос» (Cosmos Москва ВДНХ)** | Москва | `1 777` `██████░░░░░░` | — | Cosmos Hotel Group | verified | [1](https://ru.wikipedia.org/wiki/Космос_%28гостиница,_Москва%29) [2](https://yandex.ru/maps/org/cosmos_moskva_vdnkh_otel/1376154547) [3](https://www.hotelcosmos.ru) |
| 5 | **Курортный комплекс «Marins Ялта-Интурист»** | Ялта | `1 424` `█████░░░░░░░` | 4★ | Marins Hotels | reported | [1](https://ru.wikipedia.org/wiki/Ялта-Интурист) [2](https://101hotels.com/main/cities/yalta/yalta_inturist.html) [3](https://marinshotels.ru/yalta/) |
| 6 | **Город-отель «Бархатные сезоны» — «Екатерининский квартал»** | Сочи (пгт Сириус) | `1 232` `████░░░░░░░░` | 3★ | Город-отель «Бархатные сезоны» | verified | [1](https://ru.wikipedia.org/wiki/Список_крупнейших_гостиниц_мира) [2](https://bh-s.ru) |
| 7 | **Гостиница «Дельта» (Измайлово)** | Москва | `1 229` `████░░░░░░░░` | 4★ | Измайлово Гамма-Дельта | reported | [1](https://ru.wikipedia.org/wiki/Список_крупнейших_гостиниц_мира) [2](https://www.izmailovo.ru) [3](https://ostrovok.ru/hotel/russia/moscow/mid7402133/otel_izmailovo_delta) |
| 8 | **Отель «Cosmos Saint-Petersburg Прибалтийская» (бывш. Park Inn by Radisson)** | Санкт-Петербург | `1 184` `████░░░░░░░░` | 4★ | Cosmos Hotel Group | reported | [1](https://ru.wikipedia.org/wiki/Прибалтийская_%28гостиница%29) |
| 9 | **Гостиница «Салют»** | Москва | `1 091` `████░░░░░░░░` | 4★ | — | verified | [1](https://hotelawards.ru/hotels/otel-salyut) [2](https://www.travelline.ru/blog/kak-upravlyat-prodazhami-otelya-v-1-000-nomerov-keys-gostinitsy-salyut) [3](https://hotelsalut.ru/about) |
| 10 | **Оздоровительный комплекс «Дагомыс»** | Сочи (пос. Дагомыс, Лазаревский район) | `1 003` `███░░░░░░░░░` | 4★ | ФГАУ «Дагомыс» (Управление делами Президента РФ) | verified | [1](https://www.dagomys.ru/hotel) [2](https://hotelawards.ru/hotels/ozdorowitelnyy-kompleks-dagomys) |
| 11 | **Отель «Вега» (Измайлово)** | Москва | `997` `███░░░░░░░░░` | 3★ | ТГК «Измайлово» | reported | [1](https://ru.wikipedia.org/wiki/Список_крупнейших_гостиниц_мира) |
| 12 | **Гостиница «Альфа» (Измайлово)** | Москва | `985` `███░░░░░░░░░` | 4★ | ТГК «Измайлово» | verified | [1](https://ostrovok.ru/hotel/russia/moscow/mid7467385/izmailovo_alpha_hotel) [2](https://tophotels.ru/hotel/al22017) [3](https://alfa-hotel.ru) |
| 13 | **Гостиница «Бета» (Измайлово)** | Москва | `975` `███░░░░░░░░░` | 3★ | ТГК «Измайлово» | reported | [1](https://ru.wikipedia.org/wiki/Список_крупнейших_гостиниц_мира) [2](https://www.hotelbeta.ru) |
| 14 | **Гранд Отель «Жемчужина»** | Сочи | `887` `███░░░░░░░░░` | 4★ | — | reported | [1](https://www.multitour.ru/hotel/krasnodar/sochi/zhemchuzhina) [2](https://www.zhem.ru) |
| 15 | **Отель «Москва» (Санкт-Петербург)** | Санкт-Петербург | `843` `███░░░░░░░░░` | 4★ | — | reported | [1](https://www.hotel-moscow.ru/about/) |
| 16 | **Отель «Cosmos Санкт-Петербург Пулковская» (Radisson Individuals)** | Санкт-Петербург | `842` `███░░░░░░░░░` | 4★ | Cosmos Hotel Group | verified | [1](https://ostrovok.ru/hotel/russia/st._petersburg/mid7597156/park_inn_pulkovskaia) [2](https://www.park-inn-pulkovskaya.ru/price) [3](https://www.tarispb.ru/widget_groups/orggroupsgethotel.php?hid=545) |
| 17 | **Гостиница «Гамма» (Измайлово)** | Москва | `820` `███░░░░░░░░░` | 3★ | Измайлово Гамма-Дельта | reported | [1](https://ru.wikipedia.org/wiki/Список_крупнейших_гостиниц_мира) [2](https://www.izmailovo.ru) |
| 18 | **Гостиница «Санкт-Петербург»** | Санкт-Петербург | `554` `██░░░░░░░░░░` | 4★ | — | verified | [1](https://ru.wikipedia.org/wiki/Санкт-Петербург_%28гостиница,_Санкт-Петербург%29) [2](https://hotel-spb.ru) |
| 19 | **Radisson Collection Hotel Moscow (гостиница «Украина»)** | Москва | `500` `██░░░░░░░░░░` | 5★ | Radisson Hotel Group | reported | [1](https://www.ukraina-hotel.ru) [2](https://ru.wikipedia.org/wiki/Украина_%28гостиница,_Москва%29) |
| 20 | **AZIMUT Сити Отель Олимпик Москва** | Москва | `496` `██░░░░░░░░░░` | 4★ | AZIMUT Hotels | verified | [1](https://azimuthotels.com/ru/moscow/azimut-hotel-olympic) [2](https://ru.wikipedia.org/wiki/Azimut_Hotels) |
| 21 | **Апарт-отель Cosmos Stay Le Rond Sochi** | Сочи (пос. Дагомыс) | `458` `██░░░░░░░░░░` | 4★ | Cosmos Hotel Group | reported | [1](https://www.frontdesk.ru/news/cosmos-hotel-group-uvelichit-nomernoy-fond-na-poberezhe-chernogo-morya) |
| 22 | **Marins Нижний Новгород (Маринс Парк Отель Нижний Новгород)** | Нижний Новгород | `452` `██░░░░░░░░░░` | 4★ | Marins Hotels | reported | [1](https://101hotels.com/main/cities/nizhniy_novgorod/marins_park_hotel.html) [2](https://buyingbusinesstravel.com.ru/news/oteli/samyy-bolshoy-otel-rossii-nakhoditsya-v-sochi) [3](https://marinshotels.ru) |
| 23 | **Marine Garden Sochi Hotels &amp; SPA** | Сочи | `426` `█░░░░░░░░░░░` | 5★ | — | reported | [1](https://cre.ru/analytics/98952) |
| 24 | **Marins Парк Отель Новосибирск** | Новосибирск | `417` `█░░░░░░░░░░░` | 4★ | Marins Hotels | reported | [1](https://buyingbusinesstravel.com.ru/news/oteli/samyy-bolshoy-otel-rossii-nakhoditsya-v-sochi) [2](https://marinshotels.ru) |
| 25 | **Гранд Отель Поляна (курорт «Газпром», Красная Поляна)** | Сочи (с. Эсто-Садок, Красная Поляна) | `413` `█░░░░░░░░░░░` | 5★ | — | verified | [1](https://polyana-grand.ru/rooms) [2](https://agency.pegast.ru/hotel/71103349/news) |
| 26 | **Санаторий «Янтарный берег»** | Светлогорск | `405` `█░░░░░░░░░░░` | — | — | reported | [1](https://buyingbusinesstravel.com.ru/news/oteli/samyy-bolshoy-otel-rossii-nakhoditsya-v-sochi) |
| 27 | **Отель-санаторий «Зеленая роща»** | Уфа | `404` `█░░░░░░░░░░░` | — | — | reported | [1](https://buyingbusinesstravel.com.ru/news/oteli/samyy-bolshoy-otel-rossii-nakhoditsya-v-sochi) |
| 28 | **Alean Family Resort &amp; SPA Doville** | Анапа | `404` `█░░░░░░░░░░░` | 5★ | Alean Collection | reported | [1](https://buyingbusinesstravel.com.ru/news/oteli/samyy-bolshoy-otel-rossii-nakhoditsya-v-sochi) [2](https://dovilleresort.ru) |
| 29 | **Fioleto Ultra All Inclusive &amp; SPA Anapa Miracleon** | Анапа | `400` `█░░░░░░░░░░░` | 4★ | — | reported | [1](https://cre.ru/analytics/98952) |
| 30 | **Mantera Supreme Seaside** | Сочи (пгт Сириус) | `400` `█░░░░░░░░░░░` | — | Mantera Group | reported | [1](https://mantera.ru/active/hotels/mantera-supreme-seaside/) [2](https://manterasupreme.ru) |

> Ссылки в колонке «Источники» ведут на страницы, указанные как источник в data/seed/hotels.yaml.

### 🏙 География: города и фонды

<p align="center"><img src="assets/by-city.svg" alt="По городам" width="760"></p>

| Город | Отели ≥ порога | Номерной фонд | Средний фонд |
|---|---:|---:|---:|
| Москва | 9 | `8 870` | 986 |
| Сочи (пгт Сириус, Имеретинская низменность) | 2 | `6 336` | 3 168 |
| Сочи (пгт Сириус) | 3 | `4 540` | 1 513 |
| Санкт-Петербург | 4 | `3 423` | 856 |
| Анапа | 4 | `1 595` | 399 |
| Ялта | 1 | `1 424` | 1 424 |
| Сочи | 2 | `1 313` | 657 |
| Сочи (пос. Дагомыс, Лазаревский район) | 1 | `1 003` | 1 003 |
| Сочи (пос. Дагомыс) | 1 | `458` | 458 |
| Нижний Новгород | 1 | `452` | 452 |
| Новосибирск | 1 | `417` | 417 |
| Сочи (с. Эсто-Садок, Красная Поляна) | 1 | `413` | 413 |
| Светлогорск | 1 | `405` | 405 |
| Уфа | 1 | `404` | 404 |
| Ялта (пос. Оползневое) | 1 | `399` | 399 |


### 🏢 Операторы и сети

<p align="center"><img src="assets/by-operator.svg" alt="По сетям" width="760"></p>

| Оператор / сеть | Отели | Номерной фонд |
|---|---:|---:|
| Город-отель «Бархатные сезоны» | 3 | `7 596` |
| Cosmos Hotel Group | 4 | `4 261` |
| Mantera Group | 2 | `3 280` |
| ТГК «Измайлово» | 3 | `2 957` |
| Marins Hotels | 3 | `2 293` |
| Измайлово Гамма-Дельта | 2 | `2 049` |
| ФГАУ «Дагомыс» (Управление делами Президента РФ) | 1 | `1 003` |
| Alean Collection | 2 | `798` |
| Radisson Hotel Group | 1 | `500` |
| AZIMUT Hotels | 1 | `496` |


### 🔎 Качество данных

| Уровень подтверждения | Отели | Номера | Доля номеров |
|---|---:|---:|---:|
| verified | 11 | 14 729 | 46.8% |
| reported | 22 | 16 723 | 53.2% |

`реестр` — Единый реестр классификации; `verified` — 2+ источника по правилу seed-файла (не обязательно первичные); `reported` — 1 источник. Расхождения и исключения описаны в [data/seed/hotels.yaml](data/seed/hotels.yaml).


### 🗺 Покрытие городов проекта

_6 из 67 городов списка заказчика имеют отели в текущем снимке данных._

✅ Москва (9) · ✅ Санкт-Петербург (4) · ✅ Новосибирск (1) · ⬜ Екатеринбург · ⬜ Казань · ⬜ Красноярск · ✅ Нижний Новгород (1) · ⬜ Челябинск · ✅ Уфа (1) · ⬜ Самара · ⬜ Ростов-на-Дону · ⬜ Краснодар · ⬜ Омск · ⬜ Воронеж · ⬜ Пермь · ⬜ Волгоград · ⬜ Саратов · ⬜ Тюмень · ⬜ Тольятти · ⬜ Махачкала · ⬜ Барнаул · ⬜ Ижевск · ⬜ Хабаровск · ⬜ Ульяновск · ⬜ Иркутск · ⬜ Владивосток · ⬜ Ярославль · ⬜ Ставрополь · ⬜ Севастополь · ⬜ Набережные Челны · ⬜ Томск · ⬜ Балашиха · ⬜ Кемерово · ⬜ Оренбург · ⬜ Новокузнецк · ⬜ Рязань · ⬜ Липецк · ⬜ Киров · ⬜ Астрахань · ⬜ Пенза · ⬜ Тула · ⬜ Чебоксары · ⬜ Калининград · ⬜ Курск · ⬜ Улан-Удэ · ✅ Сочи (10) · ⬜ Тверь · ⬜ Магнитогорск · ⬜ Сургут · ⬜ Брянск · ⬜ Иваново · ⬜ Якутск · ⬜ Владимир · ⬜ Симферополь · ⬜ Белгород · ⬜ Нижний Тагил · ⬜ Калуга · ⬜ Чита · ⬜ Грозный · ⬜ Волжский · ⬜ Смоленск · ⬜ Подольск · ⬜ Саранск · ⬜ Вологда · ⬜ Курган · ⬜ Череповец · ⬜ Орёл


### ⚙️ Последний сбор данных

| Провайдер | Статус | Отелей | Примечание |
|---|---|---:|---|
| fsa | ⚠️ | 0 | недоступен (проба 8000 мс; реестр отвечает только с РФ-IP) |
| seed | ✅ | 33 | — |

**Прогон:** 2026-12-29 21:44 UTC · без изменений.
<!-- REPORT:END -->

## ⚙️ Как работает

```mermaid
flowchart LR
    A[Реестр классификации<br/>tourism.fsa.gov.ru<br/>авторитетный источник] --> D{Сборщик<br/>scripts/collect.ts}
    B[Seed-набор<br/>верифицированные<br/>открытые источники] --> D
    C[ЕГРЮЛ / ГИР БО<br/>собственники, финансы<br/>фаза 2] --> D
    D --> E[data/hotels.json<br/>+ CSV + дифф]
    E --> F[Генератор отчёта<br/>scripts/report.ts]
    F --> G[README: топ-30, SVG,<br/>города, сети]
    E --> H[Cloudflare D1<br/>опционально]
```

**Провайдеры и приоритет** (при слиянии поле авторитетного провайдера не затирается):

| Приоритет | Провайдер | Что даёт | Где работает |
|---|---|---|---|
| 1 | `fsa` — Единый реестр классификации | фонд, категория, собственник из анкеты, реестровый номер | РФ-IP (локально / Workers); вне РФ — TCP timeout |
| 2 | `ota101` — OTA-каталоги (зарезервировано) | тарифы-прокси, описания | по B2B API (ключ по договору) |
| 3 | `seed` — data/seed/hotels.yaml | кураторский снимок крупнейших отелей с URL-цитатами | везде |
| 4 | `manual` | ручные записи досье | везде |

## 🚀 Быстрый старт

```bash
npm ci
npm run collect        # сбор: пробует реестр ФСА → фоллбек на seed
npm run report         # генерация README + SVG-визуализаций
npm test               # 22 теста
npm run typecheck      # строгая проверка типов
```

**Автономный режим (два уровня):**

1. **Облачный** — GitHub Actions (бесплатно, публичный репо): дважды в сутки собирает seed-срез, обновляет README/SVG и дайджест. Ручной запуск: Actions → «Hotel Monitor: автономный сбор данных» → Run workflow.
2. **Полная перепись** — реестр классификации отвечает только с российских IP, поэтому перепись всего рынка (~25–30 тыс. объектов) выполняет **self-hosted runner** на вашей машине в РФ: раз в неделю (вск 05:00 МСК) + вручную, ~1.5–2 ч, с checkpoint'ом (прогресс не теряется при сбое). Настройка один раз на 5 минут — [docs/self-hosted-runner.md](docs/self-hosted-runner.md). Данные коммитятся в репозиторий автоматически, без БД и оплаты.

> 📋 **Полные пошаговые инструкции** (публикация репо, runner, Cloudflare, чек-лист): [docs/SETUP.md](docs/SETUP.md)

**Облако (опционально):** Worker с API и веб-топом:

```bash
npm run db:migrate:local   # локальная D1
npm run dev                # http://localhost:8787
npm run deploy             # деплой (нужен CLOUDFLARE_API_TOKEN)
```

## 📡 API

| Эндпоинт | Описание |
|---|---|
| `GET /health` | статус, пороги |
| `GET /candidates?limit=&offset=` | отели ≥ MIN_ROOMS, пагинация |
| `GET /stats` | сводка: всего, фонд, топ регионов |
| `GET /top` | веб-таблица топ-30 |
| `GET /sync-status` | прогресс сбора (checkpoint) |
| `POST /run-collector` | запуск сбора (Bearer ADMIN_SECRET) |

## 📁 Структура

```
config/    города (67) и курортные территории (YAML)
src/core/  типы, нормализация, слияние, статистика (чистые функции + тесты)
src/providers/   fsa (реестр), seed (кураторский набор)
src/services/    коллектор для Worker (checkpoint, D1)
scripts/   collect.ts (CLI-сбор) · report.ts (README + SVG) · push.sh (публикация)
data/      hotels.json · hotels.csv · last-run.json · seed/hotels.yaml
assets/    stats.svg · top30.svg · by-city.svg · by-operator.svg
docs/      методология · источники · план · self-hosted runner · журнал разведки
.github/workflows/  monitor.yml (облако, 2×/сутки) · census.yml (перепись, self-hosted)
migrations/  D1-схема (0001 каркас, 0002 sources/operator)
templates/ шаблон досье отеля
```

## 🧭 Методология и достоверность

- **Воронка:** фонд ≥ 100 номеров; **целевой рынок:** ≥ 131 (>130 по ТЗ); 125–135 — двойная проверка.
- **Статусы фактов:** verified (первичный источник) / reported (СМИ) / estimated (методика указана) / no_data.
- **ADR/загрузка/RevPAR** публично по отелям не раскрываются — прокси-ADR по тарифам, отдельная методика (фаза 3); метрики STR-глоссария в docs/methodology.md.
- Полные правила: [docs/methodology.md](docs/methodology.md) · источники: [docs/data-sources.md](docs/data-sources.md) · план: [docs/plan.md](docs/plan.md).

## 🗺 Дорожная карта

- [x] Фаза 0 — каркас, конфиги, методология
- [x] Фаза 1 — сборщик реестра + seed-снимок, пайплайн данных
- [x] Фаза 4 (частично) — cron-сбор GitHub Actions, README-дашборд, дифф-дайджест
- [ ] Полная перепись реестра (~25 тыс. объектов) из РФ-IP
- [ ] Фаза 2 — досье: ЕГРЮЛ + ГИР БО + СМИ (оператор, учредители, выручка)
- [ ] Фаза 3 — тарифы: B2B API / ручная панель, прокси-ADR
- [ ] Алерты: стройка, смена собственника/УК, изменение фонда

## ⚠️ Ограничения

- Реестр классификации отвечает только с российских IP — вне РФ сбор автоматически переключается на seed-источники (честно помечены в дайджесте прогона).
- OTA-скрейпинг не используется: приоритет официальным B2B API (условия использования).
- Данные README — публичные агрегаты; ADR/загрузка считаются отдельно и только при наличии источника.
