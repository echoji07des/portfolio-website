/* ==========================================================
   Сторінка Shop (shop.html): прайс на комішени й картки адоптів (дані — adopts-data.js).
   Дві вкладки: цифровий і фізичний магазин, у кожної свої теги-категорії.
   Вкладка й розділ зберігаються в адресі, тож після оновлення сторінки лишаються на місці:
   shop.html#digital (комішени), #adopts, #physical.

   Ціни — нижче в PRICES (у shop.html ті самі доларові для старту), назви рядків і колонок — у site.js (shop.price.*, shop.bg.*).
   Нова категорія — ще одна кнопка в потрібній групі shop-tags у shop.html і її назва в site.js.
   ========================================================== */

(function () {
    "use strict";

    const tabs = Array.from(document.querySelectorAll(".shop-page .tab"));
    const groups = Array.from(document.querySelectorAll(".shop-tags"));
    const panel = document.getElementById("shop-panel");
    const price = document.getElementById("shop-price");
    const adopts = document.getElementById("adopt-cards");
    const adoptFilters = document.getElementById("adopt-filters");
    const empty = document.getElementById("shop-empty");
    if (!tabs.length) return;

    // У цифровому магазині: «Комішени» — прайс, «Адопти» — картки; фізичний поки порожній
    function render() {
        const group = groups.find(item => !item.hidden);
        const active = group && group.querySelector('[aria-pressed="true"]');
        const cat = active ? active.dataset.cat : "";
        const hasAdopts = cat === "adopts" && (window.ADOPTS || []).length > 0;
        price.hidden = cat !== "commissions";
        document.getElementById("shop-open-note").hidden = price.hidden;   // примітка над прайсом
        adopts.hidden = !hasAdopts;
        adoptFilters.hidden = !hasAdopts;
        empty.hidden = cat === "commissions" || hasAdopts;
    }

    function show(tab) {
        tabs.forEach(item => {
            const active = item === tab;
            item.setAttribute("aria-selected", active ? "true" : "false");
            item.tabIndex = active ? 0 : -1;
        });
        groups.forEach(group => { group.hidden = group.dataset.shop !== tab.dataset.tab; });
        panel.setAttribute("aria-labelledby", tab.id);
        render();
    }

    function select(tab) {
        show(tab);
        saveHash();
    }

    function pick(btn) {
        btn.parentElement.querySelectorAll("button").forEach(item => item.setAttribute("aria-pressed", item === btn ? "true" : "false"));
        render();
    }

    // Комішени — початковий розділ, для них в адресі лишається сама вкладка
    function saveHash() {
        const tab = tabs.find(item => item.getAttribute("aria-selected") === "true").dataset.tab;
        const group = groups.find(item => item.dataset.shop === tab);
        const active = group && group.querySelector('[aria-pressed="true"]');
        const cat = active && active.dataset.cat;
        history.replaceState(null, "", "#" + (cat && cat !== "commissions" ? cat : tab));
    }

    function fromHash() {
        const name = location.hash.slice(1);
        const btn = groups.flatMap(group => Array.from(group.querySelectorAll("button")))
            .find(item => item.dataset.cat === (name === "digital" ? "commissions" : name));
        const tab = tabs.find(item => item.dataset.tab === (btn ? btn.parentElement.dataset.shop : name));
        if (btn) pick(btn);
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

    // Категорії: завжди вибрана одна; початкова (Комішени) задана в shop.html через aria-pressed="true"
    groups.forEach(group => group.addEventListener("click", event => {
        const btn = event.target.closest("button");
        if (!btn) return;
        pick(btn);
        saveHash();
    }));

    window.addEventListener("hashchange", fromHash);
    fromHash();
})();

/* ---------- Ціни на комішени: uah — для України, eur — для країн із євро, usd — для решти ----------
   Кому що показати, вирішує prefs.js (SiteRegion). Міняєте ціну — лише тут;
   доларову ще й у shop.html, щоб не блимала стара. */

(function () {
    "use strict";

    const PRICES = {
        "bust.sketch":  { usd: 30,  eur: 30,  uah: 500 },
        "bust.color":   { usd: 40,  eur: 40,  uah: 750 },
        "bust.render":  { usd: 80,  eur: 75,  uah: 1000 },
        "half.sketch":  { usd: 45,  eur: 45,  uah: 700 },
        "half.color":   { usd: 55,  eur: 50,  uah: 950 },
        "half.render":  { usd: 95,  eur: 90,  uah: 1200 },
        "full.sketch":  { usd: 60,  eur: 55,  uah: 900 },
        "full.color":   { usd: 75,  eur: 70,  uah: 1150 },
        "full.render":  { usd: 110, eur: 105, uah: 1400 },
        "bg.none":      { usd: 0,   eur: 0,   uah: 0 },
        "bg.simple":    { usd: 15,  eur: 15,  uah: 550 },
        "bg.medium":    { usd: 45,  eur: 45,  uah: 1050 },
        "bg.complex":   { usd: 135, eur: 130, uah: 1600 },
        "extra.design": { usd: 10,  eur: 10,  uah: 200 },   // «від»
        "extra.chibi":  { usd: 20,  eur: 20,  uah: 550 }
    };

    // Приклад у FAQ: два халф боді з фул рендером, складний дизайн одного з них, складний фон
    const EXAMPLE_DESIGN = { usd: 15, eur: 15, uah: 350 };

    const box = document.getElementById("shop-price");
    const sum = document.getElementById("shop-example-sum");
    const region = () => window.SiteRegion ? window.SiteRegion.value : "world";
    const isUk = () => !!window.SiteI18n && window.SiteI18n.getLang() === "uk";

    // 1350 → «1 350 ₴» в обох мовах; долари — "$30", євро — "€30"
    function money(price) {
        if (region() === "euro") return "€" + price.eur;
        if (region() !== "ua") return "$" + (Number.isInteger(price.usd) ? price.usd : price.usd.toFixed(2));
        const digits = String(price.uah).replace(/\B(?=(\d{3})+$)/g, "\u00a0");
        return digits + "\u00a0₴";
    }

    /* Ціна адопту з доларової: { usd } → { usd, eur, uah }. Готові eur або uah в adopts-data.js важливіші за розрахунок.
       Євро — як у комішенах: опори — рядки прайсу вище, між ними рівномірно, округлення до 5.
       Гривні — окремо від комішенів: до $30 за курсом (до 10 ₴), дорожчі ростуть повільніше за курс (до 50 ₴) */
    const STEPS = ["bg.none", "extra.design", "bust.sketch", "full.sketch", "full.render"].map(key => PRICES[key]);
    const UAH = {
        rate: 45.12,    // курс: гривень за долар
        until: 30,      // до скількох доларів тримаємося курсу
        step: 25,       // скільки гривень додає кожен долар понад until
        min: 1300       // нижче цієї ціни адопти, дорожчі за until, не опускаються
    };

    const round = (value, step) => Math.round(value / step) * step;

    function toEur(usd) {
        let i = 1;
        while (i < STEPS.length - 1 && usd > STEPS[i].usd) i++;
        const low = STEPS[i - 1], high = STEPS[i];
        return round(low.eur + (high.eur - low.eur) * (usd - low.usd) / (high.usd - low.usd), 5);
    }

    function toUah(usd) {
        if (usd <= UAH.until) return round(usd * UAH.rate, 10);
        return Math.max(UAH.min, round(UAH.until * UAH.rate + (usd - UAH.until) * UAH.step, 50));
    }

    function fromUsd(price) {
        return { usd: price.usd, eur: price.eur || toEur(price.usd), uah: price.uah || toUah(price.usd) };
    }

    window.ShopPrices = { money: money, fromUsd: fromUsd, region: region };
    if (!box) return;   // adopt.html: потрібні лише ціни, прайсу там немає

    function render() {
        // Поки країна невідома, місце під ціни є, але цифр не видно — щоб долари не блимали
        box.classList.toggle("is-region-pending", region() === "pending");

        box.querySelectorAll("[data-price]").forEach(node => {
            const key = node.dataset.price;
            const text = money(PRICES[key]);
            if (key === "extra.design") node.textContent = (isUk() ? "від " : "from ") + text;
            else node.textContent = (key.startsWith("bg.") && key !== "bg.none" ? "+" : "") + text;
        });

        const half = PRICES["half.render"];
        const parts = [half, half, EXAMPLE_DESIGN, PRICES["bg.complex"]];
        const total = { usd: 0, eur: 0, uah: 0 };
        parts.forEach(part => { total.usd += part.usd; total.eur += part.eur; total.uah += part.uah; });
        sum.textContent = parts.map(money).join(" + ") + " = " + money(total);
    }

    document.addEventListener("siteregionchange", render);
    document.addEventListener("sitelanguagechange", render);
    render();
})();

/* ---------- Картки адоптів (дані — adopts-data.js): «ADOPT #номер - назва», ціна й статус.
   Картка веде на сторінку адопту (adopt.html, adopt.js).
   Фільтр за типом і сортування за ціною; знята галочка — усі адопти в порядку з adopts-data.js.
   На сторінці PAGE карток, далі — гортання під ними ---------- */

(function () {
    "use strict";

    const list = document.getElementById("adopt-cards");
    const adopts = window.ADOPTS;
    const prices = window.ShopPrices;
    if (!list || !adopts || !prices) return;

    const t = key => window.SiteI18n ? window.SiteI18n.t(key) : key;

    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    function card(adopt) {
        const name = "ADOPT #" + adopt.number + (adopt.name ? " - " + adopt.name : "");

        const photo = el("div", "character-photo");
        const img = el("img");
        img.src = adopt.thumb || adopt.src;
        img.alt = "";   // назва є поруч, у посиланні
        img.loading = "lazy";
        photo.append(img);

        // Прихований тумблером: малюнок заблюрений
        const hidden = state.hide && (adopt.types || []).includes("sensitive");
        const title = el("h2", "adopt-title");
        if (hidden) {
            photo.classList.add("is-hidden");
            const note = el("div", "adopt-hidden-note");
            note.innerHTML = '<svg aria-hidden="true"><use href="#i-eye-off"/></svg>';
            note.append(el("p", "", t("shop.adopt.hidden")));
            photo.append(note);
        }
        const link = el("a", "character-link", name);
        link.href = "adopt.html?id=" + adopt.number;
        title.append(link);

        const price = el("span", "adopt-price", prices.money(prices.fromUsd(adopt.price)));
        price.prepend(el("span", "visually-hidden", t("shop.adopt.price") + ": "));
        // Зелена крапка — лише у відкритих
        const status = el("span", adopt.sold ? "" : "story-status is-active", t(adopt.sold ? "shop.adopt.sold" : "shop.adopt.open"));
        status.prepend(el("span", "visually-hidden", t("shop.adopt.status") + ": "));
        const line = el("p", "character-line");
        line.append(price, status);

        const info = el("div", "character-info");
        info.append(title, line);

        const item = el("li", "character-card");
        item.append(photo, info);
        return item;
    }

    function render() {
        list.classList.toggle("is-region-pending", prices.region() === "pending");
        const shown = adopts.filter(adopt => !state.type || (adopt.types || []).includes(state.type));
        if (state.sort) shown.sort((a, b) => (a.price.usd - b.price.usd) * (state.sort === "desc" ? -1 : 1));
        const pages = Math.max(1, Math.ceil(shown.length / PAGE));
        state.page = Math.min(state.page, pages - 1);
        list.replaceChildren(...shown.slice(state.page * PAGE, (state.page + 1) * PAGE).map(card));
        drawPager(pages);

        hideSwitch.setAttribute("aria-checked", state.hide ? "true" : "false");
        label.textContent = t("shop.adopt." + (state.type || "all"));
        typeMenu.querySelectorAll("button").forEach(btn => btn.setAttribute("aria-checked", btn.dataset.type === state.type ? "true" : "false"));
        sortMenu.querySelectorAll("button").forEach(btn => btn.setAttribute("aria-checked", btn.dataset.sort === state.sort ? "true" : "false"));
    }

    // Гортання: ← · 1 2 · →, як у біографіях. Одна сторінка — гортання не видно
    function drawPager(pages) {
        pager.hidden = pages < 2;
        const button = (className, go) => {
            const btn = el("button", className);
            btn.type = "button";
            btn.addEventListener("click", () => openPage(go));
            return btn;
        };
        const arrow = (way, key) => {
            const btn = button("adopt-pager-btn", state.page + way);
            btn.setAttribute("aria-label", t(key));
            btn.innerHTML = '<svg class="icon' + (way < 0 ? " icon-back" : "") + '" aria-hidden="true"><use href="#i-arrow-right"/></svg>';
            btn.disabled = state.page + way < 0 || state.page + way >= pages;
            return btn;
        };
        const nums = el("div", "adopt-pager-nums");
        for (let i = 0; i < pages; i++) {
            const num = button("adopt-pager-num", i);
            num.textContent = i + 1;
            num.setAttribute("aria-label", t("shop.adopt.page").replace("{n}", i + 1));
            if (i === state.page) num.setAttribute("aria-current", "page");
            nums.append(num);
        }
        pager.replaceChildren(arrow(-1, "shop.adopt.prev"), nums, arrow(1, "shop.adopt.next"));
    }

    function openPage(next) {
        state.page = next;
        // Щоб після перегляду адопту повернутися на ту саму сторінку
        try { sessionStorage.setItem(PAGE_KEY, next); } catch (e) { /* приватний режим */ }
        render();
        pager.querySelector('[aria-current="page"]').focus({ preventScroll: true });
        const calm = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
        window.scrollTo({ top: list.getBoundingClientRect().top + window.scrollY - 24, behavior: calm ? "auto" : "smooth" });
    }

    // Повторний клік по вибраному пункту знімає галочку
    // hide — тумблер «Ховати делікатне»: увімкнений, доки людина сама не вимкне; вибір пам'ятає браузер
    const HIDE_KEY = "echoji07-adopts-sensitive";
    const PAGE = 16;   // карток на сторінці: чотири ряди по чотири
    const PAGE_KEY = "echoji07-adopts-page";
    const pager = document.getElementById("adopt-pager");
    const state = { type: "", sort: "", hide: true, page: 0 };
    try { state.page = Number(sessionStorage.getItem(PAGE_KEY)) || 0; } catch (e) { /* приватний режим */ }
    try { state.hide = localStorage.getItem(HIDE_KEY) !== "show"; } catch (e) { /* приватний режим */ }
    const hideSwitch = document.getElementById("adopt-hide");
    const label = document.getElementById("adopt-type-label");
    const typeMenu = document.getElementById("adopt-type-menu");
    const sortMenu = document.getElementById("adopt-sort-menu");
    const menus = [
        [document.getElementById("adopt-type-toggle"), typeMenu, "type"],
        [document.getElementById("adopt-sort"), sortMenu, "sort"]
    ];

    function toggleHide() {
        state.hide = !state.hide;
        try { localStorage.setItem(HIDE_KEY, state.hide ? "hide" : "show"); } catch (e) { /* приватний режим */ }
        render();
    }
    hideSwitch.parentElement.addEventListener("click", toggleHide);

    function setMenu(toggle, menu, open) {
        menu.hidden = !open;
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
    }

    menus.forEach(([toggle, menu, key]) => {
        toggle.addEventListener("click", () => {
            const open = menu.hidden;
            menus.forEach(item => setMenu(item[0], item[1], false));
            setMenu(toggle, menu, open);
        });

        menu.addEventListener("click", event => {
            const btn = event.target.closest("button");
            if (!btn) return;
            state[key] = state[key] === btn.dataset[key] ? "" : btn.dataset[key];
            state.page = 0;
            render();
            setMenu(toggle, menu, false);
            toggle.focus();
        });
    });

    document.addEventListener("click", event => {
        menus.forEach(([toggle, menu]) => { if (!toggle.parentElement.contains(event.target)) setMenu(toggle, menu, false); });
    });

    document.addEventListener("keydown", event => {
        if (event.key !== "Escape") return;
        menus.forEach(([toggle, menu]) => {
            if (menu.hidden) return;
            setMenu(toggle, menu, false);
            toggle.focus();
        });
    });

    document.addEventListener("siteregionchange", render);

    document.addEventListener("sitelanguagechange", render);
    // Повернулися кнопкою «Назад»: тумблер могли перемкнути на сторінці адопту
    window.addEventListener("pageshow", event => {
        if (!event.persisted) return;
        try { state.hide = localStorage.getItem(HIDE_KEY) !== "show"; } catch (e) { /* приватний режим */ }
        render();
    });
    render();
})();
