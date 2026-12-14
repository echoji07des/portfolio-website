/* ==========================================================
   Налаштування відвідувача (зберігаються в браузері):
   1) Accessible font — увесь сайт переходить на Atkinson Hyperlegible
   2) Light / Dark theme — ставить data-theme="light" або "dark" на <html>.
      Стилів темної теми поки немає — їх додасть власниця сайту:
          html[data-theme="dark"] { ... }
   Підключається в <head>, щоб налаштування застосувалися до першого малювання сторінки.
   ========================================================== */

(function () {
    "use strict";

    var FONT_KEY  = "echoji07-font";    // "accessible" | "default"
    var THEME_KEY = "echoji07-theme";   // "light" | "dark"
    var FONT_URL  = "https://fonts.googleapis.com/css2?family=Atkinson+Hyperlegible:wght@400;700&display=swap";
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
            if (BLOCKED_COUNTRIES.indexOf(String(data.country || "").toUpperCase()) !== -1) {
                blockCountry();
            }
        }).catch(function () {
            // Fail open if the geolocation service is unavailable.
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
        document.head.appendChild(link);
    }

    function applyFont(on) {
        root.classList.toggle("font-accessible", on);
        if (on) loadFontOnce();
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
    checkCountry();
})();
