/* ==========================================================
   Форма замовлення арту в магазині (shop.html, під календарем).
   Поля: як звертатись, де відповісти (Telegram / Discord / Instagram), нік, опис.
   Разом із заявкою надсилаються країна відвідувача й валюта цін, які він бачив (prefs.js → SiteRegion);
   про це сказано рядком над кнопкою і в політиці конфіденційності.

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
    const t = key => window.SiteI18n ? window.SiteI18n.t(key) : key;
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
    document.addEventListener("sitelanguagechange", () => { setStatus(statusKey); pick(channel); });
    pick("");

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
        try {
            const res = await fetch(form.dataset.endpoint, { method: "POST", headers: { Accept: "application/json" }, body: data });
            const result = await res.json();
            if (!res.ok || String(result.success) === "false") throw new Error(result.message || res.status);
            // Помітка для самої людини праворуч від форми (shop-log.js)
            if (window.ShopLog) window.ShopLog.add({ channel, handle: handle.value.trim(), task: task.value.trim() });
            form.reset();
            pick("");
            autosize();
            setStatus("shop.form.sent");
        } catch (error) {
            console.warn(error);
            setStatus("order.status.failed");
        } finally {
            submit.disabled = false;
        }
    });
})();
