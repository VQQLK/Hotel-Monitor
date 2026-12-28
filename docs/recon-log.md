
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
