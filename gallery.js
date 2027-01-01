/* ==========================================================
   Сторінка Gallery (gallery.html). Дані — у gallery-data.js.
   1) розділи: «OC Content» (лише свої роботи, з фільтром за типом), «Концепти» (refs),
      «Комерція» (комішени й адопти разом: замість імен — теги «Адопт», кадру й фону; типи — лише в комішенів;
      дані адоптів — adopts-data.js, спільні з магазином; тумблер ховає делікатні), «Від аудиторії»;
      рік і сортування працюють у кожному розділі, персонажі (можна кілька) — в усіх, крім «Комерції»
   2) реф вибраного персонажа закріплений на початку стрічки
   3) стрічка «як у Pinterest»: кожен фрейм стає в найкоротшу колонку
   4) вибір зберігається в адресі: gallery.html?type=sketch&char=kashi&year=2025, розділи — ?tab=refs, ?tab=commerce, ?tab=audience;
      старі посилання ?tab=commissions і ?tab=adopts теж працюють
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
    const kindBox = $("gallery-kind"), kindToggle = $("gallery-kind-toggle"), kindMenu = $("gallery-kind-menu"), kindLabel = $("gallery-kind-label");
    const sortToggle = $("gallery-sort"), sortMenu = $("gallery-sort-menu");
    const count = $("gallery-count"), together = $("gallery-together"), reset = $("gallery-reset"), empty = $("gallery-empty");
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const t = key => window.SiteI18n ? window.SiteI18n.t(key) : key;
    const lang = () => window.SiteI18n && window.SiteI18n.getLang() === "uk" ? "uk" : "en";
    const charById = new Map(data.characters.map(c => [c.id, c]));
    const charName = id => charById.has(id) ? charById.get(id)[lang()] : id;

    const refs = data.refs.map((r, i) => Object.assign({}, r, { key: "r" + i, type: r.location ? "concept" : "ref", chars: r.chars || (r.char ? [r.char] : []) }));
    const works = data.works.map((w, i) => Object.assign({}, w, { key: "w" + i }));
    const commissions = (data.commissions || []).map((c, i) => Object.assign({}, c, { key: "c" + i, chars: [], client: true }));
    // Адопти: ті самі, що в магазині. sensitive — не тег, а позначка для тумблера «Ховати делікатне»
    // Тег «На повний зріст» у них спільний із комішенами (full-body), «Чібі» є лише в адоптів
    const frameTags = (data.commissionTags || []).filter(tag => tag.group === "frame");
    const bgTags = (data.commissionTags || []).filter(tag => tag.group !== "frame");
    const chibiTag = { id: "chibi", group: "frame", uk: "Чібі", en: "Chibi" };
    const adoptTag = { id: "adopt", group: "adopt", uk: "Адопт", en: "Adopt" };   // завжди перший; поки вибраний — лише адопти
    const adoptTags = [adoptTag].concat(frameTags.filter(tag => tag.id === "full-body"), chibiTag);
    const adopts = (window.ADOPTS || []).filter(a => a.date).map(a => {
        const name = "ADOPT #" + a.number + (a.name ? " - " + a.name : "");
        const types = a.types || [];
        return { key: "a" + a.number, type: "adopt", number: a.number, chars: [], date: a.date, src: a.src, thumb: a.preview, w: a.w, h: a.h,
            title: { uk: name, en: name }, tags: types.filter(id => id !== "sensitive").map(id => id === "full" ? "full-body" : id), sensitive: types.includes("sensitive") };
    });
    const tagById = new Map(frameTags.concat(bgTags, chibiTag, adoptTag).map(tag => [tag.id, tag]));
    const years = Array.from(new Set(works.concat(refs, commissions, adopts).map(i => i.date.slice(0, 4)))).sort().reverse();

    /* ---------- Стан і адреса сторінки ---------- */

    const state = { tab: "mine", kind: "", chars: [], tags: [], year: "", sort: "new", together: false };
    const isCommerce = () => state.tab === "commerce";
    const isRefs = () => state.tab === "refs";
    const hasTags = isCommerce;              // розділ із тегами замість імен
    const onlyAdopts = () => isCommerce() && state.tags.includes("adopt");
    // Теги під вибір: в адоптів немає тегів фону, у комішенів — «Чібі»
    const tagsHere = () => !isCommerce() ? [] : onlyAdopts() ? adoptTags
        : [adoptTag].concat(frameTags, state.kind ? [] : chibiTag, bgTags);

    // Тумблер «Ховати делікатне» спільний із магазином (shop.js): увімкнений, доки людина сама не вимкне
    const HIDE_KEY = "echoji07-adopts-sensitive";
    const hideBox = $("gallery-hide-box"), hideSwitch = $("adopt-hide");
    let hideSensitive = true;
    try { hideSensitive = localStorage.getItem(HIDE_KEY) !== "show"; } catch (e) { /* приватний режим */ }
    const isHidden = item => Boolean(item.sensitive) && hideSensitive;
    // Які типи пропонує список у кожному розділі (немає розділу — немає списку)
    const KINDS = {
        mine: ["art", "sketch", "trad", "anim"],   // локації окремим типом не показуємо: вони лише в «Усі типи»
        refs: ["character", "location"],   // «Персонажі» (рефи) і «Локація» (концепти локацій)
        commerce: ["commission", "art", "sketch", "trad", "request"]   // «Комішени» — усі разом, далі за типом
    };
    // «Анімація» з'являється у списку, щойно в gallery-data.js є хоч одна
    if (!works.some(w => w.type === "anim")) KINDS.mine = KINDS.mine.filter(kind => kind !== "anim");
    const kindsHere = () => KINDS[state.tab] || [];
    const hasKind = () => kindsHere().length > 0;
    const picked = () => hasTags() ? "tags" : "chars";          // що вибирають тегами в цьому розділі

    // Типу немає в цьому розділі — вибір скидається на «Усі типи»
    function fixKind() {
        if (hasKind() && !kindsHere().includes(state.kind)) state.kind = "";
        // Теги з іншого розділу не діють
        if (hasTags()) state.tags = state.tags.filter(id => tagsHere().some(tag => tag.id === id));
    }

    function readUrl() {
        const q = new URLSearchParams(location.search);
        if (tabs.some(tab => tab.dataset.tab === q.get("tab"))) state.tab = q.get("tab");
        if (Object.values(KINDS).flat().includes(q.get("type"))) state.kind = q.get("type");
        state.chars = (q.get("char") || "").split(",").filter(id => charById.has(id));
        state.tags = (q.get("tags") || "").split(",").map(id => id === "full" ? "full-body" : id).filter(id => tagById.has(id));
        // Старі розділи: «Комішени» й «Адопти» тепер у «Комерції»: тип і тег
        if (q.get("tab") === "commissions" || q.get("tab") === "adopts") {
            state.tab = "commerce";
            if (q.get("tab") === "adopts") { state.kind = ""; state.tags.unshift("adopt"); }
            else if (!state.kind) state.kind = "commission";
        }
        if (years.includes(q.get("year"))) state.year = q.get("year");
        if (q.get("sort") === "old") state.sort = "old";
        state.together = q.get("together") === "1";
        fixKind();
    }

    function writeUrl() {
        const q = [];
        if (state.tab !== "mine") q.push("tab=" + state.tab);
        if (hasKind() && state.kind) q.push("type=" + state.kind);
        if (hasTags()) {
            if (state.tags.length) q.push("tags=" + state.tags.join(","));
        } else if (state.chars.length) q.push("char=" + state.chars.join(","));
        if (state.year) q.push("year=" + state.year);
        if (state.sort === "old") q.push("sort=old");
        if (state.together && state.chars.length > 1 && !hasTags()) q.push("together=1");
        history.replaceState(null, "", location.pathname + (q.length ? "?" + q.join("&") : ""));
    }

    /* ---------- Відбір ---------- */

    function byDate(a, b) {
        const dir = state.sort === "old" ? -1 : 1;
        if (a.date === b.date) return ((b.number || 0) - (a.number || 0)) * dir;   // адопти одного дня — за номером
        return (a.date < b.date ? 1 : -1) * dir;
    }

    function matches(item) {
        if (state.year && item.date.slice(0, 4) !== state.year) return false;
        if (hasTags()) {
            // У межах групи — будь-який із тегів, між групами — обидва: «Фул боді» + «Простий фон» = фул боді на простому фоні
            const groups = new Set(state.tags.map(id => tagById.get(id).group));
            return Array.from(groups).every(group =>
                state.tags.some(id => tagById.get(id).group === group && (id === "adopt" ? item.type === "adopt" : item.tags.includes(id))));
        }
        if (!state.chars.length) return true;
        const has = id => item.chars.includes(id);
        // «Лише разом» у концептах немає: там імʼя тягне і реф персонажа, і його локації
        return state.together && !isRefs() ? state.chars.every(has) : state.chars.some(has);
    }

    function select() {
        // «ОС контент» — лише свої роботи; тип (фул рендер / скетч) діє тут і в комішенах
        const pool = isRefs() ? refs.filter(r => !state.kind || r.type === (state.kind === "location" ? "concept" : "ref"))
            : isCommerce() ? (state.kind === "commission" ? commissions
                : state.kind ? commissions.filter(c => c.type === state.kind) : commissions.concat(adopts))
            : state.tab === "audience" ? works.filter(w => w.type === "audience")
            : works.filter(w => w.type !== "audience" && (!state.kind || w.type === state.kind));
        const found = pool.filter(matches).sort(byDate);
        // Концепти з вибраним імʼям, «Усі типи»: спершу реф персонажа, за ним його локації
        if (isRefs() && state.chars.length) found.sort((a, b) => (a.type === "concept") - (b.type === "concept"));
        // Закріплені рефи не залежать від року й розділу: найновіший реф кожного вибраного персонажа
        const pinned = isRefs() || hasTags() ? [] : state.chars
            .map(id => refs.filter(r => r.type === "ref" && r.char === id).sort((a, b) => a.date < b.date ? 1 : -1)[0])
            .filter(Boolean);
        return { pinned, found };
    }

    /* ---------- Фрейми ---------- */

    // Підписи роботи: імена персонажів, а в комішенах — теги
    const labels = item => item.tags ? item.tags.map(id => tagById.has(id) ? tagById.get(id)[lang()] : id) : item.chars.map(charName);
    const names = item => labels(item).join(", ");
    const typeName = item => t("gallery.kind." + item.type);
    const titleOf = item => item.title && (item.title[lang()] || item.title.en) || "";
    // «листопад 2026» / «November 2026»; якщо в даних указано лише рік — тільки рік
    function dateText(item) {
        const [year, month] = item.date.split("-");
        if (!month) return year;
        const name = new Intl.DateTimeFormat(lang(), { month: "long", timeZone: "UTC" }).format(new Date(Date.UTC(2000, month - 1, 1)));
        return name + " " + year;
    }
    const describe = item => [titleOf(item) || names(item), typeName(item), dateText(item)].filter(Boolean).join(" · ");

    // Заглушка для запису без src
    function demo(item) {
        const w = 600, h = Math.round(600 * (item.h || 5) / (item.w || 4));
        const tone = { art: "#D9DAEC", sketch: "#ECECF4", trad: "#EDE6DC", location: "#D5E0E6", audience: "#EADFE2", request: "#E6DFEA", concept: "#D5E0E6", adopt: "#E3DDF0", ref: "#C6C8E2" }[item.type];
        const line = (text, y, size) => '<text x="300" y="' + y + '" font-size="' + size + '">' + text + "</text>";
        const lines = labels(item).length ? labels(item) : [titleOf(item)].filter(Boolean);
        const top = h / 2 - lines.length * 22;
        return "data:image/svg+xml," + encodeURIComponent(
            '<svg xmlns="http://www.w3.org/2000/svg" width="' + w + '" height="' + h + '" viewBox="0 0 ' + w + " " + h + '">' +
            '<rect width="100%" height="100%" fill="' + tone + '"/><g fill="#131032" font-family="Inter,Arial,sans-serif" text-anchor="middle">' +
            lines.map((name, i) => line(name, top + i * 46, 38)).join("") +
            '<g opacity=".6">' + line(typeName(item) + " · " + dateText(item), top + lines.length * 46, 28) + "</g></g></svg>");
    }

    const nodes = new Map();   // key -> елемент
    const ratios = new Map();  // key -> висота / ширина
    const itemOf = new WeakMap();

    // Кредит: автор арту від аудиторії (by), співавтор колабу (collab) або для кого реквест (forWho)
    const hasCredit = item => Boolean(item.by || item.collab || item.forWho);
    const creditLabel = item => t(item.by ? "gallery.by" : item.collab ? "gallery.collab" : "gallery.for") + " ";

    function credit(item) {
        const by = item.by || item.collab || item.forWho;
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
            (item.type === "anim" ? '<span class="gallery-play" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5.5v13l10.5-6.5Z"/></svg></span>' : "") +
            '<span class="gallery-hover" aria-hidden="true"><span class="gallery-hover-name"></span><span class="gallery-hover-meta"></span></span>' +
            (item.sensitive ? '<span class="gallery-sensitive" hidden><svg aria-hidden="true"><use href="#i-eye-off"/></svg><span></span></span>' : "") +
            '<span class="gallery-pin" hidden><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M9 4h6l-1 6 4 4H6l4-4-1-6ZM12 14v6"/></svg><span></span></span></button>';
        const img = el.querySelector("img");
        if (item.w && item.h) ratios.set(item.key, item.h / item.w);
        img.addEventListener("load", () => {
            const r = img.naturalHeight / img.naturalWidth;
            if (!r || Math.abs(r - (ratios.get(item.key) || 0)) < 0.005) return;
            ratios.set(item.key, r);
            queueLayout();
        });
        if (item.type === "ref" || hasCredit(item)) {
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
        if (item.type === "anim") frame.dataset.poster = thumb;
        // Завантажити можна лише власні роботи з images/gallery: не адопти, не комішени (client) й не малюнки інших авторів (by)
        if (!item.by && !item.client && /^images\/gallery\//.test(item.src || "")) frame.dataset.lbDownload = "echoji07-" + item.src.split("/").pop();
        if (img.getAttribute("src") !== thumb) img.src = thumb;
        img.alt = describe(item);
        frame.dataset.alt = img.alt;
        el.querySelector(".gallery-hover-name").textContent = titleOf(item) || names(item);
        el.querySelector(".gallery-hover-meta").textContent = typeName(item) + " · " + dateText(item);
        // Прихований делікатний адопт: заблюрений, на весь екран не відкривається й у гортання не потрапляє
        if (item.sensitive) {
            const hidden = isHidden(item), note = el.querySelector(".gallery-sensitive");
            frame.classList.toggle("is-hidden", hidden);
            frame.disabled = hidden;
            if (hidden) frame.removeAttribute("data-lb"); else frame.dataset.lb = "gallery";
            note.hidden = !hidden;
            note.lastChild.textContent = t("gallery.sensitive");
        }
        const pin = el.querySelector(".gallery-pin");
        pin.hidden = !isPinned;
        pin.lastChild.textContent = t("gallery.kind.ref");
        el.classList.toggle("is-pinned", isPinned);
        const caption = el.querySelector(".gallery-caption");
        if (caption) {
            caption.replaceChildren();
            if (hasCredit(item)) caption.append(creditLabel(item), credit(item));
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
            const on = tab.dataset.tab === state.tab;
            tab.setAttribute("aria-selected", on ? "true" : "false");
            tab.tabIndex = on ? 0 : -1;
            if (on) grid.parentElement.setAttribute("aria-labelledby", tab.id);
        });
        if (charBox.dataset.mode !== tagMode()) buildTags();
        hideBox.hidden = !(isCommerce() && !state.kind);   // є адопти — є й тумблер
        hideSwitch.setAttribute("aria-checked", hideSensitive ? "true" : "false");
        charBox.querySelectorAll("button").forEach(btn => {
            btn.setAttribute("aria-pressed", state[picked()].includes(btn.dataset.id) ? "true" : "false");
        });
        kindBox.hidden = !hasKind();
        kindMenu.querySelectorAll("button").forEach(btn => { btn.hidden = Boolean(btn.dataset.kind) && !kindsHere().includes(btn.dataset.kind); });
        kindLabel.textContent = t("gallery.kind." + (state.kind || "all"));
        kindMenu.querySelectorAll("button").forEach(btn => btn.setAttribute("aria-checked", btn.dataset.kind === state.kind ? "true" : "false"));
        yearLabel.textContent = state.year || t("gallery.year.all");
        yearMenu.querySelectorAll("button").forEach(btn => btn.setAttribute("aria-checked", btn.dataset.year === state.year ? "true" : "false"));
        sortMenu.querySelectorAll("button").forEach(btn => btn.setAttribute("aria-checked", btn.dataset.sort === state.sort ? "true" : "false"));

        count.textContent = countText(found.length);
        empty.hidden = found.length > 0;
        together.hidden = state.chars.length < 2 || isRefs() || hasTags();
        together.setAttribute("aria-pressed", state.together ? "true" : "false");
        reset.hidden = !(hasKind() && state.kind) && !state[picked()].length && !state.year;
    }

    function change(patch) {
        Object.assign(state, patch);
        fixKind();
        if (state.chars.length < 2) state.together = false;
        writeUrl();
        render(true);
    }

    // Імена за алфавітом поточної мови; у комішенах — теги кадру й фону в порядку з gallery-data.js
    const tagMode = () => hasTags() ? tagsHere().map(tag => tag.id).join(" ") : "chars";
    function buildTags() {
        charBox.dataset.mode = tagMode();
        const ariaKey = isCommerce() ? "gallery.tags" : "gallery.characters";
        charBox.dataset.i18nAria = ariaKey;
        charBox.setAttribute("aria-label", t(ariaKey));
        const list = hasTags() ? tagsHere()
            : data.characters.slice().sort((a, b) => (b.first ? 1 : 0) - (a.first ? 1 : 0) || a[lang()].localeCompare(b[lang()], lang()));
        charBox.scrollLeft = 0;
        charBox.replaceChildren(...list.map(c => {
            const btn = document.createElement("button");
            btn.type = "button";
            btn.className = "portfolio-industry-filter";
            btn.dataset.id = c.id;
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
        tab.addEventListener("click", () => change({ tab: tab.dataset.tab }));
        tab.addEventListener("keydown", e => {
            const next = { ArrowRight: tabs[(i + 1) % tabs.length], ArrowLeft: tabs[(i - 1 + tabs.length) % tabs.length], Home: tabs[0], End: tabs[tabs.length - 1] }[e.key];
            if (!next) return;
            e.preventDefault();
            change({ tab: next.dataset.tab });
            next.focus();
        });
    });

    charBox.addEventListener("click", e => {
        const btn = e.target.closest("button");
        if (!btn) return;
        const id = btn.dataset.id, key = picked(), now = state[key];
        const patch = { [key]: now.includes(id) ? now.filter(c => c !== id) : now.concat(id) };
        if (key === "tags" && id === "adopt") patch.kind = "";   // типи є лише в комішенів
        change(patch);
    });

    hideBox.addEventListener("click", () => {
        hideSensitive = !hideSensitive;
        try { localStorage.setItem(HIDE_KEY, hideSensitive ? "hide" : "show"); } catch (e) { /* приватний режим */ }
        render(false);
    });

    together.addEventListener("click", () => change({ together: !state.together }));
    reset.addEventListener("click", () => {
        change({ kind: "", chars: [], tags: [], year: "", together: false });   // розділ лишається той самий
        tabs.find(tab => tab.dataset.tab === state.tab).focus({ preventScroll: true });   // кнопка «Скинути» ховається — фокус лишається у фільтрах
    });

    // Випадні списки: тип, рік і сортування
    const menus = [[kindToggle, kindMenu, "kind"], [yearToggle, yearMenu, "year"], [sortToggle, sortMenu, "sort"]];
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
            const patch = { [key]: btn.dataset[key] };
            if (patch.kind) patch.tags = state.tags.filter(id => id !== "adopt");   // вибрали тип комішенів — адопти ховаються
            change(patch);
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
        if (hasCredit(item)) box.append(" · " + creditLabel(item), credit(item));
    });

    document.addEventListener("sitelanguagechange", () => {
        buildTags();
        buildYears();
        render(false);
    });

    /* ---------- Запуск ---------- */

    readUrl();
    buildTags();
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
