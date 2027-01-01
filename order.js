/* ==========================================================
   Сторінка Order Service:
   1) спадний список «Бажаний спосіб зв’язку»
   2) поле «Description of Task» росте разом з текстом
   3) перевірка контактної форми та відправлення
   Меню, Settings і список послуг, що розкривається, — у design.js / settings.js.

   Відправлення:
   - дані йдуть через fetch на data-endpoint (сервіс Web3Forms, ключ форми — data-key);
   - якщо не вийшло, form-help.js показує кнопки «Написати листом» і «Написати в Telegram».
   ========================================================== */

(function () {
    "use strict";

    const form = document.getElementById("order-form");
    if (!form) return;

    const nameEl    = document.getElementById("order-name");
    const emailEl   = document.getElementById("order-email");
    const taskEl    = document.getElementById("order-task");
    const consentEl = document.getElementById("order-consent");
    const submitBtn = document.getElementById("order-submit");
    const statusEl  = document.getElementById("order-status");

    const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/;

    function t(key) {
        const i18n = window.SiteI18n;
        return i18n && i18n.t ? i18n.t(key) : key;
    }

    /* ---------- 2. Поле опису росте разом з текстом ---------- */

    function autosize() {
        taskEl.style.height = "auto";
        taskEl.style.height = (taskEl.scrollHeight + 1) + "px";   // +1 — нижня лінія
    }

    taskEl.addEventListener("input", autosize);
    window.addEventListener("resize", autosize);

    /* ---------- 2б. Бажане місце переписки (спадний список) ---------- */

    const selectWrap    = document.getElementById("order-select");
    const selectToggle  = document.getElementById("order-contact");
    const selectLabel   = document.getElementById("order-contact-label");
    const selectMenu    = document.getElementById("order-contact-menu");
    const contactInput  = document.getElementById("order-contact-value");
    const selectOptions = Array.from(selectMenu.querySelectorAll(".portfolio-type-option"));

    let contactKey = "";

    // Підпис на кнопці: поки нічого не обрано — підказка (32%), після вибору — обраний пункт (100%)
    function paintSelect() {
        const opt = selectOptions.find(o => o.dataset.value === contactKey);
        const hint = t("order.form.contact");
        const text = opt ? opt.querySelector("span").textContent : hint;
        selectLabel.textContent = text;
        selectToggle.classList.toggle("has-value", !!opt);
        selectToggle.setAttribute("aria-label", opt ? hint + " " + text : hint);
        contactInput.value = contactKey;
        selectOptions.forEach(o => o.setAttribute("aria-selected", String(o === opt)));
    }

    function setSelectOpen(open) {
        selectMenu.hidden = !open;
        selectToggle.setAttribute("aria-expanded", String(open));
    }

    selectToggle.addEventListener("click", () => setSelectOpen(selectMenu.hidden));

    selectToggle.addEventListener("keydown", e => {
        if (e.key !== "ArrowDown") return;
        e.preventDefault();
        setSelectOpen(true);
        (selectOptions.find(o => o.dataset.value === contactKey) || selectOptions[0]).focus();
    });

    selectMenu.addEventListener("keydown", e => {
        const n = selectOptions.length;
        const i = selectOptions.indexOf(document.activeElement);
        if (e.key === "ArrowDown") { e.preventDefault(); selectOptions[(i + 1) % n].focus(); }
        if (e.key === "ArrowUp")   { e.preventDefault(); selectOptions[(i - 1 + n) % n].focus(); }
    });

    selectOptions.forEach(opt => {
        opt.addEventListener("click", () => {
            contactKey = opt.dataset.value;
            paintSelect();
            setSelectOpen(false);
            setInvalid(selectToggle, false);
            selectToggle.focus();
        });
    });

    // Клік у будь-яке інше місце або Esc закривають список
    document.addEventListener("click", e => {
        if (!selectWrap.contains(e.target)) setSelectOpen(false);
    });

    document.addEventListener("keydown", e => {
        if (e.key === "Escape" && !selectMenu.hidden) {
            setSelectOpen(false);
            selectToggle.focus();
        }
    });

    document.addEventListener("sitelanguagechange", paintSelect);
    paintSelect();

    /* ---------- 3. Перевірка і відправлення ---------- */

    let statusKey = "";
    let statusError = false;

    function setStatus(key, isError) {
        statusKey = key || "";
        statusError = !!isError;
        statusEl.textContent = statusKey ? t(statusKey) : "";
        statusEl.classList.toggle("is-error", statusError);
    }

    // Повідомлення перекладається разом із сайтом
    document.addEventListener("sitelanguagechange", () => {
        if (statusKey) setStatus(statusKey, statusError);
    });

    function setInvalid(el, bad) {
        const target = el === consentEl ? el.closest(".order-check") : el;
        if (target) target.classList.toggle("is-invalid", bad);
        if (bad) el.setAttribute("aria-invalid", "true");
        else el.removeAttribute("aria-invalid");
    }

    [nameEl, emailEl, taskEl, consentEl].forEach(el => {
        el.addEventListener(el === consentEl ? "change" : "input", () => setInvalid(el, false));
    });

    function validate() {
        const name  = nameEl.value.trim();
        const email = emailEl.value.trim();
        const task  = taskEl.value.trim();

        const missing = {
            name:    name.length < 2,
            email:   email.length === 0,
            task:    task.length === 0,
            contact: !contactKey,
            consent: !consentEl.checked
        };
        const badEmail = !missing.email && !EMAIL_RE.test(email);

        setInvalid(nameEl, missing.name);
        setInvalid(emailEl, missing.email || badEmail);
        setInvalid(selectToggle, missing.contact);
        setInvalid(taskEl, missing.task);
        setInvalid(consentEl, missing.consent);

        let key = "";
        if (missing.name || missing.email || missing.task || missing.contact || missing.consent) key = "order.status.required";
        else if (badEmail) key = "order.status.email";

        if (!key) return true;

        // Підказки під кнопкою немає: незаповнені поля просто підсвічуються лінією
        setStatus("");
        const firstBad = [nameEl, emailEl, selectToggle, taskEl, consentEl].find(el => el.getAttribute("aria-invalid") === "true");
        if (firstBad) firstBad.focus();
        return false;
    }

    function resetForm() {
        form.reset();
        contactKey = "";
        paintSelect();
        autosize();
    }

    form.addEventListener("submit", async e => {
        e.preventDefault();
        if (!validate()) return;

        // Пастка для ботів заповнена — нічого не відправляємо
        const honey = document.getElementById("order-honey");
        if (honey && honey.value) return;

        const data = {
            name:  nameEl.value.trim(),
            email: emailEl.value.trim(),
            contact: (selectOptions.find(o => o.dataset.value === contactKey) || {}).dataset.label,
            task:  taskEl.value.trim()
        };

        // Готовий текст для листа чи Telegram, якщо форма не спрацює
        const letter = {
            subject: "Order service — " + data.name,
            lines: ["Name: " + data.name, "E-mail: " + data.email, "Preferred way to contact: " + data.contact,
                "", data.task]
        };
        window.FormHelp.hide();

        const endpoint = form.dataset.endpoint;

        if (endpoint) {
            submitBtn.disabled = true;
            try {
                const payload = new FormData();
                Object.entries({
                    access_key: form.dataset.key,
                    subject: letter.subject,
                    from_name: "echoji07des — сайт",
                    ...data
                }).forEach(([name, value]) => payload.append(name, value));
                const res = await fetch(endpoint, {
                    method: "POST",
                    headers: { "Accept": "application/json" },
                    body: payload,
                    signal: AbortSignal.timeout(30000)   // довше 30 с не чекаємо
                });
                if (!res.ok) throw new Error("HTTP " + res.status);
                const result = await res.json();
                if (result.success === false || result.success === "false") {
                    throw new Error(result.message || "Web3Forms rejected the submission");
                }
                resetForm();
                setStatus("order.status.sent", false);
            } catch (err) {
                console.warn(err);
                setStatus("order.status.failed", true);
                window.FormHelp.show(form, statusEl, letter);
            } finally {
                submitBtn.disabled = false;
            }
            return;
        }

        // Надсилати нікуди: одразу пропонуємо лист або Telegram
        setStatus("order.status.failed", true);
        window.FormHelp.show(form, statusEl, letter);
    });
})();
