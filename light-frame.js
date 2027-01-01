/* ==========================================================
   Тонка рамка навколо світлих малюнків (gallery.html, стрічка артів на about.html).
   Якщо малюнок по краях переважно такий самий світлий, як фон сайту, або світліший, його межу не видно:
   такому фрейму дається клас is-light-art (рамка 1px, 12% — у style.css).
   Рахується за світлотою, не за кольором, само для кожного малюнка, щойно він завантажився.
   ========================================================== */
(function () {
    "use strict";

    const IMAGES = ".gallery-frame img, .recent-track img";
    const SIZE = 48;       // малюнок зменшується до 48×48, цього досить
    const LIGHT = 244;     // світлота фону сайту (#FFFCF9) ≈ 252; трохи запасу на шум jpg
    const EDGE = 0.45;     // стільки світлого по краях
    const WHOLE = 0.3;     // або стільки світлого на всьому малюнку

    const canvas = document.createElement("canvas");
    canvas.width = canvas.height = SIZE;
    const ctx = canvas.getContext("2d", { willReadFrequently: true });

    function isLight(img) {
        ctx.fillStyle = "#FFFCF9";   // прозоре — як фон сайту
        ctx.fillRect(0, 0, SIZE, SIZE);
        ctx.imageSmoothingQuality = "high";
        ctx.drawImage(img, 0, 0, SIZE, SIZE);
        const px = ctx.getImageData(0, 0, SIZE, SIZE).data;
        let all = 0, edge = 0, edgeTotal = 0;
        for (let i = 0; i < SIZE * SIZE; i++) {
            const x = i % SIZE, y = (i - x) / SIZE;
            const light = 0.2126 * px[i * 4] + 0.7152 * px[i * 4 + 1] + 0.0722 * px[i * 4 + 2] >= LIGHT;
            const onEdge = x < 2 || y < 2 || x >= SIZE - 2 || y >= SIZE - 2;
            if (onEdge) edgeTotal++;
            if (light) { all++; if (onEdge) edge++; }
        }
        return edge / edgeTotal >= EDGE || all / (SIZE * SIZE) >= WHOLE;
    }

    function check(img) {
        if (!img.naturalWidth) return;
        try { img.parentElement.classList.toggle("is-light-art", isLight(img)); }
        catch (e) { /* сторінку відкрито з диска, а не з сайту: рамки просто немає */ }
    }

    // load не спливає, тому ловимо на етапі занурення
    document.addEventListener("load", event => {
        if (event.target.matches && event.target.matches(IMAGES)) check(event.target);
    }, true);
    document.querySelectorAll(IMAGES).forEach(img => { if (img.complete) check(img); });
})();
