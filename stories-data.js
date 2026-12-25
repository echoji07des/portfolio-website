/* ==========================================================
   Побічні історії (art.html#stories → story.html?id=…).
   Картки малює art.js, сторінку історії — character.js (той самий, що й біографії персонажів).

   id       ім'я в адресі: story.html?id=snowy-mountains
   name     { uk, en } — назва
   status   "active" (активно) | "frozen" (заморожено) | "finished" (завершено)
   kind     "full" (повноцінна історія) | "draft" (начерк): за цим працюють теги над картками. Без поля — повноцінна
   src      обкладинка на сторінці історії, thumb — менша копія для картки
   chars    персонажі історії, id з characters-data.js: у довідці стануть посиланнями
   tagline  { uk, en } — короткий опис під назвою, на картці й на сторінці історії
   rating   віковий рейтинг на картці й у довідці історії: "16+"
   parts    скільки частин уже вийшло (число на картці)
   updated  коли текст востаннє доповнено, "2026-12-24"
   hint     { uk, en } — порада на картці, що прочитати спершу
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
        kind: "full",
        status: "active",
        // Нова частина в story-snowy-mountains.js — оновити тут parts і updated
        rating: "16+",
        parts: 3,
        updated: "2026-12-24",
        hint: { uk: "Спершу варто прочитати біографії персонажів", en: "Best read after the character biographies" },
        // Обкладинка ще малюється. Коли буде — додати src і thumb (без них стоїть порожня рамка)
        chars: ["kashi", "echo", "lai-sheng", "fuyo", "gagan", "wang-mo"],
        tagline: {
            uk: "Тринадцятирічний хлопчик вирушає в недоступну для багатьох місцевість, щоб знайти батьків, яких не бачив 10 років. Його супроводжують двоє наставників, які терпіти не можуть одне одного.",
            en: "A 13-year-old boy sets out for a region few can enter to find the parents he hasn’t seen in 10 years. With him are two mentors who can’t stand each other."
        }
    }
];
