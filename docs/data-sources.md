# Реестр источников (проверено 2026-12-29)

| # | Источник | Что дает | Доступ | Проверка |
|---|---|---|---|---|
| 1 | Единый реестр классификации: https://tourism.fsa.gov.ru/ru/resorts/showcase/hotels | номерной фонд, категории, адрес, собственник из анкеты, реестровый номер | публичная витрина (JS); API/выгрузку исследовать в фазе 1 | состав карточки: https://kontur.ru/hotel/spravka/80967-chto_takoe_reestr_klassifikacii_gostinic ; финданных и загрузки в реестре нет |
| 2 | ЕГРЮЛ: https://egrul.nalog.ru | юрлицо-оператор, ИНН/ОГРН, учредители, руководитель, ОКВЭД | бесплатно, выписка PDF | портал ФНС |
| 3 | ГИР БО: https://bo.nalog.ru | годовая бухотчетность юрлиц (выручка, прибыль) | бесплатно | портал ФНС |
| 4 | ЕГРН (Росреестр): https://rosreestr.gov.ru | собственник здания | выписка платная; ФИО физлиц без согласия скрыты с 01.03.2023 | https://rosreestr.gov.ru/press/news/429933/ ; процедуру проверить в фазе 2 |
| 5 | OTA: ostrovok.ru, travel.yandex.ru, 101hotels.com, bronevik.com | публичные тарифы, описания, реестровые номера | сайты; B2B API по договору | ETG API v3: https://docs.emergingtravel.com (ключ после регистрации) |
| 6 | Отчеты консультантов: https://core-xp.ru/research/ ; https://hotelier.pro | ADR/OCC/RevPAR по городам и сегментам | публичные обзоры | примеры: https://core-xp.ru/research/rynok-gostinichnoy-nedvizhimosti-moskvy-aprel-2025/ ; https://hotelier.pro/news/item/gostinichnyy-rynok-ekaterinburga-itogi-2024-i-prognoz-na-2025-god/ |
| 7 | СМИ: kommersant.ru, rbc.ru | сделки, стройки, открытия | публично | каждый факт — ссылка + дата |
| 8 | Сайты сетей (AZIMUT, Cosmos Hotel Group, AMAKS, Safmar, Domina, Alean, ZONT и др.) | состав сети, УК, бренды | публично | список и URL составить в фазе 1 |

Правовая база реестра: 436-ФЗ от 30.11.2024; постановления Правительства РФ N 1951 и N 1952 от 27.12.2024; обязательное включение с 01.09.2025 (гостевые дома — с 01.01.2026).
Скрейпинг OTA — только в рамках их условий использования; приоритет — официальные B2B API.
