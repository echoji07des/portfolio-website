/* ==========================================================
   «Про мене» (about.html): стрічка найновіших артів під кнопкою «Переглянути галерею».
   Беруться самі з gallery-data.js: найсвіжіші горизонтальні рендери (type "art").
   Новий арт у галереї — і він з'явиться тут першим. Два ряди заходять за правий край екрана:
   гортаються пальцем, тачпадом або мишкою (потягнути). Це лише картинки: на весь екран арти відкриваються в самій галереї.
   ========================================================== */
(function () {
    "use strict";
    const COUNT = 8;
    const strip = document.getElementById("recent-arts");
    if (!strip || !window.GALLERY) return;

    const lang = () => (document.documentElement.lang === "uk" ? "uk" : "en");
    const nameOf = id => (window.GALLERY.characters.find(c => c.id === id) || {})[lang()] || "";
    const describe = item => (item.title && item.title[lang()]) || item.chars.map(nameOf).filter(Boolean).join(", ");

    const items = window.GALLERY.works
        .filter(item => item.type === "art" && item.src && item.w / item.h >= 1.2)
        .sort((a, b) => b.date.localeCompare(a.date))
        .slice(0, COUNT);

    // Кожен наступний арт іде в коротший ряд: найновіші — ліворуч, а ряди майже однакової довжини
    const track = strip.appendChild(document.createElement("div"));
    track.className = "recent-track";
    const rows = [0, 0].map(() => ({ el: track.appendChild(document.createElement("ul")), length: 0 }));
    const painted = [];

    items.forEach(item => {
        const ratio = item.w / item.h;
        const row = rows[1].length < rows[0].length ? rows[1] : rows[0];
        row.length += ratio;
        const li = row.el.appendChild(document.createElement("li"));
        li.style.setProperty("--ratio", ratio.toFixed(4));
        const box = li.appendChild(document.createElement("div"));
        box.className = "recent-art";
        const img = box.appendChild(new Image());
        img.decoding = "async";
        img.loading = "lazy";
        img.draggable = false;
        img.width = item.w;
        img.height = item.h;
        img.src = item.thumb || item.src;
        painted.push([img, item]);
    });

    function paint() {
        painted.forEach(([img, item]) => { img.alt = describe(item); });
    }
    paint();
    new MutationObserver(paint).observe(document.documentElement, { attributes: true, attributeFilter: ["lang"] });

    /* ---------- Згасання праворуч: 32% ширини, а в кінці стрічки зникає, щоб останні арти було видно ---------- */
    function fade() {
        const left = strip.scrollWidth - strip.clientWidth - strip.scrollLeft;
        strip.style.setProperty("--fade", Math.max(0, Math.min(strip.clientWidth * 0.32, left)) + "px");
    }
    strip.addEventListener("scroll", fade, { passive: true });
    new ResizeObserver(fade).observe(strip);

    /* ---------- Низ стрічки врівень із нижньою лінією питань ----------
       Блок із кнопкою опускається рівно настільки, скільки бракує. Відкриті відповіді не рахуються,
       тому блок стоїть на місці, коли питання розгортають. Коли колонка одна, зсуву немає */
    const block = strip.closest(".recent"), list = block.closest(".row").querySelector(".acc");
    let shift = 0;
    function alignBottom() {
        const faq = list.getBoundingClientRect(), side = block.getBoundingClientRect();
        let next = 0;
        if (side.left >= faq.right) {
            const open = [...list.querySelectorAll(".acc-panel")].reduce((sum, panel) => sum + panel.getBoundingClientRect().height, 0);
            next = Math.max(0, faq.bottom - open - (strip.getBoundingClientRect().bottom - shift));
        }
        if (Math.abs(next - shift) < 0.5) return;
        shift = next;
        block.style.marginTop = shift ? shift + "px" : "";
    }
    const watcher = new ResizeObserver(alignBottom);
    [list, strip, block].forEach(node => watcher.observe(node));

    /* ---------- Гортання: мишкою — потягнути стрічку, з клавіатури — стрілками ---------- */
    strip.tabIndex = 0;
    let startX = 0, startLeft = 0, dragging = false;
    strip.addEventListener("pointerdown", event => {
        if (event.pointerType !== "mouse" || event.button !== 0) return;
        dragging = true;
        startX = event.clientX;
        startLeft = strip.scrollLeft;
    });
    window.addEventListener("pointermove", event => {
        if (dragging) strip.scrollLeft = startLeft - (event.clientX - startX);
    });
    window.addEventListener("pointerup", () => { dragging = false; });
    window.addEventListener("pointercancel", () => { dragging = false; });
})();
