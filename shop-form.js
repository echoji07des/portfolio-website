/* ==========================================================
   Форма замовлення арту в магазині (shop.html, під календарем).
   Поля: як звертатись, де відповісти (Telegram / Discord / Instagram), нік, опис.
   Разом із заявкою надсилаються країна відвідувача й валюта цін, які він бачив (prefs.js → SiteRegion);
   про це сказано рядком над кнопкою і в політиці конфіденційності.

   Під кнопкою видно, скільки секунд триває надсилання; результат з'являється сам, без оновлення сторінки.
   Час останнього вдалого надсилання лишається в браузері (localStorage, TIME_KEY) і ще 3 хвилини видно в підказці.
   Через 3 хвилини (SHOW) подяка й час зникають, лишається звичайна підказка. Повідомлення про помилку не зникають.

   Куди надсилати — data-endpoint у <form>. Поки він порожній, форми на сторінці не видно.
   ========================================================== */

(function () {
    "use strict";

    const form = document.getElementById("order-form");
    if (!form || !form.dataset.endpoint) return;   // немає куди надсилати — форма лишається прихованою
    form.closest(".shop-form").hidden = false;

    const nick = form.elements.nick, handle = form.elements.handle, task = form.elements.task, consent = form.elements.consent;
    const select = form.querySelector(".order-select"), toggle = select.querySelector(".order-select-toggle");
    const label = select.querySelector(".order-select-label"), menu = select.querySelector(".order-select-menu");
    const options = Array.from(menu.querySelectorAll("[data-channel]"));
    const submit = form.querySelector("[type=submit]");
    const status = form.querySelector(".order-status");
    const hint = form.querySelector(".shop-form-hint");
    const t = (key, n) => (window.SiteI18n ? window.SiteI18n.t(key) : key).replace("{n}", n);

    const TIME_KEY = "echoji07-send-time";
    const SLOW = 10;      // с: після цього просимо зачекати ще
    const TIMEOUT = 70;   // с: далі не чекаємо
    const SHOW = 180;     // с: скільки після вдалого надсилання видно подяку й час
    let startedAt = 0, ticking = 0, took = 0, clearing = 0;

    const elapsed = () => Math.max(1, Math.round((Date.now() - startedAt) / 1000));

    // Останнє вдале надсилання: { took — секунд, at — коли }, лише поки не минуло SHOW
    function lastSend() {
        try {
            const last = JSON.parse(localStorage.getItem(TIME_KEY));
            if (last && last.at && Date.now() - last.at < SHOW * 1000) return last;
            localStorage.removeItem(TIME_KEY);
        } catch (e) { /* приватний режим */ }
        return null;
    }

    // Коли SHOW мине, прибираємо подяку й час
    function clearLater(ms) {
        clearTimeout(clearing);
        clearing = setTimeout(() => {
            took = 0;
            if (statusKey === "shop.form.sent") setStatus("");
            paintHint();
        }, ms);
    }

    // Під кнопкою: лічильник під час надсилання (пояснення — рядком нижче), потім — скільки воно тривало
    function paintHint() {
        const last = lastSend();
        if (startedAt) hint.textContent = t("shop.form.sec", elapsed()) + (elapsed() >= SLOW ? "\n" + t("shop.form.slow") : "");
        else if (took) hint.textContent = t("shop.form.took", took);
        else hint.textContent = t("shop.form.wait") + (last ? " " + t("shop.form.last", last.took) : "");
    }

    function startTimer() {
        clearTimeout(clearing);
        startedAt = Date.now();
        took = 0;
        ticking = setInterval(paintHint, 500);
        setStatus("shop.form.sending");
        paintHint();
    }

    function stopTimer(sent) {
        took = sent ? elapsed() : 0;
        startedAt = 0;
        clearInterval(ticking);
        if (sent) {
            try { localStorage.setItem(TIME_KEY, JSON.stringify({ took, at: Date.now() })); } catch (e) { /* приватний режим */ }
            clearLater(SHOW * 1000);
        }
        paintHint();
    }
    let channel = "", statusKey = "";

    function setInvalid(node, bad) {
        (node === consent ? node.closest(".order-check") : node).classList.toggle("is-invalid", bad);
        if (bad) node.setAttribute("aria-invalid", "true");
        else node.removeAttribute("aria-invalid");
    }

    function setStatus(key) {
        statusKey = key;
        status.textContent = key ? t(key) : "";
    }

    // Поки нічого не вибрано, у полі стоїть питання
    function pick(name) {
        channel = name;
        label.textContent = name || t("shop.form.where");
        toggle.classList.toggle("has-value", !!name);
        toggle.setAttribute("aria-label", t("shop.form.where") + " " + name);
        options.forEach(btn => btn.setAttribute("aria-selected", btn.dataset.channel === name ? "true" : "false"));
        if (name) setInvalid(toggle, false);
    }

    function setOpen(open) {
        menu.hidden = !open;
        toggle.setAttribute("aria-expanded", open ? "true" : "false");
    }

    toggle.addEventListener("click", () => setOpen(menu.hidden));
    options.forEach(btn => btn.addEventListener("click", () => {
        pick(btn.dataset.channel);
        setOpen(false);
        toggle.focus();
    }));
    // Стрілки ходять по списку, Escape і клік повз — закривають
    select.addEventListener("keydown", event => {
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
    document.addEventListener("click", event => { if (!select.contains(event.target)) setOpen(false); });

    [nick, handle, task].forEach(node => node.addEventListener("input", () => setInvalid(node, false)));
    consent.addEventListener("change", () => setInvalid(consent, false));

    function autosize() {
        task.style.height = "auto";
        if (task.scrollHeight) task.style.height = (task.scrollHeight + 1) + "px";
    }
    task.addEventListener("input", autosize);
    window.addEventListener("resize", autosize);
    document.addEventListener("sitelanguagechange", () => { setStatus(statusKey); pick(channel); paintHint(); });
    pick("");
    paintHint();
    const recent = lastSend();   // сторінку оновили невдовзі після надсилання
    if (recent) clearLater(recent.at + SHOW * 1000 - Date.now());

    // «Німеччина (DE)»: лист читає авторка, тому завжди українською
    function countryName(code) {
        if (!code) return "не визначено";
        try { return new Intl.DisplayNames(["uk"], { type: "region" }).of(code) + " (" + code + ")"; } catch (e) { return code; }
    }

    form.addEventListener("submit", async event => {
        event.preventDefault();
        const bad = [[nick, !nick.value.trim()], [toggle, !channel], [handle, !handle.value.trim()], [task, !task.value.trim()], [consent, !consent.checked]];
        bad.forEach(([node, wrong]) => setInvalid(node, wrong));
        setStatus("");
        const first = bad.find(item => item[1]);
        if (first) return first[0].focus();
        if (form.elements._honey.value) return;   // пастка для ботів

        const region = window.SiteRegion || {};
        const data = new URLSearchParams({
            "Як звертатись": nick.value.trim(),
            "Де відповісти": channel,
            "Нік": handle.value.trim(),
            "Опис": task.value.trim(),
            "Країна": countryName(region.country),
            "Ціни, які бачили": { ua: "гривня", euro: "євро" }[region.value] || "долар",
            "Мова сайту": window.SiteI18n && window.SiteI18n.getLang() === "uk" ? "українська" : "англійська",
            _subject: "Комішен — " + nick.value.trim(),
            _template: "table"
        });
        submit.disabled = true;
        startTimer();
        // Помітка праворуч від форми (shop-log.js) з'являється одразу: якщо сторінку оновлять посеред надсилання, вона лишиться
        const note = window.ShopLog && window.ShopLog.add({ channel, handle: handle.value.trim(), task: task.value.trim() });
        const mark = state => { if (window.ShopLog) window.ShopLog.finish(note, state); };
        const stop = new AbortController();
        const limit = setTimeout(() => stop.abort(), TIMEOUT * 1000);
        try {
            const res = await fetch(form.dataset.endpoint, { method: "POST", headers: { Accept: "application/json" }, body: data, signal: stop.signal,
                // Запит доходить, навіть якщо сторінку оновлять чи закриють (браузер дозволяє це до 64 КБ)
                keepalive: String(data).length < 60000 });
            const result = await res.json();
            if (!res.ok || String(result.success) === "false") throw new Error(result.message || res.status);
            stopTimer(true);
            mark("sent");
            form.reset();
            pick("");
            autosize();
            setStatus("shop.form.sent");
        } catch (error) {
            console.warn(error);
            stopTimer(false);
            mark(stop.signal.aborted ? "unsure" : "failed");

            const lines = [
                "Як звертатись: " + nick.value.trim(),
                "Де відповісти: " + channel,
                "Нік: " + handle.value.trim(),
                "Країна: " + countryName(region.country),
                "Ціни, які бачили: " + ({ ua: "гривня", euro: "євро" }[region.value] || "долар"),
                "",
                task.value.trim()
            ];
            const subject = encodeURIComponent("Комішен — " + nick.value.trim());
            const body = encodeURIComponent(lines.join("\r\n"));
            window.location.href = "mailto:" + (form.dataset.mailto || "echoji07@gmail.com") + "?subject=" + subject + "&body=" + body;
            setStatus("order.status.mailto");
        } finally {
            clearTimeout(limit);
            submit.disabled = false;
        }
    });
})();
