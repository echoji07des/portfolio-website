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
