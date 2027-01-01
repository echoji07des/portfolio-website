/* ==========================================================
   Кейс Film Posters (portfolio-film-posters.html)
   - Слайди отримують клас is-in, коли з'являються у фреймі (анімація появи).
   - Фрейм гортається всередині: текст розділу праворуч (.fp-chapter) і кнопка в .fp-nav
     міняються за data-chapter слайда, що зараз по центру фрейму; внизу — смужка прогресу.
   - Обкладинка: сонце за горою крутиться саме через CSS (.fp-cover-rays), скрипт тут не потрібен.
   ========================================================== */

(function () {
    "use strict";

    // Поява слайдів
    const slides = document.querySelectorAll(".fp-slide");
    if ("IntersectionObserver" in window) {
        const io = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add("is-in");
                io.unobserve(entry.target);
            });
        }, { threshold: 0.2 });
        slides.forEach(slide => io.observe(slide));
    } else {
        slides.forEach(slide => slide.classList.add("is-in"));
    }

    // Порядок появи всередині слайда: --i = номер елемента
    slides.forEach(slide => {
        slide.querySelectorAll("[data-reveal]").forEach((el, i) => el.style.setProperty("--i", i));
    });

    // Проміжки між слайдами: верхня половина — колір слайда зверху, нижня — слайда знизу.
    // data-bottom / data-top на слайді задають колір краю вручну (наприклад, низ постера на обкладинці),
    // data-gap="full" — проміжок над слайдом цілком його кольору.
    const scroller = document.querySelector(".fp-scroll");
    if (scroller) {
        const bg = el => getComputedStyle(el).backgroundColor;
        Array.from(scroller.querySelectorAll(":scope > .fp-slide")).forEach((slide, i, all) => {
            if (i === 0) return;
            const prev = all[i - 1];
            const below = slide.dataset.top || bg(slide);
            const above = slide.dataset.gap === "full" ? below : (prev.dataset.bottom || bg(prev));
            const gap = document.createElement("div");
            gap.className = "fp-gap";
            gap.setAttribute("aria-hidden", "true");
            gap.style.setProperty("--a", above);
            gap.style.setProperty("--b", below);
            slide.before(gap);
        });
    }

    // Розділи: текст праворуч і кнопки йдуть за прокруткою фрейму
    const viewer = document.querySelector(".fp-viewer");
    const chapters = Array.from(document.querySelectorAll(".fp-chapter"));
    const nav = document.querySelector(".fp-nav");
    if (scroller && chapters.length) {
        const deck = Array.from(scroller.querySelectorAll(":scope > .fp-slide"));
        let current = -1;

        const buttons = chapters.map((chapter, i) => {
            if (!nav) return null;
            const button = document.createElement("button");
            button.type = "button";
            button.textContent = String(i).padStart(2, "0");
            const title = chapter.querySelector(".gfx-title");
            button.setAttribute("aria-label", title ? title.textContent : "Section " + i);
            button.addEventListener("click", () => {
                const first = deck.find(slide => Number(slide.dataset.chapter) === i);
                if (first) scroller.scrollTo({ top: first.offsetTop, behavior: "smooth" });
            });
            nav.appendChild(button);
            return button;
        });

        function setChapter(i) {
            if (i === current) return;
            current = i;
            chapters.forEach((chapter, n) => chapter.classList.toggle("is-active", n === i));
            buttons.forEach((button, n) => button && button.setAttribute("aria-current", n === i ? "true" : "false"));
        }

        function update() {
            const middle = scroller.scrollTop + scroller.clientHeight / 2;
            const slide = deck.find(s => s.offsetTop <= middle && s.offsetTop + s.offsetHeight > middle) || deck[0];
            setChapter(Number(slide.dataset.chapter) || 0);
            const max = scroller.scrollHeight - scroller.clientHeight;
            if (viewer) viewer.style.setProperty("--p", max > 0 ? (scroller.scrollTop / max).toFixed(4) : 0);
        }

        scroller.addEventListener("scroll", update, { passive: true });
        window.addEventListener("resize", update);
        update();
    }
})();
