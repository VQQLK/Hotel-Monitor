#!/bin/bash
# Локальная разработка без облака:
#   пайплайн данных + Worker + локальная D1 (не прод!)
set -e
cd ~/Hotel-Monitor
npm ci 2>/dev/null || npm install
npm run collect       # сбор (реестр ФСА → seed-фоллбек)
npm run report        # README + SVG
npm test
echo "Локальный пайплайн готов. Для Worker: npm run dev"
