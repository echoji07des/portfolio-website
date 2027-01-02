/* ==========================================================
   Меню Settings (головна сторінка і Design side):
   - на комп'ютері меню з'являється при наведенні (чистий CSS) і при фокусі з клавіатури;
   - на сенсорних екранах, де наведення немає, воно відкривається дотиком;
   - тумблери «Accessible Font» і «Light / Dark theme» працюють через prefs.js.
   - «?» праворуч у рядках показує підказку (тексти — settings.*.hint у site.js): наведення, фокус або дотик.
   ========================================================== */

(function () {
    "use strict";

    const box = document.getElementById("settings");
    const btn = document.getElementById("settings-btn");
    if (!box || !btn) return;

    const canHover = window.matchMedia("(hover: hover)");

    function setOpen(open) {
        box.classList.toggle("is-open", open);
        btn.setAttribute("aria-expanded", open ? "true" : "false");
    }

    btn.addEventListener("click", () => {
        if (canHover.matches) return;
        setOpen(!box.classList.contains("is-open"));
    });

    document.addEventListener("click", e => {
        if (!box.contains(e.target)) setOpen(false);
    });

    document.addEventListener("keydown", e => {
        if (e.key === "Escape" && box.classList.contains("is-open")) {
            setOpen(false);
            btn.focus();
        }
    });

    // Підказка «?»: одна на сторінку, стоїть біля кнопки й не виходить за край екрана
    const tip = document.createElement("div");
    tip.className = "hint-tip";
    tip.hidden = true;
    tip.setAttribute("aria-hidden", "true");   // програма читання з екрана бере текст із aria-label кнопки
    document.body.append(tip);
    let hinted = null;

    function showTip(hint) {
        hinted = hint;
        tip.hidden = !hint;
        if (!hint) return;
        tip.textContent = hint.getAttribute("aria-label");
        const at = hint.getBoundingClientRect();
        const left = Math.min(at.right + 12 - tip.offsetWidth, window.innerWidth - tip.offsetWidth - 16);
        const below = at.bottom + 12 + tip.offsetHeight < window.innerHeight - 8;
        tip.style.left = Math.max(16, left) + "px";
        tip.style.top = (below ? at.bottom + 12 : at.top - 12 - tip.offsetHeight) + "px";
    }

    box.querySelectorAll(".hint-btn").forEach(hint => {
        hint.addEventListener("mouseenter", () => { if (canHover.matches) showTip(hint); });
        hint.addEventListener("mouseleave", () => { if (canHover.matches) showTip(null); });
        hint.addEventListener("focus", () => { if (hint.matches(":focus-visible")) showTip(hint); });
        hint.addEventListener("blur", () => showTip(null));
        hint.addEventListener("click", () => showTip(hinted === hint && !canHover.matches ? null : hint));
    });
    document.addEventListener("click", e => { if (!e.target.closest(".hint-btn")) showTip(null); });
    document.addEventListener("keydown", e => { if (e.key === "Escape") showTip(null); });
    window.addEventListener("scroll", () => showTip(null), { passive: true });

    // Тумблери
    const prefs = window.SitePrefs;
    if (!prefs) return;

    function bindSwitch(id, getState, setState) {
        const el = document.getElementById(id);
        if (!el) return;
        const paint = () => el.setAttribute("aria-checked", getState() ? "true" : "false");
        paint();
        el.addEventListener("click", () => {
            setState(!getState());
            paint();
        });
    }

    bindSwitch("switch-font",
        () => prefs.isAccessibleFont(),
        on => prefs.setAccessibleFont(on));

    bindSwitch("switch-theme",
        () => prefs.getTheme() === "dark",
        on => prefs.setTheme(on ? "dark" : "light"));
})();
