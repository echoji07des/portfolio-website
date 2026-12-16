/* ==========================================================
   Дані галереї (gallery.html). Щоб додати арт, достатньо дописати рядок у works.

   works — арти, скетчі та арти від аудиторії:
     type   "art" (фул арт) | "sketch" (скетч) | "audience" (від аудиторії)
     chars  усі персонажі на малюнку: ["kashi", "echo"] — арт знайдеться за кожним із них
     date   "2025-08-14", "2025-08" або "2025" — за нею працюють рік і сортування
     src    файл картинки: "images/gallery/kashi-01.webp"
   refs — рефи: char, date, src. Реф вибраного персонажа закріплюється на початку галереї.

   Необов'язково:
     thumb  менша копія для стрічки (src тоді відкривається лише на весь екран)
     w, h   розміри картинки: стрічка не «стрибає», поки вантажиться
     title  { uk: "…", en: "…" }
     by     автор арту від аудиторії: { name: "@нік", url: "https://…" }

   ДЕМО: записи без src показуються як рамки-заглушки. Перед публікацією замінити на справжні.
   ========================================================== */

window.GALLERY = {
    // Порядок тут неважливий: на сторінці імена йдуть за алфавітом поточної мови
    characters: [
        { id: "gagan",   uk: "Гаган",       en: "Gagan" },
        { id: "echo",    uk: "Ехо",         en: "Echo" },
        { id: "ikari",   uk: "Ікарі",       en: "Ikari" },
        { id: "kai-wen", uk: "Кай Вен",     en: "Kai Wen" },
        { id: "kashi",   uk: "Каші",        en: "Kashi" },
        { id: "kejin",   uk: "Кеджин",      en: "Kejin" },
        { id: "lai-sheng", uk: "Лай Шен",   en: "Lai Sheng" },
        { id: "miran",   uk: "Міран",       en: "Miran" },
        { id: "tenshi",  uk: "Тенші",       en: "Tenshi" },
        { id: "toko",    uk: "Токо",        en: "Toko" },
        { id: "van-mo",  uk: "Ван Мо",      en: "Van Mo" },
        { id: "fuyo",    uk: "Фуйо",        en: "Fuyo" },
        { id: "hiroshi", uk: "Хіроші Коя",  en: "Hiroshi Koya" },
        { id: "hokka",   uk: "Хокка",       en: "Hokka" },
        { id: "shugo",   uk: "Шуго",        en: "Shugo" }
    ],

    refs: [
        { char: "gagan",     date: "2026-07", w: 16, h: 10 },
        { char: "echo",      date: "2026-10", w: 16, h: 10 },
        { char: "ikari",     date: "2026-07", w: 4,  h: 5 },
        { char: "kai-wen",   date: "2026-10", w: 16, h: 10 },
        { char: "kashi",     date: "2026-07", w: 16, h: 10 },
        { char: "kejin",     date: "2026-10", w: 4,  h: 5 },
        { char: "lai-sheng", date: "2026-07", w: 16, h: 10 },
        { char: "miran",     date: "2026-12", w: 4,  h: 5 },
        { char: "tenshi",    date: "2026-07", w: 16, h: 10 },
        { char: "toko",      date: "2026-07", w: 4,  h: 5 },
        { char: "van-mo",    date: "2026-07", w: 16, h: 10 },
        { char: "fuyo",      date: "2026-07", w: 4,  h: 5 },
        { char: "hiroshi",   date: "2026-07", w: 16, h: 10 },
        { char: "hokka",     date: "2026-03", w: 4,  h: 5 },
        { char: "shugo",     date: "2026-07", w: 16, h: 10 }
    ],

    works: [
        { type: "art",      chars: ["kashi", "echo"],           date: "2026-11-20", w: 3, h: 4 },
        { type: "sketch",   chars: ["gagan"],                   date: "2026-11-02", w: 1, h: 1 },
        { type: "art",      chars: ["kai-wen", "kejin"],        date: "2026-10-14", w: 2, h: 3 },
        { type: "audience", chars: ["tenshi"],                  date: "2026-09-30", w: 4, h: 5, by: { name: "@artist_name" } },
        { type: "sketch",   chars: ["miran"],                   date: "2026-09-12", w: 5, h: 4 },
        { type: "art",      chars: ["fuyo", "van-mo"],          date: "2026-08-25", w: 4, h: 5 },
        { type: "sketch",   chars: ["kashi"],                   date: "2026-07-18", w: 3, h: 4 },
        { type: "art",      chars: ["shugo"],                   date: "2026-06-09", w: 9, h: 16 },
        { type: "sketch",   chars: ["ikari", "hokka"],          date: "2026-05-21", w: 4, h: 3 },
        { type: "art",      chars: ["lai-sheng"],               date: "2026-04-03", w: 3, h: 4 },
        { type: "audience", chars: ["kashi", "gagan"],          date: "2026-02-17", w: 1, h: 1, by: { name: "@artist_name" } },
        { type: "art",      chars: ["gagan"],                   date: "2025-12-24", w: 2, h: 3 },
        { type: "sketch",   chars: ["kashi"],                   date: "2025-11-11", w: 4, h: 5 },
        { type: "sketch",   chars: ["toko", "tenshi"],          date: "2025-10-05", w: 1, h: 1 },
        { type: "art",      chars: ["hiroshi"],                 date: "2025-09-19", w: 3, h: 4 },
        { type: "sketch",   chars: ["kashi", "echo", "tenshi"], date: "2025-08-08", w: 16, h: 10 },
        { type: "audience", chars: ["fuyo"],                    date: "2025-07-27", w: 3, h: 4, by: { name: "@artist_name" } },
        { type: "art",      chars: ["kashi"],                   date: "2025-06-30", w: 4, h: 5 },
        { type: "sketch",   chars: ["gagan", "shugo"],          date: "2025-05-15", w: 3, h: 4 },
        { type: "art",      chars: ["echo"],                    date: "2025-03-22", w: 1, h: 1 },
        { type: "sketch",   chars: ["kashi"],                   date: "2025-01-16", w: 2, h: 3 },
        { type: "art",      chars: ["ikari"],                   date: "2024-12-01", w: 4, h: 5 },
        { type: "sketch",   chars: ["lai-sheng", "hiroshi"],    date: "2024-10-10", w: 4, h: 3 },
        { type: "art",      chars: ["tenshi", "toko"],          date: "2024-08-19", w: 3, h: 4 },
        { type: "sketch",   chars: ["hokka"],                   date: "2024-05-06", w: 1, h: 1 },
        { type: "art",      chars: ["van-mo"],                  date: "2024-02-28", w: 2, h: 3 },
        { type: "sketch",   chars: ["gagan"],                   date: "2023-11-13", w: 3, h: 4 },
        { type: "art",      chars: ["kashi", "fuyo"],           date: "2023-06-02", w: 5, h: 4 }
    ]
};
