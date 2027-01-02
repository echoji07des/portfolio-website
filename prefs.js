/* ==========================================================
   Налаштування відвідувача (зберігаються в браузері):
   1) «Зручне читання» — шрифт Andika, більші відступи й тексти, теплий фон (стилі — style.css, підгін під блоки — dyslexia.js)
   2) Light / Dark theme — ставить data-theme="light" або "dark" на <html>.
      Стилі темної теми — у theme.css і case.css:
          html[data-theme="dark"] { ... }
   Підключається в <head>, щоб налаштування застосувалися до першого малювання сторінки.
   ========================================================== */

(function () {
    "use strict";

    var FONT_KEY  = "echoji07-font";    // "accessible" | "default"
    var THEME_KEY = "echoji07-theme";   // "light" | "dark"
    var FONT_URL  = "https://fonts.googleapis.com/css2?family=Andika:wght@400;700&display=swap";
    var root = document.documentElement;

    var BLOCKED_COUNTRIES = ["RU", "BY"];

    function blockCountry() {
        var style = document.createElement("style");
        style.id = "geo-block-style";
        style.textContent =
            "html,body{margin:0!important;min-height:100%!important;overflow:hidden!important}" +
            "body{font-family:Arial,sans-serif!important;background:#120a09!important;color:#fff!important}" +
            "#geo-block-screen{position:fixed!important;inset:0!important;z-index:2147483647!important;" +
            "display:flex!important;align-items:center!important;justify-content:center!important;" +
            "box-sizing:border-box!important;padding:24px!important;background:#120a09!important;text-align:center!important}";
        document.head.appendChild(style);

        function replaceBody() {
            if (!document.body) {
                window.setTimeout(replaceBody, 50);
                return;
            }

            document.body.innerHTML =
                '<main id="geo-block-screen" role="alert" aria-live="assertive">' +
                '<div><h1 style="margin:0 0 12px;font-size:32px">Доступ обмежено</h1>' +
                '<p style="margin:0;font-size:18px;line-height:1.5">Цей сайт недоступний для відвідувачів з Росії та Білорусі.</p></div></main>';
        }

        replaceBody();
    }

    /* ---------- Регіон цін (shop.js) ----------
       "ua" лише коли збігаються дві ознаки: IP з України і український часовий пояс пристрою.
       VPN змінює тільки IP, тому сам по собі українських цін не відкриває.
       "euro" — країна за IP платить у євро. В усіх інших випадках — "world" (долари). */
    var UA_ZONES = ["Europe/Kyiv", "Europe/Kiev", "Europe/Uzhgorod", "Europe/Zaporozhye", "Europe/Simferopol"];

    function isUaZone() {
        try { return UA_ZONES.indexOf(Intl.DateTimeFormat().resolvedOptions().timeZone) !== -1; } catch (e) { return false; }
    }

    // Єврозона (21 країна ЄС) та інші європейські країни, де платять у євро
    var EURO_COUNTRIES = ("AT BE BG CY DE EE ES FI FR GR HR IE IT LT LU LV MT NL PT SI SK " +
        "AD MC ME SM VA XK").split(" ");

    // Чи може відвідувач бути в Україні або єврозоні: лише тоді ціни чекають на відповідь про IP
    function isEuropeZone() {
        try {
            return /^(Europe\/|Atlantic\/(Canary|Madeira|Azores)|Africa\/Ceuta|Asia\/(Nicosia|Famagusta))/
                .test(Intl.DateTimeFormat().resolvedOptions().timeZone);
        } catch (e) { return false; }
    }

    // value: "pending" (чекаємо на відповідь про IP), "ua", "euro" або "world"
    window.SiteRegion = { value: isUaZone() || isEuropeZone() ? "pending" : "world" };

    // country — код країни за IP ("" — невідомо); його бере й форма замовлення в магазині (shop-form.js)
    function setRegion(country) {
        window.SiteRegion.country = country;
        var next = country === "UA" && isUaZone() ? "ua"
            : EURO_COUNTRIES.indexOf(country) !== -1 ? "euro" : "world";
        if (window.SiteRegion.value === next) return;
        window.SiteRegion.value = next;
        document.dispatchEvent(new CustomEvent("siteregionchange"));
    }

    // Відповіді немає довше 3 с — показуємо долари; якщо вона прийде пізніше, ціни оновляться
    window.setTimeout(function () {
        if (window.SiteRegion.value === "pending") setRegion("");
    }, 3000);

    function checkCountry() {
        var controller = typeof AbortController === "function" ? new AbortController() : null;
        var timeout = null;

        if (controller) {
            timeout = window.setTimeout(function () { controller.abort(); }, 6000);
        }

        fetch("https://api.country.is/", {
            method: "GET",
            credentials: "omit",
            cache: "no-store",
            signal: controller ? controller.signal : undefined
        }).then(function (response) {
            if (!response.ok) throw new Error("Geolocation lookup failed");
            return response.json();
        }).then(function (data) {
            var country = String(data.country || "").toUpperCase();
            setRegion(country);
            if (BLOCKED_COUNTRIES.indexOf(country) !== -1) {
                blockCountry();
            }
        }).catch(function () {
            // Fail open if the geolocation service is unavailable.
            setRegion("");
        }).finally(function () {
            if (timeout) window.clearTimeout(timeout);
        });
    }

    function read(key) {
        try { return localStorage.getItem(key); } catch (e) { return null; }
    }

    function write(key, value) {
        try { localStorage.setItem(key, value); } catch (e) { /* приватний режим */ }
    }

    // Шрифт підвантажується лише тоді, коли його вмикають (решті відвідувачів він не потрібен)
    function loadFontOnce() {
        if (document.getElementById("a11y-font-css")) return;
        var link = document.createElement("link");
        link.id = "a11y-font-css";
        link.rel = "stylesheet";
        link.href = FONT_URL;
        // Скрипт підгону міряє текст вже готовим шрифтом, тому чекаємо на стилі (або помилку — тоді з Verdana)
        link.onload = link.onerror = function () {
            var script = document.createElement("script");
            script.src = "dyslexia.js?v=0236";
            document.head.appendChild(script);
        };
        document.head.appendChild(link);
    }

    function applyFont(on) {
        root.classList.toggle("font-accessible", on);
        if (on) loadFontOnce();
        if (window.SiteDyslexia) window.SiteDyslexia[on ? "fit" : "clear"]();
    }

    function applyTheme(theme) {
        root.setAttribute("data-theme", theme);
    }

    window.SitePrefs = {
        isAccessibleFont: function () {
            return root.classList.contains("font-accessible");
        },
        setAccessibleFont: function (on) {
            applyFont(!!on);
            write(FONT_KEY, on ? "accessible" : "default");
        },
        getTheme: function () {
            return root.getAttribute("data-theme") === "dark" ? "dark" : "light";
        },
        setTheme: function (theme) {
            var next = theme === "dark" ? "dark" : "light";
            applyTheme(next);
            write(THEME_KEY, next);
        }
    };

    applyFont(read(FONT_KEY) === "accessible");
    applyTheme(read(THEME_KEY) === "dark" ? "dark" : "light");

    var idle = window.requestIdleCallback || function (callback) { window.setTimeout(callback, 1); };
    idle(checkCountry);
})();

(function () {
    var script = document.createElement("script");
    script.src = "performance.js?v=0101";
    script.defer = true;
    document.head.appendChild(script);
})();
