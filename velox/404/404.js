/* Velox — сторінка 404: хедер, мова, сповіщення, форма підписки, «To the Top». */
(function () {
    "use strict";

    const $ = (s, r = document) => r.querySelector(s);
    const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
    if (window.self !== window.top) document.documentElement.classList.add("is-embedded");

    /* Сповіщення */
    const toastEl = $("#toast");
    let toastTimer = 0;
    function toast(text) {
        toastEl.textContent = text;
        toastEl.classList.add("is-on");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove("is-on"), 2600);
    }
    $$("[data-toast]").forEach(el => el.addEventListener("click", e => { e.preventDefault(); toast(el.dataset.toast); }));

    /* Хедер: темний фон після прокрутки; підсвітка пункту меню при наведенні */
    const header = $(".header");
    const onScroll = () => header.classList.toggle("is-scrolled", window.scrollY > 40);
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();

    const indicator = $(".nav-indicator");
    $$(".nav-link").forEach(link => {
        link.addEventListener("mouseenter", () => {
            indicator.style.width = link.offsetWidth + "px";
            indicator.style.transform = "translateX(" + link.offsetLeft + "px)";
            indicator.style.opacity = "1";
        });
    });
    $(".nav").addEventListener("mouseleave", () => { indicator.style.opacity = "0"; });

    /* Мова */
    const lang = $("#lang");
    const langBtn = $(".lang-btn", lang);
    langBtn.addEventListener("click", () => {
        const open = !lang.classList.contains("is-open");
        lang.classList.toggle("is-open", open);
        langBtn.setAttribute("aria-expanded", String(open));
    });
    $$(".lang-menu li", lang).forEach(li => li.addEventListener("click", () => {
        $$(".lang-menu li", lang).forEach(x => x.setAttribute("aria-selected", String(x === li)));
        $(".lang-current", lang).textContent = li.dataset.lang;
        lang.classList.remove("is-open");
        langBtn.setAttribute("aria-expanded", "false");
        if (li.dataset.lang !== "ENG") toast("Translation is not part of this prototype");
    }));
    document.addEventListener("click", e => {
        if (!lang.contains(e.target)) { lang.classList.remove("is-open"); langBtn.setAttribute("aria-expanded", "false"); }
    });

    /* Підписка у футері */
    const form = $("#notify-footer");
    form.addEventListener("submit", e => {
        e.preventDefault();
        const input = $("input", form);
        const field = input.closest(".field");
        const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
        field.classList.toggle("is-invalid", !ok);
        if (!ok) { toast("Please enter a valid e-mail"); input.focus(); return; }
        $(".form-done", form).hidden = false;
        input.value = "";
        toast("Subscribed!");
    });
    $("input", form).addEventListener("input", e => e.target.closest(".field").classList.remove("is-invalid"));

    /* Go back: лише прожимається, нікуди не веде */
    const back = $(".e404-back");
    if (back) back.addEventListener("click", e => e.preventDefault());

    /* To the Top */
    $(".to-top").addEventListener("click", e => { e.preventDefault(); window.scrollTo({ top: 0, behavior: "smooth" }); });
})();
