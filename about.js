/* ==========================================================
   «Про мене» (about.html): стрічка найновіших артів під кнопкою «Переглянути галерею».
   Беруться самі з gallery-data.js: найсвіжіші горизонтальні рендери (type "art").
   Новий арт у галереї — і він з'явиться тут першим. Два ряди заходять за правий край екрана:
   гортаються пальцем, тачпадом або мишкою (потягнути). Клік відкриває арт на весь екран (lightbox.js).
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
        li.innerHTML = '<button type="button" data-lb="recent"><img decoding="async" loading="lazy" draggable="false"></button>';
        const button = li.firstChild, img = button.firstChild;
        button.dataset.src = item.src;
        button.dataset.lbDownload = "echoji07-" + item.src.split("/").pop();   // іконка «Завантажити» в переглядачі
        img.width = item.w;
        img.height = item.h;
        img.src = item.thumb || item.src;
        painted.push([button, item]);
    });

    function paint() {
        painted.forEach(([button, item]) => { button.dataset.alt = button.firstChild.alt = describe(item); });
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

    /* ---------- Гортання мишкою: потягнути стрічку; після протягування клік арт не відкриває ---------- */
    let startX = 0, startLeft = 0, dragging = false, moved = false;
    strip.addEventListener("pointerdown", event => {
        moved = false;
        if (event.pointerType !== "mouse" || event.button !== 0) return;
        dragging = true;
        startX = event.clientX;
        startLeft = strip.scrollLeft;
    });
    window.addEventListener("pointermove", event => {
        if (!dragging) return;
        const shift = event.clientX - startX;
        if (Math.abs(shift) > 5) moved = true;
        if (moved) strip.scrollLeft = startLeft - shift;
    });
    window.addEventListener("pointerup", () => { dragging = false; });
    window.addEventListener("pointercancel", () => { dragging = false; });
    strip.addEventListener("click", event => {
        if (!moved) return;
        event.preventDefault();
        event.stopPropagation();
        moved = false;
    }, true);
})();
