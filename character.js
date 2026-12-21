/* ==========================================================
   Сторінка персонажа (character.html?id=echo), макет Figma 553:422.
   Один файл на всіх персонажів: id в адресі — той самий, що в characters-data.js.

   Вкладки (вибір зберігається в адресі: #bio, #gallery, #relations):
   1) Біографія — повна біографія з CHARACTER_BIOS (якщо її вже додали),
      а поки її немає — опис з relations-data.js (about)
   2) Галерея — зверху великий реф персонажа (refs у gallery-data.js),
      під ним усі арти, де він є (chars у works)
   3) Взаємини — таблиця всіх зв'язків цього персонажа (links у relations-data.js):
      хто, як він ставиться, як ставляться до нього. Коментар до вибраного рядка — збоку внизу.
      Ехо завжди перша: історія крутиться навколо неї

   Повні біографії й довгі описи — character-bios.js (формат описано на початку файлу).

   Біографія розбита на сторінки (~490 слів, PAGE_WORDS); браузер пам'ятає сторінку, де зупинився читач.
   Помітки в біографії: клік по реченню — воно підкреслюється, решта тексту стає напівпрозорою,
   а речення потрапляє в список «Збережене» збоку. Поміток може бути кілька; клік по пункту списку
   переносить до речення. Клік по вже вибраному реченню прибирає помітку, клік повз текст або Esc — знімає затемнення.
   Браузер пам'ятає помітки (localStorage, ключ echoji07-marks: { echo: [{ p: 4, s: 1 }] } — номер абзацу й речення).
   Дані лишаються на пристрої читача, на сервер нічого не йде.
   ========================================================== */

