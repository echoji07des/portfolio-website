/* ==========================================================
   Сторінка Shop (shop.html), поки заготовка без товарів.
   Дві вкладки: цифровий і фізичний магазин, у кожної свої теги-категорії.
   Вкладка зберігається в адресі: shop.html#digital, #physical.

   Нова категорія — ще одна кнопка в потрібній групі shop-tags у shop.html і її назва в site.js.
   ========================================================== */

(function () {
    "use strict";

    const tabs = Array.from(document.querySelectorAll(".shop-page .tab"));
    const groups = Array.from(document.querySelectorAll(".shop-tags"));
    const panel = document.getElementById("shop-panel");
    if (!tabs.length) return;

    function show(tab) {
        tabs.forEach(item => {
            const active = item === tab;
            item.setAttribute("aria-selected", active ? "true" : "false");
            item.tabIndex = active ? 0 : -1;
        });
        groups.forEach(group => { group.hidden = group.dataset.shop !== tab.dataset.tab; });
        panel.setAttribute("aria-labelledby", tab.id);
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

    // Категорії: вибрана одна, повторний клік знімає вибір
    groups.forEach(group => group.addEventListener("click", event => {
        const btn = event.target.closest("button");
        if (!btn) return;
        const on = btn.getAttribute("aria-pressed") !== "true";
        group.querySelectorAll("button").forEach(item => item.setAttribute("aria-pressed", item === btn && on ? "true" : "false"));
    }));

    window.addEventListener("hashchange", fromHash);
    fromHash();
})();
