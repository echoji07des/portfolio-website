/* ==========================================================
   Velox — вибір країни в полі телефону (спільний для десктопу й мобілки).
   Прапор + код країни відкривають список з пошуком.
   Доступні всі країни, крім росії та білорусі.
   Прапори — SVG з flagcdn.com (емодзі-прапорів Windows не показує).
   Маску й перевірку номера робить main.js за input.dataset.dial.
   ========================================================== */

(function () {
    "use strict";

    // Код ISO + телефонний код. RU і BY навмисно відсутні.
    const DATA = "AF93 AX358 AL355 DZ213 AS1684 AD376 AO244 AI1264 AG1268 AR54 AM374 AW297 AU61 AT43 AZ994 " +
        "BS1242 BH973 BD880 BB1246 BE32 BZ501 BJ229 BM1441 BT975 BO591 BQ599 BA387 BW267 BR55 IO246 VG1284 " +
        "BN673 BG359 BF226 BI257 KH855 CM237 CA1 CV238 KY1345 CF236 TD235 CL56 CN86 CX61 CC61 CO57 KM269 CG242 " +
        "CD243 CK682 CR506 CI225 HR385 CU53 CW599 CY357 CZ420 DK45 DJ253 DM1767 DO1809 EC593 EG20 SV503 GQ240 " +
        "ER291 EE372 SZ268 ET251 FK500 FO298 FJ679 FI358 FR33 GF594 PF689 GA241 GM220 GE995 DE49 GH233 GI350 " +
        "GR30 GL299 GD1473 GP590 GU1671 GT502 GG44 GN224 GW245 GY592 HT509 HN504 HK852 HU36 IS354 IN91 ID62 " +
        "IR98 IQ964 IE353 IM44 IL972 IT39 JM1876 JP81 JE44 JO962 KZ7 KE254 KI686 XK383 KW965 KG996 LA856 LV371 " +
        "LB961 LS266 LR231 LY218 LI423 LT370 LU352 MO853 MG261 MW265 MY60 MV960 ML223 MT356 MH692 MQ596 MR222 " +
        "MU230 YT262 MX52 FM691 MD373 MC377 MN976 ME382 MS1664 MA212 MZ258 MM95 NA264 NR674 NP977 NL31 NC687 " +
        "NZ64 NI505 NE227 NG234 NU683 NF672 KP850 MK389 MP1670 NO47 OM968 PK92 PW680 PS970 PA507 PG675 PY595 " +
        "PE51 PH63 PL48 PT351 PR1787 QA974 RE262 RO40 RW250 BL590 SH290 KN1869 LC1758 MF590 PM508 VC1784 WS685 " +
        "SM378 ST239 SA966 SN221 RS381 SC248 SL232 SG65 SX1721 SK421 SI386 SB677 SO252 ZA27 KR82 SS211 ES34 " +
        "LK94 SD249 SR597 SJ47 SE46 CH41 SY963 TW886 TJ992 TZ255 TH66 TL670 TG228 TK690 TO676 TT1868 TN216 TR90 " +
        "TM993 TC1649 TV688 UG256 UA380 AE971 GB44 US1 UY598 UZ998 VU678 VA39 VE58 VN84 VI1340 WF681 EH212 " +
        "YE967 ZM260 ZW263";
    const DEFAULT = "US";
    const EXCLUDED = ["RU", "BY"]; // цих країн немає у списку

    let names = null;
    try { names = new Intl.DisplayNames(["en"], { type: "region" }); } catch (e) { /* старий браузер */ }

    const COUNTRIES = DATA.split(" ")
        .map(s => ({ code: s.slice(0, 2), dial: s.slice(2) }))
        .filter(c => !EXCLUDED.includes(c.code))
        .map(c => ({ ...c, name: (names && names.of(c.code)) || c.code }))
        .sort((a, b) => a.name.localeCompare(b.name, "en"));

    const flagSrc = code => "https://flagcdn.com/" + code.toLowerCase() + ".svg";

    function flagImg(code) {
        const img = document.createElement("img");
        img.className = "flag";
        img.src = flagSrc(code);
        img.alt = "";
        img.width = 22;
        img.height = 16;
        img.loading = "lazy";
        img.decoding = "async";
        return img;
    }

    document.querySelectorAll(".field--phone").forEach(setup);

    function setup(label) {
        const input = label.querySelector('input[type="tel"]');
        const old = label.querySelector(".phone-code");
        if (!input || !old) return;

        // label → div: інакше клік у будь-якому місці поля «натискав» би кнопку вибору країни
        const field = document.createElement("div");
        field.className = label.className;
        while (label.firstChild) field.appendChild(label.firstChild);
        label.replaceWith(field);

        const btn = document.createElement("button");
        btn.type = "button";
        btn.className = "phone-code";
        btn.setAttribute("aria-haspopup", "listbox");
        btn.setAttribute("aria-expanded", "false");
        const btnFlag = flagImg(DEFAULT);
        btnFlag.loading = "eager";
        const dial = document.createElement("span");
        dial.className = "phone-dial";
        const caret = old.querySelector(".caret");
        btn.append(btnFlag, dial);
        if (caret) btn.append(caret);
        old.replaceWith(btn);

        const menu = document.createElement("div");
        menu.className = "phone-menu";
        menu.hidden = true;
        const search = document.createElement("input");
        search.type = "text";
        search.className = "phone-search";
        search.placeholder = "Search country or code";
        search.autocomplete = "off";
        search.setAttribute("aria-label", "Search country");
        const list = document.createElement("ul");
        list.className = "phone-list";
        list.setAttribute("role", "listbox");
        list.setAttribute("aria-label", "Country");
        menu.append(search, list);
        field.append(menu);

        let current = COUNTRIES.find(c => c.code === DEFAULT);
        let shown = [];
        let active = -1;

        function choose(country, focusInput) {
            current = country;
            btnFlag.src = flagSrc(country.code);
            dial.textContent = "+" + country.dial;
            btn.setAttribute("aria-label", "Country code: " + country.name + " +" + country.dial);
            input.dataset.dial = country.dial;
            input.placeholder = country.dial === "1" ? "(_ _ _) _ _ _ - _ _ _ _" : "Phone number";
            // Переформатувати вже введений номер під маску нової країни (робить main.js)
            if (input.value) input.dispatchEvent(new Event("input", { bubbles: true }));
            close();
            if (focusInput) input.focus({ preventScroll: true });
        }

        function render() {
            const q = search.value.trim().toLowerCase().replace(/^\+/, "");
            shown = COUNTRIES.filter(c => !q || c.name.toLowerCase().includes(q) || c.code.toLowerCase() === q || c.dial.startsWith(q));
            list.replaceChildren(...shown.map((c, i) => {
                const li = document.createElement("li");
                li.className = "phone-option";
                li.setAttribute("role", "option");
                li.setAttribute("aria-selected", String(c === current));
                li.dataset.index = i;
                const name = document.createElement("span");
                name.className = "phone-option-name";
                name.textContent = c.name;
                const code = document.createElement("span");
                code.className = "phone-option-dial";
                code.textContent = "+" + c.dial;
                li.append(flagImg(c.code), name, code);
                return li;
            }));
            if (!shown.length) {
                const empty = document.createElement("li");
                empty.className = "phone-empty";
                empty.textContent = "No countries found";
                list.append(empty);
            }
            setActive(q ? 0 : shown.indexOf(current));
        }

        function setActive(i) {
            const items = list.querySelectorAll(".phone-option");
            items.forEach(el => el.classList.remove("is-active"));
            active = Math.max(-1, Math.min(i, items.length - 1));
            if (active >= 0) {
                items[active].classList.add("is-active");
                items[active].scrollIntoView({ block: "nearest" });
            }
        }

        function open() {
            menu.hidden = false;
            field.classList.add("is-open");
            btn.setAttribute("aria-expanded", "true");
            search.value = "";
            render();
            search.focus({ preventScroll: true });
        }

        function close() {
            if (menu.hidden) return;
            menu.hidden = true;
            field.classList.remove("is-open");
            btn.setAttribute("aria-expanded", "false");
        }

        btn.addEventListener("click", () => (menu.hidden ? open() : close()));
        search.addEventListener("input", render);
        search.addEventListener("keydown", e => {
            if (e.key === "ArrowDown") { e.preventDefault(); setActive(active + 1); }
            else if (e.key === "ArrowUp") { e.preventDefault(); setActive(active - 1); }
            else if (e.key === "Enter") { e.preventDefault(); if (shown[active]) choose(shown[active], true); }
            else if (e.key === "Escape") { e.preventDefault(); close(); btn.focus(); }
        });
        list.addEventListener("click", e => {
            const li = e.target.closest(".phone-option");
            if (li) choose(shown[Number(li.dataset.index)], true);
        });
        document.addEventListener("click", e => { if (!field.contains(e.target)) close(); });

        choose(current, false);
    }
})();
