/* Velox — мобільна сторінка 404: меню-бургер, мова, сповіщення, підписка, «To the Top». */
(function () {
    "use strict";

    const $ = (s, r = document) => r.querySelector(s);
    const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
    if (window.self !== window.top) document.documentElement.classList.add("is-embedded");

    const toastEl = $("#toast");
    let toastTimer = 0;
    function toast(text) {
        toastEl.textContent = text;
        toastEl.classList.add("is-on");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove("is-on"), 2600);
    }
    $$("[data-toast]").forEach(el => el.addEventListener("click", e => { e.preventDefault(); toast(el.dataset.toast); }));

    /* Хедер і меню */
    const header = $(".header");
    const menu = $("#menu");
    const menuBtn = $("#menu-btn");
    function setMenu(open) {
        document.body.classList.toggle("menu-open", open);
        menu.hidden = !open;
        menuBtn.setAttribute("aria-expanded", String(open));
        menuBtn.setAttribute("aria-label", open ? "Close menu" : "Open menu");
        $("use", menuBtn).setAttribute("href", open ? "#i-close" : "#i-menu");
    }
    menuBtn.addEventListener("click", () => setMenu(menu.hidden));
    $$(".menu-link", menu).forEach(l => l.addEventListener("click", () => setMenu(false)));
    $$(".menu-lang button", menu).forEach(btn => btn.addEventListener("click", () => {
        $$(".menu-lang button", menu).forEach(b => { b.classList.toggle("is-active", b === btn); b.setAttribute("aria-pressed", String(b === btn)); });
        if (btn.textContent !== "ENG") toast("Translation is not part of this prototype");
    }));

    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 20);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    /* Підписка у футері */
    const form = $("#notify-footer");
    const input = $("input", form);
    form.addEventListener("submit", e => {
        e.preventDefault();
        const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
        input.closest(".field").classList.toggle("is-invalid", !ok);
        if (!ok) { toast("Please enter a valid e-mail"); return; }
        $(".form-done", form).hidden = false;
        input.value = "";
        toast("You are subscribed to drop alerts");
    });
    input.addEventListener("input", () => input.closest(".field").classList.remove("is-invalid"));

    /* To the Top */
    $(".to-top").addEventListener("click", e => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); });
})();
