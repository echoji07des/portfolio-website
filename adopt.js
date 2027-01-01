/* ==========================================================
   Сторінка адопту (adopt.html?id=14, номер — з adopts-data.js). Сюди ведуть картки з магазину (shop.js).
   Ліворуч аркуш (клік збільшує, lightbox.js), праворуч: назва, файли, ціна, кнопка на VGen і маленька заявка.
   Два рівні варіанти, як зручніше людині:
   1) VGen, ціна в доларах. Посилання — поле vgen у adopts-data.js, без нього веде на весь магазин VGen;
   2) заявка: на пошту приходять адопт, країна, валюта, мова сайту й де написати людині: месенджер (CHANNELS) і нік там.
   Валюта — за країною відвідувача, як і ціни на сайті (prefs.js → SiteRegion): Україна — гривня, країни з євро — євро, решта — долар.
   У проданих замість кнопки й заявки лише ціна й напис «Цей адопт уже продано».
   Делікатні (types: "sensitive") заблюрені, доки людина не вимкне «Ховати делікатне»:
   тумблер є і тут, вибір спільний із магазином і галереєю.

   Сайт грошей не приймає: заявка йде на пошту через сервіс Web3Forms (ключ — data-key в adopt.html), про оплату домовляються в листуванні.
   Якщо заявка не пішла, form-help.js показує лист і Telegram.

   Приватність: введене живе лише на відкритій сторінці. Після надсилання форма видаляється разом із даними,
   а коли людина йде зі сторінки — очищується; у браузері нічого не записується. Про це сказано в adopt.buy.safe (site.js):
   міняєте поведінку — поправте й текст.

   Файли до адопту — поле files у adopts-data.js.
   ========================================================== */

