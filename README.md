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

_Снимок от **2026-12-30** · отелей с фондом 131+: 962 из 1 523. Это не полный рынок: в снимке только перечисленные объекты_

<p align="center"><img src="assets/stats.svg" alt="KPI" width="740"></p>


### 🏆 Топ-30 отелей России по номерному фонду

<p align="center"><img src="assets/top30.svg" alt="Топ-30" width="760"></p>

| № | Отель | Город / регион | Номерной фонд | Кат. | Оператор / УК | Достоверность | Источники |
|---:|---|---|---|---|---|---|---|
| 1 | **Гостиничный комплекс ДВФУ корпуса 1.8, 1.9, 1.10, 1.11, 2.1, 2.2, 2.3, 2.4, 2.5, 2.6, 2.7, 6, 7, 8, 9, 10, 11** | Владивосток | `5 751` `████████████` | одна звезда | — | реестр | [1](https://tourism.fsa.gov.ru/ru/resorts/showcase/hotels) |
| 2 | **Хостел &quot;Европа&quot;** | Елабуга | `3 528` `███████░░░░░` | нет категории | — | реестр | [1](https://tourism.fsa.gov.ru/ru/resorts/showcase/hotels) |
| 3 | **Город-отель «Бархатные сезоны» — «Александровский сад» (апарт-квартал)** | Сочи (пгт Сириус) | `2 908` `██████░░░░░░` | 3★ | Город-отель «Бархатные сезоны» | reported | [1](https://buyingbusinesstravel.com.ru/news/oteli/samyy-bolshoy-otel-rossii-nakhoditsya-v-sochi) [2](https://travel.ru/hotel/russia/adler_sochi/apartamenty_aleksandrovskii_sad) [3](https://aleksandrovskij-sad.ru) |
| 4 | **Хостел &quot;Ио&quot;** | Елабуга | `2 560` `█████░░░░░░░` | нет категории | — | реестр | [1](https://tourism.fsa.gov.ru/ru/resorts/showcase/hotels) |
| 5 | **Гостинично-оздоровительный комплекс &quot;Сочи Парк Отель&quot;** | Сочи | `2 418` `█████░░░░░░░` | три звезды | Mantera Group | реестр | [1](https://tourism.fsa.gov.ru/ru/resorts/showcase/hotels) [2](https://sochiparkhotel.ru/about) [3](https://mantera.ru/active/hotels/sochi-park-hotel/) [4](https://sochi-park-otel.ru) |
| 6 | **Гостинично-оздоровительный комплекс &quot;Спортивный квартал&quot; на 2212 номеров (в составе города-отеля &quot;Бархатные сезоны)** | Сочи | `2 212` `█████░░░░░░░` | три звезды | Город-отель «Бархатные сезоны» | реестр | [1](https://tourism.fsa.gov.ru/ru/resorts/showcase/hotels) [2](https://ru.wikipedia.org/wiki/Список_крупнейших_гостиниц_мира) [3](https://bh-s.ru) [4](https://b-h-s.ru) [5](https://buyingbusinesstravel.com.ru/news/oteli/samyy-bolshoy-otel-rossii-nakhoditsya-v-sochi) |
| 7 | **Хостел &quot;Каллисто&quot; ** | Елабуга | `2 112` `████░░░░░░░░` | нет категории | — | реестр | [1](https://tourism.fsa.gov.ru/ru/resorts/showcase/hotels) |
| 8 | **«Отель Космос Москва  ВДНХ» / «Cosmos Moscow VDNH Hotel».** | Москва | `1 644` `███░░░░░░░░░` | три звезды | Cosmos Hotel Group | реестр | [1](https://tourism.fsa.gov.ru/ru/resorts/showcase/hotels) [2](https://ru.wikipedia.org/wiki/Космос_%28гостиница,_Москва%29) [3](https://yandex.ru/maps/org/cosmos_moskva_vdnkh_otel/1376154547) [4](https://www.hotelcosmos.ru) |
| 9 | **Legenda морской курорт** | Сочи | `1 274` `███░░░░░░░░░` | четыре звезды | ОБЩЕСТВО С ОГРАНИЧЕННОЙ ОТВЕТСТВЕННОСТЬЮ &quot;РОГСИБАЛ&quot; | реестр | [1](https://tourism.fsa.gov.ru/ru/resorts/showcase/hotels) |
| 10 | **Гостинично-оздоровительный комплекс «Семейный квартал»  на 1244 номера (в составе города-отеля «Бархатные сезоны»)** | Сочи | `1 244` `███░░░░░░░░░` | три звезды | Город-отель «Бархатные сезоны» | реестр | [1](https://tourism.fsa.gov.ru/ru/resorts/showcase/hotels) [2](https://ru.wikipedia.org/wiki/Список_крупнейших_гостиниц_мира) [3](https://bh-s.ru) [4](https://b-h-s.ru) [5](https://buyingbusinesstravel.com.ru/news/oteli/samyy-bolshoy-otel-rossii-nakhoditsya-v-sochi) |
| 11 | **Гостинично-оздоровительный комплекс «Екатерининский квартал»  на 1232 номера (в составе города-отеля «Бархатные сезоны»)** | Сочи | `1 232` `███░░░░░░░░░` | три звезды | Город-отель «Бархатные сезоны» | реестр | [1](https://tourism.fsa.gov.ru/ru/resorts/showcase/hotels) [2](https://ru.wikipedia.org/wiki/Список_крупнейших_гостиниц_мира) [3](https://bh-s.ru) |
| 12 | **Комплекс апартаментов Красная Поляна 540** | Сочи | `1 204` `███░░░░░░░░░` | одна звезда | НЕПУБЛИЧНОЕ АКЦИОНЕРНОЕ ОБЩЕСТВО &quot;КРАСНАЯ ПОЛЯНА&quot; | реестр | [1](https://tourism.fsa.gov.ru/ru/resorts/showcase/hotels) |
| 13 | **Cosmos Saint-Petersburg Pribaltiyskaya Hotel / Космос Санкт-Петербург Прибалтийская  отель** | Санкт-Петербург | `1 184` `██░░░░░░░░░░` | четыре звезды | Cosmos Hotel Group | реестр | [1](https://tourism.fsa.gov.ru/ru/resorts/showcase/hotels) [2](https://ru.wikipedia.org/wiki/Прибалтийская_%28гостиница%29) |
| 14 | **Отель «Ялта-Интурист»** | Ялта | `1 174` `██░░░░░░░░░░` | четыре звезды | Marins Hotels | реестр | [1](https://tourism.fsa.gov.ru/ru/resorts/showcase/hotels) [2](https://ru.wikipedia.org/wiki/Ялта-Интурист) [3](https://101hotels.com/main/cities/yalta/yalta_inturist.html) [4](https://marinshotels.ru/yalta/) |
| 15 | **Гостиница «Салют»** | Москва | `1 091` `██░░░░░░░░░░` | 4★ | — | verified | [1](https://hotelawards.ru/hotels/otel-salyut) [2](https://www.travelline.ru/blog/kak-upravlyat-prodazhami-otelya-v-1-000-nomerov-keys-gostinitsy-salyut) [3](https://hotelsalut.ru/about) |
| 16 | **Гостиница «Гамма» АО ТГК «Измайлово»** | Москва | `1 046` `██░░░░░░░░░░` | три звезды | Измайлово Гамма-Дельта | реестр | [1](https://tourism.fsa.gov.ru/ru/resorts/showcase/hotels) [2](https://ru.wikipedia.org/wiki/Список_крупнейших_гостиниц_мира) [3](https://www.izmailovo.ru) |
| 17 | **Гостиничный комплекс «Альфа Сириус», кварталы «Морской», «Парковый», «Заповедный»** | Сочи | `1 041` `██░░░░░░░░░░` | нет категории | АВТОНОМНАЯ НЕКОММЕРЧЕСКАЯ ОРГАНИЗАЦИЯ &quot;КУЛЬТУРНЫЙ ЦЕНТР&quot; | реестр | [1](https://tourism.fsa.gov.ru/ru/resorts/showcase/hotels) |
| 18 | **Туристский гостиничный комплекс &quot;Бета&quot;** | Москва | `1 010` `██░░░░░░░░░░` | три звезды | ТГК «Измайлово» | реестр | [1](https://tourism.fsa.gov.ru/ru/resorts/showcase/hotels) [2](https://ru.wikipedia.org/wiki/Список_крупнейших_гостиниц_мира) [3](https://www.hotelbeta.ru) |
| 19 | **Гостиница «Вега Измайлово Отель и Конгресс центр» АО ТГК «Вега» ** | Москва | `1 008` `██░░░░░░░░░░` | четыре звезды | ТГК «Измайлово» | реестр | [1](https://tourism.fsa.gov.ru/ru/resorts/showcase/hotels) [2](https://ru.wikipedia.org/wiki/Список_крупнейших_гостиниц_мира) |
| 20 | **Оздоровительный комплекс &quot;Дагомыс&quot; (корпус &quot;Главный&quot;) ФГАУ &quot;ОК &quot;Дагомыс&quot; Управления делами Президента РФ** | Сочи | `1 003` `██░░░░░░░░░░` | четыре звезды | ФГАУ «Дагомыс» (Управление делами Президента РФ) | реестр | [1](https://tourism.fsa.gov.ru/ru/resorts/showcase/hotels) [2](https://www.dagomys.ru/hotel) [3](https://hotelawards.ru/hotels/ozdorowitelnyy-kompleks-dagomys) |
| 21 | **ГОСТИНИЦА «АЛЬФА» ООО «ТУРИСТСКО-ГОСТИНИЧНЫЙ КОМПЛЕКС «АЛЬФА»** | Москва | `985` `██░░░░░░░░░░` | четыре звезды | ТГК «Измайлово» | реестр | [1](https://tourism.fsa.gov.ru/ru/resorts/showcase/hotels) [2](https://ostrovok.ru/hotel/russia/moscow/mid7467385/izmailovo_alpha_hotel) [3](https://tophotels.ru/hotel/al22017) [4](https://alfa-hotel.ru) |
| 22 | **Гостиница «Дельта» АО ТГК «Измайлово»** | Москва | `975` `██░░░░░░░░░░` | четыре звезды | Измайлово Гамма-Дельта | реестр | [1](https://tourism.fsa.gov.ru/ru/resorts/showcase/hotels) [2](https://ru.wikipedia.org/wiki/Список_крупнейших_гостиниц_мира) [3](https://www.izmailovo.ru) [4](https://ostrovok.ru/hotel/russia/moscow/mid7402133/otel_izmailovo_delta) |
| 23 | **Гостиничный комплекс &quot;Гамма Сириус&quot; / &quot;Gamma Sirius&quot;** | Сочи | `956` `██░░░░░░░░░░` | три звезды | ОБЩЕСТВО С ОГРАНИЧЕННОЙ ОТВЕТСТВЕННОСТЬЮ &quot;КАМПУС.ФТ&quot; | реестр | [1](https://tourism.fsa.gov.ru/ru/resorts/showcase/hotels) |
| 24 | **Отель «Город Mira Family Resort &amp; SPA Anapa Miracleon 5*»** | Анапа | `948` `██░░░░░░░░░░` | пять звезд | ОБЩЕСТВО С ОГРАНИЧЕННОЙ ОТВЕТСТВЕННОСТЬЮ &quot;АНАПСКОЕ ВЗМОРЬЕ&quot; | реестр | [1](https://tourism.fsa.gov.ru/ru/resorts/showcase/hotels) |
| 25 | **Гостиничный комплекс «Жемчужина»** | Сочи | `881` `██░░░░░░░░░░` | четыре звезды | АКЦИОНЕРНОЕ ОБЩЕСТВО &quot;ГОСТИНИЧНЫЙ КОМПЛЕКС &quot;ЖЕМЧУЖИНА&quot; | реестр | [1](https://tourism.fsa.gov.ru/ru/resorts/showcase/hotels) [2](https://www.multitour.ru/hotel/krasnodar/sochi/zhemchuzhina) [3](https://www.zhem.ru) |
| 26 | **Курортный отель «Усть-Качка»	** | Пермский край | `854` `██░░░░░░░░░░` | три звезды | ЗАКРЫТОЕ АКЦИОНЕРНОЕ ОБЩЕСТВО &quot;КУРОРТ УСТЬ-КАЧКА&quot; | реестр | [1](https://tourism.fsa.gov.ru/ru/resorts/showcase/hotels) |
| 27 | **Гостиница «Отель Москва» ** | Санкт-Петербург | `843` `██░░░░░░░░░░` | четыре звезды | — | реестр | [1](https://tourism.fsa.gov.ru/ru/resorts/showcase/hotels) [2](https://www.hotel-moscow.ru/about/) |
| 28 | **COSMOS SAINT-PETERSBURG  PULKOVSKAYA HOTEL / КОСМОС САНКТ-ПЕТЕРБУРГ ПУЛКОВСКАЯ ОТЕЛЬ** | Санкт-Петербург | `842` `██░░░░░░░░░░` | четыре звезды | Cosmos Hotel Group | реестр | [1](https://tourism.fsa.gov.ru/ru/resorts/showcase/hotels) [2](https://ostrovok.ru/hotel/russia/st._petersburg/mid7597156/park_inn_pulkovskaia) [3](https://www.park-inn-pulkovskaya.ru/price) [4](https://www.tarispb.ru/widget_groups/orggroupsgethotel.php?hid=545) |
| 29 | **Гостиница &quot;Новокольцовская&quot;** | Екатеринбург | `836` `██░░░░░░░░░░` | нет категории | — | реестр | [1](https://tourism.fsa.gov.ru/ru/resorts/showcase/hotels) |
| 30 | **Отель &quot;SVET&quot;** | Санкт-Петербург | `802` `██░░░░░░░░░░` | три звезды | — | реестр | [1](https://tourism.fsa.gov.ru/ru/resorts/showcase/hotels) |

> Ссылки в колонке «Источники» ведут на страницы, указанные как источник в data/seed/hotels.yaml.

### 🏙 География: города и фонды

<p align="center"><img src="assets/by-city.svg" alt="По городам" width="760"></p>

| Город | Отели ≥ порога | Номерной фонд | Средний фонд |
|---|---:|---:|---:|
| Москва | 297 | `67 700` | 228 |
| Сочи | 114 | `36 472` | 320 |
| Санкт-Петербург | 139 | `31 982` | 230 |
| Анапа | 73 | `15 125` | 207 |
| Елабуга | 8 | `9 574` | 1 197 |
| Владивосток | 18 | `8 738` | 485 |
| Красноярск | 24 | `5 999` | 250 |
| Екатеринбург | 23 | `4 437` | 193 |
| Казань | 25 | `4 397` | 176 |
| Ялта | 15 | `3 346` | 223 |
| Сочи (пгт Сириус) | 2 | `3 308` | 1 654 |
| Геленджик | 15 | `3 307` | 220 |
| Нижний Новгород | 13 | `2 909` | 224 |
| Уфа | 16 | `2 806` | 175 |
| Челябинск | 9 | `2 703` | 300 |


### 🏢 Операторы и сети

<p align="center"><img src="assets/by-operator.svg" alt="По сетям" width="760"></p>

| Оператор / сеть | Отели | Номерной фонд |
|---|---:|---:|
| Город-отель «Бархатные сезоны» | 4 | `7 596` |
| Cosmos Hotel Group | 4 | `4 064` |
| ТГК «Измайлово» | 3 | `3 003` |
| Mantera Group | 2 | `2 818` |
| Marins Hotels | 4 | `2 266` |
| Измайлово Гамма-Дельта | 2 | `2 021` |
| ФГАУ «Дагомыс» (Управление делами Президента РФ) | 1 | `1 003` |
| Alean Collection | 2 | `799` |
| Radisson Hotel Group | 1 | `501` |
| AZIMUT Hotels | 1 | `496` |


### 🔎 Качество данных

| Уровень подтверждения | Отели | Номера | Доля номеров |
|---|---:|---:|---:|
| реестр | 1515 | 316 082 | 98.0% |
| reported | 7 | 5 363 | 1.7% |
| verified | 1 | 1 091 | 0.3% |

`реестр` — Единый реестр классификации; `verified` — 2+ источника по правилу seed-файла (не обязательно первичные); `reported` — 1 источник. Расхождения и исключения описаны в [data/seed/hotels.yaml](data/seed/hotels.yaml).


### 🗺 Покрытие городов проекта

_66 из 67 городов списка заказчика имеют отели в текущем снимке данных._

✅ Москва (297) · ✅ Санкт-Петербург (139) · ✅ Новосибирск (10) · ✅ Екатеринбург (23) · ✅ Казань (25) · ✅ Красноярск (24) · ✅ Нижний Новгород (13) · ✅ Челябинск (9) · ✅ Уфа (16) · ✅ Самара (10) · ✅ Ростов-на-Дону (10) · ✅ Краснодар (12) · ✅ Омск (7) · ✅ Воронеж (10) · ✅ Пермь (9) · ✅ Волгоград (6) · ✅ Саратов (2) · ✅ Тюмень (12) · ✅ Тольятти (4) · ✅ Махачкала (3) · ✅ Барнаул (3) · ✅ Ижевск (3) · ✅ Хабаровск (8) · ✅ Ульяновск (6) · ✅ Иркутск (7) · ✅ Владивосток (18) · ✅ Ярославль (10) · ✅ Ставрополь (3) · ✅ Севастополь (8) · ✅ Набережные Челны (3) · ✅ Томск (3) · ✅ Балашиха (2) · ✅ Кемерово (4) · ✅ Оренбург (5) · ✅ Новокузнецк (2) · ✅ Рязань (6) · ✅ Липецк (2) · ✅ Киров (3) · ✅ Астрахань (7) · ✅ Пенза (3) · ✅ Тула (5) · ✅ Чебоксары (4) · ✅ Калининград (11) · ✅ Курск (1) · ✅ Улан-Удэ (1) · ✅ Сочи (116) · ✅ Тверь (3) · ✅ Магнитогорск (1) · ✅ Сургут (2) · ✅ Брянск (3) · ✅ Иваново (3) · ✅ Якутск (1) · ✅ Владимир (6) · ✅ Симферополь (1) · ✅ Белгород (4) · ✅ Нижний Тагил (2) · ✅ Калуга (5) · ✅ Чита (4) · ✅ Грозный (1) · ✅ Волжский (1) · ✅ Смоленск (4) · ✅ Подольск (4) · ✅ Саранск (3) · ✅ Вологда (2) · ⬜ Курган · ✅ Череповец (1) · ✅ Орёл (5)


### ⚙️ Последний сбор данных

| Провайдер | Статус | Отелей | Примечание |
|---|---|---:|---|
| seed | ✅ | 33 | — |

**Прогон:** 2026-12-30 11:47 UTC · выбыло 2.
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
