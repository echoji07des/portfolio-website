/* ==========================================================
   Сторінка персонажа (character.html?id=echo), макет Figma 553:422.
   Один файл на всіх персонажів: id в адресі — той самий, що в characters-data.js.

   Вкладки (вибір зберігається в адресі: #bio, #gallery, #relations):
   1) Біографія — повна біографія з CHARACTER_BIOS (якщо її вже додали),
      а поки її немає — опис з relations-data.js (about)
   2) Галерея — зверху великий реф персонажа (refs у gallery-data.js),
      під ним усі арти, де він є (chars у works)
   3) Взаємини — та сама дошка, що на About Universe (relations.js), але закріплена на цьому персонажі:
      яскраві лише його ниточки, вибрати іншого не можна

   Повні біографії й довгі описи — character-bios.js (формат описано на початку файлу).

   Біографію можна читати у двох форматах: «Текст» або «Ілюстрація» (комікс) — перемикач над нею.
   Сторінки коміксу — поле comic у character-bios.js; вибраний формат браузер пам'ятає.

   Біографія розбита на сторінки (~490 слів, PAGE_WORDS); браузер пам'ятає сторінку, де зупинився читач.
   Помітки в біографії: клік по реченню — воно підкреслюється, решта тексту стає напівпрозорою,
   а речення потрапляє в список «Збережене» збоку. Поміток може бути кілька; клік по пункту списку
   переносить до речення. Клік по вже вибраному реченню прибирає помітку, клік повз текст або Esc — знімає затемнення.
   Браузер пам'ятає помітки (localStorage, ключ echoji07-marks-2: { echo: [{ p: 4, s: 1 }] } — номер абзацу й речення).
   Дані лишаються на пристрої читача, на сервер нічого не йде.

   Цей самий файл малює сторінку побічної історії (story.html?id=snowy-mountains, body.story-page):
   дані — stories-data.js, замість анкети — статус і персонажі, з вкладок лишається тільки текст / комікс.
   Текст історії поділений на частини (story-<id>.js): збоку «Зміст» — усі частини, де читач зараз і скільки прочитано;
   сторінки нумеруються в межах частини. Сторінка прочитана, коли читач догортав до її кінця (localStorage, echoji07-read).
   Адреса веде на точне місце: story.html?id=snowy-mountains#2-3 — частина 2, сторінка 3.
   ========================================================== */