(function () {
    "use strict";

    const VGEN = "https://vgen.co/echoji07/shop";   // коли в адопту немає свого посилання vgen
    const CURRENCIES = { ua: "гривня", euro: "євро" };   // решта країн — долар
    const TIMEOUT = 40000;

    const HIDE_KEY = "echoji07-adopts-sensitive";   // той самий, що в shop.js і gallery.js

    const root = document.getElementById("adopt");   // тут ключ сервісу, пошта й нік Telegram
    const CHANNELS = ["Telegram", "Discord", "Instagram", "E-mail"];   // де написати людині
    const prices = window.ShopPrices;
    if (!root || !prices) return;

    const t = key => (window.SiteI18n ? window.SiteI18n.t(key) : key);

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

    function field(name, key) {
        const input = el("input", "order-field");
        input.name = name;
        input.type = "text";
        input.autocomplete = "off";
        input.dataset.placeholder = key;
        input.addEventListener("input", () => input.classList.remove("is-invalid"));
        return input;
    }

    // Список «Де вам написати?», як у формі магазину (shop-form.js). onPick(назва) — після вибору
    function channelSelect(onPick) {
        const box = el("div", "order-select");
        const toggle = el("button", "order-field order-select-toggle");
        toggle.type = "button";
        toggle.setAttribute("aria-haspopup", "listbox");
        toggle.setAttribute("aria-expanded", "false");
        toggle.setAttribute("aria-controls", "adopt-channel-menu");
        toggle.innerHTML = '<span class="order-select-label"></span><svg class="portfolio-chevron" viewBox="0 0 24 24" aria-hidden="true"><path d="m6 9 6 6 6-6" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round"/></svg>';
        const menu = el("div", "portfolio-type-menu order-select-menu");
        menu.id = "adopt-channel-menu";
        menu.hidden = true;
        menu.setAttribute("role", "listbox");
        menu.dataset.aria = "adopt.buy.where";
        const options = CHANNELS.map(name => {
            const option = el("button", "portfolio-type-option");
            option.type = "button";
            option.setAttribute("role", "option");
            option.innerHTML = '<span></span><svg class="portfolio-check" aria-hidden="true"><use href="#i-select-tick"/></svg>';
            option.firstChild.textContent = name;
            option.addEventListener("click", () => {
                pick(name);
                setOpen(false);
                toggle.focus();
            });
            menu.append(option);
            return option;
        });
        box.append(toggle, menu);

        const state = { box, toggle, value: "", pick, paint };
        function paint() {
            toggle.firstChild.textContent = state.value || t("adopt.buy.where");
            toggle.setAttribute("aria-label", t("adopt.buy.where") + " " + state.value);
        }
        function pick(name) {
            state.value = name;
            toggle.classList.toggle("has-value", !!name);
            toggle.classList.remove("is-invalid");
            options.forEach((option, i) => option.setAttribute("aria-selected", CHANNELS[i] === name ? "true" : "false"));
            paint();
            onPick(name);
        }
        function setOpen(open) {
            menu.hidden = !open;
            toggle.setAttribute("aria-expanded", open ? "true" : "false");
        }
        toggle.addEventListener("click", () => setOpen(menu.hidden));
        // Стрілки ходять по списку, Escape і клік повз — закривають
        box.addEventListener("keydown", event => {
            if (event.key === "Escape" && !menu.hidden) {
                setOpen(false);
                toggle.focus();
                return;
            }
            const step = { ArrowDown: 1, ArrowUp: -1 }[event.key];
            if (!step) return;
            event.preventDefault();
            const at = options.indexOf(document.activeElement);
            setOpen(true);
            options[at < 0 ? 0 : (at + step + options.length) % options.length].focus();
        });
        document.addEventListener("click", event => { if (!box.contains(event.target)) setOpen(false); });
        return state;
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

        // Рамка — за формою аркуша; у панорамних (від 3:2) вона стала, а позаду той самий аркуш, розмитий і темний
        const ratio = adopt.w / adopt.h;
        const wide = ratio >= 1.5;
        root.style.setProperty("--ratio", wide ? 1.25 : ratio.toFixed(4));
        root.classList.toggle("is-tall", ratio < 0.85);
        if (wide) {
            const backdrop = el("img", "adopt-buy-backdrop");
            backdrop.src = adopt.preview || adopt.src;
            backdrop.alt = "";
            photo.classList.add("is-wide");
            photo.prepend(backdrop);
        }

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
            document.querySelector(".adopt-top").append(row);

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

        // Проданий: бліда ціна, напис і кнопка назад до адоптів
        if (adopt.sold) {
            const cost = el("dl", "adopt-buy-sum");
            const row = el("div", "is-total is-sold");
            const value = el("dd");
            row.append(el("dt", "", "shop.adopt.price"), value);
            cost.append(row);
            const back = el("a", "pill pill--lg pill--primary adopt-buy-send", "adopt.buy.back");
            back.href = "shop.html#adopts";
            form.append(cost, el("h2", "adopt-buy-sold", "adopt.buy.sold"), el("p", "adopt-buy-note", "adopt.buy.soldnote"), back);
            repaint = () => {
                paintTexts();
                cost.classList.toggle("is-pending", prices.region() === "pending");
                value.textContent = prices.money(prices.fromUsd(adopt.price));
            };
            form.addEventListener("submit", event => event.preventDefault());
            show();
            return;
        }

        // Ціна й основна кнопка: VGen, у доларах
        const sum = el("dl", "adopt-buy-sum");
        const cost = el("dd");
        const line = el("div", "is-total");
        line.append(el("dt", "", "shop.adopt.price"), cost);
        sum.append(line);
        const shownPrice = () => prices.money(prices.fromUsd(adopt.price));

        const usd = adopt.price.usd;   // на кнопці завжди точна ціна в доларах, однакова для всіх країн
        const vgen = el("a", "pill pill--lg pill--primary adopt-buy-send");
        vgen.href = adopt.vgen || VGEN;
        vgen.target = "_blank";
        vgen.rel = "noopener noreferrer";

        // Або заявка на пошту
        const or = el("p", "adopt-buy-or", "adopt.buy.or");
        const ask = el("section", "adopt-buy-ask");
        const about = el("p", "adopt-buy-note");
        ask.append(el("h2", "adopt-buy-subtitle", "adopt.buy.ask"), about);

        // Де написати людині, під ним — нік там; для E-mail те саме поле питає адресу
        const contact = field("handle", "shop.form.handle");
        contact.maxLength = 254;
        contact.autocapitalize = "off";
        contact.spellcheck = false;
        const byMail = () => channel.value === "E-mail";
        const channel = channelSelect(name => {
            const key = name === "E-mail" ? "adopt.buy.email" : "shop.form.handle";
            if (!name || contact.dataset.placeholder !== key) contact.value = "";
            contact.dataset.placeholder = key;
            contact.inputMode = name === "E-mail" ? "email" : "text";
            contact.classList.remove("is-invalid");
            paintTexts();
            clearHint();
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

        const send = el("button", "pill pill--lg adopt-buy-send", "adopt.buy.send");
        send.type = "submit";
        const status = el("p", "order-status");
        status.setAttribute("role", "status");
        status.setAttribute("aria-live", "polite");
        const setStatus = key => {
            status.dataset.key = key;
            status.textContent = key ? t(key) : "";
        };

        // Примітки стоять біля нижнього краю аркуша
        const notes = el("div", "adopt-buy-notes");
        notes.append(el("p", "adopt-buy-note", "adopt.buy.next"), el("p", "adopt-buy-note", "adopt.buy.safe"));
        ask.append(channel.box, contact, consent, send, status, notes);
        form.append(sum, vgen, or, ask);

        // Підказка «Заповніть поля» зникає, щойно людина щось вводить
        function clearHint() {
            if (/^(adopt\.buy\.required|order\.status\.email)$/.test(status.dataset.key)) setStatus("");
        }
        ["input", "change"].forEach(type => form.addEventListener(type, clearHint));
        channel.pick("");

        // Мова або країна змінилась, поки сторінка відкрита
        repaint = () => {
            paintTexts();
            sum.classList.toggle("is-pending", prices.region() === "pending");
            cost.textContent = shownPrice();
            channel.paint();
            vgen.textContent = t("adopt.buy.vgen").replace("{price}", "$" + (Number.isInteger(usd) ? usd : usd.toFixed(2)));
            about.textContent = t("adopt.buy.about." + ({ ua: "uah", euro: "eur" }[prices.region()] || "usd"));
        };

        form.addEventListener("submit", async event => {
            event.preventDefault();
            const address = contact.value.trim();
            const bad = [[channel.toggle, !channel.value],
                [contact, !address || (byMail() && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(address))], [consent, !agree.checked]];
            bad.forEach(([node, wrong]) => node.classList.toggle("is-invalid", wrong));
            window.FormHelp.hide();
            const first = bad.find(item => item[1]);
            if (first) {
                setStatus(first[0] === contact && address ? "order.status.email" : "adopt.buy.required");
                (first[0].matches("input, button") ? first[0] : first[0].querySelector("input")).focus();
                return;
            }

            const region = window.SiteRegion || {};
            const fields = {
                "Адопт": name,
                "Валюта": CURRENCIES[prices.region()] || "долар",
                "Ціна": shownPrice(),
                "Ціна на VGen": "$" + usd,
                "Де написати": channel.value + " — " + address,
                "Країна": countryName(region.country),
                "Мова сайту": window.SiteI18n && window.SiteI18n.getLang() === "uk" ? "українська" : "англійська"
            };
            const subject = "Заявка на адопт: " + name;
            send.disabled = true;
            setStatus("shop.form.sending");
            try {
                const res = await fetch(root.dataset.endpoint, {
                    method: "POST",
                    headers: { "Content-Type": "application/json", Accept: "application/json" },
                    body: JSON.stringify(Object.assign({ access_key: root.dataset.key, subject: subject, from_name: "echoji07 — адопти" }, byMail() ? { replyto: address } : {}, fields)),
                    signal: AbortSignal.timeout(TIMEOUT)
                });
                const result = await res.json();
                if (!res.ok || String(result.success) === "false") throw new Error(result.message || res.status);
                // Заявку з усім введеним прибираємо одразу
                const done = el("div", "adopt-buy-done");
                const thanks = el("h2", "adopt-buy-subtitle", "adopt.buy.sent");
                thanks.tabIndex = -1;
                done.append(thanks, el("p", "adopt-buy-note", "adopt.buy.reply"), el("p", "adopt-buy-note", "adopt.buy.cleared"));
                form.reset();
                channel.pick("");
                or.remove();
                ask.replaceWith(done);
                thanks.focus();
            } catch (error) {
                console.warn(error);
                setStatus(error.name === "TimeoutError" ? "shop.form.timeout" : "order.status.failed");
                window.FormHelp.show(form, status, { subject: subject, lines: Object.entries(fields).map(pair => pair.join(": ")) });
            } finally {
                send.disabled = false;
            }
        });

        show(() => channel.pick(""));

        function show(clear) {
            root.replaceChildren(photo, form);
            repaint();
            // Йдуть зі сторінки — введене стираємо, щоб воно не повернулося кнопкою «Назад»
            window.addEventListener("pagehide", () => {
                form.reset();
                if (clear) clear();
                repaint();
            });
        }
    }

    // Усі написи сторінки мовою сайту
    function paintTexts() {
        document.querySelectorAll(".adopt-top [data-key], #adopt [data-key]").forEach(node => { node.textContent = node.dataset.key ? t(node.dataset.key) : ""; });
        root.querySelectorAll("[data-placeholder]").forEach(node => {
            node.placeholder = t(node.dataset.placeholder);
            node.setAttribute("aria-label", node.placeholder);
        });
        root.querySelectorAll("[data-aria]").forEach(node => node.setAttribute("aria-label", t(node.dataset.aria)));
    }

    document.addEventListener("sitelanguagechange", () => { if (repaint) repaint(); else paintTexts(); });
    document.addEventListener("siteregionchange", () => { if (repaint) repaint(); });

    const id = new URLSearchParams(location.search).get("id");
    const adopt = (window.ADOPTS || []).find(item => String(item.number) === id);
    if (adopt) build(adopt);
    else root.replaceChildren(el("h1", "adopt-buy-title", "adopt.buy.missing"));
})();
