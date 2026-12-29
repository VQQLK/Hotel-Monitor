
## 2026-12-29 — Эндпоинты витрины; инцидент PATH (причина подтверждена)
- trsm-fsa.fsa.gov.ru — NXDOMAIN (внутренний хост); доступ через прокси tourism.fsa.gov.ru.
- Публичные пути (chunk-HTSE5NT4.js): список /resorts/hotels/showcase (GET, PAGE/LIMIT);
  карточка /resorts/hotels/{id}/main, /room (номерной фонд), /drawer;
  /resorts/common/{id}/contacts, /services, /classification/all; справочники /nsi/{name}/get; LK /resorts-lk/… .
- Поля списка: resortId, resortName, region, status, resortCategory, resortCategoryId, photoId.
- Документация API: doc 26356 -> /download/?document_file=19720; doc 26549 -> /download/?document_file=19310.
- Инцидент PATH: функция apiprobe использовала переменную path; в zsh path связан с PATH,
  присваивание перезаписало PATH (доказательство: PATH стал равен аргументу пробы). curl/cat/git -> not found.
  Исправление: path -> req_path + local; PATH восстановлен export стандартных каталогов. Конфиги оболочки не повреждены.

## 2026-12-29 — Публичный API подтверждён (200, без авторизации)
- GET /api/v1/resorts/hotels/showcase?page&limit -> 200, {"data":[...]}.
  Поля: fullName, hotelType{id,name}, category, region{id,name}, addressList, ownerInn/ownerName/ownerOgrn,
  registerRecord, registerRecordDate, status, serviceList, activationDateTime, photoId.
- GET /resorts/hotels/{id}/main -> 200 (карточка: адрес, координаты, контакты, ownerFullName, статус).
- GET /resorts/hotels/{id}/room -> 404 (путь из JS не существует); номерной фонд ищем в /drawer и по спеке.
- Типы: Гостевой дом hotelType.id=50; Гостиница id=100 -> фильтр hotelTypeIdList=100.
- Спеки скачаны: 26356=PDF «Технологическая документация к API Маркетплейсов v1.2» (1454159 б);
  26549=DOCX «Инструкция к API_октябрь_2025» (322964 б).
- ownerName/Inn из реестра = заявитель классификации (возможно оператор/арендатор); сверять через ЕГРЮЛ.

## 2026-12-29 — Блок E: структура SPA и эндпоинты карточки
- DNS: trsm-fsa.fsa.gov.ru -> NXDOMAIN (внутренний хост), доступ через прокси tourism.fsa.gov.ru.
- Интерцептор url:xt.apiRoot+t.url подтверждает префикс /api/v1 для URL без версии.
- 127 lazy-чанков Angular; resorts-маршруты в chunk-HTSE5NT4.js (222 КБ).
- Query-параметры: page, limit (lowercase); фильтры regionIdList, hotelTypeIdList.
- Константа списка: Pt='/resorts/hotels/showcase' (публично).
- Группы средств размещения (hotelType): HOTEL:1, SKI_SLOPE:2, BEACH:3, ACCREDITED_ORGANIZATION:4, ROIV:7, MUNICIPAL:8, FCA:9.
- Подтипы (из списка C2): id=50 "Гостевой дом", id=100 "Гостиница" — справочник уточнить.
- Карточка: /resorts/hotels/{id}/main, /drawer, /room; /resorts/common/{id}/contacts, /services, additional-info, classification/all, ghAdditionalInfo, sanatoriumDrawer.
- /resorts/hotels/{id}/room в C2 вернул 404 — вероятно, номерной фонд в /drawer.
- E4: страница /documents/26356 и /documents/26549 = HTML-шаблон Битрикс, текст документа в скачанном PDF/DOCX (G3).

## 2026-12-29 — Многопровайдерная архитектура; гео-блокировка реестра подтверждена
- tourism.fsa.gov.ru недоступен с зарубежных IP (timeout TCP, подтверждено из
  облачной песочницы и через прокси-сервисы r.jina.ai / corsproxy.io /
  allorigins / codetabs — все блокируют или не достукиваются).
- Вывод: сбор реестра — только с РФ-IP (локальная машина заказчика, РФ-VPS,
  либо Cloudflare Workers, если CF egress доступен реестру). Для автономных
  прогонов вне РФ добавлен seed-провайдер (кураторский снимок с цитатами).
- bo.nalog.ru (ГИР БО) доступен без ограничений — фаза 2 (ЕГРЮЛ/ГИР БО
  обогащение) может работать из любой точки.
- OTA-каталоги (101hotels, ostrovok.ru) доступны, но каталог страниц — JS-SPA:
  скрейпинг HTML хрупкий; выбран приоритет официальных B2B API (ETG v3,
  по договору) — реализация отложена до ключа.
- Доступные рейтинги: OneTwoTrip/hoteliernews.ru (2018 — базовый список
  крупнейших комплексов), Forbes 2024 (сети), Interfax 2025 (фонды сетей:
  Azimut 12343, Cosmos 10608, Mantera 7213, AMaKS 6435).
- Код: добавлены src/core (типы, нормализация, слияние, статистика),
  провайдеры fsa/seed, CLI scripts/collect.ts + scripts/report.ts,
  workflow GitHub Actions (.github/workflows/monitor.yml), миграция 0002
  (sources/operator), эндпоинт /stats, cron-триггеры в wrangler.jsonc.
