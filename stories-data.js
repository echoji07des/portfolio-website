/* ==========================================================
   Побічні історії (art.html#stories → story.html?id=…).
   Картки малює art.js, сторінку історії — character.js (той самий, що й біографії персонажів).

   id       ім'я в адресі: story.html?id=snowy-mountains
   name     { uk, en } — назва
   status   "active" (активно) | "frozen" (заморожено) | "finished" (завершено)
   src      обкладинка на сторінці історії, thumb — менша копія для картки
   chars    персонажі історії, id з characters-data.js: у довідці стануть посиланнями
   tagline  { uk, en } — короткий опис під назвою
   Текст    окремий файл story-<id>.js з частинами (див. story-snowy-mountains.js), підключений у story.html.
            Зміст, сторінки (~490 слів), прогрес, помітки й закладка працюють самі
   comic    { uk: [...], en: [...] } — сторінки коміксу по порядку:
            { src: "images/comics/snowy-mountains/uk-01.webp", w: 1600, h: 2263 }. Є лише одна мова — вона показується в обох.
            Поки поля немає — напис «Комікс ще в роботі»

   Необов'язково, як у character-bios.js: warning (рядок під заголовком), gates (важкі сцени), note (примітка).
   Нова історія — ще один такий самий запис у списку
   ========================================================== */

window.STORIES = [
    {
        id: "snowy-mountains",
        name: { uk: "Засніжені Гори", en: "Snowy Mountains" },
        status: "active",
        // Обкладинка ще малюється. Коли буде — додати src і thumb (без них стоїть порожня рамка)
        chars: ["kashi", "echo", "lai-sheng", "fuyo", "gagan", "wang-mo"],
        tagline: {
            uk: "Дванадцятирічний хлопець вирушає з двома друзями в закриту для більшості людей місцевість, щоб знайти своїх батьків.",
            en: "A 12-year-old boy sets out on a journey with two friends to search for his parents in a region closed to most people."
        }
    }
];
