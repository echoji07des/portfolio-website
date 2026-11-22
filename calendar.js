/* ==========================================================
   Order Service: Public calendar (лише верстка).
   Малює 3 місяці (на вузьких екранах — 1) з перемиканням стрілками.
   Зайнятість на днях НЕ заповнюється: кожен день має data-date="YYYY-MM-DD",
   за яким пізніше можна підключити окрему програму з редагуванням у реальному часі.
   Назви місяців і днів тижня перекладаються разом із сайтом (EN / UA).
   ========================================================== */

(function () {
    "use strict";

    const monthsEl = document.getElementById("cal-months");
    if (!monthsEl) return;

    const prevBtn = document.getElementById("cal-prev");
    const nextBtn = document.getElementById("cal-next");

    const MAX_OFFSET = 9;                         // скільки місяців уперед можна гортати
    const narrow = window.matchMedia("(max-width: 900px)");
    let offset = 0;                               // 0 = перший показаний місяць — поточний

    function lang() {
        const i18n = window.SiteI18n;
        return i18n && i18n.getLang && i18n.getLang() === "uk" ? "uk" : "en";
    }

    function locale() {
        return lang() === "uk" ? "uk-UA" : "en-US";
    }

    function pad(n) {
        return String(n).padStart(2, "0");
    }

    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    function capitalize(s) {
        return s.charAt(0).toLocaleUpperCase(locale()) + s.slice(1);
    }

    // Скільки тижнів (рядків) потрібно місяцю; тиждень починається з понеділка
    function weeksIn(year, month) {
        const lead = (new Date(year, month, 1).getDay() + 6) % 7;
        const days = new Date(year, month + 1, 0).getDate();
        return Math.ceil((lead + days) / 7);
    }

    function buildMonth(date, rows, showYear, weekdays) {
        const year = date.getFullYear();
        const month = date.getMonth();
        const lead = (new Date(year, month, 1).getDay() + 6) % 7;

        const box = el("div", "cal-month");

        let title = capitalize(new Intl.DateTimeFormat(locale(), { month: "long" }).format(date));
        if (showYear) title += " " + year;
        box.appendChild(el("h3", "cal-month-title", title));

        const grid = el("div", "cal-grid");
        weekdays.forEach(w => grid.appendChild(el("span", "cal-wd", w)));

        for (let i = 0; i < rows * 7; i++) {
            const d = new Date(year, month, 1 - lead + i);
            const inMonth = d.getMonth() === month;
            const cell = el("span", "cal-day" + (inMonth ? "" : " is-outside"), String(d.getDate()));
            if (inMonth) cell.dataset.date = `${year}-${pad(month + 1)}-${pad(d.getDate())}`;
            grid.appendChild(cell);
        }

        box.appendChild(grid);
        return box;
    }

    function render() {
        const today = new Date();
        const count = narrow.matches ? 1 : 3;
        const dates = [];
        for (let i = 0; i < count; i++) {
            dates.push(new Date(today.getFullYear(), today.getMonth() + offset + i, 1));
        }

        // Усі місяці однієї висоти — за найбільшим, щоб ряди збігалися
        const rows = Math.max(...dates.map(d => weeksIn(d.getFullYear(), d.getMonth())));

        // Пн … Нд (5 січня 2026 — понеділок)
        const wdFmt = new Intl.DateTimeFormat(locale(), { weekday: "short" });
        const weekdays = Array.from({ length: 7 }, (_, i) =>
            capitalize(wdFmt.format(new Date(2026, 0, 5 + i)).replace(/\.$/, "")));

        monthsEl.style.setProperty("--cal-cols", String(count));
        monthsEl.replaceChildren(...dates.map(d =>
            buildMonth(d, rows, d.getFullYear() !== today.getFullYear(), weekdays)));

        prevBtn.disabled = offset <= 0;
        nextBtn.disabled = offset >= MAX_OFFSET;
    }

    prevBtn.addEventListener("click", () => { if (offset > 0) { offset--; render(); } });
    nextBtn.addEventListener("click", () => { if (offset < MAX_OFFSET) { offset++; render(); } });

    document.addEventListener("sitelanguagechange", render);
    narrow.addEventListener("change", render);

    render();
})();
