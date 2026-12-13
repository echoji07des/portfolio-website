/* ==========================================================
   Кейси графічного дизайну (portfolio-graphic-*.html):
   - фрейми з Figma: посилання з data-figma вбудовується як iframe;
     поки не клікнули по шторці, коліщатко гортає сторінку, а не Figma;
   - картинки, яких ще немає, показуються рамкою з назвою файлу;
   - .gfx-cut: фрейм показує шматок довгої презентації з Behance (стрічка з data-sheet на <main>).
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

    /* Вирізи з довгої презентації.
       <main data-sheet="адреса висота, адреса висота"> — картинки стрічки згори донизу, висота кожної при ширині 1184.
       <div class="gfx-frame gfx-cut" data-cut="початок кінець"> — який шматок стрічки показати (пікселі при ширині 1184).
       Шматок стає по центру фрейму 1184 × 1176; якщо він вищий — обрізається порівну згори й знизу.
       Порожнє місце над і під шматком заливає --bg фрейму. */
    const sheetHost = document.querySelector("[data-sheet]");
    if (sheetHost) {
        const FRAME_W = 1184;
        const FRAME_H = 1176;
        const parts = sheetHost.dataset.sheet.split(",").map(item => {
            const [src, h] = item.trim().split(/\s+/);
            return { src, h: Number(h) };
        }).filter(part => part.src && part.h > 0);
        const total = parts.reduce((sum, part) => sum + part.h, 0);

        document.querySelectorAll(".gfx-cut[data-cut]").forEach(frame => {
            let [y0, y1] = frame.dataset.cut.trim().split(/\s+/).map(Number);
            if (y1 - y0 > FRAME_H) {
                const middle = (y0 + y1) / 2;
                y0 = middle - FRAME_H / 2;
                y1 = middle + FRAME_H / 2;
            }
            const h = y1 - y0;

            const strip = document.createElement("div");
            strip.className = "gfx-strip";
            // Верх стрічки так, щоб шматок став по центру фрейму (відсоток — від висоти фрейму)
            strip.style.top = (((FRAME_H - h) / 2 - y0) / FRAME_H * 100) + "%";
            // Видно лише свій шматок: решта стрічки обрізана
            strip.style.clipPath = "inset(" + (y0 / total * 100) + "% 0 " + ((total - y1) / total * 100) + "% 0)";

            let top = 0;
            parts.forEach(part => {
                const bottom = top + part.h;
                if (bottom > y0 && top < y1) {
                    const img = document.createElement("img");
                    img.loading = "lazy";
                    img.decoding = "async";
                    img.width = FRAME_W;
                    img.height = part.h;
                    img.alt = "";
                    img.src = part.src;
                    strip.appendChild(img);
                } else {
                    // Картинка поза шматком не вантажиться, замість неї — порожнє місце тієї ж висоти
                    const spacer = document.createElement("div");
                    spacer.style.aspectRatio = FRAME_W + " / " + part.h;
                    strip.appendChild(spacer);
                }
                top = bottom;
            });
            frame.prepend(strip);
        });
    }

    document.querySelectorAll(".gfx-frame img").forEach(img => {
        const frame = img.closest(".gfx-frame");
        const empty = () => markEmpty(frame, img.getAttribute("src") || "");
        if (img.complete && img.naturalWidth === 0 && img.getAttribute("src")) empty();
        else img.addEventListener("error", empty);
    });
})();
