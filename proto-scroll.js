/* ==========================================================
   Плавне гортання для всіх прототипів (velox/*, urban-life, gd-cashmere/*).
   Коліщатко миші гортає сторінку не ривками, а плавно доїжджає до цілі.
   - Тачпад, тач, клавіатура й повзунок працюють як зазвичай.
   - Блок із власною прокруткою (меню, список) гортається сам, як і раніше.
   - На початку / в кінці прототипу коліщатко передає прокрутку сторінці кейсу.
   - Якщо в системі вимкнено анімації (prefers-reduced-motion) — нічого не змінюємо.
   ========================================================== */

(function () {
    "use strict";

    if (window.matchMedia && window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;

    const root = document.scrollingElement || document.documentElement;
    const EASE = 0.14;   // яку частку відстані проїжджаємо за кадр
    let target = 0;
    let frame = 0;
    let busy = false;    // true, поки прокрутку веде цей скрипт

    const maxScroll = () => root.scrollHeight - window.innerHeight;

    // Чи є між елементом і сторінкою блок, що сам може гортатися в цей бік
    function innerScroller(el, dy) {
        while (el && el !== document.body && el !== document.documentElement) {
            if (el.nodeType === 1) {
                const oy = getComputedStyle(el).overflowY;
                if ((oy === "auto" || oy === "scroll") && el.scrollHeight > el.clientHeight + 1) {
                    if (dy > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0) return true;
                }
            }
            el = el.parentNode;
        }
        return false;
    }

    function stop() {
        cancelAnimationFrame(frame);
        frame = 0;
        busy = false;
    }

    function tick() {
        const y = root.scrollTop;
        const diff = target - y;
        if (Math.abs(diff) < 0.5) {
            window.scrollTo({ top: target, behavior: "instant" });
            stop();
            return;
        }
        // Лише цілі пікселі: дробова прокрутка змушує «липкі» блоки дрижати на пів пікселя
        const step = diff * EASE;
        const next = Math.abs(step) < 1 ? y + Math.sign(diff) : Math.round(y + step);
        window.scrollTo({ top: next, behavior: "instant" });
        // Далі прокрутити неможливо (край сторінки) — зупиняємось
        if (Math.abs(root.scrollTop - y) < 0.5) { stop(); return; }
        frame = requestAnimationFrame(tick);
    }

    window.addEventListener("wheel", e => {
        if (e.ctrlKey || e.defaultPrevented) return;
        // Тачпад дає дрібні кроки з власною інерцією — його не чіпаємо
        if (e.deltaMode === 0 && Math.abs(e.deltaY) < 40 && !busy) return;
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;
        let dy = e.deltaY;
        if (e.deltaMode === 1) dy *= 40;
        else if (e.deltaMode === 2) dy *= window.innerHeight;
        if (!dy || innerScroller(e.target, dy)) return;

        const from = busy ? target : root.scrollTop;
        // Уже на краю — віддаємо коліщатко сторінці кейсу
        if ((dy > 0 && from >= maxScroll() - 1) || (dy < 0 && from <= 0)) return;

        e.preventDefault();
        target = Math.round(Math.max(0, Math.min(maxScroll(), from + dy)));
        busy = true;
        if (!frame) frame = requestAnimationFrame(tick);
    }, { passive: false });

    // Будь-яка інша дія (клік, клавіша, тач, перетягування повзунка) зупиняє плавну прокрутку
    ["mousedown", "keydown", "touchstart"].forEach(type =>
        window.addEventListener(type, () => { if (busy) stop(); }, { passive: true }));
})();
