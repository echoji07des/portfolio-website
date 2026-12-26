/* ==========================================================
   Сторінка Shop (shop.html), прайс на комішени; товарів поки немає.
   Дві вкладки: цифровий і фізичний магазин, у кожної свої теги-категорії.
   Вкладка зберігається в адресі: shop.html#digital, #physical.

   Ціни — у таблицях shop.html, назви рядків і колонок — у site.js (shop.price.*, shop.bg.*).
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

    // Ціни починаються під першою літерою підпису колонки. Перераховуємо, коли змінюється мова, шрифт або ширина
    const table = document.querySelector(".shop-table--main");
    const words = table ? Array.from(table.querySelectorAll("thead th > span")) : [];

    function alignPrices() {
        if (!table.offsetWidth) return;   // таблицю сховано
        table.classList.remove("is-aligned");   // міряємо без зсуву, щоб він не впливав на ширину колонок
        const shifts = words.map(word => word.getBoundingClientRect().left - word.parentElement.getBoundingClientRect().left);
        table.querySelectorAll("tbody tr").forEach(row => {
            row.querySelectorAll("td").forEach((cell, i) => cell.style.setProperty("--word", shifts[i] + "px"));
        });
        table.classList.add("is-aligned");
    }

    if (words.length && "ResizeObserver" in window) {
        const observer = new ResizeObserver(alignPrices);
        [table, ...words].forEach(item => observer.observe(item));
    }

    window.addEventListener("hashchange", fromHash);
    fromHash();
})();
