/* ==========================================================
   Сторінка About Universe (art.html): категорії під описом.
   Вкладка показує свій розділ. Вибір зберігається в адресі:
   art.html#characters, #species, #locations, #stories —
   туди ж ведуть чіпи Characters і Stories з головної.
   ========================================================== */

(function () {
    "use strict";

    const tabs = Array.from(document.querySelectorAll(".universe-controls .tab"));
    if (!tabs.length) return;

    function show(tab) {
        tabs.forEach(item => {
            const active = item === tab;
            item.setAttribute("aria-selected", active ? "true" : "false");
            item.tabIndex = active ? 0 : -1;
            document.getElementById(item.getAttribute("aria-controls")).hidden = !active;
        });
        // Фільтр і сортування стосуються лише персонажів
        document.getElementById("character-filters").hidden = tab.dataset.tab !== "characters";
        // Теги «Повноцінні історії» і «Начерки» — лише історій
        document.getElementById("story-filters").hidden = tab.dataset.tab !== "stories";
    }

    function select(tab) {
        show(tab);
        history.replaceState(null, "", "#" + tab.dataset.tab);
    }

    function fromHash() {
        const tab = tabs.find(item => item.dataset.tab === location.hash.slice(1));
        if (tab) show(tab);
    }

    tabs.forEach((tab, index) => {
        tab.addEventListener("click", () => select(tab));

        // Клавіатура: стрілки, Home і End
        tab.addEventListener("keydown", event => {
            const last = tabs.length - 1;
            const next = {
                ArrowRight: index === last ? 0 : index + 1,
                ArrowLeft: index === 0 ? last : index - 1,
                Home: 0,
                End: last
            }[event.key];
            if (next === undefined) return;
            event.preventDefault();
            select(tabs[next]);
            tabs[next].focus();
        });
    });

    window.addEventListener("hashchange", fromHash);
    fromHash();
})();

/* ---------- Побічні історії (дані — stories-data.js): обкладинка, назва й рейтинг, опис, порада, статус і частини, дата; картка веде на story.html ---------- */

(function () {
    "use strict";

    const list = document.getElementById("story-cards");
    const stories = window.STORIES;
    if (!list || !stories) return;

    const filters = document.getElementById("story-filters");
    const empty = document.getElementById("story-empty");
    let kind = "";   // "" — усі, "full" або "draft"

    const STATUS = {
        en: { label: "Status", active: "Active", frozen: "Frozen", finished: "Finished" },
        uk: { label: "Статус", active: "Активно", frozen: "Заморожено", finished: "Завершено" }
    };

    const TEXT = {
        en: { rating: "Age rating", updated: "Updated", parts: { one: "part", other: "parts" } },
        uk: { rating: "Віковий рейтинг", updated: "Оновлено", parts: { one: "частина", few: "частини", many: "частин" } }
    };

    // 3 → «3 частини» / "3 parts"
    function parts(count, lang) {
        return count + " " + TEXT[lang].parts[new Intl.PluralRules(lang).select(count)];
    }

    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    function card(story, lang) {
        const photo = el("div", "character-photo");
        if (story.src) {
            const img = el("img");
            img.src = story.thumb || story.src;
            img.alt = "";   // назва є поруч, у посиланні
            img.loading = "lazy";
            photo.append(img);
        }

        const link = el("a", "character-link", story.name[lang]);
        link.href = "story.html?id=" + story.id;
        const title = el("h2", "character-name");
        title.append(link);

        const status = el("p", "character-line story-state");
        const value = el("span", "story-status is-" + story.status, STATUS[lang][story.status]);
        value.prepend(el("span", "visually-hidden", STATUS[lang].label + ": "));
        status.append(value);
        if (story.parts) status.append(el("span", "", parts(story.parts, lang)));

        // Назва і рейтинг в одному рядку, як ім'я і вік у персонажів
        const head = el("div", "character-line character-head");
        head.append(title);
        if (story.rating) {
            const rating = el("span", "character-age", story.rating);
            rating.prepend(el("span", "visually-hidden", TEXT[lang].rating + ": "));
            head.append(rating);
        }

        const info = el("div", "character-info story-info");
        info.append(head);
        if (story.tagline) info.append(el("p", "story-tagline", story.tagline[lang]));
        if (story.hint) info.append(el("p", "story-hint", story.hint[lang]));
        info.append(status);
        if (story.updated) {
            const updated = el("p", "character-line");
            updated.append(el("span", "", TEXT[lang].updated), el("span", "", story.updated.split("-").reverse().join(".")));
            info.append(updated);
        }
        const item = el("li", "character-card");
        item.append(photo, info);
        return item;
    }

    function render() {
        const lang = window.SiteI18n && window.SiteI18n.getLang() === "uk" ? "uk" : "en";
        const shown = stories.filter(story => !kind || (story.kind || "full") === kind);
        list.replaceChildren(...shown.map(story => card(story, lang)));
        empty.hidden = shown.length > 0;
        filters.querySelectorAll("button").forEach(btn => btn.setAttribute("aria-pressed", btn.dataset.kind === kind ? "true" : "false"));
    }

    // Теги: повноцінні історії або начерки; повторний клік — знову всі
    filters.addEventListener("click", event => {
        const btn = event.target.closest("button");
        if (!btn) return;
        kind = kind === btn.dataset.kind ? "" : btn.dataset.kind;
        render();
    });

    document.addEventListener("sitelanguagechange", render);
    render();
})();

