/* ==========================================================
   Дошка взаємин персонажів (art.html → Characters). Дані — relations-data.js і characters-data.js.
   1) дошка займає частину сторінки, а поле з картками на ній більше: його можна рухати й масштабувати
      (перетягування, кнопки + і −, подвійний клік, коліщатко після кліку по дошці, щипок на телефоні)
   2) картки — ті самі, що в анкеті (їх робить art.js), Ехо в центрі, між ними — кольорові ниточки
   3) дошка розмивається: клік на картку — вона велика, з описом і кнопкою до анкети,
      клік на ниточку — двоє сходяться, а над ниточкою коментар про їхні стосунки
   4) легенда збоку: клік лишає яскравими ниточки одного виду; під нею імена — клік лишає ниточки одного персонажа.
      Вид і персонажа можна вибрати разом
   ========================================================== */

(function () {
    "use strict";

    const root = document.getElementById("relations") || document.getElementById("relations-board");
    const data = window.RELATIONS;
    if (!root || !data || !window.CHARACTERS || !window.characterCard) return;

    const lang = () => window.SiteI18n && window.SiteI18n.getLang() === "uk" ? "uk" : "en";
    const TEXT = {
        title: { uk: "Взаємини", en: "Relationships" },
        hint:  { uk: "Натисніть на картку, щоб дізнатися про персонажа. Або натисніть на ниточку зв’язку між персонажами, щоб дізнатися про їхні взаємини. Дошку можна перетягувати та наближати.",
                 en: "Select a card to learn about a character. Or select a thread between two characters to learn about their relationship. You can drag the board and zoom in." },
        zoom: { uk: "Масштаб", en: "Zoom" },
        zoomIn: { uk: "Наблизити", en: "Zoom in" },
        zoomOut: { uk: "Віддалити", en: "Zoom out" },
        zoomFit: { uk: "Повернути 100%", en: "Back to 100%" },
        full: { uk: "На весь екран", en: "Full screen" },
        fullExit: { uk: "Вийти з повного екрана", en: "Exit full screen" },
        legend: { uk: "Види взаємин", en: "Types of relationships" },
        people: { uk: "Натисніть на ім’я, щоб дізнатися зв’язки конкретного персонажа", en: "Select a name to see that character’s connections" },
        reset: { uk: "Скинути", en: "Reset" },
        two: { uk: "Два кольори на ниточці — персонажі ставляться одне до одного по-різному. Наприклад, один відчуває страх, а другий — ворожість.",
               en: "Two colours on a thread mean the characters feel differently about each other. For example, one feels fear and the other feels hostility." },
        feels: { uk: "Почуття до інших:", en: "Feelings for others:" },
        close: { uk: "Закрити", en: "Close" },
        page: { uk: "Анкета персонажа", en: "Character profile" }
    };
    const t = key => TEXT[key][lang()];

    const people = new Map(window.CHARACTERS.map(person =>
        [person.id, data.names[person.id] ? Object.assign({}, person, { name: data.names[person.id] }) : person]));   // ім'я лише для дошки
    const links = data.links
        .filter(([a, b, type]) => people.has(a) && people.has(b) && [].concat(type).every(name => data.types[name]))
        // types — почуття першого і другого; якщо вказано одне, воно спільне
        .map(([a, b, type, uk, en]) => ({ a, b, types: Array.isArray(type) ? type : [type, type], text: { uk, en } }));
    const uneven = link => link.types[0] !== link.types[1];
    const feeling = (link, id) => link.types[link.a === id ? 0 : 1];
    // Сторінка персонажа (character.js): дошка закріплена на ньому, вибрати іншого не можна
    const LOCK = root.dataset.person || "";
    const CENTER = LOCK || "echo";
    const mainName = person => person.name[lang()].split(" \\ ")[0];

    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    /* ---------- Дрібні помічники ---------- */

    function el(tag, className, text) {
        const node = document.createElement(tag);
        if (className) node.className = className;
        if (text !== undefined) node.textContent = text;
        return node;
    }

    function svg(tag, attrs) {
        const node = document.createElementNS("http://www.w3.org/2000/svg", tag);
        Object.entries(attrs || {}).forEach(([key, value]) => node.setAttribute(key, value));
        return node;
    }

    // Випадкові числа, щоразу ті самі: з них малюнок волосинок на ниточках
    function random(seed) {
        return () => {
            seed = (seed * 16807) % 2147483647;
            return seed / 2147483647;
        };
    }

    const num = value => value.toFixed(1);

    /* ---------- Каркас ---------- */

    const title = el("h2", "section-title");
    title.id = "relations-title";
    if (!LOCK) root.setAttribute("aria-labelledby", title.id);
    const hint = el("p", "relations-hint");
    const board = el("div", "relations-board");
    const aside = el("div", "relations-aside");
    const legend = el("ul", "relations-legend");
    const filter = el("div", "relations-filter");
    const filterTitle = el("p", "relations-filter-title");
    const filterReset = el("button", "relations-filter-reset");
    const names = el("ul", "relations-names");
    const filterIcon = svg("svg", { class: "icon", "aria-hidden": "true" });
    filterIcon.append(svg("use", { href: "#i-close" }));
    filterReset.append(filterIcon);
    filterReset.type = "button";
    filter.append(filterTitle, filterReset, names);
    // Пояснення до двоколірних ниточок
    const two = el("p", "relations-two");
    aside.append(legend, two);
    // Табличка збоку внизу, завжди розгорнута: скільки яких почуттів у вибраного персонажа
    const stats = el("div", "relations-stats");
    const statsName = el("p", "relations-stats-name");
    const statsCount = el("p", "relations-stats-count");
    const statsMore = el("div", "relations-stats-more");
    const statsHead = el("div", "relations-stats-head");   // ім'я ліворуч, кількість зв'язків навпроти
    statsHead.append(statsName, statsCount);
    stats.append(statsHead, statsMore);
    if (!LOCK) aside.append(filter);
    aside.append(stats);
    const layer = name => svg("svg", { class: name, "aria-hidden": "true" });
    const layout = el("div", "relations-layout");
    const surface = el("div", "relations-surface");   // текстура дошки: їде й масштабується разом із полем
    const world = el("div", "relations-world");   // поле з картками: рухається й масштабується
    const tools = el("div", "relations-tools");
    tools.setAttribute("role", "group");
    const threads = layer("relations-threads");
    const focus = layer("relations-focus");
    // Сцена: те, що відкрили, стоїть над розмитою дошкою
    const stage = el("div", "relations-stage");
    const scene = el("div", "relations-scene");
    stage.setAttribute("role", "dialog");
    stage.tabIndex = -1;

    world.append(threads);
    surface.setAttribute("aria-hidden", "true");
    const canvas = el("canvas", "relations-canvas");   // телефон: фон і ниточки одним полотном, див. нижче
    canvas.setAttribute("aria-hidden", "true");
    board.append(surface, canvas, world, tools, stage);
    layout.append(board, aside);
    if (!LOCK) root.append(title);   // на сторінці персонажа заголовок — сама вкладка
    root.append(hint, layout);

    // Розмір поля: картка завширшки 260px, як в анкеті. Розкладка одна для всіх екранів — wide у даних
    const cards = new Map();
    let shape = "wide";
    const places = data.layout.wide;
    const [width, height] = [2876, 2600];
    let chosenType = "";
    let chosenPerson = LOCK;   // id персонажа, вибраного під легендою
    let opener = null;       // id картки, на яку повернути фокус після закриття сцени

    // Кінці ниточок сховані трохи нижче верхнього краю картки, щоб не стирчали над нею
    // Поки малюється ниточка для сцени, spot тримає місця двох карток у ній: кінці — посередині карток
    let spot = null;
    const point = id => spot ? [spot[id].x + spot[id].w / 2, spot[id].y + spot[id].h / 2] : [places[id][0] * width / 100, places[id][1] * height / 100 + 24];

    /* ---------- Поверхня дошки ---------- */

    const TEXTURE = 2358 / 1638;   // пропорції images/relations/board.webp
    let surfaceLeft = 0, surfaceTop = 0;

    // Плитка закриває все поле; вісім дзеркальних довкола видно лише тоді, коли дошку відтягнули за край
    for (let row = -1; row <= 1; row++) {
        for (let column = -1; column <= 1; column++) {
            const tile = el("div", "relations-tile");
            tile.style.cssText = "width:100%;height:100%;left:" + column * 100 + "%;top:" + row * 100 + "%;" +
                "transform:scale(" + (column ? -1 : 1) + "," + (row ? -1 : 1) + ")";
            surface.append(tile);
        }
    }
    surface.append(el("div", "relations-haze"), el("div", "relations-haze"));

    function sizeSurface() {
        const w = Math.max(width, height * TEXTURE), h = w / TEXTURE;
        surface.style.width = w + "px";
        surface.style.height = h + "px";
        surfaceLeft = (width - w) / 2;
        surfaceTop = (height - h) / 2;
    }

    new IntersectionObserver(entries => board.classList.toggle("is-away", !entries[entries.length - 1].isIntersecting)).observe(board);

    /* ---------- Ниточки ---------- */

    // Темний колір на темній дошці губиться: під таку ниточку лягає світла підкладка
    const SHADE = "#E9E9EE";
    const isDark = type => {
        const [r, g, b] = [1, 3, 5].map(i => (parseInt(data.types[type].color.slice(i, i + 2), 16) / 255) ** 2.2);
        return 0.2126 * r + 0.7152 * g + 0.0722 * b < 0.06;
    };

    function route(link) {
        const [ax, ay] = point(link.a), [bx, by] = point(link.b);
        const sag = Math.abs(bx - ax) * 0.05;   // легке провисання, як у справжньої нитки
        return "M" + num(ax) + " " + num(ay) + "Q" + num((ax + bx) / 2) + " " + num((ay + by) / 2 + sag) + " " + num(bx) + " " + num(by);
    }

    // Волосинка лежить біля самої нитки й блукає довкола неї нерівно. У кожної свій малюнок, але щоразу той самий
    function ply(link, strand) {
        const [ax, ay] = point(link.a), [bx, by] = point(link.b);
        const length = Math.hypot(bx - ax, by - ay) || 1;
        const sag = Math.abs(bx - ax) * 0.05;
        const rnd = random((links.indexOf(link) * 2 + strand) * 977 + 131);
        // Кілька хвиль різної довжини: разом вони ніколи не повторюються
        const waves = [[1.5, 31], [0.9, 17], [0.4, 9.5]].map(([size, step]) =>
            ({ size: size * (0.7 + rnd() * 0.6), step: step * (0.75 + rnd() * 0.5), phase: rnd() * Math.PI * 2 }));
        const steps = Math.max(4, Math.ceil(length / 12));
        const at = i => {
            const t = i / steps;
            const shift = waves.reduce((sum, wave) => sum + wave.size * Math.sin(t * length / wave.step + wave.phase), 0);
            return [ax + (bx - ax) * t - (by - ay) / length * shift,
                ay + (by - ay) * t + 2 * sag * t * (1 - t) + (bx - ax) / length * shift];
        };
        let d = "M" + at(0).map(num).join(" ");
        for (let i = 1; i < steps; i++) {
            const [x, y] = at(i), [nx, ny] = at(i + 1);
            d += "Q" + num(x) + " " + num(y) + " " + num((x + nx) / 2) + " " + num((y + ny) / 2);
        }
        return d;
    }

    // Де ділити двоколірну ниточку: посередині тієї частини, що видно між двома картками (0 — перший, 1 — другий)
    function middle(link) {
        const [ax, ay] = point(link.a), [bx, by] = point(link.b);
        const covered = (id, from, to) => {
            const card = cards.get(id);
            const left = spot ? spot[id].x : card.offsetLeft, top = spot ? spot[id].y : card.offsetTop;
            const right = left + (spot ? spot[id].w : card.offsetWidth), bottom = top + (spot ? spot[id].h : card.offsetHeight);
            let step = 0;
            while (step < 0.5) {
                const x = from[0] + (to[0] - from[0]) * step, y = from[1] + (to[1] - from[1]) * step;
                if (x < left || x > right || y < top - 1 || y > bottom) break;
                step += 0.01;
            }
            return step;
        };
        return (covered(link.a, [ax, ay], [bx, by]) + 1 - covered(link.b, [bx, by], [ax, ay])) / 2;
    }

    let gradients = 0;

    function thread(link) {
        let color = data.types[link.types[0]].color, shade = SHADE;
        const group = svg("g", { class: "relations-thread" });
        const d = route(link);
        if (uneven(link)) {
            const [x1, y1] = point(link.a), [x2, y2] = point(link.b);
            const offset = middle(link).toFixed(3);
            const halves = look => {
                const id = "relations-two-" + (++gradients);
                const gradient = svg("linearGradient", { id, gradientUnits: "userSpaceOnUse", x1, y1, x2, y2 });
                link.types.forEach(type => gradient.append(svg("stop", Object.assign({ offset }, look(type)))));
                group.append(gradient);
                return "url(#" + id + ")";
            };
            color = halves(type => ({ "stop-color": data.types[type].color }));
            shade = halves(type => ({ "stop-color": SHADE, "stop-opacity": isDark(type) ? 1 : 0 }));   // підкладка лише під темною половиною
        }
        group.append(svg("path", { class: "relations-glow is-wide", d, stroke: color }),
            svg("path", { class: "relations-glow", d, stroke: color }),
            ...(link.types.some(isDark) ? [svg("path", { class: "relations-shade", d, stroke: shade })] : []),
            svg("path", { class: "relations-line", d, stroke: color }),
            svg("path", { class: "relations-ply", d: ply(link, 0) + ply(link, 1), stroke: color }));
        return group;
    }

    function drawThreads() {
        threads.replaceChildren(...links.map(link => {
            const group = thread(link);
            const hit = svg("path", { class: "relations-hit", role: "button", d: route(link) });
            hit.addEventListener("click", () => openLink(link, link.a));
            group.append(hit);
            link.node = group;
            link.ink = null;   // контури для полотна рахуємо наново
            return group;
        }));
        drawSoon();
    }

    /* ---------- Телефон і планшет: легка дошка ----------
       Великі шари (плитки фону, порошинки, ниточки, левітація) не вміщаються у відеопам'ять телефона:
       під час масштабування вони зникали разом із частинами сторінки. Тому тут фон і ниточки малює
       одне полотно розміром із саму дошку, а картки лишаються звичайними елементами. Решту — у relations.css (.is-lite) */
    const lite = window.matchMedia("(max-width: 900px), (pointer: coarse)");
    const paper = new Image();
    let drawFrame = 0, thickness = 0;

    function drawSoon() {
        if (lite.matches && !drawFrame) drawFrame = requestAnimationFrame(drawCanvas);
    }

    function ink(link) {
        if (link.ink) return link.ink;
        const two = uneven(link), a = point(link.a), b = point(link.b);
        return link.ink = { line: new Path2D(route(link)), ply: new Path2D(ply(link, 0) + ply(link, 1)),
            dark: link.types.some(isDark), a, b, middle: two ? middle(link) : 0 };
    }

    function drawCanvas() {
        cancelAnimationFrame(drawFrame);
        drawFrame = 0;
        const W = board.clientWidth, H = board.clientHeight;
        if (!lite.matches || !W) return;
        const dpr = Math.min(window.devicePixelRatio || 1, 3, Math.sqrt(4e6 / (W * H)));   // не більше 4 мегапікселів
        const w = Math.round(W * dpr), h = Math.round(H * dpr);
        if (canvas.width !== w || canvas.height !== h) {
            canvas.width = w;
            canvas.height = h;
        }
        const pen = canvas.getContext("2d", { alpha: false });
        const { x, y, k } = view;
        pen.setTransform(dpr, 0, 0, dpr, 0, 0);
        pen.globalAlpha = 1;
        pen.fillStyle = "#1A1A1A";
        pen.fillRect(0, 0, W, H);

        // Текстура дошки, за краями — дзеркальні копії
        if (paper.complete && paper.naturalWidth) {
            const tw = Math.max(width, height * TEXTURE) * k, th = tw / TEXTURE;
            const left = x + surfaceLeft * k, top = y + surfaceTop * k;
            for (let row = -1; row <= 1; row++) {
                for (let column = -1; column <= 1; column++) {
                    const tx = left + column * tw, ty = top + row * th;
                    if (tx > W || ty > H || tx + tw < 0 || ty + th < 0) continue;
                    pen.save();
                    pen.translate(tx + (column ? tw : 0), ty + (row ? th : 0));
                    pen.scale(column ? -1 : 1, row ? -1 : 1);
                    pen.drawImage(paper, 0, 0, tw, th);
                    pen.restore();
                }
            }
        }

        // Ниточки: ті самі мазки й товщини, що в relations.css
        const whole = board.classList.contains("is-whole");
        pen.setTransform(dpr * k, 0, 0, dpr * k, dpr * x, dpr * y);
        pen.lineJoin = "round";
        links.forEach(link => {
            const faded = link.node.classList.contains("is-faded"), chosen = link.node.classList.contains("is-chosen");
            const { line, ply: hair, dark, a, b, middle: offset } = ink(link);
            const base = faded ? 0.08 : chosen ? 1 : 0.5, grey = whole && !chosen;
            const paint = look => {
                if (!uneven(link)) return look(link.types[0]);
                const gradient = pen.createLinearGradient(a[0], a[1], b[0], b[1]);
                link.types.forEach(type => gradient.addColorStop(offset, look(type)));
                return gradient;
            };
            const color = grey ? "#A9A9B2" : paint(type => data.types[type].color);
            const stroke = (path, size, alpha, style, cap) => {
                pen.lineWidth = size / k;
                pen.globalAlpha = base * alpha;
                pen.strokeStyle = style;
                pen.lineCap = cap || "round";
                pen.stroke(path);
            };
            stroke(line, 10, 0.1, color, "butt");
            stroke(line, 4.5, 0.2, color, "butt");
            if (dark && !grey) stroke(line, 3.2, 0.6, paint(type => isDark(type) ? SHADE : "rgba(233,233,238,0)"));
            stroke(line, dark ? 1.8 : 1.1, 1, color);
            stroke(hair, 0.6, 0.6, color);
        });
    }

    function setLite() {
        board.classList.toggle("is-lite", lite.matches);
        if (lite.matches && !paper.src) {
            paper.onload = drawSoon;
            paper.src = "images/relations/board.webp";
        }
        drawSoon();
    }
    lite.addEventListener("change", () => {
        setLite();
        paint();
    });

    const byType = link => !chosenType || link.types.includes(chosenType);
    const byPerson = link => !chosenPerson || link.a === chosenPerson || link.b === chosenPerson;

    // Вибраний вид взаємин або персонаж: яскравими лишаються їхні ниточки й картки на кінцях
    function highlight() {
        const chosen = !!(chosenType || chosenPerson);
        const fits = link => byType(link) && byPerson(link);
        const active = chosen ? links.filter(fits).flatMap(link => [link.a, link.b]).concat(chosenPerson) : null;
        links.forEach(link => {
            link.node.classList.toggle("is-faded", !fits(link));
            link.node.classList.toggle("is-off", !fits(link));
            link.node.classList.toggle("is-chosen", chosen && fits(link));
        });
        cards.forEach((card, id) => card.classList.toggle("is-faded", !!active && !active.includes(id)));
        drawSoon();
    }

    const other = (link, id) => link.a === id ? link.b : link.a;

    /* ---------- Картки ---------- */

    function drawCards() {
        cards.forEach(card => card.remove());
        cards.clear();
        people.forEach((person, id) => {
            if (!places[id]) return;
            const card = el("div", "relations-card");
            card.tabIndex = 0;
            card.setAttribute("role", "button");
            card.setAttribute("aria-label", mainName(person));
            card.style.setProperty("--x", places[id][0]);
            card.style.setProperty("--y", places[id][1]);
            // Картки ледь левітують (relations.css): у кожної свій темп, початок і бік, щоб не рухалися хором
            const rnd = random((cards.size + 1) * 7919 + 17);
            rnd();
            card.style.setProperty("--float-time", (2.8 + rnd() * 1.8).toFixed(2) + "s");
            card.style.setProperty("--float-from", (-rnd() * 9).toFixed(2) + "s");
            card.style.setProperty("--float-side", rnd() < 0.5 ? -1 : 1);
            // Та сама картка, що в анкеті
            const face = el("div", "character-card");
            face.append(...window.characterCard(person).childNodes);
            card.append(face);
            card.addEventListener("click", () => openPerson(id, id));
            card.addEventListener("keydown", event => {
                if (event.target !== card || (event.key !== "Enter" && event.key !== " ")) return;
                event.preventDefault();
                openPerson(id, id);
            });
            // Клавіатура: картка за краєм екрана сама заїжджає в поле зору
            card.addEventListener("focus", () => {
                board.scrollTop = board.scrollLeft = 0;
                if (card.matches(":focus-visible")) reveal(id);
            });
            cards.set(id, card);
            world.append(card);
        });
    }

    /* ---------- Сцена: картка або зв'язок зблизька ---------- */

    function closeButton() {
        const button = el("button", "relations-close");
        button.type = "button";
        button.setAttribute("aria-label", t("close"));
        const icon = svg("svg", { class: "icon", "aria-hidden": "true" });
        icon.append(svg("use", { href: "#i-close" }));
        button.append(icon);
        button.addEventListener("click", () => close(true));
        return button;
    }

    function dot(type) {
        const node = el("span", "relations-dot");
        node.style.background = data.types[type].color;
        return node;
    }

    // Копія картки для сцени: сама картка лишається на своєму місці в полі
    function figure(id) {
        const node = el("div", "relations-figure");
        const face = el("div", "character-card");
        face.append(...window.characterCard(people.get(id)).childNodes);
        node.append(face);
        return { id, node };
    }

    // Місце картки на екрані дошки
    function box(id, from) {
        const card = cards.get(id);
        return { x: card.offsetLeft * from.k + from.x, y: card.offsetTop * from.k + from.y,
            w: card.offsetWidth * from.k, h: card.offsetHeight * from.k };
    }

    const moves = () => !reduced.matches;
    const EASE = "cubic-bezier(0.22, 1, 0.36, 1)";

    // Картка летить зі свого місця в полі на місце у сцені (back — назад)
    function fly(item, back) {
        const start = box(item.id, view), end = item.node;
        const away = "translate(" + num(start.x - end.offsetLeft - scene.offsetLeft) + "px," +
            num(start.y - end.offsetTop - scene.offsetTop + stage.scrollTop) + "px) scale(" + (start.w / end.offsetWidth).toFixed(4) + ")";
        const frames = [{ transform: away }, { transform: "none" }];
        end.animate(back ? frames.reverse() : frames, { duration: back ? 320 : 600, easing: EASE, fill: back ? "forwards" : "none" });
    }

    let figures = [];        // картки у сцені
    let closing = 0;         // таймер: сцена закривається, картки летять на місця
    let opened = false;
    let settle = null;       // перемалювати ниточку, напр. після зміни ширини дошки
    let reopen = null;       // що відкрито зараз: перемалювати після зміни мови

    // Показати сцену над розмитою дошкою. still — без польоту карток (зміна мови)
    function open(kind, label, ids, content, still) {
        clearTimeout(closing);
        figures = ids.map(figure);
        scene.className = "relations-scene is-" + kind;
        figures.forEach((item, i) => item.node.classList.add(i ? "is-second" : "is-first"));
        scene.replaceChildren(focus, ...figures.map(item => item.node), ...content);
        stage.replaceChildren(scene, closeButton());
        stage.dataset.kind = kind;
        stage.setAttribute("aria-label", label);
        stage.classList.toggle("is-still", !!still);
        stage.scrollTop = 0;
        highlight();
        // На вузькій картці подробиці не вміщаються: лишаємо ім'я
        figures.forEach(item => item.node.classList.toggle("is-brief", kind === "link" && item.node.offsetWidth < 180));
        cards.forEach((card, id) => card.classList.toggle("is-out", ids.includes(id)));
        board.classList.add("is-open");
        opened = true;
        if (moves() && !still) figures.forEach(item => fly(item));
        // Дошку видно не всю — докручуємо до неї сторінку
        const rect = board.getBoundingClientRect();
        if (!still && (rect.top < 0 || rect.bottom > window.innerHeight)) {
            window.scrollTo({ top: window.scrollY + rect.top - Math.max(0, (window.innerHeight - rect.height) / 2), behavior: moves() ? "smooth" : "auto" });
        }
        stage.focus({ preventScroll: true });
    }

    // Картка: велика й повна, поруч короткий опис і кнопка до анкети
    function openPerson(id, from, still) {
        if (from) opener = from;
        const person = people.get(id);
        const side = el("div", "relations-side");
        const about = data.about[id];
        side.append(el("h3", "relations-side-title", mainName(person)));
        if (about) about[lang()].split("\n").forEach(text => side.append(el("p", "relations-about", text)));   // \n — новий абзац
        // Сторінка персонажа (page у characters-data.js), а поки її немає — його картка в анкеті на цій самій сторінці
        const go = el(person.page ? "a" : "button", "pill");
        if (person.page) go.href = person.page;
        else {
            go.type = "button";
            go.addEventListener("click", () => {
                close(false);
                leaveFull();
                window.showCharacter(id);
            });
        }
        const icon = svg("svg", { class: "icon", "aria-hidden": "true" });
        icon.append(svg("use", { href: "#i-arrow-out" }));
        go.append(el("span", "", t("page")), icon);
        // На телефоні хрестик стоїть унизу, праворуч від кнопки (relations.css); на комп'ютері — у кутку
        const actions = el("div", "relations-actions");
        if (id !== LOCK) actions.append(go);   // ми вже на його сторінці
        actions.append(closeButton());
        side.append(actions);
        focus.replaceChildren();
        open("person", mainName(person), [id], [side], still);
        settle = null;
        reopen = () => openPerson(id, null, true);
    }

    // Зв'язок: двоє сходяться ближче, ниточка між ними, над нею — короткий коментар
    function openLink(link, from, still) {
        if (from) opener = from;
        const text = el("div", "relations-text");
        // Заголовок — імена обох
        text.append(el("h3", "relations-text-title", mainName(people.get(link.a)) + " — " + mainName(people.get(link.b))));
        // Далі коментар, під ним вид взаємин. Нерівні почуття — два рядки: хто до кого що відчуває
        text.append(el("p", "", link.text[lang()]));
        (uneven(link) ? [link.a, link.b] : [link.a]).forEach(id => {
            const type = feeling(link, id), name = data.types[type][lang()];
            const kind = el("p", "relations-kind");
            kind.append(dot(type), uneven(link)
                ? mainName(people.get(id)) + " — " + mainName(people.get(other(link, id))) + ": " + name.toLowerCase()
                : name);
            text.append(kind);
        });
        text.append(closeButton());   // телефон: хрестик унизу білого віконця (relations.css)
        // Хто на дошці лівіше, той і тут ліворуч
        const ids = [link.a, link.b].sort((a, b) => places[a][0] - places[b][0]);
        open("link", mainName(people.get(link.a)) + " — " + mainName(people.get(link.b)), ids, [text], still);
        figures.forEach(item => item.node.addEventListener("click", () => openPerson(item.id)));
        settle = () => {
            spot = {};
            figures.forEach(({ id, node }) => {
                spot[id] = { x: node.offsetLeft, y: node.offsetTop, w: node.offsetWidth, h: node.offsetHeight };
            });
            focus.replaceChildren(thread(link));
            spot = null;
        };
        settle();
        reopen = () => openLink(link, null, true);
    }

    function close(returnFocus) {
        if (!opened) return;
        opened = false;
        board.classList.remove("is-open");
        reopen = settle = null;
        const done = () => cards.forEach(card => card.classList.remove("is-out"));
        if (moves()) {
            figures.forEach(item => fly(item, true));
            closing = setTimeout(done, 300);
        } else done();
        if (returnFocus && cards.has(opener)) cards.get(opener).focus({ preventScroll: true });
        opener = null;
    }

    // Клік повз картки й текст закриває сцену. Далі клік не йде: інакше він згорне бічне меню сайту (правило в design.js)
    stage.addEventListener("click", event => {
        event.stopPropagation();
        if (!event.target.closest(".relations-figure, .relations-text, .relations-side, .relations-close")) close(false);
    });
    // Escape закриває лише сцену, а бічне меню сайту лишає як було
    window.addEventListener("keydown", event => {
        if (event.key !== "Escape" || !opened) return;
        event.stopPropagation();
        close(true);
    }, true);
    // Tab за межі сцени закриває її
    stage.addEventListener("focusout", event => {
        if (event.relatedTarget && !board.contains(event.relatedTarget)) close(false);
    });

    /* ---------- Легенда ---------- */

    function drawLegend() {
        legend.setAttribute("aria-label", t("legend"));
        legend.classList.toggle("has-choice", !!chosenType);
        legend.replaceChildren(...Object.entries(data.types).map(([type, info]) => {
            const button = el("button");
            button.type = "button";
            button.setAttribute("aria-pressed", type === chosenType ? "true" : "false");
            const swatch = el("span", "relations-swatch");
            swatch.style.background = info.color;
            button.append(swatch, info[lang()]);
            button.addEventListener("click", () => {
                chosenType = chosenType === type ? "" : type;   // повторний клік — знову всі
                refilter();
                legend.children[Object.keys(data.types).indexOf(type)].firstChild.focus({ preventScroll: true });
            });
            // У вибраного персонажа такого виду немає
            button.classList.toggle("is-none", !!chosenPerson && !links.some(link => byPerson(link) && link.types.includes(type)));
            const item = el("li");
            item.append(button);
            return item;
        }));
        two.textContent = t("two");
        drawNames();
        drawStats();
    }

    const plural = n => {
        if (lang() === "en") return n === 1 ? "connection" : "connections";
        const ten = n % 10, hundred = n % 100;
        if (ten === 1 && hundred !== 11) return "зв’язок";
        return ten >= 2 && ten <= 4 && (hundred < 12 || hundred > 14) ? "зв’язки" : "зв’язків";
    };

    // Рахуємо те, що відчуває сам персонаж: сума рядків дорівнює кількості його зв'язків
    function drawStats() {
        stats.classList.toggle("is-shown", !!chosenPerson);
        if (!chosenPerson) return;
        const own = links.filter(byPerson).map(link => feeling(link, chosenPerson));
        const list = el("ul");
        Object.entries(data.types)
            .map(([type, info]) => [type, info, own.filter(name => name === type).length])
            .filter(([, , count]) => count)
            .sort((a, b) => b[2] - a[2])
            .forEach(([type, info, count]) => {
                const row = el("li");
                row.append(dot(type), el("span", "", info[lang()]), el("span", "relations-count", String(count)));
                list.append(row);
            });
        // Два стовпчики порівну; між ними — порожня колонка-проміжок (relations.css)
        const rows = Math.ceil(list.children.length / 2);
        list.style.setProperty("--rows", rows);
        Array.from(list.children).forEach((row, i) => { row.style.gridColumn = i < rows ? 1 : 3; });
        statsName.textContent = mainName(people.get(chosenPerson));
        statsCount.textContent = own.length + " " + plural(own.length);
        statsMore.replaceChildren(el("p", "relations-stats-label", t("feels")), list);
    }

    // Імена під легендою за абеткою: клік лишає яскравими ниточки цього персонажа
    function drawNames() {
        filterTitle.textContent = t("people");
        filterReset.setAttribute("aria-label", t("reset"));
        filterReset.classList.toggle("is-hidden", !chosenType && !chosenPerson);
        names.setAttribute("aria-label", t("people"));
        names.classList.toggle("has-choice", !!chosenPerson);
        const list = Array.from(people.values()).filter(person => places[person.id])
            .sort((a, b) => mainName(a).localeCompare(mainName(b), lang()));
        names.replaceChildren(...list.map((person, i) => {
            const id = person.id;
            const button = el("button", "", mainName(person));
            button.type = "button";
            button.setAttribute("aria-pressed", id === chosenPerson ? "true" : "false");
            button.classList.toggle("is-none", !!chosenType && !links.some(link => byType(link) && (link.a === id || link.b === id)));
            button.addEventListener("click", () => {
                const left = names.scrollLeft;
                chosenPerson = chosenPerson === id ? "" : id;   // повторний клік — знову всі
                unpark();
                refilter();
                names.scrollLeft = left;
                names.children[i].firstChild.focus({ preventScroll: true });
                if (chosenPerson) reveal(id);
            });
            const item = el("li");
            item.append(button);
            return item;
        }));
    }

    function refilter() {
        close(false);
        drawLegend();
        highlight();
    }

    filterReset.addEventListener("click", () => {
        chosenType = chosenPerson = "";
        unpark();
        refilter();
    });

    /* ---------- Рух і масштаб ---------- */

    const MAX = 1.6;
    const STEP = 1.5;                    // на скільки разів змінює масштаб одне натискання + / −, як у лайтбоксі
    const view = { x: 0, y: 0, k: 1 };   // що на екрані зараз
    let goal = { x: 0, y: 0, k: 1 };     // куди поле плавно їде
    let frame = 0;
    let touched = false;                 // відвідувач уже рухав дошку: зміна розміру вікна не скидає вигляд

    // Прямокутник, який займають самі картки: за ним вирівнюємо «всю дошку»
    let bounds = { x: 0, y: 0, w: width, h: height };

    function measure() {
        const all = Array.from(cards.values());
        const x = Math.min(...all.map(card => card.offsetLeft)), y = Math.min(...all.map(card => card.offsetTop));
        bounds = { x, y, w: Math.max(...all.map(card => card.offsetLeft + card.offsetWidth)) - x,
            h: Math.max(...all.map(card => card.offsetTop + card.offsetHeight)) - y };
    }

    // 100% — композиція на всю ширину дошки: на низькій дошці верхні й нижні картки виходять за край, до них дошку тягнуть.
    // Праворуч лишається місце для панелі масштабу. На телефоні 100% — уся композиція, панель під нею
    const fitScale = () => shape === "phone"
        ? Math.min((board.clientWidth - 24) / bounds.w, (board.clientHeight - (panelBelow() ? 100 : 32)) / bounds.h)
        : Math.min(board.clientWidth - 94, board.clientWidth * 0.87) / bounds.w;
    const panelBelow = () => layout.clientWidth <= 640;   // панель масштабу внизу (relations.css)
    const maxScale = () => shape === "phone" ? 0.9 : MAX;   // на телефоні картка й так заповнює дошку
    const minScale = fitScale;           // менше за 100% не віддаляємо

    // Не даємо полю загубитися: менше за дошку — тримається біля центру, більше — з запасом по краях
    function clamp(next) {
        const k = Math.max(minScale(), Math.min(maxScale(), next.k));
        const axis = (value, size, room) => {
            const slack = shape === "phone" ? 60 : room * 0.3;
            const low = Math.min((room - size * k) / 2, room - size * k) - slack;
            const high = Math.max((room - size * k) / 2, 0) + slack;
            return Math.max(low, Math.min(high, value));
        };
        return { k, x: axis(next.x, width, board.clientWidth), y: axis(next.y, height, board.clientHeight) };
    }

    function paint() {
        const setK = () => world.style.setProperty("--k", (1 / view.k).toFixed(3));   // нитки однаково товсті за будь-якого масштабу
        world.style.transform = "translate(" + view.x.toFixed(2) + "px," + view.y.toFixed(2) + "px) scale(" + view.k.toFixed(4) + ")";
        if (lite.matches) {
            drawSoon();
            // Товщина зон натискання потрібна лише тоді, коли рух скінчився
            clearTimeout(thickness);
            thickness = setTimeout(setK, 150);
            return;
        }
        surface.style.transform = "translate(" + (view.x + surfaceLeft * view.k).toFixed(2) + "px," +
            (view.y + surfaceTop * view.k).toFixed(2) + "px) scale(" + view.k.toFixed(4) + ")";
        setK();
    }

    function glide() {
        frame = 0;
        const rest = Math.abs(goal.x - view.x) + Math.abs(goal.y - view.y) + Math.abs(goal.k - view.k) * 1000;
        const step = rest < 0.6 ? 1 : 0.2;
        ["x", "y", "k"].forEach(key => { view[key] += (goal[key] - view[key]) * step; });
        paint();
        drawCanvas();   // у тому самому кадрі, що й картки
        if (step < 1) frame = requestAnimationFrame(glide);
    }

    function updateTools() {
        if (!board.clientWidth) return;
        const whole = goal.k <= minScale() * 1.005;
        board.classList.toggle("is-whole", whole);   // на 100% ниточки сірі (relations.css)
        drawSoon();
        const part = Math.max(0, Math.min(100, Math.log(goal.k / minScale()) / Math.log(maxScale() / minScale()) * 100));
        percent.textContent = Math.round(goal.k / minScale() * 100) + "%";
        slider.setAttribute("aria-valuetext", percent.textContent);
        if (Math.abs(slider.value - part) > 0.6) slider.value = part;   // поки тягнуть повзунок, не смикаємо його
        slider.style.setProperty("--part", part.toFixed(1) + "%");
        zoomOut.disabled = whole;
        zoomIn.disabled = goal.k >= maxScale() * 0.995;
        percent.disabled = whole && !touched;
    }

    function moveTo(next, instant) {
        goal = clamp(next);
        updateTools();
        if (instant || reduced.matches) {
            cancelAnimationFrame(frame);
            frame = 0;
            Object.assign(view, goal);
            paint();
        } else if (!frame) frame = requestAnimationFrame(glide);
    }

    // Масштаб навколо точки (x, y) дошки: те, що під курсором, лишається на місці
    function zoomAt(x, y, k, instant) {
        parked = null;
        const next = Math.max(minScale(), Math.min(maxScale(), k));
        const ratio = next / goal.k;
        moveTo({ k: next, x: x - (x - goal.x) * ratio, y: y - (y - goal.y) * ratio }, instant);
    }

    // Вигляд на 100%
    function base(instant) {
        const W = board.clientWidth, H = board.clientHeight, k = fitScale();
        // Відсуваємо картки від панелі масштабу, на вужчій дошці — більше
        const aside = shape === "phone" ? 0 : W / H < 1.6 ? 24 : 9;
        moveTo({ k, x: W / 2 - aside - (bounds.x + bounds.w / 2) * k, y: H / 2 - (shape === "phone" && panelBelow() ? 28 : 0) - (bounds.y + bounds.h / 2) * k }, instant);
    }

    function showAll() {
        touched = false;
        parked = null;
        close(false);
        base();
    }

    function zoomBy(factor) {
        if (goal.k * factor < minScale() * 1.05) return showAll();
        touched = true;
        close(false);
        zoomAt(board.clientWidth / 2, board.clientHeight / 2, goal.k * factor);
    }

    function centerOn(x, y, k, instant) {
        moveTo({ k, x: board.clientWidth / 2 - x * k, y: board.clientHeight / 2 - y * k }, instant);
    }

    // Картка за краєм дошки сама заїжджає в поле зору (клавіатура або вибір імені)
    function reveal(id) {
        const { x, y, w, h } = box(id, goal), W = board.clientWidth, H = board.clientHeight;
        if (x >= 8 && y >= 12 && x + w <= W - 8 && y + h <= H - 8) return;   // картку й так видно
        if (!parked) parked = { goal: Object.assign({}, goal), touched };
        touched = true;
        moveTo({ k: goal.k, x: goal.x + (W - w) / 2 - x, y: goal.y + (H - h) / 2 - y });
    }

    // Дошку підсунув вибір імені — після скидання вона повертається, де була
    let parked = null;

    function unpark() {
        if (!parked) return;
        touched = parked.touched;
        moveTo(parked.goal);
        parked = null;
    }

    /* Миша й дотик: один палець рухає, два — масштабують */

    const pointers = new Map();
    let dragged = false, startX = 0, startY = 0, pinch = 0, active = false;

    const local = event => {
        const rect = board.getBoundingClientRect();
        return [event.clientX - rect.left, event.clientY - rect.top];
    };
    const onPanel = event => event.target.closest(".relations-stage, .relations-tools");
    const spread = () => {
        const [a, b] = Array.from(pointers.values());
        return { size: Math.hypot(a[0] - b[0], a[1] - b[1]), x: (a[0] + b[0]) / 2, y: (a[1] + b[1]) / 2 };
    };

    board.addEventListener("pointerdown", event => {
        if (onPanel(event) || (event.pointerType === "mouse" && event.button !== 0)) return;
        if (!pointers.size) {
            dragged = false;
            [startX, startY] = local(event);
        }
        pointers.set(event.pointerId, local(event));
        active = true;
        if (pointers.size === 2) pinch = spread().size;
    });

    window.addEventListener("pointermove", event => {
        const before = pointers.get(event.pointerId);
        if (!before) return;
        const now = local(event);
        if (!dragged && pointers.size < 2 && Math.hypot(now[0] - startX, now[1] - startY) < 6) return;
        if (!dragged) {
            dragged = touched = true;
            parked = null;
            board.classList.add("is-dragging");
            close(false);
        }
        if (pointers.size === 2) {
            const was = spread();
            pointers.set(event.pointerId, now);
            const next = spread();
            zoomAt(next.x, next.y, goal.k * next.size / (pinch || next.size), true);
            Object.assign(goal, clamp({ k: goal.k, x: goal.x + next.x - was.x, y: goal.y + next.y - was.y }));
            Object.assign(view, goal);
            paint();
            pinch = next.size;
            return;
        }
        pointers.set(event.pointerId, now);
        const dx = now[0] - before[0], dy = now[1] - before[1];
        Object.assign(goal, clamp({ k: goal.k, x: goal.x + dx, y: goal.y + dy }));
        Object.assign(view, goal);
        paint();
    });

    ["pointerup", "pointercancel"].forEach(type => window.addEventListener(type, event => {
        if (!pointers.delete(event.pointerId)) return;
        if (!pointers.size) {
            board.classList.remove("is-dragging");
            updateTools();
        }
    }));

    // Кінець перетягування — не клік по картці чи ниточці
    board.addEventListener("click", event => {
        if (!dragged || onPanel(event)) return;
        event.stopPropagation();
        event.preventDefault();
        dragged = false;
    }, true);
    board.addEventListener("dragstart", event => event.preventDefault());

    board.addEventListener("dblclick", event => {
        if (onPanel(event) || event.target.closest(".relations-card, .relations-hit")) return;
        // Як у лайтбоксі: наблизити до місця кліку, а якщо вже наближено — повернути 100%
        if (goal.k > minScale() * 1.05) return showAll();
        touched = true;
        zoomAt(...local(event), goal.k * 2.2);
    });

    // Коліщатко гортає сторінку, поки по дошці не клікнули; Ctrl + коліщатко й щипок тачпада масштабують завжди
    board.addEventListener("wheel", event => {
        if (onPanel(event) || (!active && !event.ctrlKey)) return;
        const lines = event.deltaMode === 1 ? 40 : event.deltaMode === 2 ? 400 : 1;
        const delta = Math.max(-240, Math.min(240, event.deltaY * lines));
        const speed = event.ctrlKey && Math.abs(delta) < 40 ? 0.01 : 0.0018;
        event.preventDefault();
        touched = true;
        close(false);
        zoomAt(...local(event), goal.k * Math.exp(-delta * speed));
    }, { passive: false });
    board.addEventListener("pointerleave", event => { if (event.pointerType === "mouse" && !pointers.size) active = false; });

    // Панель масштабу збоку: +, повзунок, −, відсотки
    const slider = el("input", "relations-slider");
    const percent = el("button", "relations-percent");
    const zoomIn = el("button"), zoomOut = el("button");
    slider.type = "range";
    slider.min = 0;
    slider.max = 100;
    slider.step = 0.5;
    [[zoomIn, "M2 8h12M8 2v12", () => zoomBy(STEP)], [zoomOut, "M2 8h12", () => zoomBy(1 / STEP)]].forEach(([button, d, run]) => {
        const icon = svg("svg", { viewBox: "0 0 16 16", "aria-hidden": "true" });
        icon.append(svg("path", { d }));
        button.append(icon);
        button.addEventListener("click", run);
    });
    percent.addEventListener("click", showAll);
    [zoomIn, zoomOut, percent].forEach(button => { button.type = "button"; });
    tools.append(zoomIn, slider, zoomOut, percent);

    /* ---------- На весь екран (телефон і планшет) ----------
       Кнопка в панелі масштабу; вийти — нею ж, жестом «назад» або Escape.
       Де браузер не дає справжнього повного екрана (iPhone), дошка просто закриває всю сторінку */
    const fullButton = el("button", "relations-full");
    fullButton.type = "button";
    const fullIcon = svg("svg", { viewBox: "0 0 16 16", "aria-hidden": "true" });
    const fullPath = svg("path", {});
    fullIcon.append(fullPath);
    fullButton.append(fullIcon);
    tools.append(fullButton);
    let full = false, pageScroll = 0;

    function drawFull() {
        fullPath.setAttribute("d", full ? "M6.5 2v4.5H2M9.5 2v4.5H14M6.5 14V9.5H2M9.5 14V9.5H14" : "M2 6V2h4M10 2h4v4M14 10v4h-4M6 14H2v-4");
        fullButton.setAttribute("aria-label", t(full ? "fullExit" : "full"));
    }

    // Дошка виходить з потоку сторінки: тримаємо її місце, щоб після виходу сторінка була там само
    function setFull(on) {
        if (full === on) return;
        full = on;
        board.classList.toggle("is-full", on);
        layout.style.minHeight = on ? layout.dataset.height + "px" : "";
        if (!on) window.scrollTo({ top: pageScroll, behavior: "instant" });
        drawFull();
    }

    function cover() {
        if (!board.showPopover) return;
        board.setAttribute("popover", "manual");
        setFull(true);
        board.showPopover();
    }

    function enterFull() {
        pageScroll = window.scrollY;
        layout.dataset.height = layout.offsetHeight;
        if (!board.requestFullscreen) return cover();
        board.requestFullscreen({ navigationUI: "hide" }).catch(cover);
    }

    function leaveFull() {
        if (!full) return;
        if (document.fullscreenElement === board) return void document.exitFullscreen();
        board.hidePopover();
        board.removeAttribute("popover");
        setFull(false);
    }

    fullButton.addEventListener("click", () => full ? leaveFull() : enterFull());
    document.addEventListener("fullscreenchange", () => setFull(document.fullscreenElement === board));
    window.addEventListener("keydown", event => { if (event.key === "Escape" && !opened) leaveFull(); });

    // Крок повзунка змінює масштаб у стільки ж разів угорі й унизу, тому рух рівномірний
    slider.addEventListener("input", () => {
        const part = slider.value / 100;
        if (!part) return showAll();
        touched = true;
        close(false);
        zoomAt(board.clientWidth / 2, board.clientHeight / 2, minScale() * (maxScale() / minScale()) ** part);
    });

    function drawTools() {
        tools.setAttribute("aria-label", t("zoom"));
        slider.setAttribute("aria-label", t("zoom"));
        zoomIn.setAttribute("aria-label", t("zoomIn"));
        zoomOut.setAttribute("aria-label", t("zoomOut"));
        percent.setAttribute("aria-label", t("zoomFit"));
        drawFull();
        updateTools();
    }

    /* ---------- Малювання ---------- */

    function render() {
        const again = reopen;
        title.textContent = t("title");
        hint.textContent = t("hint");
        world.style.width = width + "px";
        world.style.height = height + "px";
        sizeSurface();
        threads.setAttribute("viewBox", "0 0 " + width + " " + height);
        drawCards();
        drawThreads();
        drawLegend();
        drawTools();
        highlight();
        if (again) again();
    }

    // Вузька сторінка: дошка відкривається цілою, панель масштабу внизу; межа та сама, що в relations.css (640px)
    let resizeFrame = 0;
    let lastW = 0, lastH = 0;
    function fit() {
        if (!board.clientWidth) return;   // вкладка схована
        measure();
        // Телефон, повернутий набік на весь екран, теж показує дошку цілою
        const next = layout.clientWidth <= 640 || (full && board.clientHeight <= 500) ? "phone" : "wide";
        if (next !== shape) {
            close(false);
            touched = false;
            shape = next;
            render();
            measure();
        }
        drawThreads();   // місце поділу двоколірних ниточок залежить від розміру карток
        highlight();
        // Розмір змінився (на весь екран і назад) — посередині лишається те саме місце
        const shiftX = lite.matches && lastW ? (board.clientWidth - lastW) / 2 : 0, shiftY = lite.matches && lastH ? (board.clientHeight - lastH) / 2 : 0;
        lastW = board.clientWidth;
        lastH = board.clientHeight;
        if (touched) moveTo({ k: goal.k, x: goal.x + shiftX, y: goal.y + shiftY }, true);
        else {
            base(true);
            // Закріплений персонаж завжди в полі зору; це ще не рух відвідувача
            if (LOCK) {
                reveal(LOCK);
                touched = false;
                parked = null;
            }
        }
        if (settle) settle();
    }

    document.addEventListener("sitelanguagechange", render);
    setLite();
    render();
    fit();
    new ResizeObserver(() => {
        if (resizeFrame) cancelAnimationFrame(resizeFrame);
        resizeFrame = requestAnimationFrame(() => {
            resizeFrame = 0;
            fit();
        });
    }).observe(board);
})();
