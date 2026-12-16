/* ==========================================================
   Дані галереї (gallery.html). Щоб додати арт, достатньо дописати рядок у works.

   works — арти, скетчі та арти від аудиторії:
     type   "art" (фул рендер) | "sketch" (скетч) | "location" (локація) | "audience" (від аудиторії)
     chars  усі персонажі на малюнку: ["kashi", "echo"] — арт знайдеться за кожним із них;
            якщо на локації нікого немає — chars: [], а назву місця можна дати в title
     date   "2025-08-14", "2025-08" або "2025" — за нею працюють рік і сортування
     src    файл картинки: "images/gallery/kashi-01.webp"
   commissions — комішени: type "art" | "sketch", date, src і tags — кадр та фон (id зі списку commissionTags):
     { type: "art", tags: ["full-body", "simple-bg"], date: "2026-05", src: "images/gallery/…" }
   refs — рефи: char, date, src. Реф вибраного персонажа закріплюється на початку галереї.

   Необов'язково:
     thumb  менша копія для стрічки (src тоді відкривається лише на весь екран)
     w, h   розміри картинки: стрічка не «стрибає», поки вантажиться
     title  { uk: "…", en: "…" }
     by     автор арту від аудиторії: { name: "@нік", url: "https://…" }
     collab співавтор колабу: { name: "нік", url: "https://…" }

   ДЕМО: записи без src показуються як рамки-заглушки. Перед публікацією замінити на справжні.
   ========================================================== */

