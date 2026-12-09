/* ==========================================================
   Кейс Velox: слайдери. Слайди називаються <name>-1.png, <name>-2.png ...
   у images/velox/ (або в папці з data-dir). Показуються лише ті файли, що реально є.
   ========================================================== */

(function () {
    "use strict";

    document.querySelectorAll(".velox-row[data-slides]").forEach(row => {
        const name = row.dataset.slides;
        const dir = row.dataset.dir || "images/velox/";
        const max = Number(row.dataset.max) || 1;
        const frame = row.querySelector(".velox-frame");
        const dots = row.querySelector(".velox-dots");
        const prev = row.querySelector("[data-step='-1']");
        const next = row.querySelector("[data-step='1']");
        const alt = frame.querySelector("img").alt;
        let index = 0;

        function load(n) {
            return new Promise(resolve => {
                const img = new Image();
                img.onload = () => resolve(img);
                img.onerror = () => resolve(null);
                img.src = dir + name + "-" + n + ".png";
                img.alt = alt;
            });
        }

        Promise.all(Array.from({ length: max }, (_, i) => load(i + 1))).then(results => {
            const slides = results.filter(Boolean);
            if (!slides.length) return;
            frame.replaceChildren(...slides);

            const buttons = slides.map((_, i) => {
                const dot = document.createElement("button");
                dot.type = "button";
                dot.className = "velox-dot";
                dot.setAttribute("aria-label", String(i + 1));
                dot.addEventListener("click", () => show(i));
                return dot;
            });
            dots.replaceChildren(...buttons);

            function show(i) {
                index = Math.max(0, Math.min(i, slides.length - 1));
                slides.forEach((s, k) => { s.hidden = k !== index; });
                buttons.forEach((b, k) => b.setAttribute("aria-current", k === index ? "true" : "false"));
                prev.disabled = index === 0;
                next.disabled = index === slides.length - 1;
            }

            // З одним слайдом керування не потрібне
            row.classList.toggle("is-single", slides.length < 2);
            prev.addEventListener("click", () => show(index - 1));
            next.addEventListener("click", () => show(index + 1));
            show(0);
        });
    });
})();
