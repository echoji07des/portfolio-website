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

    // Рік у рядку внизу сторінки — завжди поточний
    document.querySelectorAll("[data-year]").forEach(node => { node.textContent = new Date().getFullYear(); });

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
        const dock = initDock(toggle, menu);

        function setOpen(open, settings) {
            body.classList.toggle("menu-open", open);
            dock.setSettings(open && !!settings);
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
        setOpen(!mobile.matches && !isCase && savedMenu !== "closed");   // на телефоні меню спершу закрите
        requestAnimationFrame(() => requestAnimationFrame(() => body.classList.remove("menu-no-anim")));

        // Коли перший блок сторінки прокручено, кнопка переходить ліворуч униз (стилі — .is-floating)
        const firstBlock = document.querySelector("main > :first-child");
        let leaveTimer = null;
        function updateFloating() {
            if (!firstBlock) return;
            if (mobile.matches) {   // на телефоні бургер стоїть у нижній таблетці
                toggle.classList.remove("is-floating", "is-leaving");
                return;
            }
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
            // На телефоні з відкритих налаштувань бургер перемикає картку на меню
            const open = !body.classList.contains("menu-open") || body.classList.contains("dock-settings");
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
            if (menu.contains(e.target) || toggle.contains(e.target) || dock.el.contains(e.target)) return;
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
            setOpen(body.classList.contains("menu-open"), body.classList.contains("dock-settings"));
            dock.label();
        });

        // Таблетка: шестерня, слово Settings у картці та кнопка «згорнути»
        dock.gear.addEventListener("click", () => {
            setOpen(!body.classList.contains("dock-settings"), true);
        });
        dock.fold.addEventListener("click", () => {
            setOpen(false);
            dock.setFolded(!body.classList.contains("dock-folded"));
        });
        mobile.addEventListener("change", () => {
            setOpen(false);
            dock.place();
            updateFloating();
        });
    })();

    /* ---------- 1а. Телефон: таблетка внизу замість шапки ----------
       Зліва направо: на головну (стрілка в кружечку), налаштування, меню; поруч — згорнути.
       Бургер, EN/UA і тумблери — ті самі елементи, що й на комп'ютері:
       на вузькому екрані вони переїжджають у таблетку й картку меню, на широкому — повертаються в шапку. */

    function initDock(toggle, menu) {
        const FOLD_KEY = "echoji07-dock"; // "folded" | "full"
        const home = document.querySelector(".topbar .pill");
        const nav = menu.querySelector(".menu-nav");

        const el = document.createElement("div");
        el.className = "dock";
        el.innerHTML =
            '<div class="dock-bar" id="dock-bar">' +
                '<a class="dock-btn dock-home"><svg class="icon icon-back" aria-hidden="true"><use href="#i-arrow-right"/></svg></a>' +
                '<button type="button" class="dock-btn dock-gear" aria-controls="site-menu"><svg class="icon" viewBox="-1.5 -1.5 19 19" fill="currentColor" aria-hidden="true"><path d="M8 4.754a3.246 3.246 0 1 0 0 6.492 3.246 3.246 0 0 0 0-6.492M5.754 8a2.246 2.246 0 1 1 4.492 0 2.246 2.246 0 0 1-4.492 0"/><path d="M9.796 1.343c-.527-1.79-3.065-1.79-3.592 0l-.094.319a.873.873 0 0 1-1.255.52l-.292-.16c-1.64-.892-3.433.902-2.54 2.541l.159.292a.873.873 0 0 1-.52 1.255l-.319.094c-1.79.527-1.79 3.065 0 3.592l.319.094a.873.873 0 0 1 .52 1.255l-.16.292c-.892 1.64.901 3.434 2.541 2.54l.292-.159a.873.873 0 0 1 1.255.52l.094.319c.527 1.79 3.065 1.79 3.592 0l.094-.319a.873.873 0 0 1 1.255-.52l.292.16c1.64.893 3.434-.902 2.54-2.541l-.159-.292a.873.873 0 0 1 .52-1.255l.319-.094c1.79-.527 1.79-3.065 0-3.592l-.319-.094a.873.873 0 0 1-.52-1.255l.16-.292c.893-1.64-.902-3.433-2.541-2.54l-.292.159a.873.873 0 0 1-1.255-.52zm-2.633.283c.246-.835 1.428-.835 1.674 0l.094.319a1.873 1.873 0 0 0 2.693 1.115l.291-.16c.764-.415 1.6.42 1.184 1.185l-.159.292a1.873 1.873 0 0 0 1.116 2.692l.318.094c.835.246.835 1.428 0 1.674l-.319.094a1.873 1.873 0 0 0-1.115 2.693l.16.291c.415.764-.42 1.6-1.185 1.184l-.291-.159a1.873 1.873 0 0 0-2.693 1.116l-.094.318c-.246.835-1.428.835-1.674 0l-.094-.319a1.873 1.873 0 0 0-2.692-1.115l-.292.16c-.764.415-1.6-.42-1.184-1.185l.159-.291A1.873 1.873 0 0 0 1.945 8.93l-.319-.094c-.835-.246-.835-1.428 0-1.674l.319-.094A1.873 1.873 0 0 0 3.06 4.377l-.16-.292c-.415-.764.42-1.6 1.185-1.184l.292.159a1.873 1.873 0 0 0 2.692-1.115z"/></svg></button>' +
            '</div>' +
            '<button type="button" class="dock-btn dock-fold" aria-controls="dock-bar"><svg class="icon" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.5" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M6 9.5l6 6 6-6"/></svg></button>';
        const bar = el.querySelector(".dock-bar");
        const gear = el.querySelector(".dock-gear");
        const fold = el.querySelector(".dock-fold");
        const homeLink = el.querySelector(".dock-home");
        homeLink.href = home ? home.getAttribute("href") : "index.html";

        // Картка налаштувань, верхній рядок: Settings ліворуч, мова праворуч
        const head = document.createElement("div");
        head.className = "dock-head";
        head.innerHTML = '<span class="dock-title" data-i18n="settings.title"></span>';

        // Картка меню, нижній рядок: нік ліворуч, Art Side / Design Side праворуч
        const foot = document.createElement("div");
        foot.className = "dock-foot";

        // Порядок розділів на телефоні: що потрібніше замовнику, то нижче, ближче до пальця.
        // На комп'ютері порядок лишається як у розмітці.
        const THUMB_ORDER = ["legal.html", "design.html", "products.html", "portfolio.html", "order.html"];
        const THUMB_ORDER_ART = ["legal-art.html", "about.html", "art.html", "gallery.html", "shop.html"];
        const links = nav ? Array.from(nav.children) : [];
        const order = body.classList.contains("art-page") ? THUMB_ORDER_ART : THUMB_ORDER;
        const rank = link => order.indexOf((link.getAttribute("href") || "").split(/[?#]/)[0]);
        const thumbLinks = links.slice().sort((a, b) => rank(a) - rank(b));

        // Що переїжджає і куди; комент-мітка тримає старе місце в розмітці
        const moves = [
            [toggle, () => bar.append(toggle)],
            [menu.querySelector(".menu-handle"), node => foot.append(node)],
            [menu.querySelector(".menu-art"), node => foot.append(node)],
            [document.querySelector(".topbar .lang"), node => head.append(node)],
            [document.querySelector(".settings-panel"), node => head.after(node)]
        ].filter(m => m[0]).map(([node, go]) => {
            const mark = document.createComment("dock");
            node.before(mark);
            return { node, go, mark };
        });

        function place() {
            const on = mobile.matches;
            if (on) {
                menu.prepend(head);
                menu.append(foot);
                if (nav) nav.append(...thumbLinks);
                menu.after(el);
                moves.forEach(m => m.go(m.node));
            } else {
                moves.forEach(m => m.mark.after(m.node));
                if (nav) nav.append(...links);
                head.remove();
                foot.remove();
                el.remove();
            }
            body.classList.toggle("has-dock", on);
        }

        function label() {
            const folded = body.classList.contains("dock-folded");
            homeLink.setAttribute("aria-label", t("nav.home", "Home Page"));
            gear.setAttribute("aria-label", t("settings.title", "Settings"));
            head.firstChild.textContent = t("settings.title", "Settings");
            fold.setAttribute("aria-label", folded ? t("dock.show", "Show bar") : t("dock.hide", "Hide bar"));
            fold.setAttribute("aria-expanded", folded ? "false" : "true");
        }

        function setFolded(folded, silent) {
            body.classList.toggle("dock-folded", folded);
            label();
            if (silent) return;
            try { localStorage.setItem(FOLD_KEY, folded ? "folded" : "full"); } catch (e) { /* приватний режим */ }
        }

        function setSettings(on) {
            body.classList.toggle("dock-settings", on && mobile.matches);
            gear.setAttribute("aria-expanded", on ? "true" : "false");
        }

        let saved = null;
        try { saved = localStorage.getItem(FOLD_KEY); } catch (e) { /* приватний режим */ }
        place();
        setFolded(saved === "folded", true);

        return { el, gear, fold, place, label, setFolded, setSettings };
    }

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
