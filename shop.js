/* ==========================================================
   Сторінка Shop (shop.html), прайс на комішени; товарів поки немає.
   Дві вкладки: цифровий і фізичний магазин, у кожної свої теги-категорії.
   Вкладка зберігається в адресі: shop.html#digital, #physical.

   Ціни — нижче в PRICES (у shop.html ті самі доларові для старту), назви рядків і колонок — у site.js (shop.price.*, shop.bg.*).
   Нова категорія — ще одна кнопка в потрібній групі shop-tags у shop.html і її назва в site.js.
   ========================================================== */

(function () {
    "use strict";

    const tabs = Array.from(document.querySelectorAll(".shop-page .tab"));
    const groups = Array.from(document.querySelectorAll(".shop-tags"));
    const panel = document.getElementById("shop-panel");
    const price = document.getElementById("shop-price");
    const empty = document.getElementById("shop-empty");
    if (!tabs.length) return;

    // Прайс — лише для категорії «Комішени» в цифровому магазині, решта розділів поки порожні
    function render() {
        const group = groups.find(item => !item.hidden);
        const active = group && group.querySelector('[aria-pressed="true"]');
        const priced = !!active && active.dataset.cat === "commissions";
        price.hidden = !priced;
        empty.hidden = priced;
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

    // Категорії: завжди вибрана одна; початкова (Комішени) задана в shop.html через aria-pressed="true"
    groups.forEach(group => group.addEventListener("click", event => {
        const btn = event.target.closest("button");
        if (!btn) return;
        group.querySelectorAll("button").forEach(item => item.setAttribute("aria-pressed", item === btn ? "true" : "false"));
        render();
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
        "half.render":  { usd: 95,  eur: 80,  uah: 1200 },
        "full.sketch":  { usd: 60,  eur: 55,  uah: 900 },
        "full.color":   { usd: 75,  eur: 70,  uah: 1150 },
        "full.render":  { usd: 110, eur: 105, uah: 1400 },
        "bg.none":      { usd: 0,   eur: 0,   uah: 0 },
        "bg.simple":    { usd: 15,  eur: 15,  uah: 550 },
        "bg.medium":    { usd: 45,  eur: 45,  uah: 1050 },
        "bg.complex":   { usd: 135, eur: 130, uah: 1600 },
        "extra.design": { usd: 10,  eur: 10,  uah: 200 },   // «від»
        "extra.chibi":  { usd: 20,  eur: 20,  uah: 450 }
    };

    // Приклад у FAQ: два халф боді з фул рендером, складний дизайн одного з них, складний фон
    const EXAMPLE_DESIGN = { usd: 15, eur: 15, uah: 350 };

    const box = document.getElementById("shop-price");
    const sum = document.getElementById("shop-example-sum");
    if (!box) return;

    const region = () => window.SiteRegion ? window.SiteRegion.value : "world";
    const isUk = () => !!window.SiteI18n && window.SiteI18n.getLang() === "uk";

    // 1350 → «1 350 грн» / "1,350 UAH"; долари — "$30", євро — "€30"
    function money(price) {
        if (region() === "euro") return "€" + price.eur;
        if (region() !== "ua") return "$" + price.usd;
        const digits = String(price.uah).replace(/\B(?=(\d{3})+$)/g, isUk() ? "\u00a0" : ",");
        return digits + "\u00a0" + (isUk() ? "грн" : "UAH");
    }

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
