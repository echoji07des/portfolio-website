/* Velox — сторінка реєстрації: перемикач Sign Up / Sign In, маска телефону,
   показ пароля, вимоги до пароля, перевірка полів, екран «готово», лічильники. */
(function () {
    "use strict";

    const $ = (s, r = document) => r.querySelector(s);
    const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
    if (window.self !== window.top) document.documentElement.classList.add("is-embedded");

    const page = $("#page");

    /* Сповіщення */
    const toastEl = $("#toast");
    let toastTimer = 0;
    function toast(text) {
        toastEl.textContent = text;
        toastEl.classList.add("is-on");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove("is-on"), 2600);
    }
    $$("[data-toast]").forEach(el => el.addEventListener("click", e => { e.preventDefault(); toast(el.dataset.toast); }));

    /* Перемикач Sign Up / Sign In */
    const thumb = $(".switch-thumb");
    const tabs = $$(".switch-btn");
    const forms = { up: $("#form-up"), in: $("#form-in") };
    const title = $("#auth-title");
    const titles = { up: "Get started in a few simple steps", in: "Welcome back to Velox" };

    function placeThumb(btn) {
        thumb.style.width = btn.offsetWidth + "px";
        thumb.style.transform = "translateX(" + (btn.offsetLeft - 7) + "px)";
    }
    function setMode(mode) {
        tabs.forEach(t => t.setAttribute("aria-selected", String(t.dataset.mode === mode)));
        placeThumb(tabs.find(t => t.dataset.mode === mode));
        Object.keys(forms).forEach(k => { forms[k].hidden = k !== mode; });
        title.textContent = titles[mode];
    }
    tabs.forEach(t => t.addEventListener("click", () => setMode(t.dataset.mode)));
    // Ширина бігунка — після завантаження шрифту
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => placeThumb(tabs[0]));
    placeThumb(tabs[0]);

    /* Показ пароля */
    $$(".eye").forEach(btn => btn.addEventListener("click", () => {
        const input = btn.parentNode.querySelector("input");
        const show = input.type === "password";
        input.type = show ? "text" : "password";
        btn.setAttribute("aria-pressed", String(show));
        btn.setAttribute("aria-label", show ? "Hide password" : "Show password");
        input.focus();
    }));

    /* Маска телефону: (123) 456 - 7890 */
    $$("input[type=tel]").forEach(input => input.addEventListener("input", () => {
        const d = input.value.replace(/\D/g, "").slice(0, 10);
        let v = "";
        if (d.length) v = "(" + d.slice(0, 3);
        if (d.length >= 3) v += ") ";
        if (d.length > 3) v += d.slice(3, 6);
        if (d.length > 6) v += " - " + d.slice(6);
        input.value = v;
    }));

    /* Вимоги до пароля */
    const rules = $("#rules");
    const pass = $("input[name=password]", forms.up);
    const checks = { num: v => /\d/.test(v), len: v => v.length >= 11 };
    function updateRules() {
        let all = true;
        $$(".rule", rules).forEach(li => {
            const ok = checks[li.dataset.rule](pass.value);
            li.classList.toggle("is-ok", ok);
            if (!ok) all = false;
        });
        if (all) rules.classList.remove("is-invalid");
        return all;
    }
    pass.addEventListener("input", updateRules);

    /* Перевірка */
    const tests = {
        name: v => v.trim().length >= 2,
        email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
        phone: v => v.replace(/\D/g, "").length === 10,
        password: v => v.length > 0
    };
    function check(input) {
        const test = tests[input.name];
        if (!test) return true;
        const ok = test(input.value);
        input.closest(".field").classList.toggle("is-invalid", !ok);
        return ok;
    }
    $$(".field input").forEach(input => input.addEventListener("input", () => input.closest(".field").classList.remove("is-invalid")));

    const agree = $(".agree");
    $("input", agree).addEventListener("change", () => agree.classList.remove("is-invalid"));

    const done = $("#done");
    function finish(head, text) {
        $("#done-title").textContent = head;
        $("#done-text").textContent = text;
        page.classList.add("is-done");
        done.hidden = false;
    }
    $("#again").addEventListener("click", () => {
        page.classList.remove("is-done");
        done.hidden = true;
    });

    function submit(form, extra, onOk) {
        return e => {
            e.preventDefault();
            let first = null;
            $$(".field input", form).forEach(input => { if (!check(input) && !first) first = input; });
            const more = extra ? extra() : null;
            if (first || more) {
                (first || more).focus();
                toast(first ? "Please check the highlighted fields" : more.dataset.msg);
                return;
            }
            const btn = $(".btn", form);
            const label = btn.textContent;
            btn.classList.add("is-busy");
            btn.textContent = "Please wait…";
            setTimeout(() => {
                btn.classList.remove("is-busy");
                btn.textContent = label;
                onOk(form);
                form.reset();
                updateRules();
            }, 700);
        };
    }

    forms.up.addEventListener("submit", submit(forms.up, () => {
        if (!updateRules()) { rules.classList.add("is-invalid"); pass.dataset.msg = "The password doesn’t meet the requirements"; return pass; }
        const box = $("input", agree);
        if (!box.checked) { agree.classList.add("is-invalid"); box.dataset.msg = "Please accept the Terms of Use"; return box; }
        return null;
    }, form => {
        const name = $("input[name=name]", form).value.trim().split(" ")[0];
        finish("Welcome to Velox, " + name + "!", "Your account is ready. We sent a confirmation link to your\u00a0e\u2011mail.");
    }));

    forms.in.addEventListener("submit", submit(forms.in, null, () => {
        finish("Welcome back!", "You are signed in. Your dashboard is one click away.");
    }));

    /* Лічильники на картці */
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    $$("[data-count]").forEach(el => {
        if (reduce) return;
        const to = Number(el.dataset.count);
        const suffix = el.dataset.suffix || "";
        const start = performance.now() + 250;
        const dur = 1400;
        el.textContent = "0" + suffix;
        (function step(now) {
            const t = Math.min(1, Math.max(0, (now - start) / dur));
            const k = 1 - Math.pow(1 - t, 3);
            el.textContent = Math.round(to * k) + suffix;
            if (t < 1) requestAnimationFrame(step);
        })(performance.now());
    });
})();
