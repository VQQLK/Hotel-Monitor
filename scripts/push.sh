#!/bin/bash
# ============================================================
# Hotel-Monitor: финальная публикация
# Запускать на машине, где есть доступ к GitHub (свои креденшелы).
#
#   bash scripts/push.sh            # полный цикл: проверки → данные → README → коммит → push
#   bash scripts/push.sh --fast     # без повторного сбора данных (только проверки и push)
#   bash scripts/push.sh --force    # при неоднозначных ответах git — снять блокировки
# ============================================================
set -euo pipefail
cd ~/Hotel-Monitor

REPO_DIR="$HOME/Hotel-Monitor"
FAST=0
FORCE=0
for arg in "$@"; do
  case "$arg" in
    --fast)  FAST=1 ;;
    --force) FORCE=1 ;;
    *) echo "Неизвестный аргумент: $arg (допустимо: --fast, --force)"; exit 2 ;;
  esac
done

# 0. Каталог проекта
if [ ! -d "$REPO_DIR/.git" ]; then
  echo "✗ Не найден git-репозиторий в $REPO_DIR"
  echo "  Клонируйте: git clone https://github.com/VQQLK/Hotel-Monitor.git $REPO_DIR"
  exit 1
fi
cd "$REPO_DIR"

# 1. Окружение
echo "▶ Проверка окружения"
node --version | grep -q '^v2[2-9]' || { echo "✗ Нужен Node 22+ (текущий: $(node --version))"; exit 1; }
[ -d node_modules ] || npm ci

# 2. Качество кода
echo "▶ Typecheck и тесты"
npm run typecheck
npm test

# 3. Данные и отчёт (можно пропустить через --fast)
if [ "$FAST" -eq 0 ]; then
  echo "▶ Сбор данных (реестр ФСА → seed-фоллбек; вне РФ автоматически перейдёт на seed)"
  npm run collect
  echo "▶ Генерация README и SVG"
  npm run report
else
  echo "▶ --fast: пропуск сбора данных"
fi

# 4. Коммит
if [ "$FORCE" -eq 1 ]; then
  git rebase --abort 2>/dev/null || true
  git merge --abort 2>/dev/null || true
fi
git add -A

if git diff --cached --quiet; then
  echo "▶ Изменений нет — коммит не нужен"
else
  COMMIT_MSG="chore(release): проверка и публикация v0.2

- многопровайдерный сбор (fsa + seed), CLI-пайплайн, GitHub Actions cron
- README-дашборд: топ-30, SVG (KPI, чарты), дифф-дайджест
- 22 теста, typecheck, smoke-тест Worker
- снимок данных: data/hotels.json + CSV + last-run.json

Co-Authored-By: Z CLI <noreply@z.ai>"
  git commit -m "$COMMIT_MSG"
fi

# 5. Push (обе ветки-варианта: main или master)
BRANCH="$(git rev-parse --abbrev-ref HEAD)"
REMOTE_URL="$(git remote get-url origin)"
echo "▶ Push в $REMOTE_URL (ветка $BRANCH)"

PUSH_OK=0
for i in 1 2 3; do
  if git push origin "$BRANCH"; then PUSH_OK=1; break; fi
  echo "… попытка $i не удалась; через 3 с повтор (при отказе аутентификации прервите Ctrl+C)"
  sleep 3
done

if [ "$PUSH_OK" -ne 1 ]; then
  echo "✗ Push не прошёл. Проверьте аутентификацию:"
  echo "  - HTTPS:  git config credential.helper store; создайте PAT на github.com → Settings → Developer settings → Personal access tokens"
  echo "  - SSH:    ssh-keygen && ssh-add; смените remote: git remote set-url origin git@github.com:VQQLK/Hotel-Monitor.git"
  exit 1
fi

echo "✔ Готово: $(git log --oneline -1)"
echo "  GitHub Actions начнёт автономные прогоны: Actions → 'Hotel Monitor: автономный сбор данных'"
echo "  (первый запуск можно вызвать вручную: Run workflow)"