/* ---------- Картки видів (дані — species-data.js): малюнок, назва, кількість населення й короткий опис, якщо він є ---------- */

(function () {
    "use strict";

    const list = document.getElementById("species-cards");
    const data = window.SPECIES;
    if (!list || !data) return;

    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    function card(kind, lang) {
        const photo = el("div", "character-photo");
        if (kind.src) {
            const img = el("img");
            img.src = kind.src;
            img.alt = "";   // назва є поруч
            img.loading = "lazy";
            photo.append(img);
        }

        const info = el("div", "character-info species-info");
        const head = el("div", "character-line character-head species-head");
        head.append(el("h2", "character-name", kind.name[lang]));
        if (kind.count) {
            const count = typeof kind.count === "number"
                ? "≈\u00A0" + new Intl.NumberFormat(lang === "uk" ? "uk-UA" : "en-US", { notation: "compact", maximumFractionDigits: 1 }).format(kind.count)   // 2225000 → «≈ 2,2 млн» / "≈ 2.2M"
                : kind.count[lang];
            const number = el("span", "species-count", count);
            number.prepend(el("span", "visually-hidden", (lang === "uk" ? "Населення" : "Population") + ": "));
            head.append(number);
        }
        info.append(head);
        if (kind.text) info.append(el("p", "species-text", kind.text[lang]));

        const item = el("li", "character-card species-card");
        item.append(photo, info);
        return item;
    }

    function render() {
        const lang = window.SiteI18n && window.SiteI18n.getLang() === "uk" ? "uk" : "en";
        list.replaceChildren(...data.map(kind => card(kind, lang)));
    }

    document.addEventListener("sitelanguagechange", render);
    render();
})();

/* ---------- Картки персонажів (дані — characters-data.js) ---------- */

