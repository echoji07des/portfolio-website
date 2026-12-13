/* ==========================================================
   Кейс Snowy Mountains (portfolio-snowy-mountains.html)
   - .sm-crop: вирізи з однієї довгої презентації Behance 1400 × 4869.
     data-crop="x y ширина висота" — у пікселях цієї картинки.
     Сама картинка береться у версії 2800 (чіткіше), координати від цього не змінюються.
   - Слайди отримують клас is-in, коли з'являються у фреймі (анімація появи data-reveal).
   - Текст розділу праворуч (.fp-chapter) міняється за data-chapter слайда, що зараз посередині фрейму.
   - Смужка прогресу внизу фрейму: --p від 0 до 1.
   ========================================================== */

(function () {
    "use strict";

    const SHEET_W = 1400;
    const SHEET_H = 4869;
    const SHEET = "https://mir-s3-cdn-cf.behance.net/project_modules/2800_webp/1382eb240872759.69489a064f8f7.png";

    // Розмір і положення фону для кожного вирізу (як у film-posters.js)
    document.querySelectorAll(".sm-crop[data-crop]").forEach(el => {
        const [x, y, w, h] = el.dataset.crop.trim().split(/\s+/).map(Number);
        el.style.aspectRatio = w + " / " + h;
        el.style.backgroundImage = "url(\"" + SHEET + "\")";
        el.style.backgroundSize = (SHEET_W / w * 100) + "% auto";
        const px = w >= SHEET_W ? 0 : x / (SHEET_W - w) * 100;
        const py = y / (SHEET_H - h) * 100;
        el.style.backgroundPosition = px + "% " + py + "%";
    });

    const viewer = document.querySelector(".sm-viewer");
    const scroller = viewer && viewer.querySelector(".sm-scroll");
    if (!scroller) return;
    const slides = Array.from(scroller.querySelectorAll(":scope > .sm-slide"));

    // Порядок появи всередині слайда: --i = номер елемента
    slides.forEach(slide => {
        slide.querySelectorAll("[data-reveal]").forEach((el, i) => el.style.setProperty("--i", i));
    });

    // Поява слайдів, коли вони заходять у фрейм
    if ("IntersectionObserver" in window) {
        const io = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add("is-in");
                io.unobserve(entry.target);
            });
        }, { root: scroller, threshold: 0.2 });
        slides.forEach(slide => io.observe(slide));
    } else {
        slides.forEach(slide => slide.classList.add("is-in"));
    }

    // Текст розділу праворуч і смужка прогресу йдуть за прокруткою фрейму
    const chapters = Array.from(document.querySelectorAll(".gfx-hero .fp-chapter"));
    let current = -1;

    function setChapter(i) {
        if (i === current) return;
        current = i;
        chapters.forEach((chapter, n) => chapter.classList.toggle("is-active", n === i));
    }

    function update() {
        const middle = scroller.scrollTop + scroller.clientHeight / 2;
        const slide = slides.find(s => s.offsetTop <= middle && s.offsetTop + s.offsetHeight > middle) || slides[0];
        if (slide && chapters.length) setChapter(Number(slide.dataset.chapter) || 0);
        const max = scroller.scrollHeight - scroller.clientHeight;
        viewer.style.setProperty("--p", max > 0 ? (scroller.scrollTop / max).toFixed(4) : 0);
    }

    scroller.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    update();
})();
