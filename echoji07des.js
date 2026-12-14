/* ==========================================================
   Кейс Personal branding — echoji07des (portfolio-echoji07des.html)
   Фрейм 1184 × 1176 (.ej-viewer) з 6 кадрами презентації з Behance (.ej-slide), що гортаються всередині.
   - Кадр плавно з'являється, коли доходить до фрейму (клас is-in).
   - Текст праворуч (.fp-chapter), підпис у куті фрейму й номери розділів міняються за data-chapter
     кадру, що зараз посередині фрейму (новий текст кожні 1–2 кадри).
   - Внизу фрейму — смужка прогресу; підказка «гортай» ховається після першої прокрутки.
   ========================================================== */

(function () {
    "use strict";

    const viewer = document.querySelector(".ej-viewer");
    const scroller = viewer && viewer.querySelector(".fp-scroll");
    if (!scroller) return;

    const slides = Array.from(scroller.querySelectorAll(".ej-slide"));
    const chapters = Array.from(document.querySelectorAll(".ej-chapters .fp-chapter"));
    const nav = document.querySelector(".ej-nav");
    const label = viewer.querySelector(".ej-label");
    const hint = viewer.querySelector(".ej-hint");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // ---------- Поява кадрів ----------
    if ("IntersectionObserver" in window && !reduce) {
        const io = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add("is-in");
                io.unobserve(entry.target);
            });
        }, { root: scroller, threshold: 0.12 });
        slides.forEach(slide => io.observe(slide));
    } else {
        slides.forEach(slide => slide.classList.add("is-in"));
    }

    // ---------- Номери розділів: клік гортає фрейм до першого кадру розділу ----------
    const buttons = chapters.map((chapter, i) => {
        if (!nav) return null;
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = String(i + 1).padStart(2, "0");
        const title = chapter.querySelector(".gfx-title");
        button.setAttribute("aria-label", title ? title.textContent : "Section " + (i + 1));
        button.addEventListener("click", () => {
            const first = slides.find(slide => Number(slide.dataset.chapter) === i);
            if (first) scroller.scrollTo({ top: first.offsetTop, behavior: reduce ? "auto" : "smooth" });
        });
        nav.appendChild(button);
        return button;
    });

    // ---------- Розділ, що зараз у фреймі ----------
    let current = -1;
    function setChapter(i) {
        if (i === current) return;
        current = i;
        chapters.forEach((chapter, n) => chapter.classList.toggle("is-active", n === i));
        buttons.forEach((button, n) => button && button.setAttribute("aria-current", n === i ? "true" : "false"));
        if (label && chapters[i]) {
            const title = chapters[i].querySelector(".gfx-title");
            label.textContent = String(i + 1).padStart(2, "0") + " — " + (title ? title.textContent : "");
            if (!reduce) {
                label.classList.remove("is-swap");
                void label.offsetWidth; // перезапуск анімації підпису
                label.classList.add("is-swap");
            }
        }
    }

    let ticking = false;
    function update() {
        ticking = false;
        const middle = scroller.scrollTop + scroller.clientHeight / 2;
        const slide = slides.find(s => s.offsetTop <= middle && s.offsetTop + s.offsetHeight > middle) || slides[slides.length - 1];
        setChapter(Number(slide.dataset.chapter) || 0);
        const max = scroller.scrollHeight - scroller.clientHeight;
        viewer.style.setProperty("--p", max > 0 ? (scroller.scrollTop / max).toFixed(4) : 0);
        if (hint && scroller.scrollTop > 8) hint.classList.add("is-hidden");
    }
    function request() {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(update);
    }

    scroller.addEventListener("scroll", request, { passive: true });
    window.addEventListener("resize", request);
    // Картинки вантажаться не одразу — після кожної перераховуємо положення кадрів
    scroller.querySelectorAll("img").forEach(img => img.addEventListener("load", request));
    update();
})();
