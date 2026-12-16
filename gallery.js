/* ==========================================================
   Сторінка Gallery (gallery.html). Дані — у gallery-data.js.
   1) фільтри: розділ, персонажі (можна кілька), рік, сортування — працюють разом
   2) реф вибраного персонажа закріплений на початку стрічки
   3) стрічка «як у Pinterest»: кожен фрейм стає в найкоротшу колонку
   4) вибір зберігається в адресі: gallery.html?type=sketch&char=kashi&year=2025
   5) підпис і кредит під час перегляду на весь екран (подія lbshow з lightbox.js)
   ========================================================== */

(function () {
    "use strict";

    const data = window.GALLERY;
    const grid = document.getElementById("gallery-grid");
    if (!data || !grid) return;

    const $ = id => document.getElementById(id);
    const tabs = Array.from(document.querySelectorAll(".gallery-controls .tab"));
    const charBox = $("gallery-characters");
    const yearToggle = $("gallery-year-toggle"), yearMenu = $("gallery-year-menu"), yearLabel = $("gallery-year-label");
    const sortToggle = $("gallery-sort"), sortMenu = $("gallery-sort-menu");
    const count = $("gallery-count"), together = $("gallery-together"), reset = $("gallery-reset"), empty = $("gallery-empty");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const t = key => window.SiteI18n ? window.SiteI18n.t(key) : key;
    const lang = () => window.SiteI18n && window.SiteI18n.getLang() === "uk" ? "uk" : "en";
    const charById = new Map(data.characters.map(c => [c.id, c]));
    const charName = id => charById.has(id) ? charById.get(id)[lang()] : id;

    const refs = data.refs.map((r, i) => Object.assign({}, r, { key: "r" + i, type: "ref", chars: [r.char] }));
    const works = data.works.map((w, i) => Object.assign({}, w, { key: "w" + i }));
    const years = Array.from(new Set(works.concat(refs).map(i => i.date.slice(0, 4)))).sort().reverse();

    /* ---------- Стан і адреса сторінки ---------- */

    const state = { type: "all", chars: [], year: "", sort: "new", together: false };

    function readUrl() {
        const q = new URLSearchParams(location.search);
        if (tabs.some(tab => tab.dataset.type === q.get("type"))) state.type = q.get("type");
        state.chars = (q.get("char") || "").split(",").filter(id => charById.has(id));
        if (years.includes(q.get("year"))) state.year = q.get("year");
        if (q.get("sort") === "old") state.sort = "old";
        state.together = q.get("together") === "1";
    }

    function writeUrl() {
        const q = [];
        if (state.type !== "all") q.push("type=" + state.type);
        if (state.chars.length) q.push("char=" + state.chars.join(","));
        if (state.year) q.push("year=" + state.year);
        if (state.sort === "old") q.push("sort=old");
        if (state.together && state.chars.length > 1) q.push("together=1");
        history.replaceState(null, "", location.pathname + (q.length ? "?" + q.join("&") : ""));
    }

    /* ---------- Відбір ---------- */

    function byDate(a, b) {
        if (a.date === b.date) return 0;
        return (a.date < b.date ? 1 : -1) * (state.sort === "old" ? -1 : 1);
    }

    function matches(item) {
        if (state.year && item.date.slice(0, 4) !== state.year) return false;
        if (!state.chars.length) return true;
        const has = id => item.chars.includes(id);
        // Реф — завжди про одного персонажа, тому «Лише разом» на рефи не діє
        return state.together && item.type !== "ref" ? state.chars.every(has) : state.chars.some(has);
    }

    function select() {
        // «Усі» — арти, скетчі й арти від аудиторії; рефи мають власний розділ
        const pool = state.type === "ref" ? refs : works.filter(w => state.type === "all" || w.type === state.type);
        const found = pool.filter(matches).sort(byDate);
        // Закріплені рефи не залежать від року й розділу: найновіший реф кожного вибраного персонажа
        const pinned = state.type === "ref" ? [] : state.chars
            .map(id => refs.filter(r => r.char === id).sort((a, b) => a.date < b.date ? 1 : -1)[0])
            .filter(Boolean);
        return { pinned, found };
    }

    /* ---------- Фрейми ---------- */

    const names = item => item.chars.map(charName).join(", ");
    const typeName = item => t("gallery.kind." + item.type);
    const titleOf = item => item.title && (item.title[lang()] || item.title.en) || "";
    const describe = item => [titleOf(item) || names(item), typeName(item), item.date.slice(0, 4)].join(" · ");

    // Заглушка для запису без src
    function demo(item) {
        const w = 600, h = Math.round(600 * (item.h || 5) / (item.w || 4));
        const tone = { art: "#D9DAEC", sketch: "#ECECF4", audience: "#EADFE2", ref: "#C6C8E2" }[item.type];
        const line = (text, y, size) => '<text x="300" y="' + y + '" font-size="' + size + '">' + text + "</text>";
        const lines = item.chars.map(charName);
        const top = h / 2 - lines.length * 22;
        return "data:image/svg+xml," + encodeURIComponent(
            '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + " " + h + '">' +
            '<rect width="100%" height="100%" fill="' + tone + '"/><g fill="#131032" font-family="Inter,Arial,sans-serif" text-anchor="middle">' +
            lines.map((name, i) => line(name, top + i * 46, 38)).join("") +
            '<g opacity=".6">' + line(typeName(item) + " · " + item.date.slice(0, 4), top + lines.length * 46, 28) + "</g></g></svg>");
    }

    const nodes = new Map();   // key -> елемент
    const ratios = new Map();  // key -> висота / ширина
    const itemOf = new WeakMap();

    function credit(item) {
        const by = item.by;
        const el = document.createElement(by.url ? "a" : "span");
        el.className = "gallery-credit";
        el.textContent = by.name;
        if (by.url) { el.href = by.url; el.target = "_blank"; el.rel = "noopener noreferrer"; }
        return el;
    }

    function build(item) {
        const el = document.createElement("li");
        el.className = "gallery-item";
        el.dataset.type = item.type;
        el.innerHTML =
            '<button type="button" class="gallery-frame" data-lb="gallery"><img alt="" loading="lazy" decoding="async">' +
            '<span class="gallery-hover" aria-hidden="true"><span class="gallery-hover-name"></span><span class="gallery-hover-meta"></span></span>' +
            '<span class="gallery-pin" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4h6l-1 6 4 4H6l4-4-1-6ZM12 14v6"/></svg><span></span></span></button>';
        const img = el.querySelector("img");
        if (item.w && item.h) ratios.set(item.key, item.h / item.w);
        img.addEventListener("load", () => {
            const r = img.naturalHeight / img.naturalWidth;
            if (!r || Math.abs(r - (ratios.get(item.key) || 0)) < 0.005) return;
            ratios.set(item.key, r);
            queueLayout();
        });
        if (item.type === "ref" || item.by) {
            el.appendChild(document.createElement("p")).className = "gallery-caption";
        }
        itemOf.set(el.querySelector(".gallery-frame"), item);
        nodes.set(item.key, el);
        return el;
    }

    // Усе, що залежить від мови або від закріплення
    function paint(el, item, isPinned) {
        const frame = el.querySelector(".gallery-frame");
        const img = el.querySelector("img");
        const full = item.src || demo(item);
        const thumb = item.thumb || full;
        if (frame.dataset.src !== full) frame.dataset.src = full;
        if (img.getAttribute("src") !== thumb) img.src = thumb;
        img.alt = describe(item);
        frame.dataset.alt = img.alt;
        el.querySelector(".gallery-hover-name").textContent = titleOf(item) || names(item);
        el.querySelector(".gallery-hover-meta").textContent = typeName(item) + " · " + item.date.slice(0, 4);
        const pin = el.querySelector(".gallery-pin");
        pin.hidden = !isPinned;
        pin.lastChild.textContent = t("gallery.kind.ref");
        el.classList.toggle("is-pinned", isPinned);
        const caption = el.querySelector(".gallery-caption");
        if (caption) {
            caption.replaceChildren();
            if (item.by) caption.append(t("gallery.by") + " ", credit(item));
            else caption.textContent = names(item);
        }
    }

    /* ---------- Стрічка ---------- */

    function layout() {
        const width = grid.clientWidth;
        if (!width) return;
        const cols = width < 560 ? 2 : width < 900 ? 3 : width < 1300 ? 4 : 5;
        const gap = width < 560 ? 12 : 16;
        const colW = (width - gap * (cols - 1)) / cols;
        const heights = new Array(cols).fill(0);
        const els = Array.from(grid.children);
        // Горизонтальний закріплений реф займає дві колонки, щоб його було видно
        const spans = els.map(el => {
            const ratio = ratios.get(itemOf.get(el.firstChild).key) || 1.25;
            const span = el.classList.contains("is-pinned") && ratio < 0.85 ? 2 : 1;
            const w = colW * span + gap * (span - 1);
            el.style.width = w + "px";
            el.firstChild.style.height = w * ratio + "px";
            return span;
        });
        const sizes = els.map(el => el.offsetHeight);
        els.forEach((el, i) => {
            let col = 0, top = Infinity;
            for (let c = 0; c + spans[i] <= cols; c += 1) {
                const y = Math.max.apply(null, heights.slice(c, c + spans[i]));
                if (y < top - 0.5) { top = y; col = c; }
            }
            el.style.transform = "translate(" + col * (colW + gap) + "px," + top + "px)";
            for (let c = col; c < col + spans[i]; c += 1) heights[c] = top + sizes[i] + gap;
        });
        grid.style.height = Math.max(0, Math.max.apply(null, heights) - gap) + "px";
    }

    let layoutFrame = 0;
    function queueLayout() {
        if (layoutFrame) return;
        layoutFrame = requestAnimationFrame(() => { layoutFrame = 0; layout(); });
    }

    /* ---------- Малювання сторінки ---------- */

    function countText(n) {
        if (lang() !== "uk") return n + " " + (n === 1 ? t("gallery.count.one") : t("gallery.count.many"));
        const d = n % 10, h = n % 100;
        const form = d === 1 && h !== 11 ? "one" : d >= 2 && d <= 4 && (h < 12 || h > 14) ? "few" : "many";
        return n + " " + t("gallery.count." + form);
    }

    function render(animate) {
        const { pinned, found } = select();
        const list = pinned.concat(found);
        const before = new Set(grid.children);
        const fresh = [];
        const els = list.map((item, i) => {
            const el = nodes.get(item.key) || build(item);
            paint(el, item, i < pinned.length);
            if (!before.has(el)) fresh.push(el);
            return el;
        });
        const keep = new Set(els);
        before.forEach(el => { if (!keep.has(el)) el.remove(); });
        els.forEach((el, i) => { if (grid.children[i] !== el) grid.insertBefore(el, grid.children[i] || null); });

        // Нові фрейми з'являються на місці, ті, що лишились, плавно переїжджають
        fresh.forEach(el => el.classList.add("is-placing"));
        layout();
        void grid.offsetWidth;
        fresh.forEach(el => {
            el.classList.remove("is-placing");
            if (animate && !reduced.matches && el.firstChild.animate) {
                el.firstChild.animate([{ opacity: 0, transform: "scale(.96)" }, { opacity: 1, transform: "none" }],
                    { duration: 420, easing: "cubic-bezier(0.22, 1, 0.36, 1)" });
            }
        });

        tabs.forEach(tab => {
            const on = tab.dataset.type === state.type;
            tab.setAttribute("aria-selected", on ? "true" : "false");
            tab.tabIndex = on ? 0 : -1;
            if (on) grid.parentElement.setAttribute("aria-labelledby", tab.id);
        });
        charBox.querySelectorAll("button").forEach(btn => {
            btn.setAttribute("aria-pressed", state.chars.includes(btn.dataset.char) ? "true" : "false");
        });
        yearLabel.textContent = state.year || t("gallery.year.all");
        yearMenu.querySelectorAll("button").forEach(btn => btn.setAttribute("aria-checked", btn.dataset.year === state.year ? "true" : "false"));
        sortMenu.querySelectorAll("button").forEach(btn => btn.setAttribute("aria-checked", btn.dataset.sort === state.sort ? "true" : "false"));

        count.textContent = countText(found.length);
        empty.hidden = found.length > 0;
        together.hidden = state.chars.length < 2 || state.type === "ref";
        together.setAttribute("aria-pressed", state.together ? "true" : "false");
        reset.hidden = state.type === "all" && !state.chars.length && !state.year;
    }

    function change(patch) {
        Object.assign(state, patch);
        if (state.chars.length < 2) state.together = false;
        writeUrl();
        render(true);
    }

    // Імена за алфавітом поточної мови
    function buildCharacters() {
        const sorted = data.characters.slice().sort((a, b) => a[lang()].localeCompare(b[lang()], lang()));
        charBox.replaceChildren(...sorted.map(c => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "portfolio-industry-filter";
            btn.dataset.char = c.id;
            btn.textContent = c[lang()];
            return btn;
        }));
    }

    function buildYears() {
        const template = sortMenu.querySelector("svg");
        yearMenu.replaceChildren(...[""].concat(years).map(year => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "portfolio-type-option";
            btn.setAttribute("role", "menuitemradio");
            btn.dataset.year = year;
            const label = document.createElement("span");
            label.textContent = year || t("gallery.year.all");
            btn.append(label, template.cloneNode(true));
            return btn;
        }));
    }

    /* ---------- Події ---------- */

    tabs.forEach((tab, i) => {
        tab.addEventListener("click", () => change({ type: tab.dataset.type }));
        tab.addEventListener("keydown", e => {
            const next = { ArrowRight: tabs[(i + 1) % tabs.length], ArrowLeft: tabs[(i - 1 + tabs.length) % tabs.length], Home: tabs[0], End: tabs[tabs.length - 1] }[e.key];
            if (!next) return;
            e.preventDefault();
            change({ type: next.dataset.type });
            next.focus();
        });
    });

    charBox.addEventListener("click", e => {
        const btn = e.target.closest("button");
        if (!btn) return;
        const id = btn.dataset.char;
        change({ chars: state.chars.includes(id) ? state.chars.filter(c => c !== id) : state.chars.concat(id) });
    });

    together.addEventListener("click", () => change({ together: !state.together }));
    reset.addEventListener("click", () => {
        change({ type: "all", chars: [], year: "", together: false });
        tabs[0].focus({ preventScroll: true });   // кнопка «Скинути» ховається — фокус лишається у фільтрах
    });

    // Випадні списки: рік і сортування
    const menus = [[yearToggle, yearMenu, "year"], [sortToggle, sortMenu, "sort"]];
    function setMenu(toggle, menu, open) {
        menu.hidden = !open;
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
    }
    menus.forEach(([toggle, menu, key]) => {
        toggle.addEventListener("click", () => {
            const open = menu.hidden;
            menus.forEach(([a, b]) => setMenu(a, b, false));
            setMenu(toggle, menu, open);
        });
        menu.addEventListener("click", e => {
            const btn = e.target.closest("button");
            if (!btn) return;
            change({ [key]: btn.dataset[key] });
            setMenu(toggle, menu, false);
            toggle.focus();
        });
    });
    document.addEventListener("click", e => {
        menus.forEach(([toggle, menu]) => { if (!toggle.parentElement.contains(e.target)) setMenu(toggle, menu, false); });
    });
    document.addEventListener("keydown", e => {
        if (e.key !== "Escape") return;
        menus.forEach(([toggle, menu]) => { if (!menu.hidden) { setMenu(toggle, menu, false); toggle.focus(); } });
    });

    // Підпис у перегляді на весь екран
    document.addEventListener("lbshow", e => {
        const item = itemOf.get(e.detail.el);
        const root = e.detail.root;
        let box = root.querySelector(".gallery-lb-caption");
        if (!box) {
            box = document.createElement("p");
            box.className = "gallery-lb-caption";
            root.appendChild(box);
        }
        box.replaceChildren();
        if (!item) return;
        box.append(describe(item));
        if (item.by) box.append(" · " + t("gallery.by") + " ", credit(item));
    });

    document.addEventListener("sitelanguagechange", () => {
        buildCharacters();
        buildYears();
        render(false);
    });

    /* ---------- Запуск ---------- */

    readUrl();
    buildCharacters();
    buildYears();
    render(false);
    if (window.ResizeObserver) {
        // Під час зміни ширини (меню, вікно) фрейми йдуть за сіткою без запізнення
        let lastWidth = grid.clientWidth, timer = 0;
        new ResizeObserver(() => {
            if (grid.clientWidth === lastWidth) return;
            lastWidth = grid.clientWidth;
            grid.classList.add("is-resizing");
            layout();
            clearTimeout(timer);
            timer = setTimeout(() => grid.classList.remove("is-resizing"), 150);
        }).observe(grid);
    } else {
        window.addEventListener("resize", layout);
    }
    if (document.fonts) document.fonts.ready.then(layout);
})();