(function () {
    "use strict";

    const isStory = document.body.classList.contains("story-page");
    const cast = window.CHARACTERS || [];
    const people = isStory ? window.STORIES || [] : cast;
    const rel = window.RELATIONS || { types: {}, links: [], about: {} };
    const gallery = window.GALLERY || { works: [], refs: [] };
    const bios = isStory ? Object.fromEntries(people.map(item => [item.id, item])) : window.CHARACTER_BIOS || {};

    const id = new URLSearchParams(location.search).get("id") || "echo";
    const person = people.find(item => item.id === id) || people.find(item => item.id === "echo") || people[0];
    if (!person) return;

    // Частини історії: для читалки це один суцільний список абзаців, межі частин — у partStart
    const parts = isStory && (window.STORY_PARTS || {})[person.id] || null;
    const partStart = [];
    if (parts) {
        person.bio = { uk: [], en: [] };
        parts.forEach(part => {
            partStart.push(person.bio.uk.length);
            person.bio.uk.push(...part.uk);
            person.bio.en.push(...part.en);
        });
    }

    const lang = () => window.SiteI18n && window.SiteI18n.getLang() === "uk" ? "uk" : "en";

    // Підписи сторінки (EN / UA)
    const TEXT = {
        en: {
            bio: "Biography", gallery: "Gallery", relations: "Relationships", tabs: "Character sections",
            species: "Species", sex: "Sex", female: "Female", male: "Male", intersex: "Intersex", age: "Age", birthday: "Birthday", height: "Height", type: "Personality",
            noBio: "The biography is still in the works.",
            format: "Biography format", text: "Text", comic: "Illustration",
            noComic: "The comic is still in the works.", comicPage: "Comic page {n}",
            remark: "Important note",
            gateTitle: "Difficult scene", gatePage: "Page {a} contains", gatePages: "Pages {a}–{b} contain",
            gateShort: "In short:", gateSkip: "Skip to page {n}", gateRead: "Read the scene",
            pair: "These two stories are connected, so the biography is shared with",
            saved: "Saved", hint: "Click a sentence to mark it. Click it again to remove the mark.",
            para: "paragraph {n}", show: "Show", hide: "Hide",
            pages: "Biography pages", prev: "Previous", next: "Next", page: "Page {n}", pageShort: "Page {n}", remove: "Remove mark", clear: "Clear all", undo: "Undo", go: "Go to the mark",
            facts: "Character facts",
            refDownload: "Download PNG", noRef: "The reference sheet will appear here soon.",
            arts: "Art", noArts: "No art yet.", noMatch: "Nothing here yet. Try another year.", whose: "Whose art", mine: "By the author", all: "All", by: "Art by",
            pdf: "Download PDF",
            noLinks: "This character isn’t part of the main story, so they have no relationships with other characters."
        },
        uk: {
            bio: "Біографія", gallery: "Галерея", relations: "Взаємини", tabs: "Розділи персонажа",
            species: "Вид", sex: "Стать", female: "Жіноча", male: "Чоловіча", intersex: "Інтерсекс", age: "Вік", birthday: "День народження", height: "Зріст", type: "Тип особистості",
            noBio: "Біографія ще в роботі.",
            format: "Формат біографії", text: "Текст", comic: "Ілюстрація",
            noComic: "Комікс ще в роботі.", comicPage: "Сторінка коміксу {n}",
            remark: "Важлива примітка",
            gateTitle: "Важка сцена", gatePage: "На сторінці {a} —", gatePages: "На сторінках {a}–{b} —",
            gateShort: "Коротко:", gateSkip: "Пропустити, до сторінки {n}", gateRead: "Читати сцену",
            pair: "Ці історії пов’язані, тому біографія спільна. Другий персонаж:",
            saved: "Збережене", hint: "Натисніть на речення, щоб зробити помітку. Ще раз — щоб прибрати її.",
            para: "абзац {n}", show: "Показати", hide: "Сховати",
            pages: "Сторінки біографії", prev: "Попередня", next: "Наступна", page: "Сторінка {n}", pageShort: "Стор. {n}", remove: "Прибрати помітку", clear: "Очистити все", undo: "Повернути", go: "Перейти до помітки",
            facts: "Факти про персонажа",
            refDownload: "Завантажити PNG", noRef: "Тут незабаром з'явиться референс.",
            arts: "Арти", noArts: "Артів поки немає.", noMatch: "Тут поки порожньо. Спробуйте інший рік.", whose: "Чиї арти", mine: "Від автора", all: "Усі", by: "Автор арту",
            pdf: "Завантажити PDF",
            noLinks: "Цей персонаж не входить до основного сюжету, тому не має взаємин з іншими персонажами."
        }
    };
    // Інші підписи на сторінці історії
    const STORY_TEXT = {
        en: {
            noBio: "The story is still in the works.", format: "Story format", comic: "Comic", pages: "Story pages",
            status: "Status", active: "Active", frozen: "Frozen", finished: "Finished", cast: "Characters",
            rating: "Age rating", readTime: "Reading time", hours: "~{h} h {n} min",
            contents: "Contents", part: "Chapter {n}", partOf: "Chapter {n} of {m}", pagesCount: { one: "{n} page", many: "{n} pages" },
            minutes: "~{n} min", readAll: "{n}% read", nextPart: "Next: {t}", restart: "Start over"
        },
        uk: {
            noBio: "Історія ще в роботі.", format: "Формат історії", comic: "Комікс", pages: "Сторінки історії",
            status: "Статус", active: "Активно", frozen: "Заморожено", finished: "Завершено", cast: "Персонажі",
            rating: "Рейтинг", readTime: "Час читання", hours: "~{h} год {n} хв",
            contents: "Зміст", part: "Розділ {n}", partOf: "Розділ {n} з {m}", pagesCount: { one: "{n} сторінка", few: "{n} сторінки", many: "{n} сторінок" },
            minutes: "~{n} хв", readAll: "Прочитано {n}%", nextPart: "Далі: {t}", restart: "Почати спочатку"
        }
    };
    const t = key => isStory && STORY_TEXT[lang()][key] || TEXT[lang()][key];

    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined && text !== null) node.textContent = text;
        return node;
    }

    // «Кай Вей / Кеджин» → основне ім'я і кличка окремо
    const nameOf = item => item.name[lang()].split(" / ");
    const mainName = item => nameOf(item)[0];

    function paragraphs(target, text) {
        text.split("\n").filter(Boolean).forEach(part => target.append(el("p", "", part)));
    }

    /* ---------- Шапка ---------- */

    function age(value) {
        if (value === undefined || value === "") return "";
        if (lang() === "en") return value + " y.o.";
        const form = typeof value === "number" ? new Intl.PluralRules("uk").select(value) : "many";
        return value + " " + ({ one: "рік", few: "роки" }[form] || "років");
    }

    const height = value => !value ? "" : typeof value === "number" ? value + (lang() === "uk" ? " см" : " cm") : value[lang()];
    // Ехо має дві подоби: «210 см / 3,5×15 м» — зріст і розмір у драконячій
    const heights = item => [height(item.height), item.dragonSize && item.dragonSize[lang()]].filter(Boolean).join(" / ");

    // Вид: дракони — рід разом зі словом «дракон», рід з великої («Морський дракон», «Вітряний дракон, йокай»),
    // решта через кому й з маленької: «невизнаний, вогняний», «людина», «йокай, мононоке».
    // Виняток — Правітряний: завжди з великої («невизнаний, Правітряний»)
    const KEEP_CASE = /^(Правітрян|Ancient Wind)/;
    function species(value) {
        if (!value) return "";
        const parts = value[lang()].split(" • ");
        if (/^(Дракон|Dragon)$/.test(parts[0]) && parts.length > 1) {
            const [dragon, kin, ...rest] = parts;
            return [kin + " " + dragon.toLowerCase(), ...rest.map(part => part.toLowerCase())].join(", ");
        }
        return parts.map(part => KEEP_CASE.test(part) ? part : part.toLowerCase()).join(", ");
    }

    // Стать: f, m або інтерсекс; якщо не вказана (маскот) — «??»
    const sex = item => item.intersex ? t("intersex") : item.sex ? t(item.sex === "f" ? "female" : "male") : "??";

    const birthday = value => value ? value.split("-").reverse().join(".") : "";

    // Опис під ім'ям: довгий з character-bios.js, а поки його немає — перше речення опису з дошки
    function tagline() {
        const own = bios[person.id] && bios[person.id].tagline;
        if (own) return own[lang()];
        const about = rel.about[person.id];
        if (!about) return "";
        const first = about[lang()].split("\n")[0];
        const match = first.match(/^.+?[.!?…](?=\s|$)/);
        return match ? match[0] : first;
    }

    // Хвилини читання: 180 слів за хвилину
    const readMinutes = words => Math.max(1, Math.round(words / 180));

    // Час на всі частини, що вже вийшли (сума хвилин зі Змісту). Нова частина додається сама
    function readTime() {
        if (!parts) return "";
        const total = parts.reduce((sum, part) => sum + readMinutes(part[lang()].join(" ").split(/\s+/).length), 0);
        const hours = Math.floor(total / 60);
        return t(hours ? "hours" : "minutes").replace("{h}", hours).replace("{n}", total % 60);
    }

    // Довідка історії: статус із кольоровою крапкою, рейтинг, час читання і персонажі — посилання на їхні сторінки
    function storyFacts() {
        const status = person.status && el("span", "story-status is-" + person.status, t(person.status));
        const heroes = (person.chars || []).map(key => cast.find(item => item.id === key)).filter(Boolean);
        const names = heroes.length && el("span", "story-cast");
        heroes.forEach((item, i) => {
            const link = el("a", "", mainName(item));
            link.href = "character.html?id=" + item.id;
            names.append(link, i < heroes.length - 1 ? ", " : "");
        });
        return [["status", status], ["rating", person.rating], ["readTime", readTime()], ["cast", names]];
    }

    function renderHead() {
        const [main, alias] = nameOf(person);
        const title = document.getElementById("char-name");
        title.textContent = main;
        if (alias) title.append(" ", el("span", "char-alias", alias));
        const lead = document.getElementById("char-tagline");
        lead.replaceChildren();
        paragraphs(lead, tagline());
        document.title = main + " — echoji07";

        const portrait = document.getElementById("char-portrait");
        portrait.replaceChildren();
        if (person.src) {
            const img = el("img");
            img.src = person.src;
            img.alt = person.name[lang()];
            portrait.append(img);
        }

        const facts = document.getElementById("char-facts");
        facts.replaceChildren();
        (isStory ? storyFacts() : [["species", species(person.species)], ["sex", sex(person)], ["age", age(person.age)],
         ["birthday", birthday(person.birthday)], ["height", heights(person)], ["type", person.type]])
            .filter(([, value]) => value)
            .forEach(([key, value]) => {
                const row = el("div", "char-fact");
                row.append(el("dt", "", t(key)), el("dd"));
                row.lastChild.append(value);
                facts.append(row);
            });

        const tabs = document.getElementById("char-tabs");
        if (!tabs) return;   // історія: вкладок немає
        tabs.setAttribute("aria-label", t("tabs"));
        tabs.querySelectorAll(".tab").forEach(tab => { tab.textContent = t(tab.dataset.tab); });
    }

    /* ---------- 1. Біографія з помітками ---------- */

    const MARKS_KEY = "echoji07-marks-2";   // нове число — коли змінилися номери абзаців: старі помітки показували б не на ті речення

    function readMarks() {
        try {
            const all = JSON.parse(localStorage.getItem(MARKS_KEY)) || {};
            return Array.isArray(all[person.id]) ? all[person.id] : [];
        } catch (e) { return []; }
    }

    function saveMarks(list) {
        try {
            const all = JSON.parse(localStorage.getItem(MARKS_KEY)) || {};
            if (list.length) all[person.id] = list;
            else delete all[person.id];
            localStorage.setItem(MARKS_KEY, JSON.stringify(all));
        } catch (e) { /* приватний режим */ }
    }

    // Абзац → речення. Intl.Segmenter знає скорочення й лапки; без нього — за крапкою, ! ? …
    function sentences(text) {
        if (window.Intl && Intl.Segmenter) {
            return Array.from(new Intl.Segmenter(lang(), { granularity: "sentence" }).segment(text), part => part.segment);
        }
        return text.match(/[^.!?…]+(?:[.!?…]+[»”"]?\s*|$)/g) || [text];
    }

    // Сторінка біографії, на якій зупинився читач (localStorage, ключ echoji07-pages: { echo: 3 })
    const PAGE_WORDS = 490;   // у Ехо це 5 сторінок (~4–5 хвилин читання кожна)
    const PAGES_KEY = "echoji07-pages";
    let goToPage = null;

    function readPage() {
        try { return (JSON.parse(localStorage.getItem(PAGES_KEY)) || {})[person.id] || 0; } catch (e) { return 0; }
    }

    function savePage(page) {
        try {
            const all = JSON.parse(localStorage.getItem(PAGES_KEY)) || {};
            all[person.id] = page;
            localStorage.setItem(PAGES_KEY, JSON.stringify(all));
        } catch (e) { /* приватний режим */ }
    }

    // Прочитані сторінки історії: { "snowy-mountains": [0, 1, 2] }
    const READ_KEY = "echoji07-read";
    // «Зміст» біля тексту спершу розгорнутий, і браузер пам'ятає вибір; рядок над текстом (телефон) спершу згорнутий
    const TOC_KEY = "echoji07-toc";
    let tocOpen = false, tocClosed = false;
    try { tocClosed = localStorage.getItem(TOC_KEY) === "closed"; } catch (e) { /* приватний режим */ }
    let useHash = true;      // місце з адреси важливіше за закладку, але лише під час відкриття сторінки

    function readSet() {
        try { return new Set((JSON.parse(localStorage.getItem(READ_KEY)) || {})[person.id]); } catch (e) { return new Set(); }
    }

    function saveRead(set) {
        try {
            const all = JSON.parse(localStorage.getItem(READ_KEY)) || {};
            all[person.id] = [...set];
            localStorage.setItem(READ_KEY, JSON.stringify(all));
        } catch (e) { /* приватний режим */ }
    }

    let pageEnd = null;      // стежить, чи дочитали сторінку до кінця
    let readTimer = 0;
    let activeMark = null;
    let savedOpen = false;   // телефон: розгорнутий список «Збережене»   // «абзац:речення», яке зараз виділене (решта тексту напівпрозора)

    // «Біографія Гагана»: імена, що відмінюються, — у родовому відмінку, решта лишаються як є
    const GENITIVE = { fear: "Маскота", gagan: "Гагана", hokka: "Хокки", "kai-wei": "Кай Вея", "lai-sheng": "Лай Шена" };

    function bioTitle() {
        const own = bios[person.id];
        if (isStory) return mainName(person);
        if (own && own.title) return own.title[lang()];   // спільна біографія двох персонажів
        return lang() === "uk" ? "Біографія " + (GENITIVE[person.id] || mainName(person)) : mainName(person) + "’s biography";
    }

    // Повна біографія у PDF: files/bios/<id>-uk.pdf і <id>-en.pdf. Спільна біографія — один файл на двох.
    // Змінився текст біографії — PDF треба зібрати заново й підняти PDF_VERSION
    const PDF_VERSION = 1;
    const PDF_SHARED = { fuyo: "wang-mo", tenshi: "toko", "kai-wen": "kai-wei" };

    function pdfButton() {
        const link = el("a", "pill pill--lg char-pdf");
        link.href = "files/bios/" + (PDF_SHARED[person.id] || person.id) + "-" + lang() + ".pdf?v=" + PDF_VERSION;
        link.download = bioTitle() + ".pdf";
        link.append(el("span", "", t("pdf")));
        link.insertAdjacentHTML("beforeend", '<svg class="icon" aria-hidden="true"><use href="#i-download"/></svg>');
        return link;
    }

    const openGates = new Set();   // важкі сцени, які читач погодився прочитати (до перезавантаження сторінки)

    /* Формат біографії: text — текст, comic — ілюстрація (комікс). Вибір спільний для всіх персонажів, в історій — окремий */
    const FORMAT_KEY = isStory ? "echoji07-story-format" : "echoji07-bio-format";
    let bioFormat = "text";
    try { if (localStorage.getItem(FORMAT_KEY) === "comic") bioFormat = "comic"; } catch (e) { /* приватний режим */ }

    function formatSwitch() {
        const group = el("div", "char-format");
        group.setAttribute("role", "group");
        group.setAttribute("aria-label", t("format"));
        ["text", "comic"].forEach(value => {
            const button = el("button", "char-format-btn", t(value));
            button.type = "button";
            button.dataset.format = value;
            button.setAttribute("aria-pressed", value === bioFormat ? "true" : "false");
            button.addEventListener("click", () => {
                if (value === bioFormat) return;
                bioFormat = value;
                activeMark = null;
                try { localStorage.setItem(FORMAT_KEY, value); } catch (e) { /* приватний режим */ }
                renderBio();
                document.querySelector('.char-format-btn[data-format="' + value + '"]').focus({ preventScroll: true });
            });
            group.append(button);
        });
        const row = el("div", "char-read char-format-row");   // та сама сітка, що в тексту: перемикач по центру колонки
        row.append(group);
        return row;
    }

    // Комікс: сторінки одна під одною, клік відкриває на весь екран
    function renderComic(panel) {
        const comic = bios[person.id] && bios[person.id].comic;
        // Поки комікс є лише однією мовою, показуємо її в обох
        const pages = !comic ? [] : [comic[lang()], comic.uk, comic.en].find(list => list && list.length) || [];
        const layout = el("div", "char-read");
        const main = el("div", "char-read-main char-comic");
        main.append(el("h2", "char-bio-title", bioTitle()));
        if (!pages.length) main.append(el("p", "char-empty", t("noComic")));
        pages.forEach((item, i) => {
            const img = el("img");
            img.src = item.src;
            img.alt = item.alt || t("comicPage").replace("{n}", i + 1);
            img.loading = "lazy";
            if (item.w && item.h) { img.width = item.w; img.height = item.h; }
            img.dataset.lb = "comic";
            main.append(img);
        });
        layout.append(main);
        panel.append(layout);
    }

    let storyMap = null;   // одна на всю сторінку: після перемальовування лишається там, де була

    function renderBio() {
        const panel = el("div");   // вміст під перемикачем формату
        document.getElementById("panel-bio").replaceChildren(formatSwitch(), panel);
        goToPage = null;
        if (pageEnd) pageEnd.disconnect();
        clearTimeout(readTimer);
        if (bioFormat === "comic") {
            renderComic(panel);
            return;
        }
        const own = bios[person.id] && bios[person.id].bio;
        const about = rel.about[person.id];
        const list = own ? own[lang()] : about ? about[lang()].split("\n").filter(Boolean) : [];
        if (!list.length) {
            panel.replaceChildren(el("p", "char-empty", t("noBio")));
            return;
        }

        const layout = el("div", "char-read");
        const main = el("div", "char-read-main");
        const head = el("div", "char-read-head");   // заголовок і попередження: окремий рядок, щоб «Збережене» стояло на рівні тексту
        const box = el("div", "char-bio");
        const spans = new Map();   // «p:s» → <span>

        // Сторінки: абзаци групуються приблизно по PAGE_WORDS слів.
        // Межі сторінок рахуються за українським текстом, щоб в обох мовах сторінка N була та сама
        const base = own && own.uk && own.uk.length === list.length ? own.uk : list;
        // Сторінки рівні: скільки їх виходить по PAGE_WORDS — і текст ділиться між ними порівну
        const sizes = base.map(text => text.split(/\s+/).length);
        const pageOf = [];
        let pageCount = 0;
        // Кожна частина історії починається з нової сторінки; біографія — одна суцільна частина
        const sections = (parts ? partStart : [0]).map((start, i, all) => {
            const end = i + 1 < all.length ? all[i + 1] : sizes.length;
            const total = sizes.slice(start, end).reduce((sum, size) => sum + size, 0);
            const wanted = Math.max(1, Math.round(total / PAGE_WORDS));
            const target = total / wanted;
            const first = pageCount;
            let words = 0;
            for (let p = start; p < end; p++) {
                // Абзац іде на нову сторінку, якщо більша його половина вже не влазить у цю
                if (p > start && words + sizes[p] / 2 > target && pageCount < first + wanted - 1) { pageCount++; words = 0; }
                words += sizes[p];
                pageOf[p] = pageCount;
            }
            pageCount++;
            return { first, last: pageCount - 1, count: pageCount - first, minutes: readMinutes(total) };
        });
        const sectionOf = i => Math.max(0, sections.findIndex(item => i >= item.first && i <= item.last));
        const partTitle = i => t("part").replace("{n}", i + 1) + ". " + parts[i].title[lang()];
        const pages = Array.from({ length: pageCount }, (_, i) => {
            const node = el("div", "char-bio-page");
            node.dataset.page = i;
            box.append(node);
            return node;
        });
        // Примітка авторки — остання, окрема сторінка; у гортанні вона позначена зірочкою
        const remark = own && bios[person.id].note && bios[person.id].note[lang()];
        if (remark) {
            const node = el("div", "char-bio-page");
            node.append(el("h3", "char-bio-note-title", "* " + t("remark")), ...remark.map(text => el("p", "", text)));
            box.append(node);
            pages.push(node);
            pageCount++;
        }
        let page = Math.min(readPage(), pageCount - 1);
        const place = parts && useHash && location.hash.match(/^#(\d+)(?:-(\d+))?$/);
        if (place && sections[place[1] - 1]) {
            const target = sections[place[1] - 1];
            page = Math.min(target.last, target.first + Math.max(0, (place[2] || 1) - 1));
        }
        useHash = false;

        list.forEach((text, p) => {
            if (text === "***") {   // перерва між сценами
                pages[pageOf[p]].append(el("p", "char-bio-break", "* * *"));
                return;
            }
            const para = el("p");
            sentences(text).forEach((part, s) => {
                // Пробіл після речення — поза підкресленням
                const span = el("span", "char-s", part.trimEnd());
                span.dataset.key = p + ":" + s;
                spans.set(span.dataset.key, span);
                para.append(span, part.slice(part.trimEnd().length));
            });
            pages[pageOf[p]].append(para);
        });

        // Виноски історії — під тією сторінкою, де стоїть слово із зірочкою
        (parts || []).forEach((part, i) => (part.notes || []).forEach(note => {
            const at = part.uk.findIndex(text => text.startsWith(note.at));
            if (at < 0) { console.warn("Виноска: не знайдено абзац", note.at); return; }
            const foot = el("div", "char-bio-foot");
            foot.append(...note[lang()].map(text => el("p", "", text)));
            pages[pageOf[partStart[i] + at]].append(foot);
        }));

        // Карта під сторінкою історії: місця, де герої були на її початку й куди перейшли до кінця
        const scenes = (parts || []).flatMap((part, i) => (part.scenes || []).map(scene => {
            const at = part.uk.findIndex(text => text.startsWith(scene.at));
            if (at < 0) console.warn("Місце дії: не знайдено абзац", scene.at);
            return { p: partStart[i] + at, place: scene.place, ok: at >= 0 };
        })).filter(scene => scene.ok);
        if (scenes.length && window.StoryMap && !storyMap) storyMap = window.StoryMap();
        function placesOf(i) {
            const first = pageOf.indexOf(i), last = pageOf.lastIndexOf(i);
            const before = scenes.filter(scene => scene.p <= first).slice(-1);
            return before.concat(scenes.filter(scene => scene.p > first && scene.p <= last)).map(scene => scene.place);
        }

        // Важкі сцени (gates у character-bios.js): замість тексту — попередження, короткий зміст і вибір.
        // Межі задані початком абзацу, тому не зсуваються, якщо змінити кількість сторінок
        const gates = (own && bios[person.id].gates || []).map((gate, i) => {
            const at = start => base.findIndex(text => text.startsWith(start));
            const from = pageOf[at(gate.from)], to = pageOf[at(gate.to)];
            if (from === undefined || to === undefined) console.warn("Важка сцена: не знайдено абзац", gate);
            return { id: i, from, to, about: gate.about[lang()], short: gate.short[lang()] };
        });
        const closedGate = i => gates.find(gate => !openGates.has(gate.id) && i >= gate.from && i <= gate.to);
        const gateBox = el("div", "char-gate");
        const gateLayer = el("div", "char-gate-layer");
        gateLayer.append(gateBox);

        function drawGate(gate) {
            const range = gate.from === gate.to
                ? t("gatePage").replace("{a}", gate.from + 1)
                : t("gatePages").replace("{a}", gate.from + 1).replace("{b}", gate.to + 1);
            const skip = el("button", "pill", t("gateSkip").replace("{n}", gate.to + 2));
            const read = el("button", "char-gate-read", t("gateRead"));
            skip.type = read.type = "button";
            skip.addEventListener("click", () => showPage(gate.to + 1, true));
            read.addEventListener("click", () => {
                openGates.add(gate.id);
                showPage(page, true);
            });
            const actions = el("div", "char-gate-actions");
            actions.append(skip, read);
            gateBox.replaceChildren(el("h3", "char-gate-title", t("gateTitle")), el("p", "", range + " " + gate.about),
                el("p", "", t("gateShort") + " " + gate.short), actions);
        }

        // Стрілка на закритій сцені переходить через неї всю
        function step(way) {
            if (parts && way > 0) saveRead(readSet().add(page));
            const gate = closedGate(page);
            showPage(gate ? (way > 0 ? gate.to + 1 : gate.from - 1) : page + way, true);
        }

        // Гортання: ← · 1 2 3 · →, під текстом
        const pagers = [el("nav", "char-pager")];

        /* Зміст історії: частини, поточне місце і прогрес */
        const toc = parts && el("nav", "char-toc");
        const partLabel = parts && el("p", "char-part-label");   // «Розділ 1 з 3» над назвою; номер сторінки — лише внизу, у гортанні
        const titleNode = el("h2", "char-bio-title", bioTitle());
        const nextPart = parts && el("button", "pill pill--lg char-next-part");
        if (parts) {
            toc.setAttribute("aria-label", t("contents"));
            nextPart.type = "button";
            nextPart.addEventListener("click", () => step(1));
        }

        const placeText = () => t("partOf").replace("{n}", sectionOf(page) + 1).replace("{m}", parts.length);

        function pagesText(n) {
            const forms = t("pagesCount");
            return (forms[new Intl.PluralRules(lang()).select(n)] || forms.many).replace("{n}", n);
        }

        // Каркас сталий: кнопка «Зміст» зі списком, що згортається, і прогрес під гортанням сторінок. Оновлюється лише вміст,
        // тому індикатор наповнюється плавно
        const tocToggle = el("button", "char-toc-toggle");
        const tocNow = el("span", "char-toc-now");
        const tocList = el("ol", "char-toc-list");
        const tocRead = el("p", "char-toc-read");
        const tocBar = el("div", "char-toc-bar");
        const progress = el("div", "char-progress");
        const tocRestart = el("button", "char-toc-restart", t("restart"));
        const beside = () => getComputedStyle(toc).position === "absolute";   // широка сторінка: «Зміст» збоку від тексту

        function foldToc() {
            const open = beside() ? !tocClosed : tocOpen;
            toc.classList.toggle("is-open", open);
            tocToggle.setAttribute("aria-expanded", open ? "true" : "false");
            tocList.inert = !open;
        }

        // Час читання закінчується рівно під кінцем найдовшої назви розділу (ширину бере character.css)
        function fitToc() {
            const range = document.createRange();
            const widths = [...tocList.querySelectorAll(".char-toc-name")].map(name => {
                range.selectNodeContents(name);
                return range.getBoundingClientRect().width;
            });
            tocList.style.setProperty("--toc-text", (Math.max(0, ...widths) - 1.5).toFixed(2) + "px");   // 1.5 — порожнє місце праворуч від літери
        }

        if (parts) {
            tocToggle.type = tocRestart.type = "button";
            tocToggle.append(el("span", "char-toc-title", t("contents")), tocNow);
            tocToggle.insertAdjacentHTML("beforeend", '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>');
            tocToggle.addEventListener("click", () => {
                if (beside()) {
                    tocClosed = !tocClosed;
                    try { localStorage.setItem(TOC_KEY, tocClosed ? "closed" : "open"); } catch (e) { /* приватний режим */ }
                } else tocOpen = !tocOpen;
                foldToc();
            });
            tocRestart.addEventListener("click", () => {
                saveRead(new Set());
                tocOpen = false;
                showPage(0, true, true);
            });
            tocBar.setAttribute("role", "progressbar");
            const fold = el("div", "char-toc-fold");
            fold.append(tocList);
            progress.append(tocRead, tocRestart, tocBar);
            toc.append(tocToggle, fold);
            new ResizeObserver(() => { foldToc(); fitToc(); }).observe(toc);
            if (document.fonts) document.fonts.ready.then(fitToc);
        }

        function drawToc() {
            const read = readSet();
            const now = sectionOf(page);
            const done = Array.from({ length: pageCount }, (_, i) => i).filter(i => read.has(i)).length;
            const percent = Math.round(done / pageCount * 100);

            tocNow.textContent = placeText();
            tocRead.textContent = t("readAll").replace("{n}", percent);
            tocBar.style.setProperty("--read", percent + "%");
            tocBar.setAttribute("aria-valuenow", percent);
            tocBar.setAttribute("aria-label", tocRead.textContent);
            tocRestart.hidden = !done;

            tocList.replaceChildren(...sections.map((item, i) => {
                const li = el("li", "char-toc-item");
                const go = el("button", "char-toc-go");
                go.type = "button";
                if (i === now) { li.classList.add("is-now"); go.setAttribute("aria-current", "true"); }
                // Під назвою: сторінки, а через відступ — час читання
                const info = el("span", "char-toc-info");
                info.append(el("span", "", pagesText(item.count)));
                info.append(el("span", "char-toc-time", t("minutes").replace("{n}", item.minutes)));
                const text = el("span", "char-toc-text");
                text.append(el("span", "char-toc-name", partTitle(i)), info);
                go.append(text);
                go.addEventListener("click", () => {
                    tocOpen = false;
                    showPage(item.first, true, true);
                });
                li.append(go);
                return li;
            }));
            foldToc();
        }

        // Сторінка прочитана, коли на екрані з'явилося гортання під нею
        function watchEnd() {
            if (pageEnd) pageEnd.disconnect();
            clearTimeout(readTimer);
            const current = page;
            pageEnd = new IntersectionObserver(entries => {
                clearTimeout(readTimer);
                if (!entries[entries.length - 1].isIntersecting) return;
                // Секунда — щоб не рахувати сторінку, повз яку лише прокрутили
                readTimer = setTimeout(() => {
                    pageEnd.disconnect();
                    const read = readSet();
                    if (current !== page || read.has(page)) return;
                    read.add(page);
                    saveRead(read);
                    drawToc();
                }, 1000);
            });
            pageEnd.observe(pagers[0]);
        }

        // Попередження і примітка про спільну біографію: лише на першій сторінці
        const notes = el("div", "char-bio-notes");

        // toStart — і догори, і донизу: перехід зі змісту завжди показує початок сторінки
        function showPage(next, scrollUp, toStart) {
            page = Math.max(0, Math.min(pageCount - 1, next));
            savePage(page);
            notes.hidden = page > 0;
            const gate = closedGate(page);
            gateLayer.remove();
            pages.forEach((node, i) => {
                const closed = !!gate && i === page;
                node.hidden = i !== page;
                node.classList.toggle("is-closed", closed);
                // Розмитий текст не можна виділити, і його не озвучує програма читання з екрана
                [...node.children].forEach(para => { para.inert = closed; });
            });
            if (gate) {
                drawGate(gate);
                pages[page].append(gateLayer);
            }
            const now = sectionOf(page);
            const shown = parts ? sections[now] : { first: 0, last: pageCount - 1 };   // номери — лише поточної частини
            if (parts) {
                partLabel.textContent = placeText();
                titleNode.textContent = parts[now].title[lang()];
                nextPart.hidden = page !== shown.last || now === parts.length - 1;
                if (!nextPart.hidden) {
                    nextPart.replaceChildren(el("span", "", t("nextPart").replace("{t}", partTitle(now + 1))));
                    nextPart.insertAdjacentHTML("beforeend", '<svg class="icon" aria-hidden="true"><use href="#i-arrow-right"/></svg>');
                }
                if (scrollUp) history.replaceState(null, "", location.search + "#" + (now + 1) + "-" + (page - shown.first + 1));
                drawToc();
            }
            pagers.forEach(nav => {
                nav.setAttribute("aria-label", t("pages"));
                const prev = el("button", "char-pager-btn");
                prev.type = "button";
                prev.setAttribute("aria-label", t("prev"));
                prev.innerHTML = '<svg class="icon icon-back" aria-hidden="true"><use href="#i-arrow-right"/></svg>';
                prev.disabled = page === 0;
                prev.addEventListener("click", () => step(-1));
                const nextBtn = el("button", "char-pager-btn");
                nextBtn.type = "button";
                nextBtn.setAttribute("aria-label", t("next"));
                nextBtn.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-arrow-right"/></svg>';
                nextBtn.disabled = page === pageCount - 1;
                nextBtn.addEventListener("click", () => step(1));
                // Номери сторінок
                const nums = el("div", "char-pager-nums");
                for (let i = shown.first; i <= shown.last; i++) {
                    const isRemark = remark && i === pageCount - 1;
                    const num = el("button", "char-pager-num", isRemark ? "*" : String(i - shown.first + 1));
                    num.type = "button";
                    num.setAttribute("aria-label", isRemark ? t("remark") : t("page").replace("{n}", i - shown.first + 1));
                    if (i === page) num.setAttribute("aria-current", "page");
                    num.addEventListener("click", () => showPage(i, true));
                    nums.append(num);
                }
                nav.replaceChildren(prev, nums, nextBtn);
            });
            if (scrollUp) {
                const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
                const top = head.getBoundingClientRect().top + window.scrollY - 24;
                if (toStart || window.scrollY > top) window.scrollTo({ top, behavior: calm ? "auto" : "smooth" });
            }
            if (storyMap) storyMap.show(placesOf(page));
            if (parts) watchEnd();
        }
        goToPage = step;

        // Збережене: збоку, стоїть нерухомо біля тексту (на телефоні — над текстом, прилипає згори)
        const side = el("aside", "char-saved");
        side.setAttribute("aria-label", t("saved"));

        // «Стор. 3 · абзац 12», а в історії — «Частина 2 · Стор. 3»
        function whereIs(p) {
            const k = sectionOf(pageOf[p]);
            const number = t("pageShort").replace("{n}", pageOf[p] - (parts ? sections[k].first : 0) + 1);
            return parts ? t("part").replace("{n}", k + 1) + " · " + number.toLowerCase() : number + " · " + t("para").replace("{n}", p + 1);
        }

        // Помітка з іншої мови може вказувати на речення, якого тут немає, — беремо останнє в абзаці
        function spanOf(mark) {
            let span = spans.get(mark.p + ":" + mark.s);
            for (let s = mark.s - 1; !span && s >= 0; s--) span = spans.get(mark.p + ":" + s);
            return span || null;
        }

        function focusOn(key, scroll) {
            activeMark = key;
            const span = key && spans.get(key);
            if (!span) activeMark = null;
            // Помітка на іншій сторінці — спершу гортаємо туди
            if (span && pageOf[Number(key.split(":")[0])] !== page) showPage(pageOf[Number(key.split(":")[0])], false);
            update();
            if (span && scroll) {
                const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
                span.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
            }
        }

        // Щойно очищені помітки: стрілкою їх можна повернути протягом 30 секунд або доки не з'явиться нова
        const UNDO_TIME = 30000;
        let cleared = null, undoTimer = 0;

        function update() {
            const marks = readMarks()
                .map(mark => ({ mark, span: spanOf(mark) }))
                .filter(item => item.span)
                .sort((a, b) => a.mark.p - b.mark.p || a.mark.s - b.mark.s);
            const keys = new Set(marks.map(item => item.span.dataset.key));

            spans.forEach((span, key) => {
                span.classList.toggle("is-saved", keys.has(key));
                span.classList.toggle("is-active", key === activeMark);
            });
            box.classList.toggle("is-focus", activeMark !== null);

            const title = el("h2", "char-saved-title", t("saved"));
            if (marks.length) title.append(el("span", "char-saved-count", String(marks.length)));
            // Телефон: список згорнутий, розгортається кнопкою (на комп'ютері кнопки не видно)
            const toggle = el("button", "char-saved-toggle", t(savedOpen ? "hide" : "show"));
            toggle.type = "button";
            toggle.setAttribute("aria-expanded", savedOpen ? "true" : "false");
            toggle.addEventListener("click", () => { savedOpen = !savedOpen; update(); });
            const head = el("div", "char-saved-head");
            head.append(title);
            // Помічено більше двох речень — праворуч смітник без підпису (назва — лише для програм читання з екрана)
            if (marks.length > 2) {
                const clear = el("button", "char-saved-clear");
                clear.type = "button";
                clear.setAttribute("aria-label", t("clear"));
                clear.insertAdjacentHTML("beforeend", '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M4 7h16M9.5 7V4.5h5V7M6 7l1 12.5h10L18 7M10 11v5M14 11v5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>');
                clear.addEventListener("click", () => {
                    cleared = readMarks();
                    clearTimeout(undoTimer);
                    undoTimer = setTimeout(() => { cleared = null; side.querySelector(".char-saved-undo")?.remove(); }, UNDO_TIME);
                    saveMarks([]);
                    activeMark = null;
                    update();
                    side.querySelector(".char-saved-undo").focus({ preventScroll: true });
                });
                head.append(clear);
            }
            if (marks.length) cleared = null;
            if (cleared) {
                const undo = el("button", "char-saved-undo");
                undo.type = "button";
                undo.setAttribute("aria-label", t("undo"));
                undo.innerHTML = '<svg class="icon" viewBox="0 0 24 24" aria-hidden="true"><path d="M9 14 4 9l5-5M4 9h10.5a5.5 5.5 0 0 1 0 11H11" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
                undo.addEventListener("click", () => { saveMarks(cleared); update(); });
                head.append(undo);
            }
            head.append(toggle);
            side.classList.toggle("is-open", savedOpen);
            side.replaceChildren(head, el("p", "char-saved-hint", t("hint")));
            if (!marks.length) return;

            const ul = el("ul", "char-saved-list");
            marks.forEach(({ mark, span }) => {
                const li = el("li", "char-saved-item");
                if (span.dataset.key === activeMark) li.classList.add("is-active");
                const go = el("button", "char-saved-go");
                go.type = "button";
                go.setAttribute("aria-label", t("go") + ": " + span.textContent.trim());
                go.append(el("span", "char-saved-para", whereIs(mark.p)), el("span", "char-saved-text", span.textContent.trim()));
                go.addEventListener("click", () => focusOn(span.dataset.key, true));
                const del = el("button", "char-saved-del");
                del.type = "button";
                del.setAttribute("aria-label", t("remove"));
                del.title = t("remove");
                del.innerHTML = '<svg class="icon" aria-hidden="true"><use href="#i-close"/></svg>';
                del.addEventListener("click", () => {
                    saveMarks(readMarks().filter(item => item.p !== mark.p || item.s !== mark.s));
                    if (activeMark === span.dataset.key) activeMark = null;
                    update();
                });
                li.append(go, del);
                ul.append(li);
            });
            side.append(ul);
        }

        // Клік по реченню: нове — зберегти й виділити; збережене — виділити; уже виділене — прибрати помітку
        box.addEventListener("click", event => {
            const span = event.target.closest(".char-s");
            if (!span) { focusOn(null); return; }
            if (window.getSelection && String(window.getSelection()).length) return;   // людина виділяє текст — не заважаємо
            const [p, s] = span.dataset.key.split(":").map(Number);
            const marks = readMarks();
            const saved = marks.some(item => item.p === p && item.s === s);
            if (saved && activeMark === span.dataset.key) {
                saveMarks(marks.filter(item => item.p !== p || item.s !== s));
                focusOn(null);
            } else {
                if (!saved) saveMarks(marks.concat({ p, s }));
                focusOn(span.dataset.key);
            }
        });

        if (parts) head.classList.add("is-part");
        head.append(...(parts ? [partLabel, titleNode] : [titleNode]));
        // Попередження про важкі сцени й позначка, що біографія спільна
        const pair = own && people.find(item => item.id === bios[person.id].pair);
        if (own && bios[person.id].warning) notes.append(el("p", "", bios[person.id].warning[lang()]));
        if (pair) {
            const link = el("a", "", mainName(pair));
            link.href = "character.html?id=" + pair.id;
            const note = el("p", "", t("pair") + " ");
            note.append(link, ".");
            notes.append(note);
        }
        if (notes.children.length) head.append(notes);
        main.append(box, pagers[0]);
        if (own && !isStory) main.append(pdfButton());   // короткий опис із дошки PDF не має
        if (parts) main.append(progress, nextPart);
        if (storyMap) main.append(storyMap.node);
        layout.append(head, main, side);
        if (parts) layout.append(toc);
        panel.replaceChildren(layout);
        showPage(page, false);
        update();
    }

    // Клавіші ← і → гортають сторінки біографії (коли вона відкрита і фокус не на вкладках чи полях)
    document.addEventListener("keydown", event => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        if (document.getElementById("panel-bio").hidden || !goToPage) return;
        if (event.target.closest("input, textarea, [role='tab'], .lb") || event.altKey || event.ctrlKey || event.metaKey) return;
        goToPage(event.key === "ArrowRight" ? 1 : -1);
    });

    // Клік повз біографію або Esc — знімаємо затемнення (помітки лишаються)
    document.addEventListener("click", event => {
        // Кнопки списку перемальовуються під час кліку — такий клік теж «всередині»
        if (activeMark === null || !event.target.isConnected || event.target.closest(".char-bio, .char-saved")) return;
        activeMark = null;
        renderBio();
    });
    document.addEventListener("keydown", event => {
        if (event.key !== "Escape" || activeMark === null) return;
        activeMark = null;
        renderBio();
    });

    /* ---------- 2. Галерея: реф великим зверху, під ним арти ---------- */

    function picture(work, className) {
        const figure = el("figure", className);
        const img = el("img");
        img.src = work.thumb || work.src;
        img.alt = work.title ? work.title[lang()] : person.name[lang()];
        img.loading = "lazy";
        if (work.w && work.h) { img.width = work.w; img.height = work.h; }
        img.dataset.lb = "character";
        if (work.thumb) img.dataset.src = work.src;   // на весь екран — повний файл
        figure.append(img);
        if (work.by) {
            const credit = el("figcaption", "char-credit", t("by") + ": ");
            const name = work.by.url ? el("a", "", work.by.name) : el("span", "", work.by.name);
            if (work.by.url) { name.href = work.by.url; name.target = "_blank"; name.rel = "noopener"; }
            credit.append(name);
            figure.append(credit);
        }
        return figure;
    }

    // Фільтри артів: чиї (mine — авторки, audience — від аудиторії, "" — усі), рік, сортування.
    // Спершу показуємо арти авторки
    const artState = { kind: "mine", year: "", sort: "new" };
    const site = key => window.SiteI18n ? window.SiteI18n.t(key) : key;   // підписи галереї (site.js)
    const CHEVRON = '<svg class="portfolio-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const SORT = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 19V5m0 0L3.5 8.5M7 5l3.5 3.5M17 5v14m0 0 3.5-3.5M17 19l-3.5-3.5" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
    const TICK = '<svg class="portfolio-check" aria-hidden="true"><use href="#i-select-tick"/></svg>';

    function countText(n) {
        const form = lang() === "uk" ? new Intl.PluralRules("uk").select(n) : n === 1 ? "one" : "many";
        return n + " " + site("gallery.count." + form);
    }

    function closeMenus(except) {
        document.querySelectorAll("#panel-gallery [role='menu']").forEach(menu => {
            if (menu === except) return;
            menu.hidden = true;
            menu.previousElementSibling.setAttribute("aria-expanded", "false");
        });
    }

    // Випадний список: key — поле в artState, options — [значення, підпис]
    function dropdown(key, label, options, onChange) {
        const sort = key === "sort";
        const box = el("div", sort ? "portfolio-sort-control" : "portfolio-type-filter");
        const toggle = el("button", sort ? "portfolio-sort" : "portfolio-type-toggle");
        const text = el("span");
        const menu = el("div", sort ? "portfolio-sort-menu" : "portfolio-type-menu");
        toggle.type = "button";
        toggle.setAttribute("aria-haspopup", "menu");
        toggle.setAttribute("aria-expanded", "false");
        toggle.innerHTML = sort ? SORT : CHEVRON;
        if (sort) toggle.title = label;
        else toggle.prepend(text);
        menu.setAttribute("role", "menu");
        menu.setAttribute("aria-label", label);
        menu.hidden = true;
        options.forEach(([value, name]) => {
            const option = el("button", sort ? "portfolio-sort-option" : "portfolio-type-option");
            option.type = "button";
            option.setAttribute("role", "menuitemradio");
            option.dataset.value = value;
            option.append(el("span", "", name));
            option.insertAdjacentHTML("beforeend", TICK);
            option.addEventListener("click", () => {
                artState[key] = value;
                closeMenus();
                onChange();
                toggle.focus();
            });
            menu.append(option);
        });
        toggle.addEventListener("click", () => {
            closeMenus(menu);
            menu.hidden = !menu.hidden;
            toggle.setAttribute("aria-expanded", menu.hidden ? "false" : "true");
        });
        box.append(toggle, menu);
        const paint = () => {
            const current = options.find(([value]) => value === artState[key]);
            text.textContent = current[1];
            toggle.setAttribute("aria-label", label + ": " + current[1]);
            menu.querySelectorAll("button").forEach(option =>
                option.setAttribute("aria-checked", option.dataset.value === artState[key] ? "true" : "false"));
        };
        return { box, paint };
    }

    document.addEventListener("click", event => {
        if (!event.target.closest("#panel-gallery .portfolio-type-filter, #panel-gallery .portfolio-sort-control")) closeMenus();
    });
    document.addEventListener("keydown", event => {
        if (event.key !== "Escape") return;
        const open = document.querySelector("#panel-gallery [role='menu']:not([hidden])");
        if (!open) return;
        closeMenus();
        open.previousElementSibling.focus();
    });

    // Кожен арт стає в найкоротшу колонку, тому найновіші (або найстаріші) завжди у верхньому ряду
    function layoutArts(grid) {
        const width = grid.clientWidth, gap = 12;
        if (!width) return;   // вкладка схована
        const cols = Math.max(1, Math.min(4, Math.floor((width + gap) / (260 + gap))));
        const colW = (width - gap * (cols - 1)) / cols;
        const heights = new Array(cols).fill(0);
        const items = Array.from(grid.children);
        items.forEach(item => { item.style.width = colW + "px"; });
        const sizes = items.map(item => item.offsetHeight);
        items.forEach((item, i) => {
            const col = heights.indexOf(Math.min(...heights));
            item.style.transform = "translate(" + col * (colW + gap) + "px," + heights[col] + "px)";
            heights[col] += sizes[i] + gap;
        });
        grid.style.height = Math.max(0, Math.max(...heights) - gap) + "px";
    }

    const artResize = new ResizeObserver(entries => entries.forEach(entry => layoutArts(entry.target)));

    function artSection(works) {
        const block = el("section", "char-arts");
        const title = el("h2", "char-subtitle", t("arts"));
        if (!works.length) {
            block.append(title, el("p", "char-empty", t("noArts")));
            return block;
        }

        const figures = new Map(works.map(item => [item, picture(item, "char-art")]));
        const yearOf = item => item.date.slice(0, 4);
        const years = Array.from(new Set(works.map(yearOf))).sort().reverse();
        const kindOf = item => item.type === "audience" ? "audience" : "mine";
        // Є арти і авторки, і аудиторії — є з чого вибирати; інакше списку немає і видно все
        const mixed = new Set(works.map(kindOf)).size > 1;
        const first = mixed ? "mine" : "";
        if (!mixed) artState.kind = "";

        const head = el("div", "char-arts-head");
        const info = el("div", "char-arts-info");
        const count = el("span", "char-arts-count");
        count.setAttribute("aria-live", "polite");
        const reset = el("button", "char-arts-reset", site("gallery.reset"));
        reset.type = "button";
        const grid = el("div", "char-art-grid");
        const empty = el("p", "char-empty", t("noMatch"));

        const lists = [
            ...(mixed ? [dropdown("kind", t("whose"), [["mine", t("mine")], ["audience", site("gallery.kind.audience")], ["", t("all")]], update)] : []),
            dropdown("year", site("gallery.year.label"), [["", site("gallery.year.all")]].concat(years.map(year => [year, year])), update),
            dropdown("sort", site("gallery.sort"), [["new", site("portfolio.sort.newOld")], ["old", site("portfolio.sort.oldNew")]], update)
        ];

        function update() {
            const found = works
                .filter(item => (!artState.kind || kindOf(item) === artState.kind) && (!artState.year || yearOf(item) === artState.year))
                .sort((a, b) => a.date.localeCompare(b.date) * (artState.sort === "old" ? 1 : -1));
            grid.replaceChildren(...found.map(item => figures.get(item)));
            layoutArts(grid);
            count.textContent = countText(found.length);
            empty.hidden = found.length > 0;
            reset.hidden = artState.kind === first && !artState.year;
            lists.forEach(list => list.paint());
        }

        reset.addEventListener("click", () => {
            artState.kind = first;
            artState.year = "";
            update();
            lists[0].box.firstChild.focus({ preventScroll: true });
        });
        grid.addEventListener("load", () => layoutArts(grid), true);   // якщо в даних немає розмірів картинки

        info.append(title, count, reset);
        head.append(info);
        if (works.length > 1) {   // один арт фільтрувати немає сенсу
            const row = el("div", "portfolio-filter-row");
            row.append(...lists.map(list => list.box));
            head.append(row);
        }
        block.append(head, empty, grid);
        update();
        artResize.disconnect();
        artResize.observe(grid);
        return block;
    }

    // «Референс Гагана» — у тому самому відмінку, що й «Біографія Гагана»
    function refTitle() {
        return lang() === "uk" ? "Референс " + (GENITIVE[person.id] || mainName(person)) : mainName(person) + "’s reference";
    }

    // Реф у рамці, збоку — кнопка завантаження й цікаві факти (character-facts.js). Без рефа — рамка-заглушка й неактивна кнопка.
    // Завантажується png з gallery-data.js (оригінал без втрат), а на сторінці видно легкий src
    function refRow(item, index) {
        const row = el("div", "char-ref-row");
        const side = el("div", "char-ref-side");
        const link = el(item ? "a" : "button", "pill pill--lg char-ref-download");
        if (item) {
            const file = item.png || item.src;
            link.href = file;
            link.download = refTitle() + file.match(/\.\w+(?=$|\?)/)[0];
        } else {
            link.type = "button";
            link.disabled = true;
        }
        link.append(el("span", "", t("refDownload")));
        link.insertAdjacentHTML("beforeend", '<svg class="icon" aria-hidden="true"><use href="#i-download"/></svg>');
        side.append(link);
        const facts = (window.CHARACTER_FACTS || {})[person.id];
        if (facts && index === 0) {   // рефів може бути кілька, факти — лише біля першого
            const own = facts[lang()];
            if (typeof own === "string") side.append(el("p", "char-facts-text", own));   // маскот: один абзац
            else {
                const list = el("ol", "char-facts-list");
                list.append(...own.map(text => el("li", "", text)));
                side.append(el("h3", "char-facts-title", t("facts")), list);
            }
        }
        row.append(item ? picture(item, "char-ref-img") : el("div", "char-ref-empty", t("noRef")), side);
        return row;
    }

    function renderGallery() {
        const panel = document.getElementById("panel-gallery");
        const refs = (gallery.refs || []).filter(item => item.char === person.id || (item.chars || []).includes(person.id));
        const works = (gallery.works || [])
            .filter(item => item.src && (item.chars || []).includes(person.id));

        const refBlock = el("section", "char-ref");
        refBlock.append(el("h2", "char-subtitle char-ref-title", refTitle()), ...(refs.length ? refs : [null]).map(refRow));

        panel.replaceChildren(refBlock, artSection(works));
    }

    /* ---------- 3. Взаємини: дошка з About Universe, закріплена на цьому персонажі (малює relations.js) ---------- */

    const board = document.getElementById("relations-board");
    const onBoard = !!board && !!(rel.layout && rel.layout.wide[person.id]) && rel.links.some(([a, b]) => a === person.id || b === person.id);
    if (onBoard) board.dataset.person = person.id;

    function renderRelations() {
        if (!onBoard) document.getElementById("panel-relations").replaceChildren(el("p", "char-empty", t("noLinks")));
    }

    /* ---------- Вкладки ---------- */

    const tabs = Array.from(document.querySelectorAll("#char-tabs .tab"));

    function show(tab) {
        tabs.forEach(item => {
            const active = item === tab;
            item.setAttribute("aria-selected", active ? "true" : "false");
            item.tabIndex = active ? 0 : -1;
            document.getElementById(item.getAttribute("aria-controls")).hidden = !active;
        });
    }

    function select(tab) {
        show(tab);
        history.replaceState(null, "", location.search + "#" + tab.dataset.tab);
    }

    function fromHash() {
        const tab = tabs.find(item => item.dataset.tab === location.hash.slice(1));
        if (tab) show(tab);
    }

    tabs.forEach((tab, index) => {
        tab.addEventListener("click", () => select(tab));
        tab.addEventListener("keydown", event => {
            const last = tabs.length - 1;
            const next = { ArrowRight: index === last ? 0 : index + 1, ArrowLeft: index === 0 ? last : index - 1, Home: 0, End: last }[event.key];
            if (next === undefined) return;
            event.preventDefault();
            select(tabs[next]);
            tabs[next].focus();
        });
    });

    function render() {
        renderHead();
        renderBio();
        if (isStory) return;
        renderGallery();
        renderRelations();
    }

    window.addEventListener("hashchange", fromHash);
    if (parts) window.addEventListener("hashchange", () => { useHash = true; renderBio(); });
    document.addEventListener("sitelanguagechange", render);
    render();
    fromHash();
})();
