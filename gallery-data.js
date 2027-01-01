/* ==========================================================
   Дані галереї (gallery.html). Щоб додати арт, достатньо дописати рядок у works.

   works — арти, скетчі та арти від аудиторії:
     type   "art" (фул рендер) | "sketch" (скетч) | "trad" (традиційний, на папері) | "location" (локація) | "anim" (анімація) | "audience" (від аудиторії)
     chars  усі персонажі на малюнку: ["kashi", "echo"] — арт знайдеться за кожним із них;
            якщо на локації нікого немає — chars: [], а назву місця можна дати в title
     date   "2025-08-14", "2025-08" або "2025" — за нею працюють рік і сортування
     src    файл картинки: "images/gallery/kashi-01.webp"
     Анімація: src — відео mp4, thumb — кадр-обкладинка (обов'язково), w і h — розміри відео:
     { type: "anim", chars: ["tenshi"], date: "2026-04-14", w: 1280, h: 846, src: "images/gallery/….mp4", thumb: "images/gallery/…-poster.webp" }
   commissions — комішени: type "art" | "sketch" | "trad" | "request" (реквест, forWho — для кого), date, src і tags — кадр та фон (id зі списку commissionTags):
     { type: "art", tags: ["full-body", "simple-bg"], date: "2026-05", src: "images/gallery/…" }
   refs — рефи: char, date, src. Реф вибраного персонажа закріплюється на початку галереї.
     png — оригінал для кнопки «Завантажити PNG» на сторінці персонажа (повний розмір, без втрат якості):
     { char: "echo", date: "2026-12", src: "images/gallery/ref-echo.webp", png: "files/refs/ref-echo.png" }
     Концепт локації (тип «Локація» в «Концептах»): location: true, date, src і title; персонажі — за бажанням, у chars: за імʼям концепт знайдеться разом із рефом:
     { location: true, title: { uk: "Храм", en: "Temple" }, chars: ["tenshi"], date: "2026-05", src: "images/gallery/…" }

   Необов'язково:
     thumb  менша копія для стрічки (src тоді відкривається лише на весь екран)
     w, h   розміри картинки: стрічка не «стрибає», поки вантажиться
     title  { uk: "…", en: "…" }
     by     автор арту від аудиторії: { name: "@нік", url: "https://…" }
     collab співавтор колабу: { name: "нік", url: "https://…" }

   Порожній розділ показує напис «Тут поки порожньо». Запис без src показується як рамка-заглушка.
   ========================================================== */

