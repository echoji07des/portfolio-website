/* ==========================================================
   Помітки людини про власні заявки на комішен (shop.html, праворуч від форми).
   Кожна заявка — пункт, що розкривається, як у частих запитаннях: у заголовку дата, усередині опис.
   shop-form.js викликає ShopLog.add() на початку надсилання і ShopLog.finish() наприкінці.
   Помітка з pending без відповіді (сторінку оновили посеред надсилання) показує «Підтвердження не надійшло».

   Зберігаються в localStorage (ключ echoji07-orders), не в кукі: нікуди не надсилаються,
   їх видно лише в тому самому браузері. Строк — KEEP_MONTHS, старіші прибираються самі.
   Міняєте строк — поправте й тексти shop.log.privacy та legal.art.pp.data.p5 у site.js.
   ========================================================== */

(function () {
    "use strict";

    const KEY = "echoji07-orders";
    const KEEP_MONTHS = 4;
    const MAX = 20;

    const box = document.getElementById("shop-log");
    if (!box) return;
    const list = box.querySelector(".shop-log-list");
    const empty = box.querySelector(".shop-log-empty");
    const removeNote = box.querySelector(".shop-log-remove-note");
    const sending = new Set();  // заявки, які просто зараз надсилає ця сторінка
    const opened = new Set();   // розкриті пункти: лишаються розкритими після зміни мови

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
            return (Array.isArray(saved) ? saved : []).filter(item => item && Number.isFinite(item.time) && expires(item.time) > new Date());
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
        const sent = new Date(item.time);
        const time = sent.toLocaleTimeString("uk", { hour: "2-digit", minute: "2-digit" });
        const id = "shop-log-" + item.time;
        const box = el("div", "acc-item", "");
        box.innerHTML = `<h3 class="acc-heading">
                <button type="button" class="acc-head" id="${id}-head" aria-controls="${id}">
                    <span class="acc-title"></span>
                    <span class="acc-chevron" aria-hidden="true"><svg class="icon"><use href="#i-arrow-down"/></svg></span>
                </button>
            </h3>
            <div class="acc-panel" id="${id}" role="region" aria-labelledby="${id}-head"><div class="acc-inner"><div class="acc-body"></div></div></div>`;
        const head = box.querySelector(".acc-head");
        const body = box.querySelector(".acc-body");
        box.querySelector(".acc-title").textContent = day(sent) + ", " + time;

        const until = el("p", "shop-log-until", "");
        until.append(
            el("span", "", t("shop.log.until", { date: day(expires(item.time)) })),
            button(t("shop.log.remove"), () => {
                save(load().filter(other => other.time !== item.time));
                render();
            })
        );
        if (item.pending) body.append(el("p", "shop-log-state", t(sending.has(item.time) ? "shop.log.sending" : "shop.log.unsure")));
        body.append(
            el("p", "", t("shop.log.reply", { channel: item.channel, handle: item.handle })),
            el("p", "shop-log-task", item.task),
            until
        );

        function setOpen(open) {
            if (open) opened.add(item.time);
            else opened.delete(item.time);
            box.classList.toggle("is-open", open);
            head.setAttribute("aria-expanded", String(open));
        }
        head.addEventListener("click", () => setOpen(!opened.has(item.time)));
        // Клік по тексту теж згортає пункт, як у design.js; кнопка й виділення тексту — ні
        body.addEventListener("click", event => {
            if (!event.target.closest("button") && !String(window.getSelection())) setOpen(false);
        });
        setOpen(opened.has(item.time));
        return box;
    }

    function render() {
        const items = load();
        list.replaceChildren(...items.map(row));
        list.hidden = !items.length;
        empty.hidden = !!items.length;
        removeNote.hidden = !items.length;
        box.hidden = false;   // блок видно завжди, щоб людина знала, де шукати свої замовлення
    }

    window.ShopLog = {
        add(order) {
            const time = Date.now();
            save([{ time, ...order, pending: true }, ...load()].slice(0, MAX));
            sending.add(time);
            opened.add(time);   // щойно надіслана заявка одразу розкрита
            render();
            return time;
        },
        // state: "sent" — дійшла, "failed" — сервіс відмовив (помітку прибираємо), "unsure" — відповіді не було
        finish(time, state) {
            sending.delete(time);
            let items = load();
            if (state === "failed") items = items.filter(item => item.time !== time);
            if (state === "sent") items.forEach(item => { if (item.time === time) delete item.pending; });
            save(items);
            render();
        }
    };

    document.addEventListener("sitelanguagechange", render);
    window.addEventListener("storage", event => { if (event.key === KEY || event.key === null) render(); });

    save(load());   // прострочені помітки прибираємо зі сховища
    render();
})();
