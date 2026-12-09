/* Velox — сторінки реєстрації та входу (спільний скрипт для signup, signup-mobile,
   signin, signin-mobile): перемикач Sign Up / Sign In, маска телефону, показ пароля,
   вимоги до пароля, перевірка полів, стан помилки входу, екран «готово», лічильники. */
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
    // Sign Up і Sign In — окремі сторінки: вкладка з data-href пересуває бігунок і веде на свою сторінку
    const thumb = $(".switch-thumb");
    const tabs = $$(".switch-btn");
    const forms = { up: $("#form-up"), in: $("#form-signin") };
    const current = () => tabs.find(t => t.getAttribute("aria-selected") === "true") || tabs[0];

    function placeThumb(btn) {
        thumb.style.width = btn.offsetWidth + "px";
        thumb.style.transform = "translateX(" + (btn.offsetLeft - 7) + "px)";
    }
    tabs.forEach(t => t.addEventListener("click", () => {
        if (t.getAttribute("aria-selected") === "true" || !t.dataset.href) return;
        tabs.forEach(o => o.setAttribute("aria-selected", String(o === t)));
        placeThumb(t);
        setTimeout(() => { location.href = t.dataset.href; }, 320);
    }));
    // Ширина бігунка — після завантаження шрифту (без анімації на старті)
    thumb.style.transition = "none";
    placeThumb(current());
    (document.fonts ? document.fonts.ready : Promise.resolve()).then(() => {
        placeThumb(current());
        requestAnimationFrame(() => { thumb.style.transition = ""; });
    });

    /* Пароль у прототипі: звичайне текстове поле, символи ховаються крапками через CSS (.is-masked).
       Тоді Google Password Manager та інші менеджери не пропонують і не зберігають пароль.
       Якщо браузер не вміє -webkit-text-security, лишається звичайне поле пароля. */
    const cssMask = window.CSS && CSS.supports("-webkit-text-security", "disc");
    $$('input[type="password"]').forEach(input => {
        input.setAttribute("autocomplete", "off");
        input.setAttribute("data-lpignore", "true");
        input.setAttribute("data-1p-ignore", "");
        input.setAttribute("data-bwignore", "");
        if (cssMask) {
            input.type = "text";
            input.classList.add("is-masked");
            input.setAttribute("spellcheck", "false");
            input.setAttribute("autocapitalize", "off");
        }
    });

    /* Показ пароля */
    $$(".eye").forEach(btn => btn.addEventListener("click", () => {
        const input = btn.parentNode.querySelector("input");
        const hidden = cssMask ? input.classList.contains("is-masked") : input.type === "password";
        if (cssMask) input.classList.toggle("is-masked", !hidden);
        else input.type = hidden ? "text" : "password";
        btn.setAttribute("aria-pressed", String(hidden));
        btn.setAttribute("aria-label", hidden ? "Hide password" : "Show password");
        input.focus();
    }));

    /* Маска телефону. Код країни ставить ../phone-countries.js у input.dataset.dial.
       +1 (США, Канада): (123) 456 - 7890; інші країни: до 12 цифр групами 3 3 2 2 2 */
    const isNanp = input => (input.dataset.dial || "1") === "1";
    $$("input[type=tel]").forEach(input => input.addEventListener("input", () => {
        const nanp = isNanp(input);
        const d = input.value.replace(/\D/g, "").slice(0, nanp ? 10 : 12);
        let v = "";
        if (nanp) {
            if (d.length) v = "(" + d.slice(0, 3);
            if (d.length >= 3) v += ") ";
            if (d.length > 3) v += d.slice(3, 6);
            if (d.length > 6) v += " - " + d.slice(6);
        } else {
            let i = 0;
            const parts = [];
            [3, 3, 2, 2, 2].forEach(n => { if (i < d.length) { parts.push(d.slice(i, i + n)); i += n; } });
            v = parts.join(" ");
        }
        input.value = v;
    }));

    /* Вимоги до пароля */
    const rules = $("#rules");
    const pass = forms.up && $("input[name=password]", forms.up);
    const checks = { num: v => /\d/.test(v), len: v => v.length >= 11 };
    function updateRules() {
        if (!rules) return true;
        let all = true;
        $$(".rule", rules).forEach(li => {
            const ok = checks[li.dataset.rule](pass.value);
            li.classList.toggle("is-ok", ok);
            if (!ok) all = false;
        });
        if (all) rules.classList.remove("is-invalid");
        return all;
    }
    if (pass) pass.addEventListener("input", updateRules);

    /* Перевірка */
    const tests = {
        name: v => v.trim().length >= 2,
        email: v => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim()),
        phone: (v, input) => {
            const len = v.replace(/\D/g, "").length;
            return isNanp(input) ? len === 10 : len >= 6 && len <= 12;
        },
        password: v => v.length > 0
    };
    function check(input) {
        const test = tests[input.name];
        if (!test) return true;
        const ok = test(input.value, input);
        input.closest(".field").classList.toggle("is-invalid", !ok);
        return ok;
    }
    // Тільки власне поле (не пошук у списку країн)
    $$(".field > input").forEach(input => input.addEventListener("input", () => input.closest(".field").classList.remove("is-invalid")));

    const agree = forms.up && $(".agree", forms.up);
    if (agree) $("input", agree).addEventListener("change", () => agree.classList.remove("is-invalid"));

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
            $$(".field > input", form).forEach(input => { if (!check(input) && !first) first = input; });
            const more = !first && extra ? extra() : null;
            if (first || more) {
                (first || more).focus();
                if (first) toast("Please check the highlighted fields");
                else if (!more.dataset.quiet) toast(more.dataset.msg);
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

    if (forms.up) forms.up.addEventListener("submit", submit(forms.up, () => {
        if (!updateRules()) { rules.classList.add("is-invalid"); pass.dataset.msg = "The password doesn’t meet the requirements"; return pass; }
        const box = $("input", agree);
        if (!box.checked) { agree.classList.add("is-invalid"); box.dataset.msg = "Please accept the Terms of Use"; return box; }
        return null;
    }, form => {
        const name = $("input[name=name]", form).value.trim().split(" ")[0];
        finish("Welcome to Velox, " + name + "!", "Your account is ready. We sent a confirmation link to your\u00a0e\u2011mail.");
    }));

    /* Вхід: перша спроба — стан помилки з макета («Incorrect password»),
       після зміни пароля вхід вдається */
    if (forms.in) {
        const err = $("#in-error");
        const pwd = $("input[name=password]", forms.in);
        let rejected = null;
        pwd.addEventListener("input", () => {
            if (pwd.value !== rejected) { err.hidden = true; pwd.closest(".field").classList.remove("is-wrong"); }
        });
        forms.in.addEventListener("submit", submit(forms.in, () => {
            if (rejected === null || pwd.value === rejected) {
                rejected = pwd.value;
                err.hidden = false;
                pwd.closest(".field").classList.add("is-wrong");
                pwd.dataset.quiet = "1"; // повідомлення вже під полем
                return pwd;
            }
            return null;
        }, () => {
            err.hidden = true;
            rejected = null;
            finish("Welcome back!", "You are signed in. Your dashboard is one click away.");
        }));
    }

    /* Лічильники на картці: рахують угору, коли картку видно (у схованому слайді — чекають) */
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    function countUp(el) {
        const to = Number(el.dataset.count);
        const suffix = el.dataset.suffix || "";
        const start = performance.now();
        const dur = 1400;
        // Таймер, а не requestAnimationFrame: у вбудованій рамці кейсу кадри браузер може пригальмовувати
        const timer = setInterval(() => {
            const t = Math.min(1, (performance.now() - start) / dur);
            el.textContent = Math.round(to * (1 - Math.pow(1 - t, 3))) + suffix;
            if (t >= 1) clearInterval(timer);
        }, 30);
    }
    const counters = $$("[data-count]");
    if (counters.length && !reduce && "IntersectionObserver" in window) {
        const io = new IntersectionObserver(entries => entries.forEach(e => {
            if (!e.isIntersecting) return;
            io.unobserve(e.target);
            countUp(e.target);
        }), { threshold: 0.4 });
        counters.forEach(el => io.observe(el));
    }
})();
