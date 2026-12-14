/* ==========================================================
   Сторінка Design side:
   1) бічне меню: відкрите при завантаженні, кнопка хрестик <-> бургер
   2) (Settings — у спільному файлі settings.js)
   3) списки Experience / Education, що розкриваються (незалежно один від одного)
   4) копіювання пошти в Contacts
   Розділи меню (Order service, Portfolio, Products, Legal) — окремі сторінки,
   крапка біля поточної сторінки стоїть у розмітці (клас is-active).
   ========================================================== */

(function () {
    "use strict";

    const body    = document.body;
    const mobile  = window.matchMedia("(max-width: 900px)");

    function t(key, fallback) {
        const i18n = window.SiteI18n;
        return i18n && i18n.t ? i18n.t(key) : fallback;
    }

    /* ---------- 1. Меню ---------- */

    (function initMenu() {
        const toggle = document.getElementById("menu-toggle");
        const menu   = document.getElementById("site-menu");
        if (!toggle || !menu) return;
        const scrollKey = "design-menu-scroll";

        function setOpen(open) {
            body.classList.toggle("menu-open", open);
            toggle.setAttribute("aria-expanded", open ? "true" : "false");
            toggle.setAttribute("aria-label", open ? t("menu.close", "Close menu") : t("menu.open", "Open menu"));
        }

        const savedScroll = sessionStorage.getItem(scrollKey);
        if (savedScroll !== null) {
            menu.scrollTop = Number(savedScroll);
            sessionStorage.removeItem(scrollKey);
        }

        // Стан меню запам'ятовується: якщо відвідувач згорнув його, після оновлення чи переходу
        // воно лишається згорнутим, поки його не відкриють. Без збереженого стану — як раніше:
        // відкрите, а на сторінках проєктів (case-page) закрите. На сторінках проєктів меню завжди закрите.
        const MENU_KEY = "echoji07-menu"; // "open" | "closed"
        let savedMenu = null;
        try { savedMenu = localStorage.getItem(MENU_KEY); } catch (e) { /* приватний режим */ }
        const isCase = body.classList.contains("case-page");
        // Стартовий стан ставимо без анімації, щоб меню не «виїжджало» при кожному завантаженні
        body.classList.add("menu-no-anim");
        setOpen(!isCase && savedMenu !== "closed");
        requestAnimationFrame(() => requestAnimationFrame(() => body.classList.remove("menu-no-anim")));

        // Коли перший блок сторінки прокручено, кнопка переходить ліворуч униз (стилі — .is-floating)
        const firstBlock = document.querySelector("main > :first-child");
        let leaveTimer = null;
        function updateFloating() {
            if (!firstBlock) return;
            if (firstBlock.getBoundingClientRect().bottom <= 0) {
                clearTimeout(leaveTimer);
                leaveTimer = null;
                toggle.classList.add("is-floating");
                toggle.classList.remove("is-leaving");
            } else if (toggle.classList.contains("is-floating") && !leaveTimer) {
                // Спершу плавно ховаємо, а тоді повертаємо кнопку на місце (500ms = тривалість анімації в CSS)
                toggle.classList.add("is-leaving");
                leaveTimer = setTimeout(() => {
                    // На місце повертаємо миттєво, без «проїзду» збоку
                    toggle.style.transition = "none";
                    toggle.classList.remove("is-floating", "is-leaving");
                    void toggle.offsetWidth;
                    toggle.style.transition = "";
                    leaveTimer = null;
                }, 500);
            }
        }
        window.addEventListener("scroll", updateFloating, { passive: true });
        window.addEventListener("resize", updateFloating);
        updateFloating();

        toggle.addEventListener("click", () => {
            const open = !body.classList.contains("menu-open");
            setOpen(open);
            // Запам'ятовуємо вибір (на мобільному меню — шторка, її стан не зберігаємо)
            if (!mobile.matches) {
                try { localStorage.setItem(MENU_KEY, open ? "open" : "closed"); } catch (e) { /* приватний режим */ }
            }
        });

        // На мобільному меню закриваємо лише при повторному кліку на поточний розділ.
        menu.querySelectorAll(".menu-link").forEach(link => {
            link.addEventListener("click", event => {
                const currentPage = new URL(link.href).pathname === window.location.pathname;
                if (currentPage && mobile.matches) {
                    event.preventDefault();
                    setOpen(false);
                    return;
                }

                sessionStorage.setItem(scrollKey, String(menu.scrollTop));
            });
        });

        // Клік по вільному місцю сайту закриває меню (не обов'язково цілитися в хрестик).
        // Посилання, кнопки, поля, прототипи, Settings і лайтбокс працюють як завжди.
        document.addEventListener("click", e => {
            if (!body.classList.contains("menu-open")) return;
            if (menu.contains(e.target) || toggle.contains(e.target)) return;
            if (e.target.closest("a, button, input, select, textarea, label, iframe, video, [role='button'], .settings, .lb, [class*='lightbox']")) return;
            if (String(window.getSelection())) return;   // виділення тексту не закриває меню
            setOpen(false);
            if (!mobile.matches) {
                try { localStorage.setItem(MENU_KEY, "closed"); } catch (err) { /* приватний режим */ }
            }
        });

        document.addEventListener("keydown", e => {
            if (e.key === "Escape" && mobile.matches && body.classList.contains("menu-open")) {
                setOpen(false);
            }
        });

        // Підпис кнопки оновлюємо при зміні мови
        document.addEventListener("sitelanguagechange", () => {
            setOpen(body.classList.contains("menu-open"));
        });
    })();

    /* ---------- 3. Списки, що розкриваються ---------- */
    // Кожен список розкривається й закривається окремо: відкриття наступного
    // не закриває попередні, тож можна відкрити хоч усі одразу.

    (function initAccordions() {
        // Клік по тексту відкритого пункту теж згортає його
        document.querySelectorAll(".acc-body").forEach(text => {
            text.addEventListener("click", e => {
                // Посилання й кнопки працюють як завжди; виділення тексту не згортає пункт
                if (e.target.closest("a, button, input, select, textarea, label")) return;
                if (String(window.getSelection())) return;
                const item = text.closest(".acc-item");
                const head = item && item.querySelector(".acc-head");
                if (!head || head.getAttribute("aria-expanded") !== "true") return;
                head.click();
                // Якщо заголовок лишився вище екрана — повертаємось до нього
                if (head.getBoundingClientRect().top < 0) head.scrollIntoView({ block: "start" });
            });
        });

        document.querySelectorAll(".acc-head").forEach(head => {
            head.addEventListener("click", () => {
                const open = head.getAttribute("aria-expanded") !== "true";
                head.setAttribute("aria-expanded", open ? "true" : "false");
                const item = head.closest(".acc-item");
                if (item) item.classList.toggle("is-open", open);
            });
        });
    })();

    /* ---------- 4. Пошта: копіювання ---------- */

    (function initEmail() {
        async function copyText(text) {
            if (navigator.clipboard && window.isSecureContext) {
                try {
                    await navigator.clipboard.writeText(text);
                    return true;
                } catch (e) { /* пробуємо запасний спосіб */ }
            }
            const area = document.createElement("textarea");
            area.value = text;
            area.setAttribute("readonly", "");
            area.style.position = "fixed";
            area.style.opacity = "0";
            document.body.appendChild(area);
            area.select();
            let ok = false;
            try { ok = document.execCommand("copy"); } catch (e) { ok = false; }
            area.remove();
            return ok;
        }

        document.querySelectorAll(".email").forEach(box => {
            const link = box.querySelector(".email-link");
            const btn = box.querySelector(".copy-btn");
            const status = box.querySelector("[aria-live='polite']");
            if (!link || !btn) return;

            const label = btn.querySelector("span");
            if (!label) return;
            let timer = null;

            // Адреса береться з тексту посилання — змінювати її потрібно лише в одному місці
            const address = () => link.textContent.trim();
            link.href = "mailto:" + address();

            btn.addEventListener("click", async () => {
                const ok = await copyText(address());
                const message = t(ok ? "contacts.copied" : "contacts.failed", ok ? "Copied" : "Copy failed");
                label.textContent = message;
                btn.classList.toggle("is-copied", ok);
                if (status) status.textContent = message;

                clearTimeout(timer);
                timer = setTimeout(() => {
                    label.textContent = t("contacts.copy", "Copy");
                    btn.classList.remove("is-copied");
                    if (status) status.textContent = "";
                }, 1800);
            });
        });
    })();
})();
