/* ==========================================================
   Карта континенту (art.html → Locations). Дані — locations-data.js.

   Три стани:
     континент — уся карта, праворуч опис і довільні локації;
     зона      — клік по вільному місцю Хейви чи Гір: карта наближається, з'являються межі, праворуч опис зони;
     район     — ще один клік усередині Хейви: район підсвічується, праворуч короткий опис саме про нього;
     точка     — клік по точці: над нею картка персонажа з табличкою, праворуч унизу арти цього місця;
     рейки     — клік по залізниці: видно весь маршрут, під ним картка Гагана з описом рейсу.
   Назад: кнопка над заголовком, клік повз зони або Escape.
   Вимірювання: кнопка з лінійкою в панелі масштабу, далі два натискання на карту; ще раз кнопка або Escape — вийти.
   Масштаб: кнопки + і −, Ctrl + коліщатко, щипок; просто коліщатко — після кліку по карті, інакше гортається сторінка.
   ========================================================== */

(function () {
    "use strict";

    const root = document.getElementById("atlas");
    const data = window.ATLAS;
    if (!root || !data) return;

    const W = 440, H = 330, PER_PAGE = 4;
    const CARD_Y = 0.42, PIN_LOW = 0.88;   // центр картки — на рівні очей, трохи вище середини карти; нижче PIN_LOW точка під нею не опускається
    const lang = () => window.SiteI18n && window.SiteI18n.getLang() === "uk" ? "uk" : "en";
    const TEXT = {
        uk: { places: "Запропоновані локації", arts: "Арти", noArts: "Артів із цього місця ще немає.", prev: "Попередні", next: "Наступні", gallery: "Галерея", bio: "Біографія", close: "Закрити", km: "км", zoom: "Масштаб", zoomIn: "Наблизити", zoomOut: "Віддалити", zoomFit: "Повернути 100%", map: "Карта континенту", days: "днів пішки", scale: "Масштаб", measure: "Виміряти відстань", steps: ["Натисніть першу точку", "Тепер натисніть другу", "Натисніть ще раз, щоб виміряти знову"], walk: { one: "день пішки", few: "дні пішки", many: "днів пішки", other: "дня пішки" }, hours: "год пішки", minutes: "хв пішки", n: "Пн", e: "Сх", s: "Пд", w: "Зх" },
        en: { places: "Suggested locations", arts: "Artworks", noArts: "No artworks of this place yet.", prev: "Previous", next: "Next", gallery: "Gallery", bio: "Biography", close: "Close", km: "km", zoom: "Zoom", zoomIn: "Zoom in", zoomOut: "Zoom out", zoomFit: "Back to 100%", map: "Map of the continent", days: "days on foot", scale: "Scale", measure: "Measure distance", steps: ["Click the first point", "Now click the second one", "Click again to measure anew"], walk: { one: "day on foot", other: "days on foot" }, hours: "h on foot", minutes: "min on foot", n: "N", e: "E", s: "S", w: "W" }
    };
    const t = key => TEXT[lang()][key];
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");
    const works = window.GALLERY ? window.GALLERY.works : [];
    const people = window.CHARACTERS || [];

    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    function button(className, text, onClick) {
        const node = el("button", className, text);
        node.type = "button";
        node.addEventListener("click", onClick);
        return node;
    }

    const artsOf = place => place.arts
        .map(name => works.find(work => work.src && work.src.endsWith("/" + name + ".webp")))
        .filter(Boolean);

    /* ---------- Стан ---------- */

    const state = { region: null, district: null, place: null, person: 0, page: 0 };

    // Порядок локацій на континенті щоразу інший
    const shuffled = data.places.slice();
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    function go(region, place) {
        if (place) stopMeasure();
        state.region = region;
        state.district = null;
        state.place = place;
        state.person = 0;
        state.page = 0;
        render();
        moveTo(target(), place ? 1000 : 650);   // до точки карта підлітає повільніше, картка з'являється наприкінці
    }

    function goRegion(id) {
        const region = data.regions.find(item => item.id === id), near = goal.w < region.view.w && !state.place;
        const stay = goal;
        go(region, null);
        if (near) moveTo(stay);   // уже ближче — лише показуємо опис, карта стоїть
    }
    // Район усередині відкритої зони: карта стоїть, міняється лише опис
    function goDistrict(part) {
        const stay = state.place ? state.region.view : goal;
        go(state.region, null);
        state.district = part;
        render();
        moveTo(stay);
    }
    const goPlace = place => go(data.regions.find(item => item.id === place.region) || null, place);
    const back = () => go(state.place || state.district ? state.region : null, null);

    /* ---------- Карта ---------- */

    // Берег: опорні точки за скетчем, з північного сходу навколо Хейви на південний захід.
    // Щоб змінити форму, достатньо посунути точку: дрібні бухти й миси домальовує shore()
    const COAST = [[457, -85], [424, -52], [394, -25], [370, 0], [350, 10], [333, 22], [327, 40], [318, 65], [316, 84], [323, 96], [350, 93], [384, 99], [399, 129], [408, 156], [407, 186], [399, 219], [380, 250], [353, 270], [323, 282], [300, 279], [283, 277], [266, 259], [243, 250], [216, 259], [184, 260], [159, 241], [136, 231], [102, 230], [82, 245], [62, 259], [35, 265], [7, 271], [-25, 270], [-59, 281], [-99, 278], [-146, 290]];
    const ISLANDS = [[352, 60, 5.5], [364, 48, 3], [372, 72, 2.4], [424, 268, 5], [434, 279, 2.6], [213, 291, 6], [228, 300, 3], [152, 279, 3.6], [92, 287, 5], [78, 297, 2.4], [416, 84, 3]];   // x, y, розмір

    let seed = 58;   // той самий візерунок щоразу
    const random = () => {
        seed = (seed * 16807) % 2147483647;
        return seed / 2147483647 * 2 - 1;
    };

    // Ділить кожен відрізок навпіл і зсуває середину вбік: так береги стають порізаними, а загальна форма лишається
    function shore(points, steps) {
        for (const rough of steps) {   // від великих бухт до дрібних зазубрин
            points = points.flatMap((a, i) => {
                const b = points[i + 1];
                if (!b) return [a];
                const dx = b[0] - a[0], dy = b[1] - a[1], shift = random() * rough;
                return [a, [(a[0] + b[0]) / 2 - dy * shift, (a[1] + b[1]) / 2 + dx * shift]];
            });
        }
        return points;
    }

    // Лінія через середини відрізків: кути м'які, як на мальованій карті
    const soft = points => points.slice(1, -1).map((p, i) => {
        const n = points[i + 2];
        return "Q" + [p[0], p[1], (p[0] + n[0]) / 2, (p[1] + n[1]) / 2].map(v => v.toFixed(2)).join(" ");
    }).join("");

    // Плавна крива крізь опорні точки: по дві точки на відрізок
    const smooth = COAST.flatMap((b, i) => {
        const a = COAST[i - 1] || b, c = COAST[i + 1], d = COAST[i + 2] || c;
        return c ? [b, [0, 1].map(k => (9 * (b[k] + c[k]) - a[k] - d[k]) / 16)] : [b];
    });
    const LAND = "M-600 -600H" + COAST[0][0] + "V" + COAST[0][1] + soft(shore(smooth, [0.5, 0.42, 0.26, 0.16])) + "L-600 330Z" +
        ISLANDS.map(([x, y, r]) => {
            const ring = [0, 1, 2, 3, 4, 5, 6].map(i => {
                const angle = i / 7 * Math.PI * 2, far = r * (1 + random() * 0.35);
                return [x + Math.cos(angle) * far * 1.25, y + Math.sin(angle) * far * 0.85];
            });
            const line = shore([...ring, ring[0]], [0.3, 0.25, 0.15]);
            return "M" + line[0].map(v => v.toFixed(2)).join(" ") + soft(line) + "Z";
        }).join("");

    const map = el("div", "atlas-map");
    map.innerHTML =
        '<svg class="atlas-svg" viewBox="0 0 440 330" aria-hidden="true">' +
            '<defs><clipPath id="atlas-land"><path d="' + LAND + '"/></clipPath>' +
                data.regions.filter(region => region.city).map(region => '<clipPath id="atlas-city-' + region.id + '"><path d="' + region.city + '"/></clipPath>').join("") +
                // Зима — великий овал із центром на північному заході, тому її межа заокруглена; на південь, до моря, снігу немає
                '<radialGradient id="atlas-snowfall" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(-40 -200) scale(392 370)"><stop offset="0.76"/><stop offset="0.84" stop-opacity="0.8"/><stop offset="0.92" stop-opacity="0.25"/><stop offset="1" stop-opacity="0"/></radialGradient></defs>' +
            '<rect class="atlas-sea" x="-600" y="-600" width="1700" height="1700"/>' +
            '<g class="atlas-drawn">' +
                '<path class="atlas-shallow is-wide" d="' + LAND + '"/><path class="atlas-shallow" d="' + LAND + '"/>' +
                '<path class="atlas-ground" d="' + LAND + '"/>' +
                '<path class="atlas-cliff" clip-path="url(#atlas-land)" d="' + LAND + '"/>' +
                '<rect class="atlas-frost" clip-path="url(#atlas-land)" x="-600" y="-600" width="1700" height="1700" fill="url(#atlas-snowfall)"/>' +
            '</g>' +
            '<g clip-path="url(#atlas-land)">' + data.regions.map(region =>
                '<path class="atlas-zone" data-region="' + region.id + '" d="' + region.zone + '"/>' +
                (region.districts || []).map(part => '<path class="atlas-district" data-region="' + region.id + '" data-district="' + part.id + '"' +
                    (part.shape ? ' clip-path="url(#atlas-city-' + region.id + ')" d="' + part.shape : ' fill-rule="evenodd" d="' + region.zone + region.city) + '"/>').join("") +
                (region.lines || []).map(line => '<path class="atlas-line" data-region="' + region.id + '" d="' + line + '"/>').join("")).join("") + '</g>' +
            // Інші колії: стоять до рейок Гагана, тому не темнішають разом із ними
            data.rails.map(line => '<path class="atlas-rail" d="' + line + '"/><path class="atlas-rail atlas-sleepers" d="' + line + '"/>').join("") +
            // Широка прозора лінія під рейками: по ній легко влучити
            '<path class="atlas-rail-hit" d="' + data.rail + '"/>' +
            '<path class="atlas-rail" d="' + data.rail + '"/><path class="atlas-rail atlas-sleepers" d="' + data.rail + '"/>' +
            (data.route.show ? '<path class="atlas-route" d="' + data.route.path + '"/>' : "") +
            '<path class="atlas-measure-line"/>' +
        '</svg>';

    const svg = map.querySelector("svg");
    if (data.image) {
        const picture = document.createElementNS("http://www.w3.org/2000/svg", "image");
        [["href", data.image], ["width", W], ["height", H], ["preserveAspectRatio", "xMidYMid slice"]].forEach(([key, value]) => picture.setAttribute(key, value));
        svg.querySelectorAll(".atlas-drawn").forEach(node => node.remove());
        svg.querySelector(".atlas-sea").after(picture);
    }

    const spots = el("div", "atlas-spots");
    const compass = el("div", "atlas-compass");
    const popup = el("article", "atlas-popup");
    // Ліворуч унизу: масштаб, а під час вимірювання — ще й підказка, що натиснути
    const ruler = el("div", "atlas-ruler"), rulerScale = el("p"), rulerHint = el("p");
    rulerHint.setAttribute("role", "status");
    ruler.append(rulerScale, rulerHint);
    const measured = el("div", "atlas-spots atlas-measured");   // кінці виміряної лінії та підпис
    map.append(el("div", "atlas-fade"), spots, measured, compass, ruler);
    const veil = el("div", "atlas-veil");   // темна розмита завіса за карткою точки; клік по ній закриває картку
    veil.addEventListener("click", () => back());
    map.append(veil);
    const tools = el("div", "relations-tools atlas-tools");
    map.append(tools);

    // Карту можна тягнути: далеко на захід видно ще трохи гір
    let drag = null, active = false;
    const fingers = new Map();
    let pinch = 0;   // відстань між двома пальцями
    const spread = () => {
        const [a, b] = Array.from(fingers.values());
        return { x: (a.x + b.x) / 2, y: (a.y + b.y) / 2, size: Math.hypot(a.x - b.x, a.y - b.y) };
    };
    map.addEventListener("pointerdown", event => {
        if (event.target.closest(".atlas-tools")) return;
        active = true;
        if (event.pointerType === "touch") fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
        if (fingers.size === 2) {
            pinch = spread().size;
            drag = null;
            return;
        }
        if (event.button || state.place || !svg.contains(event.target)) return;
        drag = { x: event.clientX, y: event.clientY, view, moved: false };
    });
    window.addEventListener("pointermove", event => {
        if (fingers.has(event.pointerId)) fingers.set(event.pointerId, { x: event.clientX, y: event.clientY });
        if (fingers.size === 2) {
            const now = spread();
            zoomAt(...local(now.x, now.y), now.size / (pinch || now.size), true);
            pinch = now.size;
            skipClick = true;
            return;
        }
        if (!drag) return;
        const dx = event.clientX - drag.x, dy = event.clientY - drag.y;
        if (!drag.moved && Math.hypot(dx, dy) < 5) return;
        drag.moved = true;
        cancelAnimationFrame(frame);
        map.classList.add("is-dragged");
        const k = size(drag.view.w).w / map.offsetWidth;
        view = goal = inside({ x: drag.view.x - dx * k, y: drag.view.y - dy * k, w: drag.view.w });
        draw();
    });
    ["pointerup", "pointercancel"].forEach(type => window.addEventListener(type, event => {
        if (fingers.delete(event.pointerId) && skipClick) setTimeout(() => { skipClick = false; });
        if (!drag) return;
        const moved = drag.moved;
        drag = null;
        map.classList.remove("is-dragged");
        skipClick = moved;
        setTimeout(() => { skipClick = false; });
    }));
    let skipClick = false;   // після перетягування клік не спрацьовує

    // Клік по зоні — зона, далі по її частині — район, повз зони — весь континент
    svg.addEventListener("click", event => {
        if (skipClick) return;
        const zone = event.target.closest(".atlas-zone, .atlas-district");
        if (event.target.closest(".atlas-rail-hit")) goPlace(data.railway);
        else if (zone && zone.dataset.district) goDistrict(state.region.districts.find(part => part.id === zone.dataset.district));
        else if (zone) goRegion(zone.dataset.region);
        else if (state.region || state.place) go(null, null);
    });

    const stage = el("div", "atlas-stage");
    stage.append(map, popup);
    const side = el("div", "atlas-side");
    root.append(stage, side);

    /* ---------- Рух карти ---------- */

    let view = data.view;   // центр і ширина видимої частини
    let goal = data.view;   // куди карта рухається
    const PLACE_W = 165;   // як близько карта підлітає до вибраної точки (ширина видимої части): менше число — ближче
    const CLOSEST = 90, STEP = 1.5;   // найменша ширина видимої частини; крок кнопок
    let frame = 0;

    // view.w задано для рамки 4:3. Яка б рамка не була, ця частина вміщається вся, а довкола видно більше
    function size(width) {
        const ratio = map.offsetWidth ? map.offsetHeight / map.offsetWidth : H / W;
        const w = Math.max(width, width * H / W / ratio);
        return { w, h: w * ratio };
    }

    // Де стоїть точка (частка висоти карти), щоб картка над нею була на рівні очей і не вилазила за верхній край
    function pinY() {
        const card = popup.offsetHeight / (map.offsetHeight || 1), gap = 20 / (map.offsetHeight || 1);
        return Math.min(PIN_LOW, Math.max(CARD_Y + card / 2 + gap, card + gap * 1.6));
    }

    function target() {
        const over = getComputedStyle(popup).position === "absolute";   // картка на карті, а не під нею
        if (state.place && state.place.view) {   // рейки: весь маршрут угорі, картка під ним
            const wide = state.place.view;
            popup.style.removeProperty("--pin");
            return { x: wide.x, y: wide.y + (over ? size(wide.w).h * 0.25 : 0), w: wide.w };
        }
        if (state.place) {
            const w = Math.min(goal.w, PLACE_W), h = size(w).h;
            // На вузькому екрані картка стоїть під картою, тож точка — посередині
            const y = over ? pinY() : 0.5;
            popup.style.setProperty("--pin", ((1 - y) * 100).toFixed(2) + "%");
            return { x: state.place.x, y: state.place.y + h * (0.5 - y), w };
        }
        return state.region ? state.region.view : data.view;
    }

    function draw() {
        const { w, h } = size(view.w), left = view.x - w / 2, top = view.y - h / 2;
        svg.setAttribute("viewBox", [left, top, w, h].join(" "));
        [...spots.childNodes, ...measured.childNodes].forEach(node => {
            const x = (node.dataset.x - left) / w * 100, y = (node.dataset.y - top) / h * 100;
            node.style.left = x + "%";
            node.style.top = y + "%";
            node.style.visibility = x < 0 || x > 100 || y < 0 || y > 100 ? "hidden" : "";
        });
        // Масштаб: у скільки разів карта на екрані менша за справжню відстань (96px — це 2,54 см), дві значущі цифри
        const ratio = w * data.km * 100000 / (map.offsetWidth * 2.54 / 96) || 1;
        rulerScale.textContent = t("scale") + " 1 : " + Number(ratio.toPrecision(2)).toLocaleString(lang() === "uk" ? "uk-UA" : "en-US");
        percent.textContent = Math.round(data.view.w / view.w * 100) + "%";
        const part = Math.max(0, Math.min(100, Math.log(data.view.w / view.w) / Math.log(data.view.w / CLOSEST) * 100));
        slider.setAttribute("aria-valuetext", percent.textContent);
        if (Math.abs(slider.value - part) > 0.6) slider.value = part;   // поки тягнуть повзунок, не смикаємо його
        slider.style.setProperty("--part", part.toFixed(1) + "%");
        zoomIn.disabled = goal.w <= CLOSEST * 1.005;
        zoomOut.disabled = goal.w >= data.view.w * 0.995;
    }

    // Тримає видиме в межах карти: за край можна зазирнути лише трохи
    function inside({ x, y, w }) {
        const box = size(w), clamp = (value, min, max) => min > max ? (min + max) / 2 : Math.min(max, Math.max(min, value));
        return { x: clamp(x, box.w / 2 - 170, 620 - box.w / 2), y: clamp(y, box.h / 2 - 97, 437 - box.h / 2), w };
    }

    // Точка екрана → частка ширини й висоти карти
    function local(x, y) {
        const box = map.getBoundingClientRect();
        return [(x - box.left) / box.width, (y - box.top) / box.height];
    }

    // Масштаб навколо точки: вона лишається на місці
    function zoomAt(px, py, factor, instant) {
        const w = Math.min(data.view.w, Math.max(CLOSEST, goal.w / factor));
        const was = size(goal.w), now = size(w);
        const next = inside({ x: goal.x + (px - 0.5) * (was.w - now.w), y: goal.y + (py - 0.5) * (was.h - now.h), w });
        if (state.place) {   // картка закривається: інакше вона відірветься від точки
            state.place = null;
            state.page = 0;
            render();
        }
        if (!instant) return moveTo(next, 250);
        cancelAnimationFrame(frame);
        view = goal = next;
        draw();
    }

    map.addEventListener("wheel", event => {
        if (!active && !event.ctrlKey) return;
        event.preventDefault();
        const lines = event.deltaMode === 1 ? 40 : event.deltaMode === 2 ? 400 : 1;
        const delta = Math.max(-240, Math.min(240, event.deltaY * lines));
        const speed = event.ctrlKey && Math.abs(delta) < 40 ? 0.01 : 0.0018;
        zoomAt(...local(event.clientX, event.clientY), Math.exp(-delta * speed), true);
    }, { passive: false });
    map.addEventListener("pointerleave", event => { if (event.pointerType === "mouse") active = false; });

    // Панель масштабу, як на дошці взаємин (стилі — relations.css): +, повзунок, −, відсотки (повертають 100%)
    const zoomIn = button("", undefined, () => zoomAt(0.5, 0.5, STEP));
    const zoomOut = button("", undefined, () => zoomAt(0.5, 0.5, 1 / STEP));
    const percent = button("relations-percent", undefined, () => go(null, null));
    const slider = el("input", "relations-slider");
    slider.type = "range";
    slider.min = 0;
    slider.max = 100;
    slider.step = 0.5;
    slider.value = 0;
    slider.addEventListener("input", () => {
        const part = slider.value / 100;
        if (!part) return go(null, null);
        zoomAt(0.5, 0.5, goal.w / (data.view.w * (CLOSEST / data.view.w) ** part), true);
    });
    zoomIn.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h12M8 2v12"/></svg>';
    zoomOut.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h12"/></svg>';
    const measure = button("atlas-measure", undefined, () => {
        if (measuring) stopMeasure();
        else startMeasure();
    });
    measure.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M1 11 11 1l4 4L5 15ZM4 8l1.5 1.5M6.5 5.5 9 8M9 3l1.5 1.5"/></svg>';
    tools.append(zoomIn, slider, zoomOut, percent, measure);

    function renderTools() {
        tools.setAttribute("role", "group");
        [tools, slider].forEach(node => node.setAttribute("aria-label", t("zoom")));
        [[zoomIn, "zoomIn"], [zoomOut, "zoomOut"], [percent, "zoomFit"], [measure, "measure"]].forEach(([node, key]) => {
            node.setAttribute("aria-label", t(key));
            node.title = t(key);
        });
    }

    /* ---------- Вимірювання: два натискання на карту — відстань по прямій і дні дороги ---------- */

    let measuring = false, ends = [];

    function startMeasure() {
        measuring = true;
        if (state.place) {   // картка закрила б карту
            state.place = null;
            state.page = 0;
            render();
        } else renderMeasure();
    }

    function stopMeasure() {
        measuring = false;
        ends = [];
        renderMeasure();
    }

    function renderMeasure() {
        const [a, b] = ends;
        map.classList.toggle("is-measuring", measuring);
        measure.setAttribute("aria-pressed", measuring ? "true" : "false");
        svg.querySelector(".atlas-measure-line").setAttribute("d", b ? "M" + a.x + " " + a.y + "L" + b.x + " " + b.y : "");
        measured.replaceChildren(...ends.map(end => spot(el("span", "atlas-measure-end"), end.x, end.y)));
        if (b) {
            const km = Math.hypot(a.x - b.x, a.y - b.y) * data.km, hours = km / data.pace, days = Math.round(km / data.walk);
            const number = value => value.toLocaleString(lang() === "uk" ? "uk-UA" : "en-US", { maximumFractionDigits: hours < 8 ? 1 : 0 });
            const walk = "≈ " + (hours < 0.99 ? Math.round(hours * 60) + " " + t("minutes") : hours < 8 ? number(hours) + " " + t("hours") : days + " " + t("walk")[new Intl.PluralRules(lang()).select(days)]);
            measured.append(spot(el("span", "atlas-measure-label", number(km) + " " + t("km") + ", " + walk), (a.x + b.x) / 2, (a.y + b.y) / 2));
        }
        rulerHint.textContent = measuring ? t("steps")[ends.length] : "";
        draw();
    }

    // Під час вимірювання натискання ставить кінець лінії й не відкриває ні точок, ні зон. По точці карти — рівно в неї
    map.addEventListener("click", event => {
        if (!measuring || event.target.closest(".atlas-tools")) return;
        event.stopPropagation();
        if (skipClick) return;
        const touched = event.target.closest(".atlas-spots button"), pin = touched && nearest(touched, event);
        const [px, py] = local(event.clientX, event.clientY), box = size(view.w);
        const end = pin ? { x: +pin.dataset.x, y: +pin.dataset.y } : { x: view.x + (px - 0.5) * box.w, y: view.y + (py - 0.5) * box.h };
        ends = ends.length === 2 ? [end] : [...ends, end];
        renderMeasure();
    }, true);

    function moveTo(next, time = 650) {
        cancelAnimationFrame(frame);
        goal = next;
        if (calm.matches || !map.offsetWidth) {
            view = Object.assign({}, next);
            draw();
            return;
        }
        const from = view, start = performance.now();
        (function step(now) {
            const p = Math.min(1, Math.max(0, (now - start) / time));
            // Довгий політ м'яко розганяється й гальмує, короткі рухи одразу швидкі
            const k = time < 1000 ? 1 - Math.pow(1 - p, 3) : p < 0.5 ? 4 * p ** 3 : 1 - Math.pow(2 - 2 * p, 3) / 2;
            // Масштаб міняється рівномірно на око, а центр іде за ним: карта наближається саме до точки
            const w = from.w * Math.pow(next.w / from.w, k), zooms = Math.abs(next.w / from.w - 1) > 0.05;
            const s = zooms ? (from.w - w) / (from.w - next.w) : k;
            view = { x: from.x + (next.x - from.x) * s, y: from.y + (next.y - from.y) * s, w };
            draw();
            if (p < 1) frame = requestAnimationFrame(step);
        })(start);
    }

    /* ---------- Вміст ---------- */

    function spot(node, x, y) {
        node.dataset.x = x;
        node.dataset.y = y;
        return node;
    }

    // Точки в місті стоять тісно, їхні зони натискання перекриваються: беремо ту, що найближча до курсора
    function nearest(pin, event) {
        if (!event.detail || !pin.matches(".atlas-pin")) return pin;   // з клавіатури — саме вибрана
        const far = node => {
            const box = node.getBoundingClientRect();
            return Math.hypot(box.left + box.width / 2 - event.clientX, box.top + box.height / 2 - event.clientY);
        };
        return [...spots.querySelectorAll(".atlas-pin")].reduce((best, node) => far(node) < far(best) ? node : best, pin);
    }

    function renderMap() {
        // Контури, межі й райони з'являються лише у вибраній зоні
        svg.querySelectorAll(".atlas-zone, .atlas-district, .atlas-line").forEach(node =>
            node.classList.toggle("is-open", !!state.region && node.dataset.region === state.region.id));
        svg.querySelectorAll(".atlas-district").forEach(node =>
            node.classList.toggle("is-active", !!state.district && node.dataset.district === state.district.id));

        svg.querySelector(".atlas-rail-hit").classList.toggle("is-open", state.place === data.railway);

        // Назв на карті немає: ці кнопки видно лише тоді, коли на них стає фокус із клавіатури
        const labels = data.regions.filter(region => region !== state.region).map(region => spot(
            button("atlas-region", region.name[lang()], () => goRegion(region.id)), region.label.x, region.label.y));
        (state.region && state.region.districts || []).forEach(part => labels.push(spot(
            button("atlas-region", part.name[lang()], () => goDistrict(part)), part.label.x, part.label.y)));

        labels.push(spot(button("atlas-region", data.railway.name[lang()], () => goPlace(data.railway)), data.railway.label.x, data.railway.label.y));

        const pins = data.places.map(place => {
            const pin = button("atlas-pin", undefined, event => goPlace(data.places[pins.indexOf(nearest(pin, event))]));
            pin.setAttribute("aria-label", place.name[lang()]);
            if (place === state.place) pin.setAttribute("aria-current", "true");
            return spot(pin, place.x, place.y);
        });

        const days = data.route.show ? [spot(el("span", "atlas-days", "≈ " + data.route.days + " " + t("days")), data.route.label.x, data.route.label.y)] : [];
        const marks = data.marks.map(mark => spot(el("span", "atlas-mark", mark.name[lang()]), mark.x, mark.y));
        spots.replaceChildren(...marks, ...labels, ...days, ...pins);

        compass.innerHTML = '<svg viewBox="-50 -50 100 100" aria-hidden="true"><circle r="27"/><path class="atlas-needle" d="M0-23 5 0H-5Z"/><path d="M0 23 5 0H-5Z M-23 0 0-5V5Z M23 0 0-5V5Z"/>' +
            '<text y="-34">' + t("n") + '</text><text y="44">' + t("s") + '</text><text x="-39" y="4">' + t("w") + '</text><text x="39" y="4">' + t("e") + "</text></svg>";
        map.setAttribute("role", "group");
        map.setAttribute("aria-label", t("map"));
    }

    function renderPopup() {
        const place = state.place;
        popup.hidden = !place;
        // Для рейок завіси немає: над карткою має бути видно весь маршрут
        map.classList.toggle("has-card", !!place && !place.view);
        popup.classList.toggle("is-route", !!place && !!place.view);
        popup.replaceChildren();
        if (!place) return;

        const persons = place.people.map(id => people.find(item => item.id === id)).filter(Boolean);
        const person = persons[state.person];
        popup.classList.toggle("is-plain", !person);
        if (person && window.characterCard) {
            const holder = el("ul", "atlas-person");
            holder.append(window.characterCard(person, false));
            popup.append(holder);
        }

        const body = el("div", "atlas-note");
        body.append(el("h3", "atlas-note-title", place.name[lang()]));
        if (place.kind) body.append(el("p", "atlas-note-kind", place.kind[lang()]));
        body.append(el("p", "", place.text[lang()]));
        if (place.event) body.append(el("p", "", place.event[lang()]));
        if (place.times) {
            const times = el("dl", "atlas-times");
            place.times.filter(item => item.value).forEach(item => {
                const row = el("div");
                row.append(el("dt", "", item.name[lang()]), el("dd", "", item.value[lang()]));
                times.append(row);
            });
            body.append(times);
        }

        // Живуть удвох — картку перемикають імена
        if (persons.length > 1) {
            const names = el("div", "atlas-persons");
            persons.forEach((item, index) => {
                const name = button("atlas-person-name", item.name[lang()].split(" \\ ")[0], () => {
                    state.person = index;
                    renderPopup();
                    popup.querySelector("[aria-pressed=true]").focus({ preventScroll: true });
                });
                name.setAttribute("aria-pressed", index === state.person ? "true" : "false");
                names.append(name);
            });
            body.append(names);
        }

        // Низ картки: адреса ліворуч, кнопки праворуч
        const foot = el("div", "atlas-foot"), home = place.where || (state.region && state.region.where);
        if (home) foot.append(el("p", "atlas-where", home[lang()]));
        if (person) {
            const links = el("div", "atlas-links");
            // Така сама кнопка, як «← Галерея» вгорі сторінки: стрілка ліворуч і напис
            const pill = text => {
                const link = el("a", "pill");
                link.innerHTML = '<svg class="icon icon-back" aria-hidden="true"><use href="#i-arrow-right"/></svg>';
                link.append(el("span", "", text));
                return link;
            };
            const gallery = pill(t("gallery"));
            // Є арти з типом «Локація» — одразу вони, немає — усі арти персонажа
            const hasLocation = works.some(work => work.type === "location" && work.chars.includes(person.id));
            gallery.href = "gallery.html?" + (hasLocation ? "type=location&" : "") + "char=" + person.id;
            const bio = pill(t("bio"));
            bio.href = person.page;
            links.append(gallery, bio);
            foot.append(links);
        }

        if (foot.childNodes.length) body.append(foot);

        const close = button("atlas-close", undefined, back);
        close.setAttribute("aria-label", t("close"));
        close.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 6l12 12M18 6 6 18"/></svg>';
        popup.append(body, close);
    }

    // Мініатюра: локація (кнопка) або арт (посилання в галерею)
    function thumb(node, src, title) {
        const photo = el("span", "atlas-thumb-photo");
        if (src) {
            const img = el("img");
            img.src = src;
            img.alt = "";
            img.loading = "lazy";
            const closer = data.zoom[src.split("/").pop().replace(/(-thumb)?\.webp$/, "")];
            if (closer) img.style.setProperty("--zoom", closer);
            photo.append(img);
        }
        node.append(photo);
        if (title) node.append(el("span", "atlas-thumb-name", title));
        return node;
    }

    function placeThumb(place) {
        const art = artsOf(place)[0];
        return thumb(button("atlas-thumb", undefined, () => goPlace(place)), place.src || art && (art.thumb || art.src), place.name[lang()]);
    }

    function artThumb(work) {
        const link = el("a", "atlas-thumb");
        link.href = "gallery.html?type=" + work.type + (work.chars.length ? "&char=" + work.chars[0] : "");
        link.setAttribute("aria-label", t("gallery"));
        return thumb(link, work.thumb || work.src);
    }

    function renderSide() {
        const region = state.region, part = state.district, about = region || data;
        const text = el("div", "atlas-about");
        if (region || state.place) text.append(button("atlas-back", "← " + (region && (state.place || part) ? region : data).name[lang()], back));
        text.append(el("h2", "atlas-title", about.name[lang()]));
        if (part) text.append(el("h3", "atlas-part", part.name[lang()]));
        text.append(el("p", "atlas-text", (part || about).text[lang()]));

        const items = state.place ? artsOf(state.place).map(artThumb)
            : (region ? data.places.filter(place => place.region === region.id) : shuffled).map(placeThumb);
        const pages = Math.ceil(items.length / PER_PAGE);

        const strip = el("div", "atlas-strip");
        const head = el("div", "atlas-strip-head");
        head.append(el("p", "", state.place ? t("arts") + ": " + state.place.name[lang()] : t("places")));
        const arrows = el("div", "atlas-arrows");
        if (pages > 1) {
            // Стрілки назад і вперед, поруч під мініатюрами; на краю ряду відповідна блідне
            [["prev", -1, "M20 12H4m6-6-6 6 6 6"], ["next", 1, "M4 12h16m-6-6 6 6-6 6"]].forEach(([key, step, path]) => {
                const arrow = button("atlas-next", undefined, () => {
                    state.page += step;
                    renderSide();
                    side.querySelector(".atlas-next:not(:disabled)").focus({ preventScroll: true });
                });
                arrow.disabled = state.page + step < 0 || state.page + step >= pages;
                arrow.setAttribute("aria-label", t(key));
                arrow.innerHTML = '<svg viewBox="0 0 24 24" aria-hidden="true"><path d="' + path + '"/></svg>';
                arrows.append(arrow);
            });
        }
        const row = el("div", "atlas-thumbs");
        const shown = items.slice(state.page * PER_PAGE, (state.page + 1) * PER_PAGE);
        row.append(...shown);
        // На останній сторінці порожні місця лишаються, щоб блок не стрибав під час гортання
        for (let i = shown.length; pages > 1 && i < PER_PAGE; i++) {
            const empty = thumb(el("span", "atlas-thumb is-empty"), null, state.place ? undefined : "\u00A0");
            empty.setAttribute("aria-hidden", "true");
            row.append(empty);
        }
        strip.append(head, items.length ? row : el("p", "atlas-text", t("noArts")));
        if (pages > 1) strip.append(arrows);

        side.replaceChildren(text, strip);
    }

    function render() {
        renderTools();
        renderMap();
        renderPopup();
        renderSide();
        renderMeasure();
    }

    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && measuring && root.offsetWidth) stopMeasure();
        else if (event.key === "Escape" && (state.region || state.place) && root.offsetWidth) back();
    });
    document.addEventListener("sitelanguagechange", render);
    // Вкладку відкрили або змінився розмір вікна: рамка інша, перемальовуємо
    new ResizeObserver(() => {
        if (!map.offsetWidth) return;
        cancelAnimationFrame(frame);
        view = goal = state.place ? target() : inside(goal);
        draw();
    }).observe(map);
    render();
})();