window.GALLERY = {
    // Порядок тут неважливий: на сторінці імена йдуть за алфавітом поточної мови.
    // first: true — тег стоїть перед усіма іменами (подвійний \\ у коді = один \ на сторінці)
    characters: [
        { id: "fear",    uk: 'Маскот \\ "Fear"', en: 'Mascot \\ "Fear"', first: true },
        { id: "gagan",   uk: "Гаган",       en: "Gagan" },
        { id: "echo",    uk: "Ехо",         en: "Echo" },
        { id: "ikari",   uk: "Ікарі",       en: "Ikari" },
        { id: "kai-wei", uk: "Кай Вен",     en: "Kai Wei" },
        { id: "kashi",   uk: "Каші",        en: "Kashi" },
        { id: "kyojin",  uk: "Кеджин",      en: "Kyojin" },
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

    commissions: [
        { type: "art",    tags: ["full-body", "full-bg"],   date: "2026-10", w: 2, h: 3 },
        { type: "art",    tags: ["bust", "simple-bg"],      date: "2026-08", w: 1, h: 1 },
        { type: "sketch", tags: ["half-body", "simple-bg"], date: "2026-06", w: 3, h: 4 },
        { type: "art",    tags: ["half-body", "medium-bg"], date: "2026-03", w: 4, h: 5 },
        { type: "art",    tags: ["full-body", "half-bg"],   date: "2025-11", w: 3, h: 4 },
        { type: "sketch", tags: ["full-body", "simple-bg"], date: "2025-07", w: 9, h: 16 },
        { type: "art",    tags: ["bust", "half-bg"],        date: "2025-02", w: 4, h: 5 },
        { type: "sketch", tags: ["bust", "simple-bg"],      date: "2024-09", w: 1, h: 1 }
    ],

    refs: [
        { char: "gagan",     date: "2026-07", w: 16, h: 10 },
        { char: "echo",      date: "2026-10", w: 16, h: 10 },
        { char: "ikari",     date: "2026-07", w: 4,  h: 5 },
        { char: "kai-wei",   date: "2026-10", w: 16, h: 10 },
        { char: "kashi",     date: "2026-07", w: 16, h: 10 },
        { char: "kyojin",    date: "2026-10", w: 4,  h: 5 },
        { char: "lai-sheng", date: "2026-07", w: 16, h: 10 },
        { char: "miran",     date: "2026-12", w: 4,  h: 5 },
        { char: "tenshi",    date: "2026-07", w: 16, h: 10 },
        { char: "toko",      date: "2026-07", w: 4,  h: 5 },
        { char: "wang-mo",   date: "2026-07", w: 16, h: 10 },
        { char: "fuyo",      date: "2026-07", w: 4,  h: 5 },
        { char: "hiroshi",   date: "2026-07", w: 16, h: 10 },
        { char: "hokka",     date: "2026-03", w: 4,  h: 5 },
        { char: "shugo",     date: "2026-07", w: 16, h: 10 },
        { char: "fear",      date: "2025-12", w: 4,  h: 5 }
    ],

    works: [
        { type: "art",      chars: ["kai-wei", "kyojin"],       date: "2026-10-14", w: 2, h: 3 },
        { type: "audience", chars: ["tenshi"],                  date: "2026-09-30", w: 4, h: 5, by: { name: "@artist_name" } },
        { type: "sketch",   chars: ["miran"],                   date: "2026-09-12", w: 5, h: 4 },
        { type: "art",      chars: ["fuyo", "wang-mo"],         date: "2026-08-25", w: 4, h: 5 },
        { type: "sketch",   chars: ["ikari", "hokka"],          date: "2026-05-21", w: 4, h: 3 },
        { type: "audience", chars: ["kashi", "gagan"],          date: "2026-02-17", w: 1, h: 1, by: { name: "@artist_name" } },
        { type: "art",      chars: ["hiroshi"],                 date: "2025-09-19", w: 3, h: 4 },
        { type: "audience", chars: ["fuyo"],                    date: "2025-07-27", w: 3, h: 4, by: { name: "@artist_name" } },
        { type: "sketch",   chars: ["lai-sheng", "hiroshi"],    date: "2024-10-10", w: 4, h: 3 },
        { type: "art",      chars: ["gagan"],                   date: "2024-07-23", w: 2000, h: 1871, src: "images/gallery/gagan-2024-07.webp", thumb: "images/gallery/gagan-2024-07-thumb.webp" },
        { type: "sketch",   chars: ["gagan"],                   date: "2024-05-28", w: 2137, h: 1580, src: "images/gallery/gagan-2024-05.webp", thumb: "images/gallery/gagan-2024-05-thumb.webp" },
        { type: "sketch",   chars: ["hokka"],                   date: "2024-05-06", w: 1, h: 1 },
        { type: "art",      chars: ["wang-mo"],                 date: "2024-02-28", w: 2, h: 3 },
        // Липень–грудень 2023: точні дати — лише 9 і 14 серпня, решта приблизні (за номерами файлів)
        { type: "art",      chars: ["kashi"],                   date: "2023-12", w: 2560, h: 931, src: "images/gallery/kashi-koi-2023-12.webp", thumb: "images/gallery/kashi-koi-2023-12-thumb.webp" },
        { type: "location", chars: ["tenshi"],                  date: "2023-11-19", w: 2560, h: 1009, src: "images/gallery/tenshi-lotus-2023-11.webp", thumb: "images/gallery/tenshi-lotus-2023-11-thumb.webp" },
        { type: "art",      chars: ["tenshi"],                  date: "2023-11-14", w: 2560, h: 2338, src: "images/gallery/tenshi-2023-11.webp", thumb: "images/gallery/tenshi-2023-11-thumb.webp" },
        { type: "sketch",   chars: ["kashi"],                   date: "2023-11-05", w: 2560, h: 1862, src: "images/gallery/kashi-collab-2023-11.webp", thumb: "images/gallery/kashi-collab-2023-11-thumb.webp", collab: { name: "dwarfie" } },
        { type: "art",      chars: ["fuyo"],                    date: "2023-10", w: 2560, h: 1441, src: "images/gallery/fuyo-2023-10.webp", thumb: "images/gallery/fuyo-2023-10-thumb.webp" },
        { type: "sketch",   chars: ["fear"],                    date: "2023-09-15", w: 2000, h: 2000, src: "images/gallery/fear-2023-09.webp", thumb: "images/gallery/fear-2023-09-thumb.webp" },
        { type: "location", chars: ["fear"],                    date: "2023-09-05", w: 2560, h: 1406, src: "images/gallery/fear-koi-2023-09.webp", thumb: "images/gallery/fear-koi-2023-09-thumb.webp" },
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
        { type: "art",      chars: ["shugo", "lai-sheng"],      date: "2023-02-18", w: 2560, h: 1705, src: "images/gallery/shugo-lai-sheng-2023-02.webp", thumb: "images/gallery/shugo-lai-sheng-2023-02-thumb.webp" },
        // Місяць невідомий — указано лише рік
        { type: "art",      chars: ["shugo"],                   date: "2023", w: 2000, h: 2425, src: "images/gallery/shugo-2023.webp", thumb: "images/gallery/shugo-2023-thumb.webp" },
        // Храм — територія Тенші
        { type: "location", chars: ["tenshi"],                  date: "2023", w: 2560, h: 1402, src: "images/gallery/temple-2023.webp", thumb: "images/gallery/temple-2023-thumb.webp" },
        { type: "art",      chars: ["ikari"],                   date: "2023-01-07", w: 2000, h: 2450, src: "images/gallery/ikari-2023-01.webp", thumb: "images/gallery/ikari-2023-01-thumb.webp" },
        // Намальовані 15 і 31 грудня 2022, але навмисно записані на початок 2023 — щоб не з'являвся окремий рік 2022
        { type: "art",      chars: ["fear"],                    date: "2023-01-02", w: 2560, h: 1337, src: "images/gallery/fear-2023-02.webp", thumb: "images/gallery/fear-2023-02-thumb.webp" },
        { type: "art",      chars: ["fear"],                    date: "2023-01-01", w: 2560, h: 1229, src: "images/gallery/fear-2023-01.webp", thumb: "images/gallery/fear-2023-01-thumb.webp" }
    ]
};
