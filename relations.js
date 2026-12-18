/* ==========================================================
   Дошка взаємин персонажів (art.html → Characters). Дані — relations-data.js і characters-data.js.
   1) дошка займає частину сторінки, а поле з картками на ній більше: його можна рухати й масштабувати
      (перетягування, кнопки + і −, подвійний клік, коліщатко після кліку по дошці, щипок на телефоні)
   2) картки — ті самі, що в анкеті (їх робить art.js), Ехо в центрі, між ними — кольорові ниточки
   3) клік на картку — віконце з інформацією, клік на ниточку — коментар про стосунки двох
   4) легенда збоку: клік лишає яскравими ниточки одного виду
   ========================================================== */

(function () {
    "use strict";

    const root = document.getElementById("relations");
    const data = window.RELATIONS;
    if (!root || !data || !window.CHARACTERS || !window.characterCard) return;

    const lang = () => window.SiteI18n && window.SiteI18n.getLang() === "uk" ? "uk" : "en";
    const TEXT = {
        title: { uk: "Взаємини", en: "Relationships" },
        hint:  { uk: "Натисніть на картку або на ниточку між двома. Дошку можна перетягувати, а після кліку по ній — наближати коліщатком.",
                 en: "Select a card or a thread between two. Drag the board to move around, and click it once to zoom with the wheel." },
        zoomIn: { uk: "Наблизити", en: "Zoom in" },
        zoomOut: { uk: "Віддалити", en: "Zoom out" },
        zoomFit: { uk: "Показати всю дошку", en: "Show the whole board" },
        legend: { uk: "Види взаємин", en: "Types of relationships" },
        close: { uk: "Закрити", en: "Close" },
        age: { uk: "Вік", en: "Age" },
        species: { uk: "Вид", en: "Species" },
        type: { uk: "Тип", en: "Type" },
        birthday: { uk: "День народження", en: "Birthday" },
        height: { uk: "Зріст", en: "Height" },
        page: { uk: "Сторінка персонажа", en: "Character page" },
        art:  { uk: "Арти персонажа", en: "Character art" }
    };
    const t = key => TEXT[key][lang()];

    const people = new Map(window.CHARACTERS.map(person => [person.id, person]));
    const links = data.links
        .filter(([a, b, type]) => people.has(a) && people.has(b) && [].concat(type).every(name => data.types[name]))
        // types — почуття першого і другого; якщо вказано одне, воно спільне
        .map(([a, b, type, uk, en]) => ({ a, b, types: Array.isArray(type) ? type : [type, type], text: { uk, en } }));
    const uneven = link => link.types[0] !== link.types[1];
    const feeling = (link, id) => link.types[link.a === id ? 0 : 1];
    const CENTER = "echo";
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

    // Випадковий нахил карток, щоразу той самий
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
    root.setAttribute("aria-labelledby", title.id);
    const hint = el("p", "relations-hint");
    const board = el("div", "relations-board");
    const legend = el("ul", "relations-legend");
    const layer = name => svg("svg", { class: name, "aria-hidden": "true" });
    const layout = el("div", "relations-layout");
    const world = el("div", "relations-world");   // поле з картками: рухається й масштабується
    const tools = el("div", "relations-tools");
    const threads = layer("relations-threads");
    const focus = layer("relations-focus");
    const veil = el("div", "relations-veil");
    const note = el("div", "relations-note");
    // role="button" на ниточках і пелені: клік по них не згортає бічне меню сайту (правило в design.js)
    veil.setAttribute("role", "button");
    veil.setAttribute("aria-hidden", "true");
    note.hidden = true;
    note.setAttribute("role", "dialog");
    note.tabIndex = -1;

    world.append(threads, veil, focus);
    board.append(world, tools, note);
    layout.append(board, legend);
    root.append(title, hint, layout);

    // Розмір поля: картка завширшки 260px, як в анкеті. Розкладки — wide і tall у даних
    const SIZES = { wide: [2600, 1895], tall: [1430, 2760] };
    const cards = new Map();
    let shape = "wide";
    let places = data.layout.wide;
    let [width, height] = SIZES.wide;
    let chosenType = "";
    let opener = null;       // id картки, на яку повернути фокус після закриття віконця

    const point = id => [places[id][0] * width / 100, places[id][1] * height / 100];

    /* ---------- Ниточки ---------- */

    function route(link) {
        const [ax, ay] = point(link.a), [bx, by] = point(link.b);
        const sag = Math.abs(bx - ax) * 0.05;   // легке провисання, як у справжньої нитки
        return "M" + num(ax) + " " + num(ay) + "Q" + num((ax + bx) / 2) + " " + num((ay + by) / 2 + sag) + " " + num(bx) + " " + num(by);
    }

    // Де ділити двоколірну ниточку: посередині тієї частини, що видно між двома картками (0 — перший, 1 — другий)
    function middle(link) {
        const [ax, ay] = point(link.a), [bx, by] = point(link.b);
        const covered = (id, from, to) => {
            const card = cards.get(id);
            const left = card.offsetLeft, top = card.offsetTop, right = left + card.offsetWidth, bottom = top + card.offsetHeight;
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
        let color = data.types[link.types[0]].color;
        const group = svg("g", { class: "relations-thread" });
        const d = route(link);
        if (uneven(link)) {
            const [x1, y1] = point(link.a), [x2, y2] = point(link.b);
            const id = "relations-two-" + (++gradients);
            const gradient = svg("linearGradient", { id, gradientUnits: "userSpaceOnUse", x1, y1, x2, y2 });
            const offset = middle(link).toFixed(3);
            link.types.forEach(type => gradient.append(svg("stop", { offset, "stop-color": data.types[type].color })));
            group.append(gradient);
            color = "url(#" + id + ")";
        }
        group.append(svg("path", { class: "relations-shade", d }),
            svg("path", { class: "relations-line", d, stroke: color }));
        return group;
    }

    function drawThreads() {
        threads.replaceChildren(...links.map(link => {
            const group = thread(link);
            const hit = svg("path", { class: "relations-hit", role: "button", d: route(link) });
            hit.addEventListener("pointerenter", () => highlight(other => other === link, [link.a, link.b], link));
            hit.addEventListener("pointerleave", () => highlight());
            hit.addEventListener("click", () => openLink(link, link.a));
            group.append(hit);
            link.node = group;
            return group;
        }));
    }

    // Яскравими лишаються ниточки, що пройшли перевірку, і картки зі списку. Без аргументів — стан за легендою
    function highlight(test, ids, hovered) {
        const byType = link => !chosenType || link.types.includes(chosenType);
        const pass = test || byType;
        const active = ids || (chosenType ? links.filter(byType).flatMap(link => [link.a, link.b]) : null);
        links.forEach(link => {
            link.node.classList.toggle("is-faded", !pass(link));
            link.node.classList.toggle("is-off", !byType(link));
            link.node.classList.toggle("is-hover", link === hovered);
        });
        cards.forEach((card, id) => card.classList.toggle("is-faded", !!active && !active.includes(id)));
    }

    const linksOf = id => links.filter(link => link.a === id || link.b === id);
    const other = (link, id) => link.a === id ? link.b : link.a;

    /* ---------- Картки ---------- */

    function drawCards() {
        const rnd = random(29);
        cards.forEach(card => card.remove());
        cards.clear();
        people.forEach((person, id) => {
            if (!places[id]) return;
            const card = el("div", "relations-card" + (id === CENTER ? " is-center" : ""));
            card.tabIndex = 0;
            card.setAttribute("role", "button");
            card.setAttribute("aria-label", mainName(person));
            card.style.setProperty("--x", places[id][0]);
            card.style.setProperty("--y", places[id][1]);
            card.style.setProperty("--tilt", num(id === CENTER ? 0 : rnd() * 4 - 2) + "deg");
            // Та сама картка, що в анкеті
            const face = el("div", "character-card");
            face.append(...window.characterCard(person).childNodes);
            card.append(face);
            const mine = linksOf(id);
            const near = [id].concat(mine.map(link => other(link, id)));
            card.addEventListener("pointerenter", event => {
                if (event.pointerType === "mouse") highlight(link => mine.includes(link), near);
            });
            card.addEventListener("pointerleave", () => highlight());
            card.addEventListener("click", () => openPerson(id, id));
            card.addEventListener("keydown", event => {
                if (event.target !== card || (event.key !== "Enter" && event.key !== " ")) return;
                event.preventDefault();
                openPerson(id, id);
            });
            // Клавіатура: картка за краєм екрана сама заїжджає в поле зору
            card.addEventListener("focus", () => {
                board.scrollTop = board.scrollLeft = 0;
                if (card.matches(":focus-visible")) reveal([id]);
            });
            cards.set(id, card);
            world.insertBefore(card, veil);
        });
    }

    /* ---------- Віконце ---------- */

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

    // Кружечок виду взаємин; two — почуття другого, тоді кружечок двоколірний
    function dot(type, two) {
        const node = el("span", "relations-dot");
        node.style.background = two && two !== type
            ? "linear-gradient(90deg, " + data.types[type].color + " 50%, " + data.types[two].color + " 50%)"
            : data.types[type].color;
        return node;
    }

    // Підняти вибране над пеленою і показати віконце там, де воно найменше затуляє картки avoid
    function open(heading, content, ids, shown, avoid, origin) {
        const name = el("h3", "", heading);
        name.id = "relations-note-title";
        note.setAttribute("aria-labelledby", name.id);
        note.replaceChildren(name, ...content, closeButton());
        note.scrollTop = 0;
        highlight();
        cards.forEach((card, id) => {
            card.classList.toggle("is-lifted", ids.includes(id));
            if (ids.includes(id)) card.classList.remove("is-faded");
        });
        focus.replaceChildren(...shown.map(thread));
        board.classList.add("is-open");
        note.hidden = true;
        void note.offsetWidth;   // щоб поява програвалася й тоді, коли віконце вже було відкрите
        note.hidden = false;
        reveal(avoid);
        settle = () => place(ids, avoid, origin);
        settle();
        note.focus({ preventScroll: true });
    }

    // Місце картки на екрані дошки після всіх рухів (goal — куди їде поле)
    function box(id) {
        const card = cards.get(id);
        return { x: card.offsetLeft * goal.k + goal.x, y: card.offsetTop * goal.k + goal.y,
            w: card.offsetWidth * goal.k, h: card.offsetHeight * goal.k };
    }

    function place(ids, avoid, origin) {
        const W = board.clientWidth, H = board.clientHeight, w = note.offsetWidth, h = note.offsetHeight;
        // Головні картки не затуляємо, сусідні — якщо є куди відсунутись
        const boxes = ids.map(id => Object.assign(box(id), { weight: avoid.includes(id) ? 10 : 0.005 }));
        // Кнопки масштабу по змозі теж не накриваємо
        boxes.push({ x: tools.offsetLeft, y: tools.offsetTop, w: tools.offsetWidth, h: tools.offsetHeight, weight: 0.05 });
        // І саму ниточку
        if (avoid.length === 2) {
            const [from, to] = avoid.map(point);
            for (let i = 1; i < 12; i++) {
                boxes.push({ x: (from[0] + (to[0] - from[0]) * i / 12) * goal.k + goal.x - 15,
                    y: (from[1] + (to[1] - from[1]) * i / 12) * goal.k + goal.y - 15, w: 30, h: 30, weight: 0.12 });
            }
        }
        const ox = origin[0] * goal.k + goal.x, oy = origin[1] * goal.k + goal.y;
        let best = null;
        for (let x = 12; x <= Math.max(12, W - w - 12); x += 16) {
            for (let y = 12; y <= Math.max(12, H - h - 12); y += 16) {
                const cover = boxes.reduce((sum, item) => sum + item.weight *
                    Math.max(0, Math.min(x + w + 12, item.x + item.w) - Math.max(x - 12, item.x)) *
                    Math.max(0, Math.min(y + h + 12, item.y + item.h) - Math.max(y - 16, item.y)), 0);
                const cost = cover + Math.hypot(x + w / 2 - ox, y + h / 2 - oy);
                if (!best || cost < best.cost) best = { cost, x, y };
            }
        }
        note.style.left = best.x + "px";
        note.style.top = best.y + "px";
        // Віконце «виростає» з картки або ниточки
        note.style.transformOrigin = (ox - best.x) + "px " + (oy - best.y) + "px";

        // Дошку видно не всю — докручуємо сторінку, щоб віконце було на екрані
        const top = board.getBoundingClientRect().top + best.y;
        if (top < 12 || top + h > window.innerHeight - 12) {
            window.scrollTo({ top: window.scrollY + board.getBoundingClientRect().top, behavior: reduced.matches ? "auto" : "smooth" });
        }
    }

    function openPerson(id, from) {
        if (from) opener = from;
        const person = people.get(id);
        const value = field => field && typeof field === "object" ? field[lang()] : field;
        const facts = el("dl", "relations-facts");
        const heightText = typeof person.height === "number" ? person.height + (lang() === "uk" ? " см" : " cm") : value(person.height);
        [["age", person.age], ["species", value(person.species)], ["type", person.type],
            ["birthday", person.birthday && person.birthday.split("-").reverse().join(".")], ["height", heightText]]
            .filter(row => row[1])
            .forEach(([key, text]) => facts.append(el("dt", "", t(key)), el("dd", "", text)));
        const content = [facts];

        const mine = linksOf(id);
        if (mine.length) {
            const list = el("ul", "relations-people");
            mine.forEach(link => {
                const button = el("button");
                button.type = "button";
                button.append(dot(feeling(link, id), feeling(link, other(link, id))), mainName(people.get(other(link, id))),
                    el("span", "visually-hidden", ", " + data.types[feeling(link, id)][lang()]));
                button.addEventListener("click", () => openLink(link));
                const item = el("li");
                item.append(button);
                list.append(item);
            });
            content.push(list);
        }

        // Сторінка персонажа (page у characters-data.js), а поки її немає — його арти в галереї
        const gallery = window.GALLERY;
        const hasArt = gallery && gallery.works.some(work => (work.chars || []).includes(id) && work.type !== "audience");
        if (person.page || hasArt) {
            const go = el("a", "pill");
            go.href = person.page || "gallery.html?char=" + id;
            const icon = svg("svg", { class: "icon", "aria-hidden": "true" });
            icon.append(svg("use", { href: "#i-arrow-out" }));
            go.append(el("span", "", t(person.page ? "page" : "art")), icon);
            content.push(go);
        }

        const [x, y] = point(id);
        open(person.name[lang()], content, [id].concat(mine.map(link => other(link, id))), mine, [id], [x, y + cards.get(id).offsetHeight / 2]);
        reopen = () => openPerson(id);
    }

    function openLink(link, from) {
        if (from) opener = from;
        // Нерівні почуття — два рядки: хто до кого що відчуває
        const kinds = (uneven(link) ? [link.a, link.b] : [link.a]).map(id => {
            const type = feeling(link, id), name = data.types[type][lang()];
            const kind = el("p", "relations-kind");
            kind.append(dot(type), uneven(link)
                ? mainName(people.get(id)) + " → " + mainName(people.get(other(link, id))) + ": " + name.toLowerCase()
                : name);
            return kind;
        });
        const [ax, ay] = point(link.a), [bx, by] = point(link.b);
        open(mainName(people.get(link.a)) + " — " + mainName(people.get(link.b)), [...kinds, el("p", "", link.text[lang()])],
            [link.a, link.b], [link], [link.a, link.b], [(ax + bx) / 2, (ay + by) / 2]);
        reopen = () => openLink(link);
    }

    let settle = null;       // поставити віконце на місце, напр. після зміни ширини дошки
    let reopen = null;       // що відкрито зараз: перемалювати після зміни мови

    function close(returnFocus) {
        if (note.hidden) return;
        note.hidden = true;
        board.classList.remove("is-open");
        focus.replaceChildren();
        cards.forEach(card => card.classList.remove("is-lifted"));
        reopen = settle = null;
        if (returnFocus && cards.has(opener)) cards.get(opener).focus({ preventScroll: true });
        opener = null;
    }

    veil.addEventListener("click", () => close(false));
    // Escape закриває лише віконце, а бічне меню сайту лишає як було
    window.addEventListener("keydown", event => {
        if (event.key !== "Escape" || note.hidden) return;
        event.stopPropagation();
        close(true);
    }, true);
    // Картка над пеленою теж натискається, а Tab за межі віконця закриває його
    note.addEventListener("focusout", event => {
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
            const swatch = svg("svg", { class: "relations-swatch", viewBox: "0 0 44 22", "aria-hidden": "true" });
            swatch.append(svg("path", { d: "M6 10Q22 14 38 10", stroke: info.color }));
            button.append(swatch, info[lang()]);
            button.addEventListener("click", () => {
                chosenType = chosenType === type ? "" : type;   // повторний клік — знову всі
                close(false);
                drawLegend();
                highlight();
                legend.children[Object.keys(data.types).indexOf(type)].firstChild.focus({ preventScroll: true });
            });
            const item = el("li");
            item.append(button);
            return item;
        }));
    }

    /* ---------- Рух і масштаб ---------- */

    const MAX = 1.6;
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

    const fitScale = () => Math.min((board.clientWidth - 40) / bounds.w, (board.clientHeight - 48) / bounds.h);
    const minScale = () => Math.min(fitScale(), 0.45);

    // Не даємо полю загубитися: менше за дошку — тримається біля центру, більше — з запасом по краях
    function clamp(next) {
        const k = Math.max(minScale(), Math.min(MAX, next.k));
        const axis = (value, size, room) => {
            const slack = shape === "tall" ? 60 : room * 0.3;
            const low = Math.min((room - size * k) / 2, room - size * k) - slack;
            const high = Math.max((room - size * k) / 2, 0) + slack;
            return Math.max(low, Math.min(high, value));
        };
        return { k, x: axis(next.x, width, board.clientWidth), y: axis(next.y, height, board.clientHeight) };
    }

    function paint() {
        world.style.transform = "translate(" + view.x.toFixed(2) + "px," + view.y.toFixed(2) + "px) scale(" + view.k.toFixed(4) + ")";
        world.style.setProperty("--k", (1 / view.k).toFixed(3));   // нитки однаково товсті за будь-якого масштабу
    }

    function glide() {
        frame = 0;
        const rest = Math.abs(goal.x - view.x) + Math.abs(goal.y - view.y) + Math.abs(goal.k - view.k) * 1000;
        const step = rest < 0.6 ? 1 : 0.2;
        ["x", "y", "k"].forEach(key => { view[key] += (goal[key] - view[key]) * step; });
        paint();
        if (step < 1) frame = requestAnimationFrame(glide);
    }

    function moveTo(next, instant) {
        goal = clamp(next);
        if (instant || reduced.matches) {
            cancelAnimationFrame(frame);
            frame = 0;
            Object.assign(view, goal);
            paint();
        } else if (!frame) frame = requestAnimationFrame(glide);
    }

    // Масштаб навколо точки (x, y) дошки: те, що під курсором, лишається на місці
    function zoomAt(x, y, k, instant) {
        const next = Math.max(minScale(), Math.min(MAX, k));
        const ratio = next / goal.k;
        moveTo({ k: next, x: x - (x - goal.x) * ratio, y: y - (y - goal.y) * ratio }, instant);
    }

    function zoomBy(factor) {
        touched = true;
        close(false);
        zoomAt(board.clientWidth / 2, board.clientHeight / 2, goal.k * factor);
    }

    function centerOn(x, y, k, instant) {
        moveTo({ k, x: board.clientWidth / 2 - x * k, y: board.clientHeight / 2 - y * k }, instant);
    }

    // Початковий вигляд: уся дошка, а на телефоні — ближче, з Ехо посередині
    function home(instant) {
        const k = shape === "tall" ? Math.max(fitScale(), 0.5) : fitScale();
        const [x, y] = point(CENTER);
        if (k > fitScale()) centerOn(x, y + cards.get(CENTER).offsetHeight / 2, k, instant);
        else centerOn(bounds.x + bounds.w / 2, bounds.y + bounds.h / 2, k, instant);
    }

    // Показати картки повністю й лишити місце для віконця: якщо вже видно, поле не рухається
    function reveal(ids) {
        const boxes = ids.map(box), W = board.clientWidth, H = board.clientHeight;
        const left = Math.min(...boxes.map(b => b.x)), right = Math.max(...boxes.map(b => b.x + b.w));
        const top = Math.min(...boxes.map(b => b.y)), bottom = Math.max(...boxes.map(b => b.y + b.h));
        const tall = shape === "tall";
        const free = note.hidden || !tall ? 0 : Math.min(note.offsetHeight + 24, H * 0.72);   // знизу на телефоні — віконце
        const side = note.hidden || tall ? 0 : note.offsetWidth + 24;
        const fits = right - left + side <= W - 24 || bottom - top + note.offsetHeight + 24 <= H - 24;
        if (left >= 8 && top >= 12 && right <= W - 8 && bottom <= H - free - 8 && fits) return;
        const k = Math.min(goal.k, goal.k * (W - side - 32) / (right - left), goal.k * (H - free - 40) / (bottom - top));
        const cx = ((left + right) / 2 - goal.x) / goal.k, cy = ((top + bottom) / 2 - goal.y) / goal.k;
        // Тут межі поля не діють, інакше крайні картки не відсунулися б від віконця
        goal = { k, x: (W - side) / 2 - cx * k, y: (H - free) / 2 - cy * k + 6 };
        if (reduced.matches) moveToGoal();
        else if (!frame) frame = requestAnimationFrame(glide);
    }

    function moveToGoal() {
        Object.assign(view, goal);
        paint();
    }

    /* Миша й дотик: один палець рухає, два — масштабують */

    const pointers = new Map();
    let dragged = false, startX = 0, startY = 0, pinch = 0, active = false;

    const local = event => {
        const rect = board.getBoundingClientRect();
        return [event.clientX - rect.left, event.clientY - rect.top];
    };
    const onPanel = event => event.target.closest(".relations-note, .relations-tools");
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
            board.classList.add("is-dragging");
            close(false);
            highlight();
        }
        if (pointers.size === 2) {
            const was = spread();
            pointers.set(event.pointerId, now);
            const next = spread();
            zoomAt(next.x, next.y, goal.k * next.size / (pinch || next.size), true);
            moveTo({ k: goal.k, x: goal.x + next.x - was.x, y: goal.y + next.y - was.y }, true);
            pinch = next.size;
            return;
        }
        pointers.set(event.pointerId, now);
        const dy = now[1] - before[1];
        const y = goal.y;
        moveTo({ k: goal.k, x: goal.x + now[0] - before[0], y: y + dy }, true);
        // Поле вже біля краю — палець гортає сторінку далі, щоб не застрягти на дошці
        const extra = dy - (goal.y - y);
        if (event.pointerType !== "mouse" && Math.abs(extra) > 0.5) {
            window.scrollBy({ top: -extra, behavior: "instant" });
            pointers.set(event.pointerId, local(event));
        }
    });

    ["pointerup", "pointercancel"].forEach(type => window.addEventListener(type, event => {
        if (!pointers.delete(event.pointerId)) return;
        if (!pointers.size) board.classList.remove("is-dragging");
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
        touched = true;
        zoomAt(...local(event), goal.k * 1.6);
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

    function drawTools() {
        const icons = { zoomIn: "M12 5v14M5 12h14", zoomOut: "M5 12h14", zoomFit: "M4 9V4h5M15 4h5v5M20 15v5h-5M9 20H4v-5" };
        const run = { zoomIn: () => zoomBy(1.4), zoomOut: () => zoomBy(1 / 1.4), zoomFit: () => {
            touched = false;
            close(false);
            centerOn(bounds.x + bounds.w / 2, bounds.y + bounds.h / 2, fitScale());
        } };
        tools.replaceChildren(...Object.keys(icons).map(key => {
            const button = el("button");
            button.type = "button";
            button.title = t(key);
            button.setAttribute("aria-label", t(key));
            const icon = svg("svg", { viewBox: "0 0 24 24", "aria-hidden": "true" });
            icon.append(svg("path", { d: icons[key] }));
            button.append(icon);
            button.addEventListener("click", run[key]);
            return button;
        }));
    }

    /* ---------- Малювання ---------- */

    function render() {
        const again = reopen;
        title.textContent = t("title");
        hint.textContent = t("hint");
        world.style.width = width + "px";
        world.style.height = height + "px";
        [threads, focus].forEach(node => node.setAttribute("viewBox", "0 0 " + width + " " + height));
        drawCards();
        drawThreads();
        drawLegend();
        drawTools();
        highlight();
        if (again) again();
    }

    // Вузька сторінка бере високу розкладку; межа та сама, що в relations.css (640px)
    function fit() {
        if (!board.clientWidth) return;   // вкладка схована
        measure();
        const next = layout.clientWidth <= 640 ? "tall" : "wide";
        if (next !== shape) {
            close(false);
            touched = false;
            shape = next;
            places = data.layout[next];
            [width, height] = SIZES[next];
            render();
            measure();
        }
        drawThreads();   // місце поділу двоколірних ниточок залежить від розміру карток
        highlight();
        if (touched) moveTo(goal, true);
        else home(true);
        if (settle) settle();
    }

    document.addEventListener("sitelanguagechange", render);
    render();
    fit();
    new ResizeObserver(fit).observe(board);
})();
