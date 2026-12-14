/* ==========================================================
   Кейс GD Cashmere.
   1) Стрічка (повернення / політика / блог) гортається стрілками.
   2) Відео старого сайту: кнопка Play → звичайний плеєр.
   3) Прототип: коли в #gd-prototype з'явиться data-prototype-src,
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

    // Відео старого сайту: перший клік по кнопці Play запускає його і вмикає звичайні кнопки керування.
    // - Якщо відео грає і його прогортали з екрана — ставимо на паузу; повернулися — грає далі
    //   (лише якщо паузу поставили ми, а не відвідувач власноруч).
    // - Місце перегляду запам'ятовується: після перезавантаження відео чекає на тому ж кадрі.
    //   Якщо до кінця лишалося менше хвилини (або відео додивились) — починається спочатку.
    const REWIND_LEFT = 60;   // секунд: стільки чи менше лишалось — наступного разу з початку
    document.querySelectorAll(".gd-video").forEach(box => {
        const video = box.querySelector("video");
        const play = box.querySelector(".gd-video-play");
        if (!video || !play) return;
        const KEY = "gd-video-time:" + video.getAttribute("src");

        const start = () => {
            box.classList.add("was-started");
            video.controls = true;
            video.play().catch(() => {});
        };
        play.addEventListener("click", () => {
            start();
            video.focus({ preventScroll: true });
        });

        // Збереження місця перегляду
        function save() {
            const d = video.duration;
            if (!d || !isFinite(d)) return;
            const t = video.ended || d - video.currentTime <= REWIND_LEFT ? 0 : video.currentTime;
            try {
                if (t > 1) localStorage.setItem(KEY, String(Math.floor(t)));
                else localStorage.removeItem(KEY);
            } catch (e) { /* приватний режим */ }
        }
        let lastSave = 0;
        video.addEventListener("timeupdate", () => {
            if (Date.now() - lastSave > 2000) { lastSave = Date.now(); save(); }
        });
        video.addEventListener("pause", save);
        video.addEventListener("ended", save);
        window.addEventListener("pagehide", save);

        // Повернення на збережене місце після перезавантаження
        let saved = 0;
        try { saved = Number(localStorage.getItem(KEY)) || 0; } catch (e) { saved = 0; }
        if (saved > 0) {
            video.preload = "metadata";
            video.addEventListener("loadedmetadata", () => {
                if (video.duration - saved > REWIND_LEFT) video.currentTime = saved;
                else save();
            }, { once: true });
            video.load();
        }

        // Пауза, коли відео пішло з екрана, і продовження, коли повернулося
        let autoPaused = false;
        video.addEventListener("play", () => { autoPaused = false; });
        if ("IntersectionObserver" in window) {
            new IntersectionObserver(entries => {
                entries.forEach(entry => {
                    if (!entry.isIntersecting && !video.paused) {
                        autoPaused = true;          // цю паузу поставили ми
                        video.pause();
                    } else if (entry.isIntersecting && autoPaused && video.paused) {
                        start();
                    }
                });
            }, { threshold: 0.25 }).observe(box);
        }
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