(function () {
    "use strict";

    const people = window.CHARACTERS || [];
    const rel = window.RELATIONS || { types: {}, links: [], about: {} };
    const gallery = window.GALLERY || { works: [], refs: [] };
    const bios = window.CHARACTER_BIOS || {};

    const id = new URLSearchParams(location.search).get("id") || "echo";
    const person = people.find(item => item.id === id) || people.find(item => item.id === "echo");
    if (!person) return;

    const byId = new Map(people.map(item => [item.id, item]));
    const lang = () => window.SiteI18n && window.SiteI18n.getLang() === "uk" ? "uk" : "en";

    // Підписи сторінки (EN / UA)
    const TEXT = {
        en: {
            bio: "Biography", gallery: "Gallery", relations: "Relationships", tabs: "Character sections",
            species: "Species", age: "Age", birthday: "Birthday", height: "Height", type: "Personality",
            noBio: "The biography is still in the works.",
            saved: "Saved", hint: "Click a sentence to mark it. Click it again to remove the mark.",
            para: "paragraph {n}", show: "Show", hide: "Hide",
            pages: "Biography pages", prev: "Previous", next: "Next", page: "Page {n}", pageShort: "Page {n}", remove: "Remove mark", go: "Go to the mark",
            ref: "Reference", noRef: "The reference sheet will appear here soon.",
            arts: "Art", noArts: "No art yet.", by: "Art by",
            who: "Character", mine: "{name} feels", theirs: "Feels about {name}",
            noLinks: "No relationships on the board yet.",
            pick: "Choose a row to read about their relationship."
        },
        uk: {
            bio: "Біографія", gallery: "Галерея", relations: "Взаємини", tabs: "Розділи персонажа",
            species: "Вид", age: "Вік", birthday: "День народження", height: "Зріст", type: "Тип особистості",
            noBio: "Біографія ще в роботі.",
            saved: "Збережене", hint: "Натисніть на речення, щоб зробити помітку. Ще раз — щоб прибрати її.",
            para: "абзац {n}", show: "Показати", hide: "Сховати",
            pages: "Сторінки біографії", prev: "Попередня", next: "Наступна", page: "Сторінка {n}", pageShort: "Стор. {n}", remove: "Прибрати помітку", go: "Перейти до помітки",
            ref: "Референс", noRef: "Тут незабаром з'явиться референс.",
            arts: "Арти", noArts: "Артів поки немає.", by: "Автор арту",
            who: "Персонаж", mine: "Як ставиться {name}", theirs: "Як ставляться до {name}",
            noLinks: "Взаємин на дошці поки немає.",
            pick: "Виберіть рядок, щоб прочитати про їхні стосунки."
        }
    };
    const t = key => TEXT[lang()][key];

    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined && text !== null) node.textContent = text;
        return node;
    }

    // «Кай Вей \\ Кеджин» → основне ім'я і кличка окремо
    const nameOf = item => item.name[lang()].split(" \\ ");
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
        [["species", person.species && person.species[lang()]], ["age", age(person.age)],
         ["birthday", birthday(person.birthday)], ["height", height(person.height)], ["type", person.type]]
            .filter(([, value]) => value)
            .forEach(([key, value]) => {
                const row = el("div", "char-fact");
                row.append(el("dt", "", t(key)), el("dd", "", value));
                facts.append(row);
            });

        const tabs = document.getElementById("char-tabs");
        tabs.setAttribute("aria-label", t("tabs"));
        tabs.querySelectorAll(".tab").forEach(tab => { tab.textContent = t(tab.dataset.tab); });
    }

    /* ---------- 1. Біографія з помітками ---------- */

    const MARKS_KEY = "echoji07-marks";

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

    let activeMark = null;
    let savedOpen = false;   // телефон: розгорнутий список «Збережене»   // «абзац:речення», яке зараз виділене (решта тексту напівпрозора)

    function renderBio() {
        const panel = document.getElementById("panel-bio");
        const own = bios[person.id] && bios[person.id].bio;
        const about = rel.about[person.id];
        const list = own ? own[lang()] : about ? about[lang()].split("\n").filter(Boolean) : [];
        if (!list.length) {
            panel.replaceChildren(el("p", "char-empty", t("noBio")));
            return;
        }

        const layout = el("div", "char-read");
        const main = el("div", "char-read-main");
        const box = el("div", "char-bio");
        const spans = new Map();   // «p:s» → <span>

        // Сторінки: абзаци групуються приблизно по PAGE_WORDS слів.
        // Межі сторінок рахуються за українським текстом, щоб в обох мовах сторінка N була та сама
        const base = own && own.uk && own.uk.length === list.length ? own.uk : list;
        // Сторінки рівні: скільки їх виходить по PAGE_WORDS — і текст ділиться між ними порівну
        const sizes = base.map(text => text.split(/\s+/).length);
        const total = sizes.reduce((sum, size) => sum + size, 0);
        const wanted = Math.max(1, Math.round(total / PAGE_WORDS));
        const target = total / wanted;
        const pageOf = [];
        let pageCount = 0, words = 0;
        sizes.forEach((size, p) => {
            // Абзац іде на нову сторінку, якщо більша його половина вже не влазить у цю
            if (p > 0 && words + size / 2 > target && pageCount < wanted - 1) { pageCount++; words = 0; }
            words += size;
            pageOf[p] = pageCount;
        });
        pageCount++;
        const pages = Array.from({ length: pageCount }, (_, i) => {
            const node = el("div", "char-bio-page");
            node.dataset.page = i;
            box.append(node);
            return node;
        });
        let page = Math.min(readPage(), pageCount - 1);

        list.forEach((text, p) => {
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

        // Гортання: ← Попередня · 3 / 9 · Наступна →, під текстом і над ним
        const pagers = [el("nav", "char-pager char-pager--top"), el("nav", "char-pager")];

        function showPage(next, scrollUp) {
            page = Math.max(0, Math.min(pageCount - 1, next));
            savePage(page);
            pages.forEach((node, i) => { node.hidden = i !== page; });
            pagers.forEach(nav => {
                nav.setAttribute("aria-label", t("pages"));
                const prev = el("button", "char-pager-btn", "← " + t("prev"));
                prev.type = "button";
                prev.disabled = page === 0;
                prev.addEventListener("click", () => showPage(page - 1, true));
                const nextBtn = el("button", "char-pager-btn", t("next") + " →");
                nextBtn.type = "button";
                nextBtn.disabled = page === pageCount - 1;
                nextBtn.addEventListener("click", () => showPage(page + 1, true));
                // Номери сторінок
                const nums = el("div", "char-pager-nums");
                for (let i = 0; i < pageCount; i++) {
                    const num = el("button", "char-pager-num", String(i + 1));
                    num.type = "button";
                    num.setAttribute("aria-label", t("page").replace("{n}", i + 1));
                    if (i === page) num.setAttribute("aria-current", "page");
                    num.addEventListener("click", () => showPage(i, true));
                    nums.append(num);
                }
                nav.replaceChildren(prev, nums, nextBtn);
            });
            if (scrollUp) {
                const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
                const top = main.getBoundingClientRect().top + window.scrollY - 24;
                if (window.scrollY > top) window.scrollTo({ top, behavior: calm ? "auto" : "smooth" });
            }
        }
        goToPage = showPage;

        // Збережене: збоку, прилипає під час прокрутки
        const side = el("aside", "char-saved");
        side.setAttribute("aria-label", t("saved"));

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
            head.append(title, toggle);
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
                go.append(el("span", "char-saved-para", t("pageShort").replace("{n}", pageOf[mark.p] + 1) + " · " + t("para").replace("{n}", mark.p + 1)), el("span", "char-saved-text", span.textContent.trim()));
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

        main.append(pagers[0], box, pagers[1]);
        layout.append(main, side);
        panel.replaceChildren(layout);
        showPage(page, false);
        update();
    }

    // Клавіші ← і → гортають сторінки біографії (коли вона відкрита і фокус не на вкладках чи полях)
    document.addEventListener("keydown", event => {
        if (event.key !== "ArrowLeft" && event.key !== "ArrowRight") return;
        if (document.getElementById("panel-bio").hidden || !goToPage) return;
        if (event.target.closest("input, textarea, [role='tab'], .lb") || event.altKey || event.ctrlKey || event.metaKey) return;
        goToPage(readPage() + (event.key === "ArrowRight" ? 1 : -1), true);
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

    function renderGallery() {
        const panel = document.getElementById("panel-gallery");
        const refs = (gallery.refs || []).filter(item => item.char === person.id || (item.chars || []).includes(person.id));
        const works = (gallery.works || [])
            .filter(item => item.src && (item.chars || []).includes(person.id))
            .sort((a, b) => String(b.date).localeCompare(String(a.date)));

        const refBlock = el("section", "char-ref");
        refBlock.append(el("h2", "char-subtitle", t("ref")));
        if (refs.length) refs.forEach(item => refBlock.append(picture(item, "char-ref-img")));
        else refBlock.append(el("div", "char-ref-empty", t("noRef")));

        const artBlock = el("section", "char-arts");
        artBlock.append(el("h2", "char-subtitle", t("arts")));
        if (works.length) {
            const grid = el("div", "char-art-grid");
            works.forEach(item => grid.append(picture(item, "char-art")));
            artBlock.append(grid);
        } else artBlock.append(el("p", "char-empty", t("noArts")));

        panel.replaceChildren(refBlock, artBlock);
    }

    /* ---------- 3. Взаємини: таблиця + коментар збоку внизу ---------- */

    // Рядки: [інший персонаж, почуття цього персонажа, почуття іншого, коментар UA, EN]
    function rows() {
        const list = [];
        rel.links.forEach(([a, b, kind, uk, en]) => {
            if (a !== person.id && b !== person.id) return;
            const [first, second] = Array.isArray(kind) ? kind : [kind, kind];
            const mine = a === person.id;
            const other = mine ? b : a;
            if (!byId.has(other)) return;
            list.push({ other, me: mine ? first : second, them: mine ? second : first, uk, en });
        });
        // Ехо — перша, решта в порядку дошки
        return list.sort((x, y) => (y.other === "echo") - (x.other === "echo"));
    }

    function chip(kind) {
        const type = rel.types[kind];
        const node = el("span", "char-chip");
        if (!type) return node;
        const dot = el("span", "char-chip-dot");
        dot.style.background = type.color;
        node.append(dot, type[lang()]);
        return node;
    }

    let selected = null;

    function renderRelations() {
        const panel = document.getElementById("panel-relations");
        const list = rows();
        if (!list.length) {
            panel.replaceChildren(el("p", "char-empty", t("noLinks")));
            return;
        }
        if (!list.some(row => row.other === selected)) selected = list[0].other;

        const name = mainName(person);
        const wrap = el("div", "char-rel");
        const table = el("table", "char-rel-table");
        const head = el("thead");
        const headRow = el("tr");
        [t("who"), t("mine").replace("{name}", name), t("theirs").replace("{name}", name)]
            .forEach(text => headRow.append(Object.assign(el("th", "", text), { scope: "col" })));
        head.append(headRow);

        const body = el("tbody");
        const note = el("aside", "char-rel-note");
        note.setAttribute("aria-live", "polite");

        function showNote(row) {
            const other = byId.get(row.other);
            const title = el("h3", "char-rel-note-title", name + " — " + mainName(other));
            const link = el("a", "char-rel-note-link", mainName(other) + " →");
            link.href = "character.html?id=" + row.other + "#relations";
            note.replaceChildren(title, el("p", "", row[lang()]), link);
        }

        list.forEach(row => {
            const other = byId.get(row.other);
            const tr = el("tr", "char-rel-row");
            const who = el("th");
            who.scope = "row";
            // Кнопка вибирає рядок: коментар з'являється збоку
            const pick = el("button", "char-rel-pick");
            pick.type = "button";
            const avatar = el("span", "char-rel-avatar");
            if (other.src) {
                const img = el("img");
                img.src = other.src;
                img.alt = "";
                img.loading = "lazy";
                avatar.append(img);
            }
            pick.append(avatar, el("span", "", mainName(other)));
            who.append(pick);

            const me = el("td"); me.append(chip(row.me));
            const them = el("td"); them.append(chip(row.them));
            tr.append(who, me, them);

            const choose = () => {
                selected = row.other;
                body.querySelectorAll(".char-rel-row").forEach(item => item.classList.toggle("is-selected", item === tr));
                body.querySelectorAll(".char-rel-pick").forEach(btn => btn.setAttribute("aria-pressed", btn === pick ? "true" : "false"));
                showNote(row);
            };
            pick.addEventListener("click", choose);
            tr.addEventListener("click", event => { if (!event.target.closest("button")) choose(); });
            if (row.other === selected) {
                tr.classList.add("is-selected");
                pick.setAttribute("aria-pressed", "true");
                showNote(row);
            } else pick.setAttribute("aria-pressed", "false");
            body.append(tr);
        });

        table.append(head, body);
        const scroller = el("div", "char-rel-scroll");
        scroller.append(table);
        wrap.append(scroller, note);
        panel.replaceChildren(wrap);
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
        renderGallery();
        renderRelations();
    }

    window.addEventListener("hashchange", fromHash);
    document.addEventListener("sitelanguagechange", render);
    render();
    fromHash();
})();
