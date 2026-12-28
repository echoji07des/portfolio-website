/* ==========================================================
   Карта під сторінкою історії (story.html): показує, де відбувається подія.
   Малюнок — map-art.js, місця — locations-data.js, вставляє character.js.

   Які місця на якій сторінці, задає поле scenes у файлі історії (див. story-snowy-mountains.js).
   Одне місце — карта підлітає до нього; кілька — видно всі, а між ними пунктиром шлях.
   Місця, яких немає на великій карті, — у PLACES нижче.
   ========================================================== */

window.StoryMap = (function () {
    "use strict";

    const data = window.ATLAS, art = window.ATLAS_ART;
    if (!data || !art) return null;

    // x, y — клітинки карти (locations-data.js). rail: true — сюди їдуть потягом, шлях малюється по рейках;
    // view — що видно, якщо звичайне наближення не підходить
    const HEIWA = { uk: "м. Хейва, околиця", en: "Heiwa, outskirts" };
    const SNOWY = { uk: "Засніжені Гори", en: "Snowy Mountains" };
    const PLACES = {
        "south-shore": { where: { uk: "домівка Каші", en: "Kashi’s home" } },
        "lai-sheng-home": { x: 233.5, y: 125.6, name: { uk: "Дім Лай Шена", en: "Lai Sheng’s Home" }, where: HEIWA },
        "train": { x: 129.4, y: 38.1, rail: true, view: { x: 131, y: 72, w: 400 }, name: { uk: "Потяг до Засніжених Гір", en: "Train to the Snowy Mountains" } },
        "train-mountains": { x: 6, y: 50.2, name: { uk: "Потяг", en: "Train" }, where: SNOWY },
        "mountain-station": { x: -16.9, y: 48.7, name: { uk: "Станція в горах", en: "Mountain Station" }, where: SNOWY },
        "temple-stairs": { x: -46, y: 41, name: { uk: "Сходи до храму", en: "Temple Stairs" }, where: SNOWY }
    };
    const TEXT = {
        uk: { title: "Місце дії", all: "Уся карта" },
        en: { title: "Where it happens", all: "Full map" }
    };
    const CLOSE = 150;   // як близько карта підлітає до одного місця (ширина видимої частини): менше число — ближче
    const lang = () => window.SiteI18n && window.SiteI18n.getLang() === "uk" ? "uk" : "en";
    const calm = window.matchMedia("(prefers-reduced-motion: reduce)");

    function find(id) {
        const place = Object.assign({}, data.places.find(item => item.id === id), PLACES[id]);
        if (place.x === undefined) console.warn("Карта історії: немає місця", id);
        return place.x === undefined ? null : place;
    }

    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    return function create() {
        const node = el("figure", "story-map");
        const frame = el("div", "story-map-frame");
        frame.setAttribute("aria-hidden", "true");   // те саме словами — у підписі
        const rail = line => '<path class="atlas-rail" d="' + line + '"/><path class="atlas-rail atlas-sleepers" d="' + line + '"/>';
        frame.innerHTML = '<svg class="atlas-svg" viewBox="0 0 440 330"><defs>' + art.land + art.snow + "</defs>" + art.ground +
            data.rails.map(rail).join("") + rail(data.rail) + '<path class="story-map-way"/></svg>';
        const svg = frame.firstChild, way = svg.querySelector(".story-map-way");
        const spots = el("div", "atlas-spots");
        frame.append(spots);
        const caption = el("figcaption", "story-map-caption");
        node.append(frame, caption);

        let stops = [], view = data.view, goal = null, timer = 0, seen = false;

        // Видима частина: усі місця сторінки з запасом по краях, але не ближче за CLOSE
        function target() {
            if (!stops.length) return data.view;
            const ratio = frame.offsetHeight / frame.offsetWidth || 9 / 16;
            const own = stops.map(stop => stop.view).find(Boolean);
            if (own) return { x: own.x, y: own.y, w: own.w };
            const xs = stops.map(stop => stop.x), ys = stops.map(stop => stop.y);
            const x = [Math.min(...xs), Math.max(...xs)], y = [Math.min(...ys), Math.max(...ys)];
            return { x: (x[0] + x[1]) / 2, y: (y[0] + y[1]) / 2, w: Math.max(CLOSE, (x[1] - x[0]) * 1.7, (y[1] - y[0]) * 1.6 / ratio) };
        }

        function draw() {
            const width = frame.offsetWidth, height = frame.offsetHeight;
            if (!width) return;
            const w = view.w, h = w * height / width, left = view.x - w / 2, top = view.y - h / 2;
            svg.setAttribute("viewBox", [left, top, w, h].join(" "));
            spots.childNodes.forEach(item => {
                let x = (item.dataset.x - left) / w * width;
                const y = (item.dataset.y - top) / h * height;
                const inside = x >= 0 && x <= width && y >= 0 && y <= height;
                // Підпис біля краю не обрізається, а зсувається всередину
                if (item.classList.contains("story-map-name")) x = Math.min(width - item.offsetWidth / 2 - 8, Math.max(item.offsetWidth / 2 + 8, x));
                item.style.left = x + "px";
                item.style.top = y + "px";
                item.style.visibility = inside ? "" : "hidden";
            });
            // Назву регіону видно, лише коли вона вміщається вся й не торкається підписів місць
            const box = frame.getBoundingClientRect();
            const taken = [...spots.querySelectorAll(".story-map-name")].filter(item => !item.style.visibility).map(item => item.getBoundingClientRect());
            spots.querySelectorAll(".story-map-region").forEach(item => {
                const own = item.getBoundingClientRect();
                const fits = own.left > box.left + 8 && own.right < box.right - 8 && own.top > box.top + 8 && own.bottom < box.bottom - 8;
                if (!fits || taken.some(name => own.left < name.right + 8 && own.right > name.left - 8 && own.top < name.bottom + 4 && own.bottom > name.top - 4)) item.style.visibility = "hidden";
            });
        }

        function fly() {
            const next = target();
            if (goal && goal.x === next.x && goal.y === next.y && goal.w === next.w) return draw();
            goal = next;
            cancelAnimationFrame(timer);
            if (calm.matches || !frame.offsetWidth) { view = next; return draw(); }
            const from = view, start = performance.now(), time = 1600;
            (function step(now) {
                const p = Math.min(1, Math.max(0, (now - start) / time));
                const k = p < 0.5 ? 4 * p ** 3 : 1 - Math.pow(2 - 2 * p, 3) / 2;
                const w = from.w * Math.pow(next.w / from.w, k);
                const s = Math.abs(next.w / from.w - 1) > 0.05 ? (from.w - w) / (from.w - next.w) : k;
                view = { x: from.x + (next.x - from.x) * s, y: from.y + (next.y - from.y) * s, w };
                draw();
                if (p < 1) timer = requestAnimationFrame(step);
            })(start);
        }

        function spot(className, text, x, y) {
            const item = el("span", className, text);
            item.dataset.x = x;
            item.dataset.y = y;
            return item;
        }

        // ids — місця сторінки по черзі; останнє — там, де сторінка закінчується
        function show(ids) {
            const now = lang();
            stops = ids.map(find).filter(Boolean);
            node.hidden = !stops.length;
            if (!stops.length) return;
            // Пішки — м'яка дуга, потягом — рейки
            way.setAttribute("d", stops.slice(1).map((b, i) => {
                const a = stops[i], bend = 0.16;
                if (b.rail) return data.rail;
                return "M" + a.x + " " + a.y + "Q" + ((a.x + b.x) / 2 - (b.y - a.y) * bend) + " " + ((a.y + b.y) / 2 + (b.x - a.x) * bend) + " " + b.x + " " + b.y;
            }).join(""));
            // Підпис північнішого місця — над точкою, південнішого — під нею: так вони не накладаються
            const high = Math.min(...stops.map(stop => stop.y));
            spots.replaceChildren(
                ...data.regions.map(region => spot("story-map-region", region.name[now], region.id === "heiwa" ? 318 : -40, region.id === "heiwa" ? 158 : 14)),
                ...stops.map((stop, i) => spot("story-map-pin" + (i === stops.length - 1 ? " is-now" : ""), "", stop.x, stop.y)),
                ...stops.map(stop => spot("story-map-name" + (stop.y > high ? " is-under" : ""), stop.name[now], stop.x, stop.y)));

            const text = el("p");
            text.append(el("span", "story-map-title", TEXT[now].title + ": "), stops.map(stop => stop.name[now]).join(" → "));
            const last = stops[stops.length - 1];
            if (last.where) text.append(el("span", "story-map-title", ", " + last.where[now]));
            const link = el("a", "", TEXT[now].all);
            link.href = "art.html#locations";
            caption.replaceChildren(text, link);
            if (seen) fly();
            else draw();
        }

        // Летить лише тоді, коли карту видно: інакше читач пропустив би рух, поки читає сторінку
        new IntersectionObserver(entries => {
            seen = entries[entries.length - 1].isIntersecting;
            if (seen) fly();
        }, { threshold: 0.4 }).observe(frame);
        new ResizeObserver(() => {
            if (!goal || !frame.offsetWidth) return draw();
            cancelAnimationFrame(timer);
            view = goal = target();
            draw();
        }).observe(frame);
        if (document.fonts) document.fonts.ready.then(draw);

        return { node, show };
    };
})();
