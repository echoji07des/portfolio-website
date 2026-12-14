/* ==========================================================
   Сторінка Art Side:
   список About Universe у меню розкривається й згортається.
   За замовчуванням згорнутий. Стрілка: згорнуто — вправо, розкрито — вниз.
   Підключати ПЕРЕД design.js (щоб клік по About Universe на цій сторінці
   розкривав список, а не закривав мобільне меню).
   ========================================================== */

(function () {
    "use strict";

    const group  = document.getElementById("universe-group");
    const toggle = document.getElementById("universe-toggle");
    if (!group || !toggle) return;

    const link = group.querySelector(".menu-link--group");

    function setOpen(open) {
        group.classList.toggle("is-open", open);
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
    }

    setOpen(false);

    toggle.addEventListener("click", () => {
        setOpen(!group.classList.contains("is-open"));
    });

    // Якщо About Universe — поточна сторінка, клік по назві теж розкриває/згортає список
    if (link) {
        link.addEventListener("click", event => {
            if (new URL(link.href).pathname !== window.location.pathname) return;
            event.preventDefault();
            event.stopImmediatePropagation();
            setOpen(!group.classList.contains("is-open"));
        });
    }
})();
