/* ==========================================================
   «Про мене» (about.html): найновіші арти з галереї під кнопкою «Переглянути галерею».
   Беруться самі з gallery-data.js: 4 найсвіжіші горизонтальні рендери (type "art").
   Новий арт у галереї — і він з'явиться тут без правок. Клік відкриває арт на весь екран (lightbox.js).
   ========================================================== */
(function () {
    "use strict";
    const COUNT = 4;
    const list = document.getElementById("recent-arts");
    if (!list || !window.GALLERY) return;

    const lang = () => (document.documentElement.lang === "uk" ? "uk" : "en");
    const nameOf = id => (window.GALLERY.characters.find(c => c.id === id) || {})[lang()] || "";
    const describe = item => (item.title && item.title[lang()]) || item.chars.map(nameOf).filter(Boolean).join(", ");

    const items = window.GALLERY.works
        .filter(item => item.type === "art" && item.src && item.w / item.h >= 1.2)
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, COUNT);

    items.forEach(item => {
        const li = document.createElement("li");
        // Ширина за пропорцією: картинки в ряду однакової висоти й нічого не обрізано
        li.style.setProperty("--ratio", (item.w / item.h).toFixed(4));
        li.innerHTML = '<button type="button" data-lb="recent"><img loading="lazy" decoding="async"></button>';
        const button = li.firstChild, img = button.firstChild;
        button.dataset.src = item.src;
        img.width = item.w;
        img.height = item.h;
        img.src = item.thumb || item.src;
        list.append(li);
    });

    function paint() {
        list.querySelectorAll("button").forEach((button, i) => {
            button.dataset.alt = button.firstChild.alt = describe(items[i]);
        });
    }
    paint();
    new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });
})();