(function () {
    "use strict";

    const list = document.getElementById("character-cards");
    const data = window.CHARACTERS;
    if (!data) return;

    const t = key => window.SiteI18n ? window.SiteI18n.t(key) : key;
    const lang = () => window.SiteI18n && window.SiteI18n.getLang() === "uk" ? "uk" : "en";

    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    // "09-29" → "29.09"
    function birthday(value) {
        return value ? value.split("-").reverse().join(".") : "";
    }

    // 23 → «23 роки» / "23 y.o."; "??" → «?? років»
    function age(value) {
        if (!value) return "";
        if (lang() === "en") return value + " y.o.";
        const form = typeof value === "number" ? new Intl.PluralRules("uk").select(value) : "many";
        return value + " " + ({ one: "рік", few: "роки" }[form] || "років");
    }

    // «Дракон • Вітряний»: крапка — окремий елемент, щоб була дрібніша за текст
    function species(value) {
        if (!value) return "";
        const [first, ...rest] = value[lang()].split(" • ");
        const node = el("span", "", first);
        rest.forEach(part => node.append(" ", el("span", "character-dot", "•"), " " + part));
        return node;
    }

    // 198 → «198 см» / "198 cm"; { uk, en } — готовий текст
    function height(value) {
        if (!value) return "";
        return typeof value === "number" ? value + (lang() === "uk" ? " см" : " cm") : value[lang()];
    }

    // linked — картка в анкеті веде на сторінку персонажа; на дошці взаємин (relations.js) — ні
    function card(person, linked) {
        const name = person.name[lang()];
        const item = el("li", "character-card");
        item.dataset.id = person.id;

        const photo = el("div", "character-photo");
        if (person.src) {
            const img = el("img");
            img.src = person.src;
            img.alt = name;
            img.loading = "lazy";
            photo.append(img);
        }

        // Рядок картки: ліве значення і праве. Назва поля — лише для екранних читачок, порожнє не показуємо
        function line(...cells) {
            const row = el("p", "character-line");
            cells.forEach(([key, value]) => {
                const cell = el("span");
                if (value) cell.append(el("span", "visually-hidden", t(key) + ": "), value);
                row.append(cell);
            });
            return row;
        }

        // «Кай Вей / Кеджин»: основне ім'я велике, кличка після / — дрібніша
        const [mainName, alias] = name.split(" / ");
        const title = el("h2", "character-name", linked ? undefined : mainName);
        if (linked) {
            // Ім'я — посилання на сторінку персонажа; клікабельна вся картка (character-link::after)
            const link = el("a", "character-link", mainName);
            link.href = person.page || "character.html?id=" + person.id;
            title.append(link);
        }
        if (alias) title.append(" ", el("span", "character-alias", alias));

        const head = el("div", "character-line character-head");
        head.append(title, el("span", "character-age", age(person.age)));

        const info = el("div", "character-info");
        info.append(head,
            line(["character.species", species(person.species)], ["character.type", person.type]),
            line(["character.birthday", birthday(person.birthday)], ["character.height", height(person.height)]));

        item.append(photo, info);
        return item;
    }

    window.characterCard = card;   // ті самі картки бере дошка взаємин (relations.js)
    if (!list) return;             // сторінка персонажа: потрібні лише картки для дошки

    /* ---------- Фільтр за статтю і сортування ---------- */

    const state = { sex: "", sort: "az" };

    // Без статі (sex не вказано) персонаж є і серед жінок, і серед чоловіків
    const matches = person => !state.sex || !person.sex || person.sex === state.sex;

    // Маскот (first у characters-data.js) завжди перший, хоч яке сортування вибрано.
    // Решта — за алфавітом поточної мови або за віком: хто без віку або з «??», ті в кінці
    const byName = (a, b) => a.name[lang()].localeCompare(b.name[lang()], lang());

    function compare(a, b) {
        if (!a.first !== !b.first) return a.first ? -1 : 1;
        if (state.sort === "az") return byName(a, b);
        if (state.sort === "za") return byName(b, a);
        const known = person => typeof person.age === "number";
        if (!known(a) || !known(b)) return known(b) - known(a) || byName(a, b);
        return (a.age - b.age) * (state.sort === "old" ? -1 : 1) || byName(a, b);
    }

    // «?» з порядком читання: на телефоні наведення немає, тому відкривається дотиком
    const hint = document.getElementById("read-hint");
    const hintBtn = hint.querySelector("button");
    const openHint = open => {
        hint.classList.toggle("is-open", open);
        hintBtn.setAttribute("aria-expanded", open ? "true" : "false");
    };
    hintBtn.addEventListener("click", () => openHint(!hint.classList.contains("is-open")));
    document.addEventListener("click", event => { if (!hint.contains(event.target)) openHint(false); });
    document.addEventListener("keydown", event => { if (event.key === "Escape") { openHint(false); hintBtn.blur(); } });

    const toggle = document.getElementById("character-sort");
    const menu = document.getElementById("character-sort-menu");
    const reset = document.getElementById("character-reset");

    function render() {
        list.replaceChildren(...data.filter(matches).sort(compare).map(person => card(person, true)));
        menu.querySelectorAll("button").forEach(btn => {
            const checked = btn.dataset.sort ? btn.dataset.sort === state.sort : btn.dataset.sex === state.sex;
            btn.setAttribute("aria-checked", checked ? "true" : "false");
        });
        reset.hidden = state.sort === "az" && !state.sex;
    }

    // «Скинути фільтри»: знову всі персонажі за алфавітом
    reset.addEventListener("click", () => {
        state.sort = "az";
        state.sex = "";
        render();
        toggle.focus();   // кнопка зникла — фокус переходить на стрілки
    });

    function setMenu(open) {
        menu.hidden = !open;
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
    }

    toggle.addEventListener("click", () => setMenu(menu.hidden));

    menu.addEventListener("click", event => {
        const btn = event.target.closest("button");
        if (!btn) return;
        if (btn.dataset.sort) state.sort = btn.dataset.sort;
        else state.sex = state.sex === btn.dataset.sex ? "" : btn.dataset.sex;   // повторний клік — знову всі
        render();
        setMenu(false);
        toggle.focus();
    });

    document.addEventListener("click", event => {
        if (!toggle.parentElement.contains(event.target)) setMenu(false);
    });

    document.addEventListener("keydown", event => {
        if (event.key !== "Escape" || menu.hidden) return;
        setMenu(false);
        toggle.focus();
    });

    // Показати картку персонажа в анкеті: сюди веде кнопка з дошки взаємин (relations.js)
    window.showCharacter = function (id) {
        const person = data.find(item => item.id === id);
        if (!person) return;
        if (!matches(person)) {   // схований фільтром за статтю — знімаємо фільтр
            state.sex = "";
            render();
        }
        const item = list.querySelector('[data-id="' + id + '"]');
        const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        item.tabIndex = -1;
        item.focus({ preventScroll: true });
        item.scrollIntoView({ block: "center", behavior: calm ? "auto" : "smooth" });
        item.classList.remove("is-found");
        void item.offsetWidth;
        item.classList.add("is-found");
    };

    document.addEventListener("sitelanguagechange", render);
    render();
})();
