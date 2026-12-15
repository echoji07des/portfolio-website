/* ==========================================================
   Кейс Character & Stickers (portfolio-character-stickers.html)
   Презентація з Behance — дві довгі картинки, кожен кадр .cs-slide показує свій шматок (--y, --h).
   Тут ставимо зони для кліку: data-zones="x y ширина висота; …" у пікселях картинки.
   Клік по зоні відкриває в переглядачі (lightbox.js) саме цей стікер, мокап чи блок, а не всю стрічку.
   Гортання і текст праворуч — echoji07des.js.
   ========================================================== */

(function () {
    "use strict";

    document.querySelectorAll(".cs-slide[data-zones]").forEach(slide => {
        const img = slide.querySelector("img");
        if (!img) return;
        const sheetW = Number(img.getAttribute("width"));
        const sheetH = Number(img.getAttribute("height"));
        const slideY = Number(slide.style.getPropertyValue("--y"));
        const slideH = Number(slide.style.getPropertyValue("--h"));

        slide.dataset.zones.split(";").forEach(item => {
            const [x, y, w, h] = item.trim().split(/\s+/).map(Number);
            const zone = document.createElement("span");
            zone.className = "cs-zone";
            zone.style.left = x / sheetW * 100 + "%";
            zone.style.top = (y - slideY) / slideH * 100 + "%";
            zone.style.width = w / sheetW * 100 + "%";
            zone.style.height = h / slideH * 100 + "%";
            zone.dataset.lb = "stickers";
            zone.dataset.src = img.getAttribute("src");
            zone.dataset.lbCrop = [x, y, w, h].join(" ");
            zone.dataset.lbSheet = sheetW + " " + sheetH;
            zone.dataset.alt = img.alt;
            slide.appendChild(zone);
        });
    });
})();
