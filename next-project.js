/* Картка «Наступний проєкт» унизу кейсу, що оновлюється сама.
   Працює для блоку <section class="case-next-row" data-auto-next>.
   Бере картки з portfolio.html (там дати й тип проєкту), знаходить поточну сторінку і показує:
   1) найближчий НОВІШИЙ проєкт того самого типу (наприклад, uiux) — підпис «Next project»;
   2) якщо новішого немає — найближчий ПОПЕРЕДНІЙ — підпис «Previous project».
   Тож коли в Portfolio з'явиться новий проєкт, картка сама зміниться на нього.
   Картка в HTML — запасний варіант, якщо portfolio.html не завантажився.
   Кейси Graphic Design (main.gfx-case): блоку в HTML немає, скрипт сам додає його в кінець сторінки —
   досить підключити next-project.js. Тут показуються обидві картки: ліворуч «Next project», праворуч «Previous project»
   (у найновішого й найстарішого кейсу — лише одна). */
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

    // Обидві картки однакові: назви — в один рядок і одного розміру, за довшою (від 28px до 18px)
    function fitTitles() {
        const titles = [...row.querySelectorAll(".portfolio-card-heading h2")];
        let size = 28;
        const apply = () => titles.forEach(title => { title.style.fontSize = size + "px"; });
        apply();
        while (size > 18 && titles.some(title => title.scrollWidth > title.clientWidth)) {
            size -= 1;
            apply();
        }
    }

    fetch("portfolio.html", { cache: "no-cache" })
        .then(r => (r.ok ? r.text() : Promise.reject(r.status)))
        .then(html => {
            const doc = new DOMParser().parseFromString(html, "text/html");
            const cards = [...doc.querySelectorAll(".portfolio-card[data-date]")].map(card => ({
                card,
                // Порядок як у Portfolio: data-sort-date (якщо є) важливіша за дату, що на картці
                date: card.dataset.sortDate || card.dataset.date,
                order: Number(card.dataset.order) || 0,
                type: card.dataset.type || "",
                file: fileOf(card.querySelector("a[href]")?.getAttribute("href"))
            }));

            const self = cards.find(c => c.file === page);
            if (!self) return;

            // Від старіших до новіших; за однакової дати новіший той, у кого менший data-order
            const compare = (a, b) => a.date.localeCompare(b.date) || b.order - a.order;
            const same = cards
                .filter(c => c !== self && c.type === self.type && c.date)
                .sort(compare);

            const newer = same.find(c => compare(c, self) > 0);
            const older = same.filter(c => compare(c, self) < 0).pop();
            if (!newer && !older) return;

            // Заповнює блок карткою з Portfolio й підписом
            function fillSlot(box, project, isNext) {
                // Картка без службових data-атрибутів фільтра; низ — компактний, як в інших кейсах
                const card = document.importNode(project.card, true);
                [...card.attributes].forEach(a => { if (a.name.startsWith("data-")) card.removeAttribute(a.name); });
                card.querySelector(".portfolio-card-footer")?.classList.add("is-compact");

                const oldCard = box.querySelector(".portfolio-card");
                if (oldCard) oldCard.replaceWith(card);
                else box.append(card);

                const caption = box.querySelector(".caption");
                caption.setAttribute("data-i18n", isNext ? "case.next" : "case.prev");
                caption.textContent = isNext ? "Next project" : "Previous project";
            }

            if (gfxMain) {
                // Graphic Design: ліворуч наступний проєкт, праворуч попередній
                const prevSlot = slot.cloneNode(true);
                prevSlot.classList.add("urban-next--prev");
                if (newer) fillSlot(slot, newer, true);
                else slot.remove();
                if (older) {
                    fillSlot(prevSlot, older, false);
                    row.append(prevSlot);
                }
                row.setAttribute("aria-label", newer && older ? "Next and previous projects" : newer ? "Next project" : "Previous project");
                gfxMain.append(row);
                fitTitles();
                new ResizeObserver(fitTitles).observe(row);
                if (document.fonts) document.fonts.ready.then(fitTitles);
            } else {
                fillSlot(slot, newer || older, !!newer);
                row.setAttribute("aria-label", label.textContent);
            }

            // Перекласти нову картку й підпис поточною мовою сайту
            if (window.SiteI18n) window.SiteI18n.setLang(window.SiteI18n.getLang());
        })
        .catch(() => { /* лишається запасна картка з HTML */ });
})();
