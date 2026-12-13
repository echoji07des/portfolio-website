/* ==========================================================
   Кейс Ad Creatives (portfolio-ad-creatives.html)
   Презентація з Behance (одна картинка 1400 × 22688, як фрейм у Figma) зібрана на полотні .ac-canvas
   з окремих вирізів (.ac-el): data-box="x y ширина висота" — у пікселях картинки. Дизайн не змінюється, лише оживає:
   - спершу шукаємо локальну копію (images/ad-creatives/ad-creatives.png), якщо її немає — беремо картинку з Behance;
   - елемент з'являється, коли доходить до фрейму (вид анімації — data-anim, стилі .ac-* у case.css);
   - банери після появи нахиляються за курсором;
   - текст праворуч (.fp-chapter), назва в куті фрейму й номери розділів змінюються разом із прокруткою
     (новий текст приблизно кожні 1–2 екрани фрейму); внизу фрейму — смужка прогресу.
   ========================================================== */

(function () {
    "use strict";

    const viewer = document.querySelector(".ac-viewer");
    const scroller = viewer && viewer.querySelector(".fp-scroll");
    const canvas = viewer && viewer.querySelector(".ac-canvas");
    if (!scroller || !canvas) return;

    const SHEET_W = 1400;
    const SHEET_H = 22688;
    const LOCAL = "images/ad-creatives/ad-creatives.png";
    const REMOTE = "https://mir-s3-cdn-cf.behance.net/project_modules/1400/0f920f240873315.6948a1f552db0.png";
    // Верх кожного розділу в пікселях картинки; порядок = абзаци .fp-chapter праворуч
    const CHAPTERS = [0, 960, 3500, 6280, 9050, 11760, 14440, 19380, 21340];
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    // ---------- Вирізи: положення на полотні й шматок картинки ----------
    const items = Array.from(canvas.querySelectorAll(".ac-el[data-box]")).map(el => {
        const [x, y, w, h] = el.dataset.box.trim().split(/\s+/).map(Number);
        el.style.left = (x / SHEET_W * 100) + "%";
        el.style.top = (y / SHEET_H * 100) + "%";
        el.style.width = (w / SHEET_W * 100) + "%";
        el.style.height = (h / SHEET_H * 100) + "%";
        el.style.backgroundSize = (SHEET_W / w * 100) + "% " + (SHEET_H / h * 100) + "%";
        const px = w >= SHEET_W ? 0 : x / (SHEET_W - w) * 100;
        const py = y / (SHEET_H - h) * 100;
        el.style.backgroundPosition = px + "% " + py + "%";
        return { el, top: y, bottom: y + h, shown: false };
    }).sort((a, b) => a.top - b.top);
    let pending = items.slice();
    let ready = false;

    function useSheet(src) {
        const img = new Image();
        img.decoding = "async";
        img.onload = () => {
            canvas.style.setProperty("--sheet", "url(\"" + src + "\")");
            viewer.classList.add("is-ready");
            ready = true;
            update();
        };
        img.src = src;
    }
    const probe = new Image();
    probe.onload = () => useSheet(LOCAL);
    probe.onerror = () => useSheet(REMOTE);
    probe.src = LOCAL;

    // ---------- Поява ----------
    function reveal(it, delay) {
        const el = it.el;
        el.style.setProperty("--d", delay + "s");
        el.classList.add("is-in");
        // банер після появи стає «живим»: швидкі переходи для нахилу й наведення
        if (el.dataset.anim && el.dataset.anim.indexOf("card") === 0) {
            setTimeout(() => {
                el.style.removeProperty("--d");
                el.classList.add("is-settled");
            }, reduce ? 0 : delay * 1000 + 1150);
        }
    }

    // ---------- Розділи ----------
    const chapters = Array.from(document.querySelectorAll(".ac-chapters .fp-chapter"));
    const nav = document.querySelector(".ac-nav");
    const label = viewer.querySelector(".ac-label");
    const labelNum = label && label.querySelector("b");
    const labelName = label && label.querySelector("span");
    let current = -1;

    const buttons = chapters.map((chapter, i) => {
        if (!nav) return null;
        const button = document.createElement("button");
        button.type = "button";
        button.textContent = String(i + 1).padStart(2, "0");
        const title = chapter.querySelector(".gfx-title");
        button.setAttribute("aria-label", title ? title.textContent : "Section " + (i + 1));
        button.addEventListener("click", () => {
            const scale = canvas.offsetWidth / SHEET_W;
            scroller.scrollTo({ top: CHAPTERS[i] * scale, behavior: reduce ? "auto" : "smooth" });
        });
        nav.appendChild(button);
        return button;
    });

    function setChapter(i) {
        i = Math.min(i, chapters.length - 1);
        if (i === current) return;
        current = i;
        chapters.forEach((c, n) => c.classList.toggle("is-active", n === i));
        buttons.forEach((b, n) => b && b.setAttribute("aria-current", n === i ? "true" : "false"));
        if (label) {
            // на обкладинці назва не потрібна — вона є на самому макеті
            label.classList.toggle("is-on", i > 0);
            const title = chapters[i].querySelector(".gfx-title");
            if (labelNum) labelNum.textContent = String(i + 1).padStart(2, "0");
            if (labelName) {
                labelName.textContent = title ? title.textContent : "";
                labelName.classList.remove("is-swap");
                void labelName.offsetWidth;
                labelName.classList.add("is-swap");
            }
        }
    }

    // ---------- Прокрутка ----------
    function update() {
        const scale = canvas.offsetWidth / SHEET_W;
        if (!scale) return;
        const viewTop = scroller.scrollTop / scale;
        const viewH = scroller.clientHeight / scale;
        const viewBottom = viewTop + viewH;

        const middle = viewTop + viewH / 2;
        let chapter = 0;
        CHAPTERS.forEach((top, n) => { if (middle >= top) chapter = n; });
        setChapter(chapter);

        const max = scroller.scrollHeight - scroller.clientHeight;
        viewer.style.setProperty("--p", max > 0 ? (scroller.scrollTop / max).toFixed(4) : 0);

        if (!ready || !pending.length) return;
        let order = 0;
        pending = pending.filter(it => {
            // елемент зайшов у фрейм хоча б на 8% висоти фрейму
            if (it.top < viewBottom - viewH * 0.08 && it.bottom > viewTop) {
                reveal(it, reduce ? 0 : Math.min(order++, 6) * 0.09);
                return false;
            }
            return true;
        });
    }

    let ticking = false;
    function onScroll() {
        if (ticking) return;
        ticking = true;
        requestAnimationFrame(() => { ticking = false; update(); });
    }
    scroller.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("resize", onScroll);
    // перший екран — коли фрейм з'явиться на сторінці
    if ("IntersectionObserver" in window) {
        new IntersectionObserver((entries, obs) => {
            if (entries.some(e => e.isIntersecting)) { update(); obs.disconnect(); }
        }, { threshold: 0.2 }).observe(scroller);
    }
    update();

    // ---------- Нахил банера за курсором ----------
    if (!reduce && window.matchMedia("(hover: hover)").matches) {
        let tilted = null;
        canvas.addEventListener("pointermove", e => {
            const el = e.target.closest(".ac-el.is-settled");
            if (tilted && tilted !== el) {
                tilted.style.removeProperty("--rx");
                tilted.style.removeProperty("--ry");
            }
            tilted = el;
            if (!el) return;
            const r = el.getBoundingClientRect();
            const dx = (e.clientX - r.left) / r.width - 0.5;
            const dy = (e.clientY - r.top) / r.height - 0.5;
            el.style.setProperty("--rx", (-dy * 8).toFixed(2) + "deg");
            el.style.setProperty("--ry", (dx * 10).toFixed(2) + "deg");
        });
        canvas.addEventListener("pointerleave", () => {
            if (!tilted) return;
            tilted.style.removeProperty("--rx");
            tilted.style.removeProperty("--ry");
            tilted = null;
        });
    }

    // Висота полотна — для старих браузерів без aspect-ratio
    if (!CSS.supports("aspect-ratio: 1 / 1")) {
        const fit = () => { canvas.style.height = canvas.offsetWidth * SHEET_H / SHEET_W + "px"; };
        window.addEventListener("resize", fit);
        fit();
    }
})();
