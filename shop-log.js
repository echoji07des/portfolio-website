/* ==========================================================
   Помітки людини про власні заявки на комішен (shop.html, праворуч від форми).
   Після вдалого надсилання shop-form.js викликає ShopLog.add().

   Зберігаються в localStorage (ключ echoji07-orders), не в кукі: нікуди не надсилаються,
   їх видно лише в тому самому браузері. Строк — KEEP_MONTHS, старіші прибираються самі.
   Міняєте строк — поправте й тексти shop.log.privacy та legal.pp.data.p4 у site.js.
   ========================================================== */

(function () {
    "use strict";

    const KEY = "echoji07-orders";
    const KEEP_MONTHS = 12;
    const MAX = 20;

    const box = document.getElementById("shop-log");
    if (!box) return;
    const list = box.querySelector(".shop-log-list");

    const isUk = () => !!window.SiteI18n && window.SiteI18n.getLang() === "uk";
    // Заміна функцією, щоб «$» у ніку не сприймався як спецсимвол
    const t = (key, values = {}) => (window.SiteI18n ? window.SiteI18n.t(key) : key).replace(/\{(\w+)\}/g, (all, name) => values[name] || "");

    function expires(time) {
        const date = new Date(time);
        date.setMonth(date.getMonth() + KEEP_MONTHS);
        return date;
    }

    function load() {
        try {
            const saved = JSON.parse(localStorage.getItem(KEY));
            return (Array.isArray(saved) ? saved : []).filter(item => item && item.time && expires(item.time) > new Date());
        } catch (e) { return []; }
    }

    function save(items) {
        try {
            if (items.length) localStorage.setItem(KEY, JSON.stringify(items));
            else localStorage.removeItem(KEY);
        } catch (e) { /* приватний режим */ }
    }

    // «29 грудня 2026» / "29 December 2026"
    function day(date) {
        return date.toLocaleDateString(isUk() ? "uk" : "en-GB", { day: "numeric", month: "long" }) + " " + date.getFullYear();
    }

    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        node.textContent = text;   // введене людиною — лише як текст, не HTML
        return node;
    }

    function button(text, onClick) {
        const btn = el("button", "", text);
        btn.type = "button";
        btn.addEventListener("click", onClick);
        return btn;
    }

    function row(item) {
        const li = el("li", "shop-log-item", "");
        const sent = new Date(item.time);
        const time = sent.toLocaleTimeString("uk", { hour: "2-digit", minute: "2-digit" });
        const task = el("p", "shop-log-task", item.task);
        const until = el("p", "shop-log-until", t("shop.log.until", { date: day(expires(item.time)) }));

        until.append(button(t("shop.log.remove"), () => {
            save(load().filter(other => other.time !== item.time));
            render();
        }));
        li.append(
            el("p", "shop-log-sent", t("shop.log.sent", { date: day(sent) + ", " + time })),
            el("p", "", t("shop.log.reply", { channel: item.channel, handle: item.handle })),
            task, until
        );
        return li;
    }

    // Довгий опис згорнуто; кнопка є, лише поки текст справді не вміщується (ширина колонки може змінитись)
    function addToggles() {
        list.querySelectorAll(".shop-log-task").forEach(task => {
            if (!task.clientHeight || task.classList.contains("is-full")) return;
            const long = task.scrollHeight > task.clientHeight + 1;
            const old = task.parentNode.querySelector("[aria-expanded]");
            if (old && !long) old.remove();
            if (old || !long) return;
            const btn = button(t("shop.log.more"), () => {
                const full = task.classList.toggle("is-full");
                btn.textContent = t(full ? "shop.log.less" : "shop.log.more");
                btn.setAttribute("aria-expanded", String(full));
            });
            btn.setAttribute("aria-expanded", "false");
            task.after(btn);
        });
    }

    function render() {
        const items = load();
        list.replaceChildren(...items.map(row));
        box.hidden = !items.length;
        addToggles();
    }

    window.ShopLog = {
        add(order) {
            save([{ time: Date.now(), ...order }, ...load()].slice(0, MAX));
            render();
        }
    };

    // Блок міг бути прихований (інша вкладка магазину) або стати вужчим — перевіряємо ще раз
    if (window.ResizeObserver) new ResizeObserver(addToggles).observe(list);
    document.addEventListener("sitelanguagechange", render);
    window.addEventListener("storage", event => { if (event.key === KEY || event.key === null) render(); });

    save(load());   // прострочені помітки прибираємо зі сховища
    render();
})();
