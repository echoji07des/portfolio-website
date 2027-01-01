/* ==========================================================
   Захист картинок адоптів (shop.html, adopt.html, gallery.html, переглядач): права кнопка, довге натискання на телефоні,
   перетягування й копіювання не дають зберегти малюнок.
   Це зупиняє випадкове збереження, а не скріншот чи завантаження через інструменти браузера:
   зробити таке на сайті неможливо. Тому повний файл без водяного знака сюди не кладемо.
   ========================================================== */

(function () {
    "use strict";

    const IMG = 'img[src*="images/adopts/"]';
    const BOX = ".character-card, .adopt-buy-photo, .gallery-item, .lb";

    const style = document.createElement("style");
    style.textContent = IMG + "{-webkit-touch-callout:none;-webkit-user-select:none;user-select:none;-webkit-user-drag:none}";
    document.head.append(style);

    function guarded(target) {
        if (!target || !target.closest) return false;
        if (target.closest(IMG)) return true;
        const box = target.closest(BOX);
        return !!box && !!box.querySelector(IMG);
    }

    ["contextmenu", "dragstart"].forEach(type => document.addEventListener(type, event => {
        if (guarded(event.target)) event.preventDefault();
    }, true));

    // Виділення сторінки, у яке потрапив адопт, копіюється лише текстом, без картинок
    document.addEventListener("copy", event => {
        const picked = window.getSelection();
        if (!picked.rangeCount || /^(INPUT|TEXTAREA)$/.test((document.activeElement || {}).tagName)) return;
        if (!picked.getRangeAt(0).cloneContents().querySelector(IMG)) return;
        event.clipboardData.setData("text/plain", picked.toString());
        event.preventDefault();
    });
})();
