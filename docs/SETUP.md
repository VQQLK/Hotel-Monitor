# Пошаговая настройка: от локального репозитория до полностью автономной системы

Время: ~15 минут на этапы 1–2 (обязательные), остальное — опционально.
Все команды выполняются из `~/Hotel-Monitor` (первая строка каждого скрипта проекта — `cd ~/Hotel-Monitor`).

## Что уже готово (делать не нужно)

✅ Код пайплайна, тесты (22), типы, миграции D1 — проверены и закоммичены
✅ Два GitHub Actions workflow: `monitor.yml` (облако, 2×/сутки) и `census.yml` (перепись, self-hosted)
✅ Генерация README с топ-30, SVG-дашбордами и дайджестом изменений
✅ Снимок данных + seed с провенансом: `data/hotels.json`, `data/hotels.csv`, `data/seed/hotels.yaml`
✅ Скрипт публикации `scripts/push.sh` (проверки → данные → README → коммит → push)

---

## Этап 1. Публикация репозитория (обязательно, ~5 минут)

Локально 3 коммита, GitHub их ещё не видит. Нужен один push с вашим аккаунтом
(VQQLK). Выберите один из вариантов:

### Вариант А — токен GitHub (проще всего)

1. Откройте https://github.com/settings/tokens?type=beta (Fine-grained) или
   https://github.com/settings/tokens (Classic).
2. *Generate new token*: имя любое; срок — любой; права (classic): `repo`.
   Нажмите *Generate* и **скопируйте токен** (показывается один раз).
3. В терминале:

   ```bash
   cd ~/Hotel-Monitor
   git config --global credential.helper store
   git push origin main
   # Username: VQQLK
   # Password: <вставьте токен, НЕ пароль GitHub>
   ```

   Логин и токен запомнятся — дальше push работает без ввода.

4. Запустите полный цикл публикации (проверки + данные + README + push):

   ```bash
   bash scripts/push.sh
   ```

### Вариант Б — SSH-ключ

```bash
cd ~/Hotel-Monitor
ssh-keygen -t ed25519 -C "hotel-monitor"          # Enter на все вопросы
cat ~/.ssh/id_ed25519.pub                          # скопируйте вывод
```

5. GitHub → Settings → SSH and GPG keys → *New SSH key* → вставьте → Add.
6. Проверка и переключение remote:

   ```bash
   ssh -T git@github.com                            # должно приветствовать VQQLK
   git remote set-url origin git@github.com:VQQLK/Hotel-Monitor.git
   bash scripts/push.sh
   ```

### Проверка этапа 1

- Страница репо https://github.com/VQQLK/Hotel-Monitor показывает README с таблицей топ-30 и SVG.
- Вкладка *Actions* содержит два workflow; нажмите «Hotel Monitor: автономный сбор данных» → *Run workflow* → через ~3 мин коммит бота появится в истории, бейдж сборки зелёный.

---

## Этап 2. Self-hosted runner: полная перепись реестра (обязательно для переписи, ~10 минут)

Реестр классификации отвечает только на РФ-IP, поэтому перепись всего рынка
(~25–30 тыс. объектов) выполняется на вашей машине. Это бесплатно и легально
(официальный агент GitHub Actions).

1. **Выберите машину**: любой постоянно доступный ПК/ноутбук/NAS в России
   (Windows / Linux / macOS). Можно включать только к ночи воскресенья —
   задание переписи дождётся раннер в очереди.
2. **Node 22+** на машине (проверка: `node --version`; установка Linux:
   `curl -fsSL https://deb.nodesource.com/setup_22.x | sudo -E bash - && sudo apt-get install -y nodejs`).
3. **Создайте runner**: GitHub → репо → *Settings → Actions → Runners → New self-hosted runner* → выберите ОС → выполните показанные там же команды (скачать архив, распаковать, `./config.sh --url https://github.com/VQQLK/Hotel-Monitor --token <TOKEN_СО_СТРАНИЦЫ>`). В вопросах конфигурации можно везде Enter.
4. **Установите сервисом** (автостарт):
   - Linux/macOS: `cd ~/actions-runner && sudo ./svc.sh install && sudo ./svc.sh start`
   - Windows: `.\svc.cmd install && .\svc.cmd start`
5. **Проверьте**: Settings → Actions → Runners → ваш runner в статусе *Idle*.
6. **Первый запуск переписи**: вкладка *Actions* → «Hotel Monitor: полная перепись реестра» → *Run workflow*. Через ~1.5–2 ч:
   - в `data/hotels.json` — весь рынок (воронка ≥100 номеров);
   - README показывает топ-30 из первичного источника `fsa`;
   - данные закоммичены ботом автоматически.
7. Дальше всё повторяется само: перепись по воскресеньям 05:00 МСК, облачный
   сбор — дважды в сутки, README и дайджест обновляются автоматически.

---

## Этап 3 (опционально). Облачный API и веб-топ на Cloudflare

⚠️ Учитывая гео-блокировку, Worker не сможет сам обойти реестр — он полезен
для отображения/поиска по уже собранным данным, а не для переписи.

1. `cd ~/Hotel-Monitor && npx wrangler login` (откроется браузер).
2. `npx wrangler d1 create hotel-monitor-db` → скопируйте `database_id` из вывода
   → замените его в `wrangler.jsonc`.
3. `npm run db:migrate:remote` (создаст таблицы в облачной D1).
4. `npx wrangler secret put ADMIN_SECRET` → придумайте и введите секрет.
5. `npm run deploy` → адрес вида `https://hotel-monitor.<ваш-поддомен>.workers.dev`.
6. Проверьте: `/health`, `/stats`, `/top`.
7. Заполнение D1 данными из репозитория:

   ```bash
   npx wrangler d1 execute hotel-monitor-db --remote --command "SELECT 1"  # проверка доступа
   npx wrangler d1 import hotel-monitor-db --remote --file=data/hotels.csv  # CSV как таблицу
   ```

   (Если формат CSV не подойдёт напрямую, импортируйте через SQL-файл —
   можно попросить меня, сконвертирую.)

---

## Этап 4 (опционально). Решения заказчика, ожидающие подтверждения

- [ ] `config/territories.yaml` — статус «черновик»: состав курортных зон (Сочи/Адлер/Лазаревское, Анапа, Геленджик, Туапсинский район; Крым: Ялта, Алушта, Евпатория, Феодосия, Саки, Судак; Калининградское побережье) — подтвердить/поправить.
- [ ] Пороги: воронка ≥100 номеров (сбор), целевой рынок ≥131 — подтвердить.
- [ ] Фаза 3 (тарифы): выбрать канал — B2B API (ключ после договора), ручная панель или публичные страницы в рамках ToS.
- [ ] Языки отчётов (сейчас RU).

---

## Чек-лист готовности

| # | Действие | Статус |
|---|---|---|
| 1 | Push в GitHub (этап 1) | ⬜ ваш шаг |
| 2 | Первая перепись через self-hosted runner (этап 2) | ⬜ ваш шаг |
| 3 | Автономные прогоны по расписанию | ✅ автоматически |
| 4 | Cloudflare API/веб (этап 3) | ⬜ опционально |
| 5 | Подтверждение черновиков конфигов (этап 4) | ⬜ опционально |

После этапов 1–2 система работает полностью автономно и без оплаты: перепись
раз в неделю с РФ-IP, облачный дайджест дважды в сутки, README обновляется сам.
