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

    // Рядок про формати співпраці, спільний для всіх категорій
    const COLLAB = {
        en: "Collaboration formats: project-based work, part-time, full-time, contract.",
        uk: "Формати співпраці: проєктна робота, часткова зайнятість, повна зайнятість, контракт."
    };

    const CATEGORIES = [
        {
            key: "uiux",
            i18n: "portfolio.type.uiux",
            collab: COLLAB,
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
        {
            key: "graphic",
            i18n: "portfolio.type.graphic",
            collab: COLLAB,
            rows: [],
            // Дві таблиці з назвами. У digital є колонка motion (null = Unavailable)
            groups: [
                {
                    type: "digital",
                    title: { en: "Digital Design Services", uk: "Послуги цифрового дизайну" },
                    rows: [
                        {
                            name: { en: "Social Media Design", uk: "Дизайн для соцмереж" },
                            price: [{ v: "$15 – $25", note: { en: "(1 static item)", uk: "(1 статичний елемент)" } }],
                            motion: [{ v: "$15 – $30", note: { en: "(motion per item)", uk: "(моушн за елемент)" } }],
                            details: {
                                en: "Custom templates for posts, stories, and profile packaging. Optional smooth motion graphics for posts & stories.",
                                uk: "Авторські шаблони дописів, stories та оформлення профілю. За бажанням плавна моушн-графіка."
                            }
                        },
                        {
                            name: { en: "Presentation Design", uk: "Дизайн презентацій" },
                            price: [
                                { v: "$12 – $20", note: { en: "(per slide)", uk: "(за слайд)" } },
                                { v: { en: "*min from 5 slides", uk: "*мінімум від 5 слайдів" } }
                            ],
                            motion: [{ v: "$10 – $20", note: { en: "(animated slide)", uk: "(анімований слайд)" } }],
                            details: {
                                en: "Structured pitch decks and business presentations with custom graphics, typography, and dynamic slide transitions.",
                                uk: "Структуровані пітч-деки та бізнес-презентації з авторською графікою, типографікою й динамічними переходами."
                            }
                        },
                        {
                            name: { en: "Infographics & Guides", uk: "Інфографіка та гайди" },
                            price: [{ v: "$70 – $150", note: { en: "(static)", uk: "(статика)" } }],
                            motion: [{ v: "$40 – $90", note: { en: "(motion graphics)", uk: "(моушн-графіка)" } }],
                            details: {
                                en: "Visually engaging checklists, PDF lead magnets, and animated data visualization for digital platforms.",
                                uk: "Виразні чеклисти, PDF лід-магніти та анімована візуалізація даних для цифрових платформ."
                            }
                        },
                        {
                            name: { en: "Email Newsletter", uk: "Email-розсилка" },
                            price: [{ v: "$60 – $120" }],
                            motion: null,
                            details: {
                                en: "Responsive email layout design aligned with your brand style for high conversion.",
                                uk: "Адаптивний дизайн листів у стилі вашого бренду для високої конверсії."
                            }
                        },
                        {
                            name: { en: "Digital Banners", uk: "Цифрові банери" },
                            price: [
                                { v: "$40 – $90", note: { en: "(pack/set)", uk: "(набір)" } },
                                { v: "$25 – $45", note: { en: "(channel cover)", uk: "(обкладинка каналу)" } },
                                { v: "$15 – $25", note: { en: "(avatar)", uk: "(аватар)" } }
                            ],
                            motion: null,
                            details: {
                                en: "Eye-catching covers and ad creatives for YouTube, Twitch, social media, and web ads.",
                                uk: "Помітні обкладинки та рекламні креативи для YouTube, Twitch, соцмереж і вебреклами."
                            }
                        },
                        {
                            name: { en: "Photo Retouching", uk: "Ретуш фото" },
                            price: [{ v: "$10 – $25", note: { en: "(per photo)", uk: "(за фото)" } }],
                            motion: null,
                            details: {
                                en: "High-end color correction, skin retouching, object removal, and background replacement.",
                                uk: "Якісна кольорокорекція, ретуш шкіри, видалення обʼєктів і заміна фону."
                            }
                        }
                    ]
                },
                {
                    type: "brand",
                    title: { en: "Branding", uk: "Брендинг" },
                    rows: [
                        {
                            name: { en: "Logotype", uk: "Логотип" },
                            price: [{ v: "$80 – $180" }],
                            details: {
                                en: "Primary logo design with 2–3 initial concepts, color variations, and vector source files.",
                                uk: "Основний логотип із 2–3 початковими концепціями, колірними варіаціями та векторними файлами."
                            }
                        },
                        {
                            name: { en: "Visual Identity & Guideline", uk: "Фірмовий стиль і гайдлайн" },
                            price: [{ v: "$200 – $400" }],
                            details: {
                                en: "Complete brand look including logo suite, color palette, typography, and a brand usage guide.",
                                uk: "Повний образ бренду: набір логотипів, палітра, типографіка та правила використання."
                            }
                        },
                        {
                            name: { en: "Brandbook", uk: "Брендбук" },
                            price: [{ v: "$350 – $650" }],
                            details: {
                                en: "In-depth brand manual covering visual rules, tone of voice, stationery, and social media mockups.",
                                uk: "Детальний посібник бренду: візуальні правила, tone of voice, ділова документація та мокапи для соцмереж."
                            }
                        },
                        {
                            name: { en: "Guideline", uk: "Гайдлайн" },
                            price: [{ v: "$150 – $300" }],
                            details: {
                                en: "Modernizing an existing logo and visual style while keeping your core brand recognition.",
                                uk: "Оновлення наявного логотипа та візуального стилю зі збереженням впізнаваності бренду."
                            }
                        }
                    ],
                    // Примітка під таблицею Branding
                    note: {
                        en: "*The total cost for brand development is determined by additional requirements, such as the design of business cards, banners, a landing page, or illustrations.",
                        uk: "*Загальна вартість розробки бренду залежить від додаткових потреб, наприклад дизайну візиток, банерів, лендінгу чи ілюстрацій."
                    }
                },
                {
                    type: "brand",   // ті самі три колонки, що у Branding
                    title: { en: "Polygraphy Design Services", uk: "Послуги поліграфічного дизайну" },
                    rows: [
                        {
                            name: { en: "Business Cards", uk: "Візитки" },
                            price: [{ v: "$20 – $35", note: { en: "(1 layout)", uk: "(1 макет)" } }],
                            details: {
                                en: "Single or double-sided custom business card design with print-ready files.",
                                uk: "Авторський одно- або двосторонній дизайн візиток із файлами для друку."
                            }
                        },
                        {
                            name: { en: "Flyers & Postcards", uk: "Флаєри та листівки" },
                            price: [{ v: "$30 – $55", note: "(A6 / A5 / A4)" }],
                            details: {
                                en: "Eye-catching promotional flyers and handouts tailored to your brand identity.",
                                uk: "Помітні промофлаєри та роздаткові матеріали у стилі вашого бренду."
                            }
                        },
                        {
                            name: { en: "Brochures & Booklets", uk: "Брошури та буклети" },
                            price: [{ v: "$50 – $90", note: { en: "(bi-fold / tri-fold)", uk: "(2 або 3 згини)" } }],
                            details: {
                                en: "Structured multi-fold layouts with clean typography and custom grid systems.",
                                uk: "Структуровані макети зі згинами, чистою типографікою та авторськими сітками."
                            }
                        },
                        {
                            name: { en: "Menu & Catalogs", uk: "Меню та каталоги" },
                            price: [
                                { v: "$25 – $40", note: { en: "(first page)", uk: "(перша сторінка)" } },
                                { v: "$12 – $20", note: INNER }
                            ],
                            details: {
                                en: "Elegant event invitations, gift vouchers, and certificates ready for special finishes.",
                                uk: "Елегантні запрошення, подарункові ваучери та сертифікати, готові до особливої обробки."
                            }
                        },
                        {
                            name: { en: "Stickers & Merch", uk: "Наліпки та мерч" },
                            price: [
                                { v: "$10 – $15", note: { en: "(1 sticker)", uk: "(1 наліпка)" } },
                                { v: "$35 – $60", note: { en: "(pack / print)", uk: "(набір / принт)" } }
                            ],
                            details: {
                                en: "Custom sticker packs and branded prints for apparel, totes, and mugs.",
                                uk: "Авторські набори наліпок і брендовані принти для одягу, шоперів і горнят."
                            }
                        },
                        {
                            name: { en: "Posters & Banners", uk: "Плакати та банери" },
                            price: [{ v: "$40 – $75", note: { en: "(up to A1 / large)", uk: "(до A1 / великі)" } }],
                            details: {
                                en: "High-impact event posters, roll-ups, and outdoor banners prepared for large-scale print.",
                                uk: "Виразні афіші, рол-апи та зовнішні банери, підготовлені до широкоформатного друку."
                            }
                        },
                        {
                            name: { en: "Packaging & Labels", uk: "Паковання та етикетки" },
                            price: [{ v: "$60 – $130", note: { en: "(per SKU)", uk: "(за SKU)" } }],
                            details: {
                                en: "Custom product labels, box dielines, and packaging design that stands out on shelves.",
                                uk: "Авторські етикетки, розгортки коробок і дизайн паковання, помітний на полиці."
                            }
                        }
                    ]
                }
            ]
        },
        {
            key: "illustration",
            i18n: "portfolio.type.illustration",
            collab: COLLAB,
            rows: [
                {
                    name: { en: "Editorial Art\nSpot Art (etc.)", uk: "Редакційні ілюстрації\nSpot Art (тощо)" },
                    price: [{ v: "$50 – $120" }],
                    details: {
                        en: "Custom spot illustrations for articles, newsletters, presentations, and packaging.",
                        uk: "Авторські точкові ілюстрації для статей, розсилок, презентацій і паковання."
                    }
                },
                {
                    name: { en: "Pattern", uk: "Патерн" },
                    price: [{ v: "$50 – $100" }],
                    details: {
                        en: "Seamless repeating patterns for packaging, textiles, branding, and digital backgrounds.",
                        uk: "Безшовні патерни для паковання, текстилю, брендингу та цифрових фонів."
                    }
                },
                {
                    name: { en: "Stickers & Merch", uk: "Наліпки та мерч" },
                    price: [
                        { v: "$10 – $15", note: { en: "(1 sticker)", uk: "(1 наліпка)" } },
                        { v: "$35 – $60", note: { en: "(pack / print)", uk: "(набір / принт)" } }
                    ],
                    details: {
                        en: "Visual refresh and UX improvements based on existing content.",
                        uk: "Візуальне оновлення та покращення UX на основі наявного контенту."
                    }
                },
                {
                    name: { en: "Custom Icons", uk: "Авторські іконки" },
                    price: [{ v: "$40 – $80", note: { en: "(set of 5–10)", uk: "(набір із 5–10)" } }],
                    details: {
                        en: "Cohesive vector icon sets tailored to your brand style for websites, apps, and social media.",
                        uk: "Цілісні набори векторних іконок у стилі вашого бренду для сайтів, застосунків і соцмереж."
                    }
                },
                {
                    name: { en: "Mascot Character", uk: "Персонаж-маскот" },
                    price: [{ v: "$100 – $250" }],
                    details: {
                        en: "Unique brand character design with custom poses and expressions for marketing and merch.",
                        uk: "Унікальний персонаж бренду з позами та емоціями для маркетингу й мерчу."
                    }
                },
                {
                    name: { en: "Raster", uk: "Растр" },
                    price: [],
                    artButton: true,
                    details: {
                        en: "If you want a raster image, it’s better to reach out via the Art Side. If you can’t find it, come back and get in touch here.",
                        uk: "Якщо вам потрібне растрове зображення, краще звернутися через Арт Сторінку. Якщо не знайдете, повертайтеся і напишіть тут."
                    }
                }
            ]
        }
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
    const groupsEl = document.getElementById("price-groups");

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

    function priceCell(lines) {
        const td = el("td", "price-cell");
        lines.forEach(line => {
            const span = el("span", "price-line", pick(line.v));
            if (line.note) span.append(" ", el("span", "price-line-note", pick(line.note)));
            td.appendChild(span);
        });
        return td;
    }

    // Таблиці з назвами (Graphic Design) і примітка під ними
    function fillGroups(cat) {
        const nodes = [];
        (cat.groups || []).forEach(group => {
            const tableNode = el("table", "price-table price-table--" + group.type);
            const tbody = el("tbody");
            group.rows.forEach(row => {
                const tr = el("tr");
                tr.appendChild(el("td", "price-name", pick(row.name)));
                tr.appendChild(priceCell(row.price));
                if (group.type === "digital") {
                    tr.appendChild(row.motion
                        ? priceCell(row.motion)
                        : el("td", "price-cell price-cell--off", lang() === "uk" ? "Недоступно" : "Unavailable"));
                }
                tr.appendChild(el("td", "price-details", pick(row.details)));
                tbody.appendChild(tr);
            });
            tableNode.appendChild(tbody);
            nodes.push(el("h3", "price-group-title", pick(group.title)), tableNode);
            if (group.note) nodes.push(el("p", "price-group-note", pick(group.note)));
        });
        groupsEl.replaceChildren(...nodes);
    }

    function buildRow(row) {
        const tr = el("tr");

        tr.appendChild(el("td", "price-name", pick(row.name)));

        const priceTd = el("td", "price-cell");
        row.price.forEach(line => {
            const span = el("span", "price-line", pick(line.v));
            if (line.note) span.append(" ", el("span", "price-line-note", pick(line.note)));
            priceTd.appendChild(span);
        });
        // Кнопка Art Side замість ціни. Поки арт-сторінка не готова, як і в меню, лише hover
        if (row.artButton) {
            const btn = el("button", "pill pill--lg");
            btn.type = "button";
            btn.appendChild(el("span", "", t("nav.art")));
            btn.insertAdjacentHTML("beforeend", '<svg class="icon" aria-hidden="true"><use href="#i-arrow-out"/></svg>');
            priceTd.appendChild(btn);
        }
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
        const hasContent = hasRows || !!(cat.groups && cat.groups.length);

        label.textContent = t(cat.i18n);
        collabEl.textContent = hasContent ? pick(cat.collab) : "";
        collabEl.hidden = !hasContent || !cat.collab;

        table.hidden = !hasRows;
        emptyEl.hidden = hasContent;
        fill(rowsEl, hasRows ? cat.rows : []);
        fillGroups(cat);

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

    /* ---------- FAQ: нижня лінія на одному рівні з нижньою лінією основної таблиці ---------- */

    const faq     = root.querySelector(".order-faq");
    const payCopy = root.querySelector(".pay-copy");
    const priceCol = root.querySelector(".order-price");
    const payCol  = root.querySelector(".order-pay");

    function alignFaq() {
        if (!faq || !payCopy || !priceCol || !payCol) return;

        // Одна колонка (вузький екран) або таблиці немає: звичайний відступ із CSS
        const stacked = payCol.getBoundingClientRect().left <= priceCol.getBoundingClientRect().left + 1;
        // Для Graphic Design основною вважається перша таблиця групи
        const anchor = table.hidden ? groupsEl.querySelector(".price-table") : table;
        if (stacked || !anchor) {
            faq.style.marginTop = "";
            return;
        }

        // Висота FAQ у закритому стані: відкриті відповіді не рахуємо, тому вони розкриваються вниз
        let height = faq.getBoundingClientRect().height;
        faq.querySelectorAll(".acc-panel").forEach(p => { height -= p.getBoundingClientRect().height; });

        const gap = anchor.getBoundingClientRect().bottom - payCopy.getBoundingClientRect().bottom - height;
        faq.style.marginTop = Math.max(24, gap) + "px";
    }

    if (window.ResizeObserver) {
        const observer = new ResizeObserver(alignFaq);
        [root, priceCol, table, groupsEl, payCopy].forEach(node => { if (node) observer.observe(node); });
    }
    window.addEventListener("resize", alignFaq);
    if (document.fonts) document.fonts.ready.then(alignFaq);
    alignFaq();
})();
