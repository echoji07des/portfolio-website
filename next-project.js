/* Картка «Наступний проєкт» унизу кейсу, що оновлюється сама.
   Працює для блоку <section class="case-next-row" data-auto-next>.
   Бере картки з portfolio.html (там дати й тип проєкту), знаходить поточну сторінку і показує:
   1) найближчий НОВІШИЙ проєкт того самого типу (наприклад, uiux) — підпис «Next project»;
   2) якщо новішого немає — найближчий ПОПЕРЕДНІЙ — підпис «Previous project».
   Тож коли в Portfolio з'явиться новий проєкт, картка сама зміниться на нього.
   Картка в HTML — запасний варіант, якщо portfolio.html не завантажився.
   Кейси Graphic Design (main.gfx-case): блоку в HTML немає, скрипт сам додає його в кінець сторінки —
   досить підключити next-project.js. */
(function () {
    let row = document.querySelector(".case-next-row[data-auto-next]");
    const gfxMain = row ? null : document.querySelector("main.gfx-case");
    if (gfxMain) {
        // На сторінку блок потрапить лише разом із готовою карткою (нижче)
        row = document.createElement("section");
        row.className = "case-next-row";
        row.innerHTML = '<div class="urban-next"><p class="caption"></p></div>';
    }
    if (!row) return;

    const slot = row.querySelector(".urban-next");
    const label = slot && slot.querySelector(".caption");
    if (!slot || !label) return;

    // Назва поточної сторінки, напр. portfolio-velox.html
    const page = (location.pathname.split("/").pop() || "").toLowerCase();
    const fileOf = href => (href || "").split(/[?#]/)[0].split("/").pop().toLowerCase();

    fetch("portfolio.html", { cache: "no-cache" })
        .then(r => (r.ok ? r.text() : Promise.reject(r.status)))
        .then(html => {
            const doc = new DOMParser().parseFromString(html, "text/html");
            const cards = [...doc.querySelectorAll(".portfolio-card[data-date]")].map(card => ({
                card,
                date: card.dataset.date,
                type: card.dataset.type || "",
                file: fileOf(card.querySelector("a[href]")?.getAttribute("href"))
            }));

            const self = cards.find(c => c.file === page);
            if (!self) return;

            const same = cards
                .filter(c => c !== self && c.type === self.type && c.date)
                .sort((a, b) => a.date.localeCompare(b.date));

            const newer = same.find(c => c.date > self.date);
            const older = same.filter(c => c.date < self.date).pop();
            const pick = newer || older;
            if (!pick) return;

            // Картка з Portfolio без службових data-атрибутів фільтра; низ — компактний, як в інших кейсах
            const card = document.importNode(pick.card, true);
            [...card.attributes].forEach(a => { if (a.name.startsWith("data-")) card.removeAttribute(a.name); });
            card.querySelector(".portfolio-card-footer")?.classList.add("is-compact");

            const oldCard = slot.querySelector(".portfolio-card");
            if (oldCard) oldCard.replaceWith(card);
            else slot.append(card);
            if (gfxMain) gfxMain.append(row);

            const key = newer ? "case.next" : "case.prev";
            label.setAttribute("data-i18n", key);
            label.textContent = newer ? "Next project" : "Previous project";
            row.setAttribute("aria-label", label.textContent);

            // Перекласти нову картку й підпис поточною мовою сайту
            if (window.SiteI18n) window.SiteI18n.setLang(window.SiteI18n.getLang());
        })
        .catch(() => { /* лишається запасна картка з HTML */ });
})();
