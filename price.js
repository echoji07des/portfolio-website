/* ==========================================================
   Сторінка Order Service: Price list (змінна категорія).
   Дані тут: щоб додати категорію чи рядок — копіюйте існуючий запис у CATEGORIES.
   Тексти — { en: "...", uk: "..." } (або просто рядок, якщо він однаковий для обох мов).
   Назви категорій беруться зі словника site.js (ключ i18n).
   Статичні тексти блоку (заголовки, Payment method, FAQ) — теж у site.js (price.*, pay.*, faq.*).
   ========================================================== */

(function () {
    "use strict";

    const root = document.getElementById("price-list");
    if (!root) return;

    /* ---------- Дані ---------- */

    // Рядок ціни: { v: значення, note: підпис у дужках (необовʼязково) }
    const MAIN  = { en: "(main page)",  uk: "(головна сторінка)" };
    const INNER = { en: "(inner page)", uk: "(внутрішня сторінка)" };

    const CATEGORIES = [
        {
            key: "uiux",
            i18n: "portfolio.type.uiux",
            collab: {
                en: "Collaboration formats: project-based work, part-time, full-time, contract.",
                uk: "Формати співпраці: проєктна робота, часткова зайнятість, повна зайнятість, контракт."
            },
            rows: [
                {
                    name: { en: "Landing page", uk: "Лендінг" },
                    price: [{ v: "$350 – $500" }],
                    details: {
                        en: "Custom structure, unique UI design, and responsive layouts from scratch.",
                        uk: "Авторська структура, унікальний UI-дизайн і адаптивні макети з нуля."
                    }
                },
                {
                    name: { en: "Landing page Redesign", uk: "Редизайн лендінгу" },
                    price: [{ v: "$250 – $450" }],
                    details: {
                        en: "Visual refresh and UX improvements based on existing content.",
                        uk: "Візуальне оновлення та покращення UX на основі наявного контенту."
                    }
                },
                {
                    name: { en: "Website Design", uk: "Дизайн вебсайту" },
                    price: [{ v: "$350 – $500", note: MAIN }, { v: "$120 – $220", note: INNER }],
                    details: {
                        en: "Custom page design from scratch, basic UI kit, and responsive versions.",
                        uk: "Авторський дизайн сторінки з нуля, базовий UI-кіт і адаптивні версії."
                    }
                },
                {
                    name: { en: "Website Redesign", uk: "Редизайн вебсайту" },
                    price: [{ v: "$250 – $450", note: MAIN }, { v: "$90 – $170", note: INNER }],
                    details: {
                        en: "Visual overhaul and UX enhancements based on your current site structure.",
                        uk: "Візуальне оновлення та UX-покращення на основі поточної структури сайту."
                    }
                },
                {
                    name: { en: "Website Design + AI", uk: "Дизайн вебсайту + AI" },
                    price: [{ v: "$450 – $650", note: MAIN }, { v: "$150 – $280", note: INNER }],
                    details: {
                        en: "Figma design plus functional frontend development using AI tools.",
                        uk: "Дизайн у Figma та робоча фронтенд-розробка за допомогою AI-інструментів."
                    }
                },
                {
                    name: { en: "Website Design + Webflow / Framer", uk: "Дизайн вебсайту + Webflow / Framer" },
                    price: [{ v: "$550 – $800", note: MAIN }, { v: "$200 – $350", note: INNER }],
                    details: {
                        en: "Turnkey design, clean development, basic animations, and CMS setup.",
                        uk: "Дизайн «під ключ», чиста розробка, базові анімації та налаштування CMS."
                    }
                },
                {
                    name: { en: "Product Design", uk: "Продуктовий дизайн" },
                    price: [
                        { v: "$150 – $300", note: { en: "(key screen)", uk: "(ключовий екран)" } },
                        { v: "$60 – $120", note: { en: "(condition / screen)", uk: "(стан / екран)" } }
                    ],
                    details: {
                        en: "Interface design for MVPs, dashboards, and mobile apps with a UI kit.",
                        uk: "Дизайн інтерфейсів для MVP, дашбордів і мобільних застосунків з UI-кітом."
                    }
                }
            ],
            // Блок «Additional» під основною таблицею
            extra: [
                {
                    name: { en: "Animation (Figma Motion)", uk: "Анімація (Figma Motion)" },
                    price: [{ v: { en: "25% to the cost of the layout", uk: "25% від вартості макета" } }],
                    details: {
                        en: "Interface design for MVPs, dashboards, and mobile apps with a UI kit.",
                        uk: "Дизайн інтерфейсів для MVP, дашбордів і мобільних застосунків з UI-кітом."
                    }
                },
                {
                    name: { en: "Prototyping", uk: "Прототипування" },
                    price: [{ v: { en: "15% to the cost of the screen", uk: "15% від вартості екрана" } }],
                    details: {
                        en: "Interface design for MVPs, dashboards, and mobile apps with a UI kit.",
                        uk: "Дизайн інтерфейсів для MVP, дашбордів і мобільних застосунків з UI-кітом."
                    }
                }
            ]
        },
        // Порожні категорії показують повідомлення «ціни буде додано» (price.empty).
        // Щоб заповнити — додайте collab, rows (і за потреби extra) за зразком вище.
        { key: "graphic",      i18n: "portfolio.type.graphic",      rows: [] },
        { key: "illustration", i18n: "portfolio.type.illustration", rows: [] }
    ];

    /* ---------- Елементи ---------- */

    const toggle   = document.getElementById("price-cat-toggle");
    const menu     = document.getElementById("price-cat-menu");
    const wrap     = document.getElementById("price-cat");
    const label    = document.getElementById("price-cat-label");
    const collabEl = document.getElementById("price-collab");
    const table    = document.getElementById("price-table");
    const rowsEl   = document.getElementById("price-rows");
    const emptyEl  = document.getElementById("price-empty");
    const extraEl  = document.getElementById("price-extra");
    const extraRowsEl = document.getElementById("price-extra-rows");

    let current = CATEGORIES[0].key;

    /* ---------- Допоміжні ---------- */

    function lang() {
        const i18n = window.SiteI18n;
        return i18n && i18n.getLang && i18n.getLang() === "uk" ? "uk" : "en";
    }

    function t(key) {
        const i18n = window.SiteI18n;
        return i18n && i18n.t ? i18n.t(key) : key;
    }

    function pick(value) {
        if (value == null) return "";
        return typeof value === "string" ? value : (value[lang()] || value.en || "");
    }

    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    /* ---------- Таблиця ---------- */

    function buildRow(row) {
        const tr = el("tr");

        tr.appendChild(el("td", "price-name", pick(row.name)));

        const priceTd = el("td", "price-cell");
        row.price.forEach(line => {
            const span = el("span", "price-line", pick(line.v));
            if (line.note) span.append(" ", el("span", "price-line-note", pick(line.note)));
            priceTd.appendChild(span);
        });
        tr.appendChild(priceTd);

        tr.appendChild(el("td", "price-details", pick(row.details)));
        return tr;
    }

    function fill(tbody, rows) {
        tbody.replaceChildren(...rows.map(buildRow));
    }

    /* ---------- Категорії ---------- */

    function buildMenu() {
        const check = '<svg class="portfolio-check" aria-hidden="true"><use href="#i-select-tick"/></svg>';
        menu.replaceChildren(...CATEGORIES.map(cat => {
            const btn = el("button", "portfolio-type-option");
            btn.type = "button";
            btn.setAttribute("role", "menuitemradio");
            btn.setAttribute("aria-checked", String(cat.key === current));
            btn.dataset.key = cat.key;
            btn.appendChild(el("span", "", t(cat.i18n)));
            btn.insertAdjacentHTML("beforeend", check);
            return btn;
        }));
    }

    function render() {
        const cat = CATEGORIES.find(c => c.key === current) || CATEGORIES[0];
        const hasRows = cat.rows && cat.rows.length > 0;

        label.textContent = t(cat.i18n);
        collabEl.textContent = hasRows ? pick(cat.collab) : "";
        collabEl.hidden = !hasRows || !cat.collab;

        table.hidden = !hasRows;
        emptyEl.hidden = hasRows;
        fill(rowsEl, hasRows ? cat.rows : []);

        const hasExtra = !!(cat.extra && cat.extra.length);
        extraEl.hidden = !hasExtra;
        fill(extraRowsEl, hasExtra ? cat.extra : []);

        buildMenu();
    }

    /* ---------- Спадний список ---------- */

    function setOpen(open) {
        menu.hidden = !open;
        toggle.setAttribute("aria-expanded", String(open));
    }

    function options() {
        return Array.from(menu.querySelectorAll(".portfolio-type-option"));
    }

    toggle.addEventListener("click", () => setOpen(menu.hidden));

    toggle.addEventListener("keydown", e => {
        if (e.key !== "ArrowDown") return;
        e.preventDefault();
        setOpen(true);
        const list = options();
        (list.find(o => o.dataset.key === current) || list[0]).focus();
    });

    menu.addEventListener("keydown", e => {
        const list = options();
        const i = list.indexOf(document.activeElement);
        if (e.key === "ArrowDown") { e.preventDefault(); list[(i + 1) % list.length].focus(); }
        if (e.key === "ArrowUp")   { e.preventDefault(); list[(i - 1 + list.length) % list.length].focus(); }
    });

    menu.addEventListener("click", e => {
        const btn = e.target.closest(".portfolio-type-option");
        if (!btn) return;
        current = btn.dataset.key;
        render();
        setOpen(false);
        toggle.focus();
    });

    document.addEventListener("click", e => {
        if (!wrap.contains(e.target)) setOpen(false);
    });

    document.addEventListener("keydown", e => {
        if (e.key === "Escape" && !menu.hidden) {
            setOpen(false);
            toggle.focus();
        }
    });

    // Таблиця й назви категорій перекладаються разом із сайтом
    document.addEventListener("sitelanguagechange", render);

    render();
})();
