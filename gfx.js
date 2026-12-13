/* ==========================================================
   Кейси графічного дизайну (portfolio-graphic-*.html):
   - фрейми з Figma: посилання з data-figma вбудовується як iframe;
     поки не клікнули по шторці, коліщатко гортає сторінку, а не Figma;
   - картинки, яких ще немає, показуються рамкою з назвою файлу.
   ========================================================== */

(function () {
    "use strict";

    // Посилання з Figma (Share → Copy link) → адреса для вбудовування
    function figmaEmbed(link) {
        try {
            const url = new URL(link);
            if (/^\/(design|proto|board|slides|deck)\//.test(url.pathname)) {
                url.hostname = "embed.figma.com";
                url.searchParams.set("embed-host", "echoji07");
                return url.toString();
            }
        } catch (e) { /* не посилання — нижче загальний спосіб */ }
        return "https://www.figma.com/embed?embed_host=echoji07&url=" + encodeURIComponent(link);
    }

    function markEmpty(frame, label) {
        frame.classList.add("is-empty");
        frame.dataset.file = label;
    }

    document.querySelectorAll(".gfx-figma").forEach(frame => {
        const link = (frame.dataset.figma || "").trim();
        if (!link) {
            markEmpty(frame, "Figma: встав посилання в data-figma");
            return;
        }

        const iframe = document.createElement("iframe");
        iframe.src = figmaEmbed(link);
        iframe.title = frame.dataset.title || "Figma frame";
        iframe.loading = "lazy";
        iframe.allowFullscreen = true;
        frame.prepend(iframe);

        const shield = frame.querySelector(".gfx-shield");
        if (!shield) return;
        shield.addEventListener("click", () => {
            frame.classList.add("is-live");
            iframe.focus();
        });
        // Курсор пішов з фрейму — шторка повертається, коліщатко знову гортає сторінку
        frame.addEventListener("mouseleave", () => frame.classList.remove("is-live"));
    });

    document.querySelectorAll(".gfx-frame img").forEach(img => {
        const frame = img.closest(".gfx-frame");
        const empty = () => markEmpty(frame, img.getAttribute("src") || "");
        if (img.complete && img.naturalWidth === 0 && img.getAttribute("src")) empty();
        else img.addEventListener("error", empty);
    });
})();
