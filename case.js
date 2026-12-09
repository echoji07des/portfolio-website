/* ==========================================================
   Сторінка кейсу: іконки соцмереж беруться зі спрайта головної
   сторінки (index.html), щоб не тримати дві копії.
   Якщо сторінку відкрито просто як файл (file://), браузер не дає
   прочитати index.html — тоді лишаються текстові назви.
   ========================================================== */

(function () {
    "use strict";

    const sprite = document.getElementById("sprite");
    const links = Array.from(document.querySelectorAll(".case-socials a[data-icon]"));
    if (!sprite || !links.length) return;

    fetch("index.html")
        .then(response => response.ok ? response.text() : Promise.reject(response.status))
        .then(html => {
            const source = new DOMParser().parseFromString(html, "text/html");
            links.forEach(link => {
                const id = link.dataset.icon;
                const symbol = source.getElementById(id);
                if (!symbol) return;
                sprite.appendChild(document.importNode(symbol, true));

                const ns = "http://www.w3.org/2000/svg";
                const svg = document.createElementNS(ns, "svg");
                svg.setAttribute("class", "icon");
                svg.setAttribute("aria-hidden", "true");
                const use = document.createElementNS(ns, "use");
                use.setAttribute("href", "#" + id);
                svg.appendChild(use);
                link.replaceChildren(svg);
            });
        })
        .catch(() => { /* лишаються текстові назви */ });
})();

/* ==========================================================
   Прев'ю-макет: коли кнопка Shipped Website опиняється над
   темним кадром (img з data-dark), вона стає бежевою.
   ========================================================== */

(function () {
    "use strict";

    const scroller = document.querySelector(".case-scroll");
    const button = document.querySelector(".case-shipped");
    if (!scroller || !button) return;

    function update() {
        const box = button.getBoundingClientRect();
        const y = box.top + box.height / 2;
        let dark = false;
        for (const item of scroller.children) {
            const r = item.getBoundingClientRect();
            if (y >= r.top && y < r.bottom) {
                dark = item.hasAttribute("data-dark");
                break;
            }
        }
        button.classList.toggle("is-on-dark", dark);
    }

    let frame = 0;
    function schedule() {
        if (frame) return;
        frame = requestAnimationFrame(() => { frame = 0; update(); });
    }

    scroller.addEventListener("scroll", schedule, { passive: true });
    window.addEventListener("resize", schedule);
    scroller.querySelectorAll("img").forEach(img => img.addEventListener("load", schedule));
    update();
})();