window.GALLERY = {
    // Порядок тут неважливий: на сторінці імена йдуть за алфавітом поточної мови.
    // first: true — тег стоїть перед усіма іменами
    characters: [
        { id: "fear",    uk: 'Маскот / "Страх"', en: 'Mascot / "Fear"', first: true },
        { id: "gagan",   uk: "Гаган",       en: "Gagan" },
        { id: "echo",    uk: "Ехо",         en: "Echo" },
        { id: "ikari",   uk: "Ікарі",       en: "Ikari" },
        // Кеджин — кличка Кай Вея (одна людина), у Галереї лише вона; Кай Вен — його сестра
        { id: "kai-wei", uk: "Кеджин",      en: "Kyojin" },
        { id: "kai-wen", uk: "Кай Вен",     en: "Kai Wen" },
        { id: "kashi",   uk: "Каші",        en: "Kashi" },
        { id: "lai-sheng", uk: "Лай Шен",   en: "Lai Sheng" },
        { id: "miran",   uk: "Міран",       en: "Miran" },
        { id: "tenshi",  uk: "Тенші",       en: "Tenshi" },
        { id: "toko",    uk: "Токо",        en: "Toko" },
        { id: "wang-mo", uk: "Ван Мо",      en: "Wang Mo" },
        { id: "fuyo",    uk: "Фуйо",        en: "Fuyo" },
        { id: "hiroshi", uk: "Хіроші Кої",  en: "Hiroshi Koi" },
        { id: "hokka",   uk: "Хокка",       en: "Hokka" },
        { id: "shugo",   uk: "Шуго",        en: "Shugo" }
    ],

    // Теги комішенів: group — кадр (frame) або фон (bg). Порядок тут = порядок на сторінці
    commissionTags: [
        { id: "bust",      group: "frame", uk: "По плечі",     en: "Bust" },
        { id: "half-body", group: "frame", uk: "Халф боді",    en: "Half body" },
        { id: "full-body", group: "frame", uk: "Фул боді",     en: "Full body" },
        { id: "simple-bg", group: "bg",    uk: "Простий фон",  en: "Simple background" },
        { id: "half-bg",   group: "bg",    uk: "Халф фон",     en: "Half background" },
        { id: "medium-bg", group: "bg",    uk: "Середній фон", en: "Medium background" },
        { id: "full-bg",   group: "bg",    uk: "Фул фон",      en: "Full background" }
    ],

    // Дати — за публікаціями в t.me/echoji07
    commissions: [
        { type: "sketch", tags: ["full-body", "simple-bg"], date: "2025-01-21", w: 800, h: 725, src: "images/gallery/com-2025-01-03.jpg" },
        { type: "sketch", tags: ["full-body", "simple-bg"], date: "2025-01-20", w: 800, h: 649, src: "images/gallery/com-2025-01-02.jpg" },
        { type: "sketch", tags: ["full-body", "simple-bg"], date: "2025-01-12", w: 800, h: 706, src: "images/gallery/com-2025-01-01.jpg" },
        { type: "sketch", tags: ["full-body", "simple-bg"], date: "2024-12-09", w: 800, h: 772, src: "images/gallery/com-2024-12-01.jpg" },
        { type: "art", tags: ["full-body", "full-bg"], date: "2024-11-22", w: 800, h: 348, src: "images/gallery/com-2024-11-02.jpg" },
        { type: "art", tags: ["full-body", "full-bg"], date: "2024-11-05", w: 800, h: 309, src: "images/gallery/com-2024-11-01.jpg" },
        { type: "sketch", tags: ["half-body", "half-bg"], date: "2024-09-01", w: 800, h: 694, src: "images/gallery/com-2024-09-01.jpg" },
        { type: "request", tags: ["half-body", "simple-bg"], date: "2024-08-25", w: 731, h: 800, src: "images/gallery/request-2024-08.jpg", forWho: { name: "@Russophobik", url: "https://t.me/Russophobik" } },
        { type: "sketch", tags: ["half-body", "simple-bg"], date: "2024-08-30", w: 800, h: 737, src: "images/gallery/com-2024-08-05.jpg" },
        { type: "sketch", tags: ["half-body", "simple-bg"], date: "2024-08-30", w: 800, h: 600, src: "images/gallery/com-2024-08-04.jpg" },
        { type: "sketch", tags: ["half-body", "simple-bg"], date: "2024-08-28", w: 746, h: 800, src: "images/gallery/com-2024-08-03.jpg" },
        { type: "sketch", tags: ["half-body", "simple-bg"], date: "2024-08-27", w: 746, h: 800, src: "images/gallery/com-2024-08-02.jpg" },
        { type: "sketch", tags: ["half-body", "simple-bg"], date: "2024-08-27", w: 504, h: 800, src: "images/gallery/com-2024-08-01.jpg" },
        { type: "sketch", tags: ["bust", "simple-bg"], date: "2024-05-04", w: 800, h: 800, src: "images/gallery/com-2024-05-05.jpg" },
        { type: "sketch", tags: ["bust", "simple-bg"], date: "2024-05-04", w: 800, h: 800, src: "images/gallery/com-2024-05-04.jpg" },
        { type: "sketch", tags: ["bust", "simple-bg"], date: "2024-05-03", w: 800, h: 800, src: "images/gallery/com-2024-05-03.jpg" },
        { type: "sketch", tags: ["bust", "simple-bg"], date: "2024-05-03", w: 800, h: 800, src: "images/gallery/com-2024-05-02.jpg" },
        { type: "sketch", tags: ["bust", "simple-bg"], date: "2024-05-02", w: 599, h: 800, src: "images/gallery/com-2024-05-01.jpg" },
        { type: "trad", tags: ["half-body", "simple-bg"], date: "2024-02-29", w: 682, h: 800, src: "images/gallery/com-2024-02-10.jpg" },
        { type: "trad", tags: ["bust", "simple-bg"], date: "2024-02-13", w: 652, h: 800, src: "images/gallery/com-2024-02-09.jpg" },
        { type: "trad", tags: ["full-body", "medium-bg"], date: "2024-02-08", w: 800, h: 534, src: "images/gallery/com-2024-02-08.jpg" },
        { type: "trad", tags: ["full-body", "medium-bg"], date: "2024-02-08", w: 800, h: 599, src: "images/gallery/com-2024-02-07.jpg" },
        { type: "trad", tags: ["half-body", "simple-bg"], date: "2024-02-08", w: 800, h: 647, src: "images/gallery/com-2024-02-06.jpg" },
        { type: "trad", tags: ["half-body", "medium-bg"], date: "2024-02-08", w: 686, h: 800, src: "images/gallery/com-2024-02-05.jpg" },
        { type: "trad", tags: ["half-body", "simple-bg"], date: "2024-02-08", w: 800, h: 591, src: "images/gallery/com-2024-02-04.jpg" },
        { type: "trad", tags: ["half-body", "medium-bg"], date: "2024-02-05", w: 800, h: 587, src: "images/gallery/com-2024-02-03.jpg" },
        { type: "trad", tags: ["half-body", "simple-bg"], date: "2024-02-05", w: 774, h: 800, src: "images/gallery/com-2024-02-02.jpg" },
        { type: "trad", tags: ["half-body", "simple-bg"], date: "2024-02-05", w: 800, h: 669, src: "images/gallery/com-2024-02-01.jpg" },
        { type: "sketch", tags: ["bust", "simple-bg"], date: "2023-12-18", w: 800, h: 634, src: "images/gallery/com-2023-12.jpg" }
    ],

    refs: [],

    works: [
        // Дати з 2023-10-27 і далі — за публікаціями в Telegram-каналі t.me/echoji07
        { type: "art",      chars: ["kai-wen", "hokka", "kashi"], date: "2026-09-08", w: 2560, h: 1313, src: "images/gallery/boat-wave-2026.webp", thumb: "images/gallery/boat-wave-2026-thumb.webp" },
        { type: "art",      chars: ["gagan", "kai-wen"],        date: "2026-07-06", w: 2560, h: 1093, src: "images/gallery/gagan-kai-wen-2026.webp", thumb: "images/gallery/gagan-kai-wen-2026-thumb.webp" },
        { type: "art",      chars: ["gagan", "kashi", "echo"],  date: "2026-06-08", w: 2560, h: 1472, src: "images/gallery/gagan-kashi-echo-2026.webp", thumb: "images/gallery/gagan-kashi-echo-2026-thumb.webp" },
        { type: "location", chars: ["fear"],                    date: "2026-05-10", w: 1290, h: 2576, src: "images/gallery/fear-boat-koi-2026.webp", thumb: "images/gallery/fear-boat-koi-2026-thumb.webp" },
        { type: "location", chars: ["fuyo", "kashi", "lai-sheng"], date: "2026-04-23", w: 2482, h: 999, src: "images/gallery/temple-2026-04.webp", thumb: "images/gallery/temple-2026-04-thumb.webp" },
        { type: "anim",     chars: ["tenshi", "echo", "toko"],   date: "2026-04-14", w: 1280, h: 840, src: "images/gallery/tenshi-echo-anim-2026.mp4", thumb: "images/gallery/tenshi-echo-anim-2026-poster.webp" },
        { type: "art",      chars: ["kashi"],                   date: "2026-02-14", w: 2560, h: 993, src: "images/gallery/kashi-sunset-2026.webp", thumb: "images/gallery/kashi-sunset-2026-thumb.webp" },
        { type: "art",      chars: ["kai-wen"],                 date: "2026-02-14", w: 2560, h: 996, src: "images/gallery/kai-wen-birds-2026.webp", thumb: "images/gallery/kai-wen-birds-2026-thumb.webp" },
        { type: "art",      chars: ["hokka"],                   date: "2026-02-14", w: 2560, h: 993, src: "images/gallery/hokka-candles-2026.webp", thumb: "images/gallery/hokka-candles-2026-thumb.webp" },
        { type: "art",      chars: ["fuyo"],                    date: "2026-02-14", w: 2560, h: 992, src: "images/gallery/fuyo-snow-2026.webp", thumb: "images/gallery/fuyo-snow-2026-thumb.webp" },
        { type: "art",      chars: ["tenshi"],                  date: "2026-02-14", w: 2560, h: 987, src: "images/gallery/tenshi-kobo-2026.webp", thumb: "images/gallery/tenshi-kobo-2026-thumb.webp", title: { uk: "Тенші й кішка Кобо", en: "Tenshi and Kobo the cat" } },
        { type: "art",      chars: ["gagan"],                   date: "2025-12-31", w: 2560, h: 1538, src: "images/gallery/gagan-tea-2025.webp", thumb: "images/gallery/gagan-tea-2025-thumb.webp" },
        { type: "art",      chars: ["fuyo", "lai-sheng", "kashi", "echo", "gagan", "wang-mo"], date: "2025-12-20", w: 2000, h: 2241, src: "images/gallery/poster-2025.webp", thumb: "images/gallery/poster-2025-thumb.webp" },
        { type: "sketch",   chars: ["kashi", "echo"],           date: "2025-12-20", w: 2560, h: 1493, src: "images/gallery/kashi-echo-train-2025.webp", thumb: "images/gallery/kashi-echo-train-2025-thumb.webp" },
        { type: "art",      chars: ["lai-sheng", "kashi"],      date: "2025-12-20", w: 2000, h: 2948, src: "images/gallery/lai-sheng-kashi-2025.webp", thumb: "images/gallery/lai-sheng-kashi-2025-thumb.webp" },
        { type: "art",      chars: ["fuyo"],                    date: "2025-12-20", w: 2560, h: 1493, src: "images/gallery/fuyo-lantern-2025.webp", thumb: "images/gallery/fuyo-lantern-2025-thumb.webp" },
        { type: "art",      chars: ["kashi", "echo"],           date: "2025-12-20", w: 2000, h: 2948, src: "images/gallery/kashi-echo-coupe-2025.webp", thumb: "images/gallery/kashi-echo-coupe-2025-thumb.webp" },
        { type: "art",      chars: ["kashi"],                   date: "2025-12-20", w: 2560, h: 1493, src: "images/gallery/kashi-lantern-2025.webp", thumb: "images/gallery/kashi-lantern-2025-thumb.webp" },
        { type: "art",      chars: ["tenshi"],                  date: "2025-12-13", w: 1712, h: 2428, src: "images/gallery/tenshi-star-2024.webp", thumb: "images/gallery/tenshi-star-2024-thumb.webp" },
        { type: "sketch",   chars: ["gagan"],                   date: "2025-12-12", w: 1828, h: 1612, src: "images/gallery/gagan-chibi-2024.webp", thumb: "images/gallery/gagan-chibi-2024-thumb.webp" },
        { type: "sketch",   chars: ["fuyo"],                    date: "2025-12-12", w: 2248, h: 1512, src: "images/gallery/fuyo-unmasked-2024.webp", thumb: "images/gallery/fuyo-unmasked-2024-thumb.webp" },
        { type: "art",      chars: ["tenshi"],                  date: "2025-11-25", w: 2560, h: 1327, src: "images/gallery/tenshi-candle-2024.webp", thumb: "images/gallery/tenshi-candle-2024-thumb.webp" },
        { type: "art",      chars: ["gagan"],                   date: "2025-08-24", w: 2560, h: 1123, src: "images/gallery/gagan-snow-2024.webp", thumb: "images/gallery/gagan-snow-2024-thumb.webp" },
        { type: "art",      chars: ["gagan"],                   date: "2025-08-20", w: 1877, h: 2576, src: "images/gallery/gagan-vest-2024.webp", thumb: "images/gallery/gagan-vest-2024-thumb.webp" },
        { type: "art",      chars: ["fear"],                    date: "2025-08-09", w: 2560, h: 1622, src: "images/gallery/fear-2024.webp", thumb: "images/gallery/fear-2024-thumb.webp" },
        { type: "art",      chars: ["tenshi"],                  date: "2025-05-25", w: 2560, h: 1435, src: "images/gallery/tenshi-blue-2024.webp", thumb: "images/gallery/tenshi-blue-2024-thumb.webp" },
        { type: "art",      chars: ["lai-sheng"],               date: "2025-01-06", w: 2560, h: 1126, src: "images/gallery/lai-sheng-scroll-2024.webp", thumb: "images/gallery/lai-sheng-scroll-2024-thumb.webp" },
        { type: "location", chars: ["fuyo"],                    date: "2024-11-14", w: 1280, h: 1271, src: "images/gallery/fuyo-street-2024.webp", thumb: "images/gallery/fuyo-street-2024-thumb.webp" },
        { type: "location", chars: ["kashi"],                   date: "2024-11-14", w: 1280, h: 694, src: "images/gallery/kashi-boat-2024.webp", thumb: "images/gallery/kashi-boat-2024-thumb.webp" },
        { type: "art",      chars: ["tenshi"],                  date: "2024-10-13", w: 2560, h: 1508, src: "images/gallery/tenshi-stars-2024.webp", thumb: "images/gallery/tenshi-stars-2024-thumb.webp" },
        { type: "art",      chars: ["fuyo", "wang-mo"],         date: "2024-09-29", w: 2560, h: 1607, src: "images/gallery/fuyo-wang-mo-2024-09.webp", thumb: "images/gallery/fuyo-wang-mo-2024-09-thumb.webp" },
        { type: "art",      chars: ["tenshi"],                  date: "2024-08-01", w: 736, h: 1280, src: "images/gallery/tenshi-spear-2024.webp" },
        { type: "art",      chars: ["gagan"],                   date: "2024-07-23", w: 2000, h: 1871, src: "images/gallery/gagan-2024-07.webp", thumb: "images/gallery/gagan-2024-07-thumb.webp" },
        { type: "trad",   chars: ["kashi"],                   date: "2024-06-16", w: 1049, h: 1280, src: "images/gallery/kashi-pencil-2024.webp", thumb: "images/gallery/kashi-pencil-2024-thumb.webp" },
        { type: "sketch",   chars: ["gagan"],                   date: "2024-05-28", w: 2137, h: 1580, src: "images/gallery/gagan-2024-05.webp", thumb: "images/gallery/gagan-2024-05-thumb.webp" },
        { type: "art",      chars: ["kashi"],                   date: "2024-04-28", w: 2560, h: 931, src: "images/gallery/kashi-koi-2023-12.webp", thumb: "images/gallery/kashi-koi-2023-12-thumb.webp" },
        { type: "art", chars: ["tenshi"], date: "2024-03-22", w: 800, h: 660, src: "images/gallery/tenshi-collab-2024-03.webp", collab: { name: "nichenerozumiu", url: "https://t.me/nichenerozumiu" } },
        { type: "location", chars: ["tenshi"],                  date: "2024-03-05", w: 2560, h: 1009, src: "images/gallery/tenshi-lotus-2023-11.webp", thumb: "images/gallery/tenshi-lotus-2023-11-thumb.webp" },
        { type: "art",      chars: ["tenshi"],                  date: "2024-02-06", w: 2560, h: 2338, src: "images/gallery/tenshi-2023-11.webp", thumb: "images/gallery/tenshi-2023-11-thumb.webp" },
        { type: "trad",   chars: ["kashi"],                   date: "2024-01-03", w: 2560, h: 1862, src: "images/gallery/kashi-collab-2023-11.webp", thumb: "images/gallery/kashi-collab-2023-11-thumb.webp", collab: { name: "dwarfie" } },
        // Місяць невідомий — указано лише рік
        { type: "sketch",   chars: ["tenshi"],                  date: "2024", w: 1100, h: 908, src: "images/gallery/tenshi-chibi-2024.webp", thumb: "images/gallery/tenshi-chibi-2024-thumb.webp" },
        { type: "art",      chars: ["fuyo"],                    date: "2023-10-27", w: 2560, h: 1441, src: "images/gallery/fuyo-2023-10.webp", thumb: "images/gallery/fuyo-2023-10-thumb.webp" },
        { type: "sketch",   chars: ["fear"],                    date: "2023-09-15", w: 2000, h: 2000, src: "images/gallery/fear-2023-09.webp", thumb: "images/gallery/fear-2023-09-thumb.webp" },
        { type: "location", chars: ["fear"],                    date: "2023-09-05", w: 2560, h: 1406, src: "images/gallery/fear-koi-2023-09.webp", thumb: "images/gallery/fear-koi-2023-09-thumb.webp" },
        { type: "art",      chars: ["fear"],                    date: "2023-09", w: 1170, h: 1477, src: "images/gallery/fear-swords-2023.webp", thumb: "images/gallery/fear-swords-2023-thumb.webp" },
        { type: "sketch",   chars: [],                          date: "2023-08-30", w: 2560, h: 1269, src: "images/gallery/contest-2023-08.webp", thumb: "images/gallery/contest-2023-08-thumb.webp", title: { uk: "Арт на конкурс @5555bugs", en: "Contest art for @5555bugs" } },
        { type: "art",      chars: ["kashi"],                   date: "2023-08-25", w: 2000, h: 2789, src: "images/gallery/kashi-2023-08.webp", thumb: "images/gallery/kashi-2023-08-thumb.webp" },
        { type: "sketch",   chars: ["fear"],                    date: "2023-08-14", w: 1134, h: 1574, src: "images/gallery/fear-2023-08-02.webp", thumb: "images/gallery/fear-2023-08-02-thumb.webp" },
        { type: "sketch",   chars: ["fear"],                    date: "2023-08-13", w: 1565, h: 977, src: "images/gallery/fear-2023-08-01.webp", thumb: "images/gallery/fear-2023-08-01-thumb.webp" },
        { type: "art",      chars: ["fuyo"],                    date: "2023-08-09", w: 2000, h: 2537, src: "images/gallery/fuyo-2023-08.webp", thumb: "images/gallery/fuyo-2023-08-thumb.webp" },
        { type: "art",      chars: ["fear"],                    date: "2023-07", w: 2000, h: 2879, src: "images/gallery/fear-2023-07.webp", thumb: "images/gallery/fear-2023-07-thumb.webp" },
        { type: "art",      chars: ["lai-sheng"],               date: "2023-06-20", w: 2000, h: 2666, src: "images/gallery/lai-sheng-2023-06.webp", thumb: "images/gallery/lai-sheng-2023-06-thumb.webp" },
        { type: "art",      chars: ["toko"],                    date: "2023-06-15", w: 2000, h: 1914, src: "images/gallery/toko-2023-06.webp", thumb: "images/gallery/toko-2023-06-thumb.webp" },
        { type: "sketch",   chars: ["lai-sheng"],               date: "2023-05-29", w: 2560, h: 2120, src: "images/gallery/lai-sheng-2023-05.webp", thumb: "images/gallery/lai-sheng-2023-05-thumb.webp" },
        { type: "sketch",   chars: ["fear", "echo"],            date: "2023-05-22", w: 2339, h: 1462, src: "images/gallery/fear-echo-2023-05.webp", thumb: "images/gallery/fear-echo-2023-05-thumb.webp" },
        { type: "art",      chars: ["kashi"],                   date: "2023-04-25", w: 1754, h: 2339, src: "images/gallery/kashi-2023-04.webp", thumb: "images/gallery/kashi-2023-04-thumb.webp" },
        { type: "art",      chars: ["shugo"],                   date: "2023-03", w: 2000, h: 2425, src: "images/gallery/shugo-2023.webp", thumb: "images/gallery/shugo-2023-thumb.webp" },
        { type: "art",      chars: ["shugo", "lai-sheng"],      date: "2023-02-18", w: 2560, h: 1705, src: "images/gallery/shugo-lai-sheng-2023-02.webp", thumb: "images/gallery/shugo-lai-sheng-2023-02-thumb.webp" },
        { type: "art",      chars: ["ikari"],                   date: "2023-01-07", w: 2000, h: 2450, src: "images/gallery/ikari-2023-01.webp", thumb: "images/gallery/ikari-2023-01-thumb.webp" },
        // Намальовані 15 і 31 грудня 2022, але навмисно записані на початок 2023 — щоб не з'являвся окремий рік 2022
        { type: "art",      chars: ["fear"],                    date: "2023-01-02", w: 2560, h: 1337, src: "images/gallery/fear-2023-02.webp", thumb: "images/gallery/fear-2023-02-thumb.webp" },
        { type: "art",      chars: ["fear"],                    date: "2023-01-01", w: 2560, h: 1229, src: "images/gallery/fear-2023-01.webp", thumb: "images/gallery/fear-2023-01-thumb.webp" },
        // Храм — територія Тенші
        { type: "location", chars: ["tenshi"],                  date: "2023-01", w: 2560, h: 1402, src: "images/gallery/temple-2023.webp", thumb: "images/gallery/temple-2023-thumb.webp" },

        // Від аудиторії: дати — за публікаціями в t.me/echoji07
        { type: "audience", chars: ["gagan"], date: "2026-12-25", w: 1609, h: 2352, src: "images/gallery/aud-gagan-het-2026-12.webp", thumb: "images/gallery/aud-gagan-het-2026-12-thumb.webp", by: { name: "qus0k", url: "https://www.tiktok.com/@uso106s" } },
        { type: "audience", chars: ["tenshi"], date: "2026-07-28", w: 560, h: 770, src: "images/gallery/aud-tenshi-dtiys-2026-07.webp", by: { name: "qus0k", url: "https://t.me/uso106s" } },
        { type: "audience", chars: ["tenshi"], date: "2026-07-24", w: 524, h: 800, src: "images/gallery/aud-tenshi-iffel-2026-07.webp", by: { name: "Персиковий сад", url: "https://t.me/iffels_garden" } },
        { type: "audience", chars: ["kai-wen"], date: "2026-07-23", w: 600, h: 800, src: "images/gallery/aud-kai-wen-idiot-2026-07.webp", by: { name: "idiot _with _painted_ face", url: "https://t.me/idiot_with_painted_face" } },
        { type: "audience", chars: ["kashi"], date: "2026-07-23", w: 626, h: 800, src: "images/gallery/aud-kashi-porebryk-2026-07.webp", by: { name: "Поребрик", url: "https://t.me/porebrikchannel" } },
        { type: "audience", chars: ["tenshi"], date: "2025-07-25", w: 800, h: 614, src: "images/gallery/aud-tenshi-vitryk-2025-07.webp", by: { name: "Вітрик" } },
        { type: "audience", chars: ["gagan"], date: "2025-07-23", w: 626, h: 800, src: "images/gallery/aud-gagan-iffel-2025-07.webp", by: { name: "Персиковий сад", url: "https://t.me/iffels_garden" } },
        { type: "audience", chars: ["echo"], date: "2025-07-23", w: 619, h: 800, src: "images/gallery/aud-echo-dwarfie-2025-07.webp", by: { name: "dwarfie", url: "https://t.me/hryadkadwarfihi" } },
        { type: "audience", chars: ["gagan"], date: "2025-07-23", w: 662, h: 800, src: "images/gallery/aud-gagan-hida-2025-07.webp", by: { name: "hida" } },
        { type: "audience", chars: ["echo"], date: "2025-07-23", w: 640, h: 800, src: "images/gallery/aud-echo-moh-2025-07.webp", by: { name: "Моховий Оазис Хрущів", url: "https://t.me/fragrantiss_tea" } },
        { type: "audience", chars: ["gagan"], date: "2025-02-05", w: 669, h: 800, src: "images/gallery/aud-gagan-tsukiyomi-2025-02.webp", by: { name: "Tsukiyomi.png", url: "https://t.me/tsukiyominomikoto" } },
        { type: "audience", chars: ["kai-wei"], date: "2024-07-23", w: 2000, h: 1862, src: "images/gallery/aud-kai-wei-pipapolik-2024-07.webp", by: { name: "піпаполік", url: "https://t.me/pipapolik" } },
        { type: "audience", chars: ["gagan"], date: "2024-07-23", w: 497, h: 800, src: "images/gallery/aud-gagan-porebryk-2024-07.webp", by: { name: "Поребрик", url: "https://t.me/porebrikchannel" } },
        { type: "audience", chars: ["echo"], date: "2024-07-23", w: 645, h: 800, src: "images/gallery/aud-echo-dwarfie-2024-07.webp", by: { name: "dwarfie", url: "https://t.me/hryadkadwarfihi" } },
        { type: "audience", chars: ["gagan"], date: "2024-07-05", w: 565, h: 800, src: "images/gallery/aud-gagan-dznya-2024-07.webp", by: { name: "DzNya", url: "https://t.me/dznyanya" } },
        { type: "audience", chars: ["tenshi"], date: "2024-05-18", w: 800, h: 800, src: "images/gallery/aud-tenshi-domovyk-2024-05.webp", by: { name: "шедеври домовика" } },
        { type: "audience", chars: ["kashi"], date: "2024-05-14", w: 800, h: 766, src: "images/gallery/aud-kashi-pipapolik-2024-05.webp", by: { name: "піпаполік", url: "https://t.me/pipapolik" } },
        { type: "audience", chars: ["kashi"], date: "2024-04-29", w: 800, h: 561, src: "images/gallery/aud-kashi-chocho-2024-04.webp", by: { name: "Вітрик" } },
        { type: "audience", chars: ["gagan"], date: "2024-03-07", w: 800, h: 566, src: "images/gallery/aud-gagan-hokuro-2024-03.webp", by: { name: "Hokuro’s art", url: "https://t.me/hokuro0" } },
        { type: "audience", chars: ["tenshi"], date: "2024-01-12", w: 599, h: 800, src: "images/gallery/aud-tenshi-porebryk-2024-01.webp", by: { name: "Поребрик", url: "https://t.me/porebrikchannel" } },
        { type: "audience", chars: ["gagan"], date: "2023-12-05", w: 800, h: 800, src: "images/gallery/aud-gagan-viga-2023-12.webp", by: { name: "віка", url: "https://t.me/vigak" } },
        { type: "audience", chars: ["fuyo"], date: "2023-11-30", w: 800, h: 785, src: "images/gallery/aud-fuyo-2023-11.webp", by: { name: "Вітрик" } }
    ]
};
