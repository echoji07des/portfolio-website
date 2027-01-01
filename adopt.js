/* ==========================================================
   Сторінка адопту (adopt.html?id=14, номер — з adopts-data.js). Сюди ведуть картки з магазину (shop.js).
   Ліворуч аркуш (клік збільшує, lightbox.js), праворуч: назва, файли, спосіб оплати, чайові, контакт і сума.
   У проданих замість форми лише ціна й напис «Цей адопт уже продано».
   Делікатні (types: "sensitive") заблюрені, доки людина не вимкне «Ховати делікатне»:
   тумблер є і тут, вибір спільний із магазином і галереєю.

   Сайт грошей не приймає: кнопка надсилає запит на пошту (сервіс Web3Forms, ключ — data-key в adopt.html),
   а реквізити авторка надсилає сама. Якщо запит не пішов, form-help.js показує лист і Telegram.

   Приватність: введене живе лише на відкритій сторінці. Після надсилання форма видаляється разом із даними,
   а коли людина йде зі сторінки — очищується; у браузері нічого не записується. Про це сказано в adopt.buy.safe (site.js):
   міняєте поведінку — поправте й текст.

   Файли до адопту — поле files у adopts-data.js.
   ========================================================== */

(function () {
    "use strict";

    const PAY = ["PayPal", "Payoneer", "Monobank", "Privat24"];   // ті самі, що для комішенів
    const CHANNELS = ["Telegram", "Discord", "Instagram"];
    const TIPS = { usd: [0, 3, 5, 10], eur: [0, 3, 5, 10], uah: [0, 50, 100, 200] };   // готові суми чайових
    const MAX_TIP = { usd: 1000, eur: 1000, uah: 50000 };
    const TIMEOUT = 40000;

    const HIDE_KEY = "echoji07-adopts-sensitive";   // той самий, що в shop.js і gallery.js

    const root = document.getElementById("adopt");   // тут ключ сервісу, пошта й нік Telegram
    const prices = window.ShopPrices;
    if (!root || !prices) return;

    const t = key => (window.SiteI18n ? window.SiteI18n.t(key) : key);
    const currency = () => ({ ua: "uah", euro: "eur" }[prices.region()] || "usd");
    const money = value => prices.money({ usd: value, eur: value, uah: value });

    let repaint = null;

    function el(tag, className, key) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (key) {
            node.dataset.key = key;
            node.textContent = t(key);
        }
        return node;
    }

    // Група кнопок, з яких вибрано одну
    function choice(key, name, items) {
        const box = el("fieldset", "adopt-buy-choice");
        box.append(el("legend", "", key));
        const row = el("div", "adopt-buy-options");
        items.forEach(item => {
            const label = el("label", "adopt-buy-option");
            const input = el("input");
            input.type = "radio";
            input.name = name;
            input.value = item;
            const text = el("span");
            text.textContent = item;
            label.append(input, text);
            row.append(label);
        });
        box.append(row);
        return box;
    }

    function field(name, key) {
        const input = el("input", "order-field");
        input.name = name;
        input.type = "text";
        input.autocomplete = "off";
        input.dataset.placeholder = key;
        input.addEventListener("input", () => input.classList.remove("is-invalid"));
        return input;
    }

    function countryName(code) {
        if (!code) return "не визначено";
        try { return new Intl.DisplayNames(["uk"], { type: "region" }).of(code) + " (" + code + ")"; } catch (e) { return code; }
    }

    // «Ховати делікатне»: увімкнено, доки людина сама не вимкне
    function isHiding() {
        try { return localStorage.getItem(HIDE_KEY) !== "show"; } catch (e) { return true; }
    }

    function build(adopt) {
        const name = "ADOPT #" + adopt.number + (adopt.name ? " - " + adopt.name : "");
        document.title = name + " — echoji07";

        // Аркуш: клік відкриває його в переглядачі
        const photo = el("button", "adopt-buy-photo");
        photo.type = "button";
        photo.dataset.lb = "adopt-buy";
        photo.dataset.src = adopt.src;
        photo.dataset.alt = name;
        photo.dataset.aria = "adopt.buy.zoom";
        const img = el("img");
        if (adopt.preview) {
            // Менша копія — до 900px по довшій стороні; великий аркуш лише для чітких екранів
            img.sizes = "(max-width: 1100px) 100vw, 50vw";
            img.srcset = adopt.preview + " " + Math.round(900 * adopt.w / Math.max(adopt.w, adopt.h)) + "w, " + adopt.src + " " + adopt.w + "w";
        }
        img.src = adopt.preview || adopt.src;
        img.width = adopt.w;
        img.height = adopt.h;
        img.alt = name;
        photo.append(img);

        const form = el("form", "adopt-buy-form");
        form.noValidate = true;
        form.dataset.mailto = root.dataset.mailto;
        form.dataset.telegram = root.dataset.telegram;

        const title = el("h1", "adopt-buy-title");
        title.id = "adopt-buy-title";
        title.textContent = name;
        form.append(title);

        if ((adopt.types || []).includes("sensitive")) {
            let hiding = isHiding();
            const veil = el("span", "adopt-hidden-note");
            veil.innerHTML = '<svg aria-hidden="true"><use href="#i-eye-off"/></svg>';
            veil.append(el("span", "", "shop.adopt.hidden"));
            const row = el("div", "adopt-hide adopt-buy-hide");
            const text = el("span", "", "shop.adopt.hide");
            text.id = "adopt-buy-hide-label";
            const toggle = el("button", "switch");
            toggle.type = "button";
            toggle.setAttribute("role", "switch");
            toggle.setAttribute("aria-labelledby", text.id);
            toggle.append(el("span", "switch-knob"));
            row.append(text, toggle);
            form.append(row);

            const paintHidden = () => {
                const on = hiding;
                toggle.setAttribute("aria-checked", on ? "true" : "false");
                photo.classList.toggle("is-hidden", on);
                photo.disabled = on;   // заблюрене не збільшується
                if (on) photo.append(veil);
                else veil.remove();
            };
            row.addEventListener("click", () => {
                hiding = !hiding;
                try { localStorage.setItem(HIDE_KEY, hiding ? "hide" : "show"); } catch (e) { /* приватний режим */ }
                paintHidden();
                paintTexts();
            });
            paintHidden();
        }

        // Що входить: лише якщо файли вказано в adopts-data.js
        if (adopt.files && adopt.files.length) {
            const files = el("div", "adopt-buy-files");
            files.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M13 3H6.5A1.5 1.5 0 0 0 5 4.5v15A1.5 1.5 0 0 0 6.5 21h11a1.5 1.5 0 0 0 1.5-1.5V9zm0 0v6h6" fill="none" stroke="currentColor" stroke-width="1.25" stroke-linejoin="round"/></svg>';
            const text = el("p");
            const list = el("span");
            list.textContent = adopt.files.join(", ");
            text.append(el("span", "adopt-buy-lead", "adopt.buy.files"), " ", list);
            files.append(text);
            form.append(files);
        }

        // Проданий: місце форми займають ціна й напис
        if (adopt.sold) {
            const cost = el("dl", "adopt-buy-sum");
            const row = el("div");
            const value = el("dd");
            row.append(el("dt", "", "shop.adopt.price"), value);
            cost.append(row);
            form.append(cost, el("p", "adopt-buy-sold", "adopt.buy.sold"));
            repaint = () => {
                paintTexts();
                cost.classList.toggle("is-pending", prices.region() === "pending");
                value.textContent = prices.money(prices.fromUsd(adopt.price));
            };
            form.addEventListener("submit", event => event.preventDefault());
            show();
            return;
        }

        const pay = choice("adopt.buy.pay", "pay", PAY);
        const nick = field("nick", "shop.form.nick");
        const where = choice("adopt.buy.where", "channel", CHANNELS);
        const handle = field("handle", "shop.form.handle");

        // Чайові: готові суми або своя
        const tips = el("fieldset", "adopt-buy-choice");
        tips.append(el("legend", "", "adopt.buy.tips"));
        const tipRow = el("div", "adopt-buy-options");
        const own = el("input", "adopt-buy-own");
        own.type = "text";
        own.inputMode = "numeric";
        own.autocomplete = "off";
        own.maxLength = 5;
        own.dataset.placeholder = "adopt.buy.own";
        tips.append(tipRow);
        let tip = 0;

        function paintTips() {
            tipRow.replaceChildren(...TIPS[currency()].map(value => {
                const label = el("label", "adopt-buy-option");
                const input = el("input");
                input.type = "radio";
                input.name = "tip";
                input.checked = !own.value && value === tip;
                input.addEventListener("change", () => { tip = value; own.value = ""; paintTotal(); });
                const text = el("span");
                text.textContent = value ? money(value) : t("adopt.buy.notip");
                label.append(input, text);
                return label;
            }), own);
        }

        own.addEventListener("input", () => {
            own.value = own.value.replace(/\D/g, "");
            tip = Math.min(Number(own.value) || 0, MAX_TIP[currency()]);
            if (own.value) own.value = String(tip);
            tipRow.querySelectorAll("input[name=tip]").forEach((input, i) => { input.checked = !own.value && i === 0; });
            paintTotal();
        });

        const consent = el("label", "order-check adopt-buy-consent");
        const agree = el("input");
        agree.type = "checkbox";
        const words = el("span");
        const link = (key, href) => {
            const a = el("a", "", key);
            a.href = href;
            a.target = "_blank";
            a.rel = "noopener";
            return a;
        };
        words.append(el("span", "", "order.consent.before"), " ", link("order.consent.link", "legal.html"), " ",
            el("span", "", "order.terms.before"), " ", link("order.terms.link", "legal.html#commission-terms"));
        consent.append(agree, words);
        agree.addEventListener("change", () => consent.classList.remove("is-invalid"));

        // Сума: ціна, чайові, разом
        const sum = el("dl", "adopt-buy-sum");
        const cells = {};
        [["price", "shop.adopt.price"], ["tip", "adopt.buy.tips"], ["total", "adopt.buy.total"]].forEach(([id, key]) => {
            const row = el("div", id === "total" ? "is-total" : "");
            cells[id] = el("dd");
            row.append(el("dt", "", key), cells[id]);
            sum.append(row);
        });
        const price = () => prices.fromUsd(adopt.price)[currency()];
        function paintTotal() {
            sum.classList.toggle("is-pending", prices.region() === "pending");
            cells.price.textContent = money(price());
            cells.tip.textContent = money(tip);
            cells.total.textContent = money(price() + tip);
        }

        const send = el("button", "pill pill--lg pill--primary adopt-buy-send", "adopt.buy.send");
        send.type = "submit";
        const status = el("p", "order-status");
        status.setAttribute("role", "status");
        status.setAttribute("aria-live", "polite");
        const setStatus = key => {
            status.dataset.key = key;
            status.textContent = key ? t(key) : "";
        };

        form.append(pay, tips, nick, where, handle, consent, sum, send, status,
            el("p", "adopt-buy-note", "adopt.buy.next"), el("p", "adopt-buy-note", "adopt.buy.safe"));
        [pay, where].forEach(group => group.addEventListener("change", () => group.classList.remove("is-invalid")));

        // Підказка «Заповніть поля» зникає, щойно людина щось вводить
        ["input", "change"].forEach(type => form.addEventListener(type, () => {
            if (status.dataset.key === "adopt.buy.required") setStatus("");
        }));

        // Мова або валюта змінилась, поки сторінка відкрита
        repaint = regionChanged => {
            if (regionChanged) { tip = 0; own.value = ""; }   // сума чайових була в іншій валюті
            paintTips();
            paintTexts();
            paintTotal();
        };

        form.addEventListener("submit", async event => {
            event.preventDefault();
            const picked = name => (form.querySelector("input[name=" + name + "]:checked") || {}).value || "";
            const bad = [[pay, !picked("pay")], [nick, !nick.value.trim()], [where, !picked("channel")],
                [handle, !handle.value.trim()], [consent, !agree.checked]];
            bad.forEach(([node, wrong]) => node.classList.toggle("is-invalid", wrong));
            window.FormHelp.hide();
            const first = bad.find(item => item[1]);
            if (first) {
                setStatus("adopt.buy.required");
                (first[0].matches("input") ? first[0] : first[0].querySelector("input")).focus();
                return;
            }

            const region = window.SiteRegion || {};
            const fields = {
                "Адопт": name,
                "Ціна": money(price()),
                "Чайові": money(tip),
                "Разом": money(price() + tip),
                "Спосіб оплати": picked("pay"),
                "Як звертатись": nick.value.trim(),
                "Де відповісти": picked("channel"),
                "Нік": handle.value.trim(),
                "Країна": countryName(region.country),
                "Мова сайту": window.SiteI18n && window.SiteI18n.getLang() === "uk" ? "українська" : "англійська"
            };
            const subject = "Купівля: " + name;
            send.disabled = true;
            setStatus("shop.form.sending");
            try {
                const res = await fetch(root.dataset.endpoint, {
                    method: "POST",
                    headers: { "Content-Type": "application/json", Accept: "application/json" },
                    body: JSON.stringify(Object.assign({ access_key: root.dataset.key, subject: subject, from_name: "echoji07 — адопти" }, fields)),
                    signal: AbortSignal.timeout(TIMEOUT)
                });
                const result = await res.json();
                if (!res.ok || String(result.success) === "false") throw new Error(result.message || res.status);
                // Форму з усім введеним прибираємо одразу
                const done = el("div", "adopt-buy-done");
                const thanks = el("h2", "adopt-buy-title", "adopt.buy.sent");
                thanks.id = "adopt-buy-title";
                thanks.tabIndex = -1;
                done.append(thanks, el("p", "adopt-buy-note", "adopt.buy.next"), el("p", "adopt-buy-note", "adopt.buy.cleared"));
                form.reset();
                form.replaceWith(done);
                thanks.focus();
            } catch (error) {
                console.warn(error);
                setStatus(error.name === "TimeoutError" ? "shop.form.timeout" : "order.status.failed");
                window.FormHelp.show(form, status, { subject: subject, lines: Object.entries(fields).map(pair => pair.join(": ")) });
            } finally {
                send.disabled = false;
            }
        });

        show();

        function show() {
            root.replaceChildren(photo, form);
            repaint(false);
            // Йдуть зі сторінки — введене стираємо, щоб воно не повернулося кнопкою «Назад»
            window.addEventListener("pagehide", () => {
                form.reset();
                repaint(true);
            });
        }
    }

    // Усі написи сторінки мовою сайту
    function paintTexts() {
        root.querySelectorAll("[data-key]").forEach(node => { node.textContent = node.dataset.key ? t(node.dataset.key) : ""; });
        root.querySelectorAll("[data-placeholder]").forEach(node => {
            node.placeholder = t(node.dataset.placeholder);
            node.setAttribute("aria-label", node.placeholder);
        });
        root.querySelectorAll("[data-aria]").forEach(node => node.setAttribute("aria-label", t(node.dataset.aria)));
    }

    document.addEventListener("sitelanguagechange", () => { if (repaint) repaint(false); else paintTexts(); });
    document.addEventListener("siteregionchange", () => { if (repaint) repaint(true); });

    const id = new URLSearchParams(location.search).get("id");
    const adopt = (window.ADOPTS || []).find(item => String(item.number) === id);
    if (adopt) build(adopt);
    else root.replaceChildren(el("h1", "adopt-buy-title", "adopt.buy.missing"));
})();
