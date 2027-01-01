/* ==========================================================
   Кейс My Art (portfolio-my-art.html)
   Презентація з Figma зібрана на полотні 1400 × 26600 з окремих елементів (.ma-el)
   на тих самих місцях, що й у макеті, — дизайн не змінюється, лише оживає:
   - картинки нижче першого екрана мають data-src: їх підвантажуємо трохи наперед, коли до них гортають;
   - елемент з'являється, коли доходить до фрейму (вид анімації — data-anim, стилі .ma-* у case.css);
     IntersectionObserver тут не підходить: фото до появи сховані clip-path, і браузер вважає їх невидимими;
   - «іскри», зірочки й стрілки тихо рухаються весь час (CSS);
   - текст праворуч (.fp-chapter) змінюється разом із розділом презентації.
   ========================================================== */

(function () {
    "use strict";

    const scroller = document.querySelector(".fp-scroll");
    const canvas = document.querySelector(".ma-canvas");
    if (!scroller || !canvas) return;

    const CANVAS_W = 1400;
    const CANVAS_H = 26600;
    // Межі розділів у пікселях макета (верх кожного розділу); порядок = абзаци .fp-chapter праворуч
    const CHAPTERS = [0, 1200, 2980, 5850, 8950, 12280, 16280, 18760, 22530, 25300];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // Положення кожного елемента в пікселях макета (з left/top/width у відсотках і розмірів картинки)
    const items = Array.from(canvas.querySelectorAll(".ma-el")).map(el => {
        const top = parseFloat(el.style.top) / 100 * CANVAS_H;
        const w = parseFloat(el.style.width) / 100 * CANVAS_W;
        const h = w * (Number(el.getAttribute("height")) || 1) / (Number(el.getAttribute("width")) || 1);
        return { el, top, bottom: top + h, shown: el.dataset.anim === "spark", loaded: !el.dataset.src };
    });
    let pending = items.filter(it => !it.shown || !it.loaded);

    // Переглядач (lightbox.js): кліком відкриваються лише постери й фото (великі WebP), гортаються згори вниз.
    // Написи, зірочки, іскри й дрібні іконки пропускають клік крізь себе до картинки під ними.
    items.forEach(it => {
        const src = it.el.dataset.src || it.el.getAttribute("src") || "";
        if (/\.webp(\?|$)/i.test(src) && Number(it.el.getAttribute("width")) >= 300) {
            it.el.dataset.lb = "my-art";
            it.el.dataset.lbPlain = "";
            it.el.dataset.lbOrder = Math.round(it.top) + 1;
        } else {
            it.el.dataset.lbIgnore = "";
            it.el.style.pointerEvents = "none";
        }
    });

    function reveal(it, delay) {
        const show = () => {
            it.el.style.setProperty("--d", delay + "s");
            it.el.classList.add("is-in");
        };
        // картинку показуємо, коли вона вже завантажена, — інакше анімація пройде по порожньому місцю
        if (it.el.complete && it.el.naturalWidth) show();
        else it.el.addEventListener("load", show, { once: true });
    }

    function update() {
        const scale = canvas.offsetWidth / CANVAS_W;
        if (!scale) return;
        const viewTop = scroller.scrollTop / scale;
        const viewH = scroller.clientHeight / scale;
        const viewBottom = viewTop + viewH;

        // текст розділу
        const middle = viewTop + viewH / 2;
        let chapter = 0;
        CHAPTERS.forEach((top, n) => { if (middle >= top) chapter = n; });
        setChapter(chapter);

        if (!pending.length) return;
        let order = 0;
        pending = pending.filter(it => {
            // підвантаження: на півтора екрана наперед
            if (!it.loaded && it.top < viewBottom + viewH * 1.5 && it.bottom > viewTop - viewH) {
                it.el.loading = "eager";   // не lazy: сховане clip-path фото браузер інакше не завантажить
                it.el.src = it.el.dataset.src;
                it.el.removeAttribute("data-src");
                it.loaded = true;
            }
            // поява: елемент зайшов у фрейм хоча б на 8% висоти фрейму
            if (!it.shown && it.top < viewBottom - viewH * 0.08 && it.bottom > viewTop) {
                reveal(it, reduce ? 0 : Math.min(order++, 8) * 0.08);
                it.shown = true;
            }
            return !(it.loaded && it.shown);
        });
    }

    const chapters = Array.from(document.querySelectorAll(".fp-chapter"));
    let current = -1;
    function setChapter(i) {
        i = Math.min(i, chapters.length - 1);
        if (i === current) return;
        current = i;
        chapters.forEach((c, n) => c.classList.toggle("is-active", n === i));
    }

    let ticking = false;
    function onScroll() {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => { ticking = false; update(); });
    }
    // Елементи зверху вниз, щоб поява йшла по порядку
    items.sort((a, b) => a.top - b.top);
    pending.sort((a, b) => a.top - b.top);

    scroller.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    // перший екран — коли фрейм з'явиться на сторінці (на ноутбуці він може бути нижче краю вікна)
    if ("IntersectionObserver" in window) {
        new IntersectionObserver((entries, obs) => {
            if (entries.some(e => e.isIntersecting)) { update(); obs.disconnect(); }
        }, { threshold: 0.2 }).observe(scroller);
    }
    update();

    // Висота полотна — для старих браузерів без aspect-ratio
    if (!CSS.supports("aspect-ratio: 1 / 1")) {
        const fit = () => { canvas.style.height = canvas.offsetWidth * CANVAS_H / CANVAS_W + "px"; };
        window.addEventListener("resize", fit);
        fit();
    }
})();
