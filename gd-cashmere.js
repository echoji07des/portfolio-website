/* ==========================================================
   Кейс GD Cashmere.
   1) Стрічка (повернення / політика / блог) гортається стрілками.
   2) Прототип: коли в #gd-prototype з'явиться data-prototype-src,
      клік по рамці вбудовує прототип замість кнопки Play.
   ========================================================== */

(function () {
    "use strict";

    document.querySelectorAll(".gd-strip").forEach(strip => {
        const track = strip.querySelector(".gd-track");
        const prev = strip.querySelector("[data-strip='-1']");
        const next = strip.querySelector("[data-strip='1']");
        if (!track || !prev || !next) return;

        function update() {
            const max = track.scrollWidth - track.clientWidth - 2;
            prev.disabled = track.scrollLeft <= 2;
            next.disabled = track.scrollLeft >= max;
        }

        function step(dir) {
            const items = Array.from(track.children);
            const left = track.scrollLeft;
            const target = dir > 0
                ? items.find(el => el.offsetLeft - track.offsetLeft > left + 2)
                : items.slice().reverse().find(el => el.offsetLeft - track.offsetLeft < left - 2);
            track.scrollTo({ left: target ? target.offsetLeft - track.offsetLeft : (dir > 0 ? track.scrollWidth : 0) });
        }

        prev.addEventListener("click", () => step(-1));
        next.addEventListener("click", () => step(1));
        track.addEventListener("scroll", update, { passive: true });
        window.addEventListener("resize", update);
        window.addEventListener("load", update);
        update();
    });

    const proto = document.getElementById("gd-prototype");
    if (proto && proto.dataset.prototypeSrc) {
        proto.classList.add("is-ready");
        proto.setAttribute("role", "button");
        proto.setAttribute("tabindex", "0");
        proto.setAttribute("aria-label", "Open clickable prototype");

        const open = () => {
            const frame = document.createElement("iframe");
            frame.src = proto.dataset.prototypeSrc;
            frame.title = "GD Cashmere clickable prototype";
            frame.allowFullscreen = true;
            proto.replaceChildren(frame);
            proto.classList.remove("is-ready");
            proto.removeAttribute("role");
            proto.removeAttribute("tabindex");
        };

        proto.addEventListener("click", open, { once: true });
        proto.addEventListener("keydown", e => {
            if (e.key === "Enter" || e.key === " ") { e.preventDefault(); open(); }
        });
    }
})();
