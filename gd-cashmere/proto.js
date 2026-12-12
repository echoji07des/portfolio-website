/* ==========================================================
   GD Cashmere — інтерактив прототипів (десктоп і мобільна).
   Усе керується data-атрибутами в розмітці:
     data-go="#id"        — плавно прогорнути до блоку
     data-toast="текст"   — показати повідомлення
     .heart               — додати / прибрати з обраного
     [data-sizes]         — вибір розміру на картці (додає в кошик)
     [data-carousel]      — стрічка карток зі стрілками [data-step]
     [data-look]          — «Ранковий настрій»: стрілки перемикають смужки
     [data-subscribe]     — підписка на розсилку
     [data-menu]          — мобільне меню
     [data-shop-menu]     — десктопне меню «Магазин» при наведенні на [data-shop-open]
   Анімацій майже немає: плавне гортання, прожимання кнопок і поява меню (CSS).
   ========================================================== */

(function () {
    "use strict";

    const $ = (sel, root = document) => root.querySelector(sel);
    const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
    if (window.self !== window.top) document.documentElement.classList.add("is-embedded");

    // Щоб :active (прожимання) спрацьовував і на iOS
    document.addEventListener("touchstart", () => {}, { passive: true });

    /* ---------- Повідомлення ---------- */

    const toastEl = $("#toast");
    let toastTimer = 0;
    function toast(text) {
        toastEl.textContent = text;
        toastEl.classList.add("is-on");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove("is-on"), 2400);
    }
    $$("[data-toast]").forEach(el => el.addEventListener("click", e => {
        e.preventDefault();
        toast(el.dataset.toast);
    }));

    /* ---------- Переходи до блоків ---------- */

    $$("[data-go]").forEach(el => el.addEventListener("click", e => {
        e.preventDefault();
        const id = el.dataset.go;
        if (id === "#top") { window.scrollTo({ top: 0, behavior: "smooth" }); return; }
        const target = $(id);
        if (target) target.scrollIntoView({ behavior: "smooth", block: "start" });
    }));

    /* ---------- Обране ---------- */

    $$(".heart").forEach(btn => btn.addEventListener("click", e => {
        e.stopPropagation();
        const on = btn.getAttribute("aria-pressed") !== "true";
        btn.setAttribute("aria-pressed", String(on));
        btn.setAttribute("aria-label", on ? "Прибрати з обраного" : "Додати в обране");
        toast(on ? "Додано в обране" : "Прибрано з обраного");
    }));

    /* ---------- Кошик і розміри ---------- */

    let inBag = 0;
    function addToBag() {
        inBag += 1;
        $$(".bag-count").forEach(el => { el.textContent = String(inBag); });
    }

    $$("[data-sizes]").forEach(box => {
        const hint = $(".sizes-hint", box);
        $$(".size", box).forEach(btn => btn.addEventListener("click", e => {
            e.stopPropagation();
            if (btn.disabled) return;
            $$(".size", box).forEach(b => b.classList.toggle("is-on", b === btn));
            hint.textContent = "Розмір " + btn.textContent + " додано в кошик";
            addToBag();
        }));
    });

    // Клік по фото чи назві товару — картка товару (екран із gd-cashmere/screens)
    const isMobile = /\/mobile\//.test(location.pathname);
    $$("[data-product]").forEach(el => el.addEventListener("click", () => {
        location.href = isMobile ? "../screens/product/mob.html" : "../screens/product/desktop.html";
    }));

    /* ---------- Стрічки карток ---------- */

    $$("[data-carousel]").forEach(box => {
        const track = $(".track", box);
        const prev = $("[data-step='-1']", box);
        const next = $("[data-step='1']", box);
        const stepSize = () => {
            const card = track.firstElementChild;
            const gap = parseFloat(getComputedStyle(track).columnGap) || 0;
            return card ? card.offsetWidth + gap : track.clientWidth;
        };
        function update() {
            const max = track.scrollWidth - track.clientWidth - 2;
            if (prev) prev.disabled = track.scrollLeft <= 2;
            if (next) next.disabled = track.scrollLeft >= max;
        }
        [prev, next].forEach(btn => btn && btn.addEventListener("click", () => {
            track.scrollBy({ left: Number(btn.dataset.step) * stepSize(), behavior: "smooth" });
        }));
        track.addEventListener("scroll", update, { passive: true });
        window.addEventListener("resize", update);
        update();

        // Мишею стрічку можна тягнути (зручно в мобільному прототипі на комп'ютері)
        let startX = 0, startLeft = 0, dragging = false, moved = false;
        track.addEventListener("pointerdown", e => {
            if (e.pointerType !== "mouse" || e.button !== 0) return;
            dragging = true; moved = false;
            startX = e.clientX; startLeft = track.scrollLeft;
        });
        window.addEventListener("pointermove", e => {
            if (!dragging) return;
            const dx = e.clientX - startX;
            if (!moved && Math.abs(dx) > 5) { moved = true; track.classList.add("is-dragging"); track.style.scrollBehavior = "auto"; }
            if (moved) track.scrollLeft = startLeft - dx;
        });
        window.addEventListener("pointerup", () => {
            if (!dragging) return;
            dragging = false;
            track.classList.remove("is-dragging");
            track.style.scrollBehavior = "";
        });
    });

    /* ---------- «Ранковий настрій» ---------- */

    $$("[data-look]").forEach(box => {
        const bars = $$(".look-bars > span", box);
        let index = 0;
        function show(i) {
            index = (i + bars.length) % bars.length;
            bars.forEach((b, k) => b.classList.toggle("is-on", k === index));
        }
        $$("[data-look-step]", box).forEach(btn => btn.addEventListener("click", () => show(index + Number(btn.dataset.lookStep))));
        // У мобільній версії стрілки стоять поза блоком образу
        $$("[data-look-ctrl]").forEach(btn => btn.addEventListener("click", () => show(index + Number(btn.dataset.lookCtrl))));
        show(0);
    });

    /* ---------- Підписка ---------- */

    $$("[data-subscribe]").forEach(form => {
        const input = $("input", form);
        input.addEventListener("input", () => form.classList.remove("is-invalid"));
        form.addEventListener("submit", e => {
            e.preventDefault();
            const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
            form.classList.toggle("is-invalid", !ok);
            if (!ok) { toast("Перевірте e-mail"); return; }
            input.value = "";
            toast("Дякуємо! Ви підписані на новини");
        });
    });

    /* ---------- Мобільне меню ---------- */

    const menu = $("[data-menu]");
    if (menu) {
        const openBtn = $("[data-menu-open]");
        function setMenu(open) {
            menu.hidden = !open;
            document.body.classList.toggle("menu-open", open);
            openBtn.setAttribute("aria-expanded", String(open));
        }
        openBtn.addEventListener("click", () => setMenu(true));
        $$("[data-menu-close]", menu).forEach(el => el.addEventListener("click", () => setMenu(false)));
        $$("a, button", menu).forEach(el => {
            if (el.hasAttribute("data-go") || el.hasAttribute("data-toast")) el.addEventListener("click", () => setMenu(false));
        });
    }

    /* ---------- Десктопне меню «Магазин» ----------
       Навів або клікнув на «Магазин» — панель розгортається. Курсор пішов з панелі
       (на затемнення чи за межі прототипу) — згортається. */

    const shop = $("[data-shop-menu]");
    const shopOpen = $("[data-shop-open]");
    if (shop && shopOpen) {
        let closeTimer = 0;
        const setShop = open => {
            clearTimeout(closeTimer);
            shop.classList.toggle("is-open", open);
            shop.setAttribute("aria-hidden", String(!open));
            shopOpen.setAttribute("aria-expanded", String(open));
        };
        shopOpen.addEventListener("mouseenter", () => setShop(true));
        shopOpen.addEventListener("click", e => { e.preventDefault(); setShop(true); });
        document.addEventListener("pointerover", e => {
            if (!shop.classList.contains("is-open")) return;
            if (e.target.closest("[data-shop-open], .shop-menu-panel")) return;
            clearTimeout(closeTimer);
            closeTimer = setTimeout(() => setShop(false), 120);
        });
        document.documentElement.addEventListener("mouseleave", () => setShop(false));
        document.addEventListener("keydown", e => { if (e.key === "Escape") setShop(false); });
    }

    /* ---------- Сторінка кейсу може попросити прокрутити прототип угору ---------- */

    window.addEventListener("message", e => {
        if (e.data && e.data.type === "gd:scrollTop") window.scrollTo({ top: 0, behavior: "smooth" });
    });
})();
