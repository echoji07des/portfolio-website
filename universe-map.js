/* ==========================================================
   Карта континенту (art.html → Locations). Дані — locations-data.js.

   Три стани:
     континент — уся карта, праворуч опис і довільні локації;
     зона      — клік по вільному місцю Хейви чи Гір: карта наближається, праворуч опис зони;
     точка     — клік по точці: над нею картка персонажа з табличкою, праворуч унизу арти цього місця.
   Назад: кнопка над заголовком, клік повз зони або Escape.
   Масштаб: кнопки + і −, Ctrl + коліщатко, щипок; просто коліщатко — після кліку по карті, інакше гортається сторінка.
   ========================================================== */

(function () {
    "use strict";

    const root = document.getElementById("atlas");
    const data = window.ATLAS;
    if (!root || !data) return;

    const W = 440, H = 330, PER_PAGE = 3;
    const PIN_Y = 0.88;   // вибрана точка стоїть унизу карти, щоб над нею вмістилася картка
    const lang = () => window.SiteI18n && window.SiteI18n.getLang() === "uk" ? "uk" : "en";
    const TEXT = {
        uk: { places: "Локації", arts: "Арти", noArts: "Артів із цього місця ще немає.", prev: "Попередні", next: "Наступні", gallery: "Галерея", bio: "Біографія", close: "Закрити", zoomIn: "Наблизити", zoomOut: "Віддалити", zoomFit: "Повернути 100%", map: "Карта континенту", days: "днів пішки", n: "Пн", e: "Сх", s: "Пд", w: "Зх" },
        en: { places: "Locations", arts: "Artworks", noArts: "No artworks of this place yet.", prev: "Previous", next: "Next", gallery: "Gallery", bio: "Biography", close: "Close", zoomIn: "Zoom in", zoomOut: "Zoom out", zoomFit: "Back to 100%", map: "Map of the continent", days: "days on foot", n: "N", e: "E", s: "S", w: "W" }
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

    const state = { region: null, place: null, person: 0, page: 0 };

    // Порядок локацій на континенті щоразу інший
    const shuffled = data.places.slice();
    for (let i = shuffled.length - 1; i > 0; i--) {
        const j = Math.floor(Math.random() * (i + 1));
        [shuffled[i], shuffled[j]] = [shuffled[j], shuffled[i]];
    }

    function go(region, place) {
        state.region = region;
        state.place = place;
        state.person = 0;
        state.page = 0;
        render();
        moveTo(target());
    }

    function goRegion(id) {
        const region = data.regions.find(item => item.id === id), near = goal.w < region.view.w && !state.place;
        const stay = goal;
        go(region, null);
        if (near) moveTo(stay);   // уже ближче — лише показуємо опис, карта стоїть
    }
    const goPlace = place => go(data.regions.find(item => item.id === place.region), place);
    const back = () => go(state.place ? state.region : null, null);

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
                // За Хейвою на захід земля поступово вкривається снігом
                '<linearGradient id="atlas-snowfall" gradientUnits="userSpaceOnUse" x1="95.5" y1="112.2" x2="155.8" y2="139.0"><stop offset="0"/><stop offset="1" stop-opacity="0"/></linearGradient></defs>' +
            '<rect class="atlas-sea" x="-600" y="-600" width="1700" height="1700"/>' +
            '<g class="atlas-drawn">' +
                '<path class="atlas-shallow is-wide" d="' + LAND + '"/><path class="atlas-shallow" d="' + LAND + '"/>' +
                '<path class="atlas-ground" d="' + LAND + '"/>' +
                '<path class="atlas-cliff" clip-path="url(#atlas-land)" d="' + LAND + '"/>' +
                '<rect class="atlas-frost" clip-path="url(#atlas-land)" x="-600" y="-600" width="850" height="1700" fill="url(#atlas-snowfall)"/>' +
            '</g>' +
            '<g clip-path="url(#atlas-land)">' + data.regions.map(region =>
                '<path class="atlas-zone" data-region="' + region.id + '" d="' + region.zone + '"/>' +
                (region.lines || []).map(line => '<path class="atlas-line" d="' + line + '"/>').join("")).join("") + '</g>' +
            '<path class="atlas-rail" d="' + data.rail + '"/><path class="atlas-rail atlas-sleepers" d="' + data.rail + '"/>' +
            '<path class="atlas-route" d="' + data.route.path + '"/>' +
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
    map.append(el("div", "atlas-fade"), spots, compass);
    const tools = el("div", "atlas-tools");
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

    // Клік по зоні — зона, повз зони — весь континент
    svg.addEventListener("click", event => {
        if (skipClick) return;
        const zone = event.target.closest(".atlas-zone");
        if (zone) goRegion(zone.dataset.region);
        else if (state.region) go(null, null);
    });

    const stage = el("div", "atlas-stage");
    stage.append(map, popup);
    const side = el("div", "atlas-side");
    root.append(stage, side);

    /* ---------- Рух карти ---------- */

    let view = data.view;   // центр і ширина видимої частини
    let goal = data.view;   // куди карта рухається
    const CLOSEST = 90, STEP = 1.5;   // найменша ширина видимої частини; крок кнопок
    let frame = 0;

    // view.w задано для рамки 4:3. Яка б рамка не була, ця частина вміщається вся, а довкола видно більше
    function size(width) {
        const ratio = map.offsetWidth ? map.offsetHeight / map.offsetWidth : H / W;
        const w = Math.max(width, width * H / W / ratio);
        return { w, h: w * ratio };
    }

    function target() {
        if (state.place) {
            const w = Math.min(goal.w, state.region.view.w * 0.8), h = size(w).h;
            // На вузькому екрані картка стоїть під картою, тож точка — посередині
            const y = getComputedStyle(popup).position === "absolute" ? PIN_Y : 0.5;
            return { x: state.place.x, y: state.place.y + h * (0.5 - y), w };
        }
        return state.region ? state.region.view : data.view;
    }

    function draw() {
        const { w, h } = size(view.w), left = view.x - w / 2, top = view.y - h / 2;
        svg.setAttribute("viewBox", [left, top, w, h].join(" "));
        spots.childNodes.forEach(node => {
            const x = (node.dataset.x - left) / w * 100, y = (node.dataset.y - top) / h * 100;
            node.style.left = x + "%";
            node.style.top = y + "%";
            node.style.visibility = x < 0 || x > 100 || y < 0 || y > 100 ? "hidden" : "";
        });
        percent.textContent = Math.round(data.view.w / view.w * 100) + "%";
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

    // Кнопки: наблизити, віддалити, повернути 100%
    const zoomIn = button("atlas-tool", undefined, () => zoomAt(0.5, 0.5, STEP));
    const zoomOut = button("atlas-tool", undefined, () => zoomAt(0.5, 0.5, 1 / STEP));
    const percent = button("atlas-tool atlas-percent", undefined, () => go(null, null));
    zoomIn.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h12M8 2v12"/></svg>';
    zoomOut.innerHTML = '<svg viewBox="0 0 16 16" aria-hidden="true"><path d="M2 8h12"/></svg>';
    tools.append(zoomIn, zoomOut, percent);

    function renderTools() {
        [[zoomIn, "zoomIn"], [zoomOut, "zoomOut"], [percent, "zoomFit"]].forEach(([node, key]) => {
            node.setAttribute("aria-label", t(key));
            node.title = t(key);
        });
    }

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
            const p = Math.min(1, Math.max(0, (now - start) / time)), k = 1 - Math.pow(1 - p, 3);
            view = { x: from.x + (next.x - from.x) * k, y: from.y + (next.y - from.y) * k, w: from.w + (next.w - from.w) * k };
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

    function renderMap() {
        map.classList.toggle("is-near", !!state.region);
        svg.querySelectorAll(".atlas-zone").forEach(zone =>
            zone.classList.toggle("is-active", !!state.region && zone.dataset.region === state.region.id));

        const labels = data.regions.map(region => spot(
            button("atlas-region" + (region === state.region ? " is-active" : ""), region.name[lang()], () => goRegion(region.id)),
            region.label.x, region.label.y));

        const pins = data.places.map(place => {
            const pin = button("atlas-pin" + (place.side ? " is-" + place.side : ""), undefined, () => goPlace(place));
            pin.append(el("span", "atlas-pin-name", place.name[lang()]));
            if (place === state.place) pin.setAttribute("aria-current", "true");
            return spot(pin, place.x, place.y);
        });

        const days = spot(el("span", "atlas-days", "≈ " + data.route.days + " " + t("days")), data.route.label.x, data.route.label.y);
        const marks = data.marks.map(mark => spot(el("span", "atlas-mark", mark.name[lang()]), mark.x, mark.y));
        spots.replaceChildren(...marks, ...labels, days, ...pins);

        compass.innerHTML = '<svg viewBox="-50 -50 100 100" aria-hidden="true"><circle r="27"/><path class="atlas-needle" d="M0-23 5 0H-5Z"/><path d="M0 23 5 0H-5Z M-23 0 0-5V5Z M23 0 0-5V5Z"/>' +
            '<text y="-34">' + t("n") + '</text><text y="44">' + t("s") + '</text><text x="-39" y="4">' + t("w") + '</text><text x="39" y="4">' + t("e") + "</text></svg>";
        map.setAttribute("role", "group");
        map.setAttribute("aria-label", t("map"));
    }

    function renderPopup() {
        const place = state.place;
        popup.hidden = !place;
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

        if (person) {
            const links = el("div", "atlas-links");
            const gallery = el("a", "atlas-link", t("gallery"));
            // Є арти з типом «Локація» — одразу вони, немає — усі арти персонажа
            const hasLocation = works.some(work => work.type === "location" && work.chars.includes(person.id));
            gallery.href = "gallery.html?" + (hasLocation ? "type=location&" : "") + "char=" + person.id;
            const bio = el("a", "atlas-link", t("bio"));
            bio.href = person.page;
            links.append(gallery, bio);
            body.append(links);
        }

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
        const region = state.region, about = region || data;
        const text = el("div", "atlas-about");
        if (region) text.append(button("atlas-back", "← " + (state.place ? region : data).name[lang()], back));
        text.append(el("h2", "atlas-title", about.name[lang()]), el("p", "atlas-text", about.text[lang()]));

        const items = state.place ? artsOf(state.place).map(artThumb)
            : (region ? data.places.filter(place => place.region === region.id) : shuffled).map(placeThumb);
        const pages = Math.ceil(items.length / PER_PAGE);

        const strip = el("div", "atlas-strip");
        const head = el("div", "atlas-strip-head");
        head.append(el("p", "", state.place ? t("arts") + ": " + state.place.name[lang()] : t("places")));
        if (pages > 1) {
            // Стрілки назад і вперед; на краю ряду відповідна блідне
            const arrows = el("div", "atlas-arrows");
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
            head.append(arrows);
        }
        const row = el("div", "atlas-thumbs");
        row.append(...items.slice(state.page * PER_PAGE, (state.page + 1) * PER_PAGE));
        strip.append(head, items.length ? row : el("p", "atlas-text", t("noArts")));

        side.replaceChildren(text, strip);
    }

    function render() {
        renderTools();
        renderMap();
        renderPopup();
        renderSide();
        draw();
    }

    document.addEventListener("keydown", event => {
        if (event.key === "Escape" && state.region && root.offsetWidth) back();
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
