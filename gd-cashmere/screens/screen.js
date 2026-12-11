/* ==========================================================
   GD Cashmere — клікабельні екрани з макета Figma.
   Кожна сторінка — це SVG, експортований із Figma (вектори, тексти, фото).
   Скрипт знаходить у ньому кнопки, посилання, іконки й поля за текстом
   або назвою шару й робить їх живими:
     - переходи між екранами (ROUTES),
     - легке прожимання під час натискання (клас .press),
     - справжні поля вводу поверх полів макета,
     - сердечка «в обране», лічильники кількості, вибір розміру.
   Анімацій майже немає: плавне гортання (proto-scroll.js) і виїзд таблиці розмірів.
   ========================================================== */

(function () {
    "use strict";

    const NS = "http://www.w3.org/2000/svg";
    const body = document.body;
    const DEVICE = body.dataset.device;          // "desk" або "mob"
    const PAGE = body.dataset.page;               // напр. "shop/desktop"
    const svg = document.querySelector("svg.screen");
    const H = svg.viewBox.baseVal.height;
    const HEAD = DEVICE === "mob" ? 52 : 80;      // висота шапки
    if (window.self !== window.top) document.documentElement.classList.add("is-embedded");
    document.addEventListener("touchstart", () => {}, { passive: true });

    /* ---------- Маршрути між екранами ---------- */

    const ROUTES = {
        home:      { desk: "../../desktop/index.html", mob: "../../mobile/index.html" },
        menu:      { desk: "../menu/desktop.html",     mob: "../menu/mob.html" },
        menuMore:  { desk: "../menu/desktop.html",     mob: "../menu/mob-more.html" },
        search:    { desk: "../search/desktop.html",   mob: "../search/mob.html" },
        found:     { desk: "../search/results.html",   mob: "../search/mob-results.html" },
        notFound:  { desk: "../search/empty.html",     mob: "../search/mob-empty.html" },
        shop:      { desk: "../shop/desktop.html",     mob: "../shop/mob.html" },
        filter:    { desk: "../shop/filter.html",      mob: "../shop/mob-filter.html" },
        product:   { desk: "../product/desktop.html",  mob: "../product/mob.html" },
        sizes:     { desk: "../product/sizechart.html", mob: "../product/mob-sizechart.html" },
        cart:      { desk: "../cart/desktop.html",     mob: "../cart/mob.html" },
        order:     { desk: "../order/desktop.html",    mob: "../order/mob.html" },
        signin:    { desk: "../auth/signin.html",      mob: "../auth/mob-signin.html" },
        signup:    { desk: "../auth/signup.html",      mob: "../auth/mob-signup.html" },
        contact:   { desk: "../info/contact.html",     mob: "../info/mob-contact.html" },
        returns:   { desk: "../info/return.html",      mob: "../info/mob-return.html" },
        policy:    { desk: "../info/policy.html",      mob: "../info/mob-policy.html" },
        blog:      { desk: "../info/blog.html",        mob: "../info/mob-blog.html" },
        article:   { desk: "../info/article.html",     mob: "../info/mob-article.html" }
    };
    const url = name => (ROUTES[name] || {})[DEVICE];

    // У кейсі (екран вбудовано в iframe) або з ?stay у адресі кожен екран показує свою частину сайту:
    // його можна гортати, кнопки й посилання прожимаються, але нікуди не ведуть
    const STAY = window.self !== window.top || new URLSearchParams(location.search).has("stay");

    function go(action) {
        if (!action || STAY) return;
        if (action === "back") { history.length > 1 ? history.back() : (location.href = url("home")); return; }
        if (action.startsWith("toast:")) { toast(action.slice(6)); return; }
        if (action.startsWith("then:")) {          // «then:повідомлення|маршрут» — показати й перейти
            const [msg, route] = action.slice(5).split("|");
            toast(msg);
            setTimeout(() => go(route), 900);
            return;
        }
        const href = url(action);
        if (href) location.href = href;
    }

    /* ---------- Повідомлення (без анімації) ---------- */

    const toastEl = document.createElement("div");
    toastEl.className = "toast";
    toastEl.setAttribute("role", "status");
    body.append(toastEl);
    let toastTimer = 0;
    function toast(text) {
        toastEl.textContent = text;
        toastEl.classList.add("is-on");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove("is-on"), 2200);
    }
    const soon = name => "toast:«" + name + "» — є в макеті, у прототипі цієї сторінки немає";

    /* ---------- Допоміжне ---------- */

    const norm = s => (s || "").replace(/[\s ]+/g, " ").trim().toLowerCase().replace(/[’']/g, "'");
    // Текст елемента; якщо Figma розбила слово на кілька tspan («П» + «ро нас») — збираємо за порядком x
    function label(el) {
        if (el.tagName === "text") {
            const spans = Array.from(el.querySelectorAll("tspan"));
            if (spans.length > 1) {
                const rows = spans.map(sp => [parseFloat(sp.getAttribute("y")) || 0, parseFloat(sp.getAttribute("x")) || 0, sp.textContent]);
                rows.sort((a, b) => (Math.abs(a[0] - b[0]) > 2 ? a[0] - b[0] : a[1] - b[1]));
                return norm(rows.map(r => r[2]).join(""));
            }
        }
        return norm(el.textContent) || norm(el.id);
    }
    const box = el => { try { return el.getBBox(); } catch (e) { return { x: 0, y: 0, width: 0, height: 0 }; } };
    // Положення елемента в координатах макета (з урахуванням transform предків)
    function rect(el) {
        const b = box(el);
        const m = el.getCTM && el.getCTM();
        const sm = svg.getCTM();
        if (!m || !sm) return b;
        const k = sm.inverse().multiply(m);
        const p = new DOMPoint(b.x, b.y).matrixTransform(k);
        const q = new DOMPoint(b.x + b.width, b.y + b.height).matrixTransform(k);
        return { x: Math.min(p.x, q.x), y: Math.min(p.y, q.y), width: Math.abs(q.x - p.x), height: Math.abs(q.y - p.y) };
    }
    // Верх футера — над заголовком «Стиль, що надихає щодня» (на коротких екранах футера немає)
    const footHead = Array.from(svg.querySelectorAll("text")).find(t => /надихає щодня/i.test(t.textContent));
    const FOOT_TOP = footHead ? rect(footHead).y - (DEVICE === "mob" ? 40 : 90) : Infinity;
    const zoneOf = r => (r.y + r.height <= HEAD + 4 ? "head" : r.y >= FOOT_TOP ? "foot" : "body");
    const done = new WeakSet();

    // Обгортає елемент SVG у посилання з прожиманням і запасом під палець
    function link(el, action, opts = {}) {
        if (!el || done.has(el) || el.closest("a")) return null;
        done.add(el);
        const r = box(el);
        const a = document.createElementNS(NS, "a");
        a.setAttribute("href", "#");
        a.setAttribute("class", "press" + (opts.cls ? " " + opts.cls : ""));
        a.setAttribute("role", "button");
        a.setAttribute("aria-label", opts.label || el.textContent.trim() || el.id || "");
        el.replaceWith(a);
        a.append(el);
        const pad = opts.pad != null ? opts.pad : (r.width < 40 || r.height < 30 ? 10 : 2);
        const hit = document.createElementNS(NS, "rect");
        hit.setAttribute("x", r.x - pad); hit.setAttribute("y", r.y - pad);
        hit.setAttribute("width", r.width + pad * 2); hit.setAttribute("height", r.height + pad * 2);
        hit.setAttribute("fill", "transparent");
        hit.setAttribute("class", "hit");
        a.prepend(hit);
        a.addEventListener("click", e => {
            e.preventDefault();
            if (typeof action === "function") action(a, el); else go(action);
        });
        return a;
    }

    /* ---------- Правила: текст або назва шару → дія ---------- */

    // [зона, регулярний вираз для тексту/назви шару, дія]
    const TEXT_RULES = [
        // Шапка
        ["head", /^магазин$/, "menu"],
        ["head", /^контакти$/, "contact"],
        ["head", /^ua$/, "toast:Сайт працює українською — перемикач мов у повній версії"],
        // Футер
        ["foot", /^жінкам$|^чоловікам$/, "shop"],
        ["foot", /^улюбленцям$/, soon("Улюбленцям")],
        ["foot", /lookbook|^l ?ookbook$/, "home"],
        ["foot", /^сертифікат$/, soon("Подарунковий сертифікат")],
        ["foot", /^про нас$|^п ?ро нас$/, soon("Про нас")],
        ["foot", /^блог$|^б ?лог$/, "blog"],
        ["foot", /^контакти$|^к ?онтакти$/, "contact"],
        ["foot", /^співпраця$/, soon("Співпраця")],
        ["foot", /^оплата та доставка$/, soon("Оплата та доставка")],
        ["foot", /^обмін та повернення$/, "returns"],
        ["foot", /^публічна оферта$/, soon("Публічна оферта")],
        ["foot", /^політика конфіденційності$/, "policy"],
        ["foot", /^догляд$/, soon("Догляд")],
        ["foot", /^info@gdcashmere\.com$/, "toast:info@gdcashmere.com"],
        ["foot", /^\+38 \(097\) 582-62-86$/, "toast:+38 (097) 582-62-86"],
        // Кнопки й посилання в тілі сторінки
        ["any", /^головна сторінка$/, "home"],
        ["body", /^головна$/, "home"],
        ["body", /^перейти до покупок$|^перейти до каталогу$|^побачити більше$/, "shop"],
        ["body", /^оформити замовлення$/, "order"],
        ["body", /^підтвердити замовлення$/, "then:Дякуємо! Замовлення оформлено|home"],
        ["body", /^додати до кошика$/, "then:Додано в кошик|cart"],
        ["body", /^сповістити мене$/, "toast:Повідомимо, щойно товар з'явиться"],
        ["body", /^увійти в акаунт$/, "then:Вітаємо в особистому кабінеті|home"],
        ["body", /^створити акаунт$/, "then:Акаунт створено|home"],
        ["body", /^зареєструйтесь$/, "signup"],
        ["body", /^увійти$/, "signin"],
        ["body", /^забули пароль\?$/, "toast:Посилання для відновлення пароля надіслано на e-mail"],
        ["body", /^політики конфіденційності$/, "policy"],
        ["body", /^наші контакти$/, "contact"],
        ["body", /^оплата і доставка$|^оплата та доставка$/, soon("Оплата та доставка")],
        ["body", /^обмін та повернення$/, "returns"],
        ["body", /^зв'язатися з нами$/, "contact"],
        ["body", /^таблиця розмірів$/, "sizes"],
        ["body", /^фільтр( \(\d\))?$/, "filter"],
        ["body", /^застосувати$/, "then:Фільтр застосовано|shop"],
        ["body", /^очистити$|^скинути обрані способи$/, "toast:Вибір скинуто"],
        ["body", /^назад до кошика$/, "cart"],
        ["body", /^назад$/, "back"],
        ["body", /^магазин$|^жіноча колеція$|^жіночка колекція$|^жіноча колекція$|^сукні та спідниці$/, "shop"],
        ["body", /^блог$/, "blog"],
        ["body", /^lookbook$/, "home"],
        ["body", /^сортування$/, "toast:Сортування: «Більш релевантне»"],
        ["body", /^видалити$/, "toast:Товар видалено з кошика"]
    ];

    // Іконки за назвою шару
    const ICON_RULES = [
        [/^iconamoon:search-thin/, "head", "search"],
        [/^hugeicons:user/, "head", "signin"],
        [/^iconamoon:shopping-bag-thin/, "head", "cart"],
        [/^(ri:instagram-fill|ic:baseline-tiktok|mage:threads-square|eva:facebook-fill)/, "any", "toast:Соцмережі GD Cashmere відкриються в новій вкладці"],
        [/^fluent:delete-28-regular/, "any", "toast:Товар видалено з кошика"],
        [/^material-symbols-light:filter-list/, "any", "filter"],
        [/^fluent-mdl2:sort/, "any", "toast:Сортування: «Більш релевантне»"],
        [/^line-md:play-filled|^button_2$/, "any", "toast:Тут буде відео товару"],
        [/^iconoir:eye/, "any", eyeToggle]
    ];

    // Окремі правила для екранів (закрити панель, стрілки «назад» тощо)
    const CROSS = {
        "menu/desktop": "home", "menu/mob": "home", "menu/mob-more": "home",
        "search/desktop": "home", "search/results": "search", "search/empty": "search",
        "search/mob": "home", "search/mob-results": "search", "search/mob-empty": "search",
        "shop/filter": "shop", "shop/mob-filter": "shop",
        "product/sizechart": "product", "product/mob-sizechart": "product"
    };

    /* ---------- Застосування правил ---------- */

    // Сторінка 404: кнопка «Головна сторінка» активна й прожимається, але нікуди не веде
    if (PAGE.startsWith("404/")) {
        svg.querySelectorAll('g[id^="button"]').forEach(g => link(g, () => {}, { label: "Головна сторінка" }));
    }

    // Таблиця розмірів (десктоп): хрестик або клік по затемненню — панель плавно виїжджає праворуч,
    // затемнення згасає. «Таблиця розмірів» на сторінці товару — панель заїжджає назад (стилі — screen.css)
    if (PAGE === "product/sizechart") {
        const sheet = svg.querySelector('g[id="Таблиця розмірів_3"]');
        const dim = svg.querySelector('rect[id="Rectangle 52"]');
        if (sheet && dim) {
            sheet.classList.add("sheet-panel");
            dim.classList.add("sheet-dim");
            const setOpen = on => body.classList.toggle("sheet-closed", !on);
            const cross = sheet.querySelector('g[id^="system-uicons:cross"]');
            if (cross) link(cross, () => setOpen(false), { label: "Закрити" });
            dim.addEventListener("click", () => setOpen(false));
            const opener = svg.querySelector('text[id="Таблиця розмірів_2"]');
            if (opener) link(opener, () => setOpen(true), { label: "Таблиця розмірів" });
        }
    }

    // Тексти (беремо найближчу групу-кнопку, якщо текст у ній)
    const texts = Array.from(svg.querySelectorAll("text"));
    texts.forEach(t => {
        const s = label(t);
        if (!s) return;
        const r = rect(t);
        const zone = zoneOf(r);
        const parent = t.parentNode && t.parentNode.id ? norm(t.parentNode.id) : "";
        const big = parseFloat(getComputedStyle(t).fontSize) > 22;   // заголовки не робимо посиланнями
        for (const [z, re, action] of TEXT_RULES) {
            if (z !== "any" && z !== zone) continue;
            if (!re.test(s) && !re.test(norm(t.id)) && !re.test(parent)) continue;
            if (big && zone === "body") break;
            const btn = t.closest('g[id^="button"]');
            link(btn && !btn.closest("a") ? btn : t, action);
            break;
        }
    });

    // Кнопки без підпису в правилах (напр. «Переглянути» на головній) — ведуть на головну
    svg.querySelectorAll('g[id^="button"]').forEach(g => {
        if (g.closest("a")) return;
        const s = label(g);
        if (/переглянути|ереглянути/.test(s)) link(g, "home");
    });

    // Іконки
    svg.querySelectorAll("g[id]").forEach(g => {
        if (g.closest("a")) return;
        const id = g.id;
        for (const [re, z, action] of ICON_RULES) {
            if (!re.test(id)) continue;
            if (z !== "any" && zoneOf(rect(g)) !== z) continue;
            link(g, action, { label: id });
            break;
        }
    });

    // Хрестик «закрити»
    svg.querySelectorAll('g[id^="system-uicons:cross"]').forEach(g => link(g, CROSS[PAGE] || "back", { label: "Закрити" }));

    // Логотип у шапці — на головну: група без тексту, широка й низька
    svg.querySelectorAll("g").forEach(g => {
        if (g.closest("a") || g.querySelector("text, g")) return;
        const r = rect(g);
        if (zoneOf(r) !== "head") return;
        if (r.width > 110 && r.width < 240 && r.height > 8 && r.height < 22) link(g, "home", { label: "GD Cashmere" });
    });

    // Бургер у мобільній шапці — три тонкі лінії ліворуч
    if (DEVICE === "mob") {
        const lines = Array.from(svg.querySelectorAll("rect, path, line")).filter(el => {
            if (el.closest("a")) return false;
            const r = rect(el);
            return r.y < HEAD && r.x < 40 && r.x > 8 && r.width >= 10 && r.width <= 16 && r.height <= 2;
        });
        if (lines.length >= 3) {
            const g = document.createElementNS(NS, "g");
            lines[0].before(g);
            lines.forEach(l => g.append(l));
            link(g, PAGE.startsWith("menu/") ? "home" : "menu", { label: "Меню", pad: 14 });
        }
    }

    // Мобільне меню: «Жінкам» і «+/−» розгортають підменю
    if (PAGE === "menu/mob" || PAGE === "menu/mob-more") {
        const target = PAGE === "menu/mob" ? "menuMore" : "menu";
        texts.forEach(t => { if (label(t) === "жінкам") link(t, target); });
        const first = svg.querySelector('g[id="mdi-light:plus"]');
        if (first) link(first, target, { label: "Жінкам" });
        texts.forEach(t => {
            const s = label(t);
            if (/^(чоловікам|аксесуари|додатково|outlet)$/.test(s)) link(t, "shop");
            else if (/^(джемпери|кардигани|сукні та спідниці|брюки та костюми|верхній одяг|топи та футболки|сорочки)$/.test(s)) link(t, "shop");
            else if (s === "lookbook") link(t, "home");
        });
        svg.querySelectorAll('g[id^="mdi-light:plus"]').forEach(g => link(g, "shop", { label: "Розгорнути" }));
    }

    // Десктопне меню: усі пункти ведуть у каталог
    if (PAGE === "menu/desktop") {
        texts.forEach(t => {
            const r = rect(t);
            if (r.y > 90 && r.y < 640 && r.x > 240 && r.x < 1400 && !/^new$/.test(label(t))) link(t, "shop");
        });
    }

    // Пошук: популярні запити
    if (PAGE.startsWith("search/")) {
        texts.forEach(t => { if (/^(джампер|спідниця|кардиган|туфлі|светр)$/.test(label(t))) link(t, "found"); });
    }

    // Каталог, результати пошуку, рекомендації: фото товару → картка товару
    if (/^(shop\/|search\/(results|mob-results)|product\/(desktop|mob)$|cart\/)/.test(PAGE)) {
        svg.querySelectorAll('rect[fill^="url(#pattern"]').forEach(img => {
            const r = rect(img);
            if (r.width < 100 || r.height < 100 || zoneOf(r) !== "body") return;
            if (/^product\//.test(PAGE) && r.y < (DEVICE === "mob" ? 1400 : 5300)) return;
            link(img, "product", { label: "Відкрити товар", pad: 0 });
        });
    }

    // Блог: картки статей → стаття
    if (PAGE === "info/blog" || PAGE === "info/mob-blog") {
        svg.querySelectorAll('rect[fill^="url(#pattern"]').forEach(img => {
            const r = rect(img);
            if (r.width > 150 && zoneOf(r) === "body") link(img, "article", { label: "Відкрити статтю", pad: 0 });
        });
        texts.forEach(t => { if (/^(все|догляд та якість|стиль та натхнення|матеріал|колекції gd cashmere|подарунки та ідеї)$/.test(label(t))) link(t, "toast:Статті відфільтровано за темою"); });
    }

    // Стрілки «назад» у хлібних крихтах/кошику
    svg.querySelectorAll('g[id^="weui:arrow-outlined"]').forEach(g => {
        const r = rect(g);
        if (zoneOf(r) === "body" && r.y < 140) link(g, PAGE.startsWith("order/") ? "cart" : "back", { label: "Назад" });
    });

    /* ---------- Обране ---------- */

    svg.querySelectorAll('g[id^="mdi-light:heart"]').forEach(g => {
        link(g, (a, el) => {
            const on = !a.classList.contains("liked");
            a.classList.toggle("liked", on);
            toast(on ? "Додано в обране" : "Прибрано з обраного");
        }, { label: "В обране" });
    });

    /* ---------- Кількість товару: «−» тонка риска, «+» хрестик ---------- */

    const plus = Array.from(svg.querySelectorAll('g[id^="mdi-light:plus"]')).filter(g => !g.closest("a"));
    plus.forEach(g => {
        const r = rect(g);
        const minus = r.height < 4;
        // число між «−» і «+» на тому самому рядку
        const num = texts.find(t => {
            if (!/^\d+$/.test(label(t))) return false;
            const q = rect(t);
            return Math.abs((q.y + q.height / 2) - (r.y + r.height / 2)) < 14 && Math.abs(q.x - r.x) < 70;
        });
        if (!num) {
            // «+» біля розділів «Опис/Матеріал…» — розгортання
            link(g, "toast:Розділ розгорнеться в повній версії", { label: "Розгорнути" });
            return;
        }
        link(g, () => {
            const span = num.querySelector("tspan") || num;
            const v = Math.max(1, (parseInt(span.textContent, 10) || 1) + (minus ? -1 : 1));
            span.textContent = String(v);
        }, { label: minus ? "Менше" : "Більше" });
    });

    /* ---------- Розміри: XS…XXL ---------- */

    texts.filter(t => /^(xxs|xs|s|m|l|xl|xxl)$/.test(label(t)) && zoneOf(rect(t)) === "body" && /^product\/(desktop|mob)$/.test(PAGE))
        .forEach(t => link(t, a => {
            svg.querySelectorAll("a.size-on").forEach(x => x.classList.remove("size-on"));
            a.classList.add("size-on");
            toast("Обрано розмір " + t.textContent.trim());
        }, { cls: "size", pad: 8 }));

    /* ---------- Каталог: категорії ---------- */

    if (PAGE.startsWith("shop/")) {
        texts.forEach(t => {
            const s = label(t);
            if (/^(верхній одяг|сорочки|джемпери|кардигани|топи|брюки|жакети|шапки та шарфи|рукавички|взуття|сумки|аксесуари)$/.test(s) && zoneOf(rect(t)) === "body")
                link(t, "toast:Категорія «" + t.textContent.trim() + "»", { pad: 8 });
            if (/^(1|2|3|4|10)$/.test(s) && zoneOf(rect(t)) === "body" && rect(t).y > 1800) link(t, "toast:Сторінка " + s + " каталогу", { pad: 10 });
        });
    }

    /* ---------- Оформлення: перемикачі (радіокнопки) ---------- */

    if (PAGE.startsWith("order/")) {
        const GROUPS = [["так", "ні"], ["нова пошта", "кур'єром нової пошти", "самовивіз із трц"], ["оплата картою", "оплата частинами", "оплата при доставці"]];
        const circles = Array.from(svg.querySelectorAll("circle"));
        const ring = t => {
            const r = rect(t), cy = r.y + r.height / 2;
            return circles.find(c => c.getAttribute("stroke") && Math.abs(c.cy.baseVal.value - cy) < 12 && r.x - c.cx.baseVal.value > 0 && r.x - c.cx.baseVal.value < 34);
        };
        const dotOf = c => circles.find(d => d !== c && d.getAttribute("fill") && d.getAttribute("fill") !== "none" && Math.abs(d.cx.baseVal.value - c.cx.baseVal.value) < 1 && Math.abs(d.cy.baseVal.value - c.cy.baseVal.value) < 1);
        GROUPS.forEach(names => {
            const opts = names.map(n => texts.find(t => label(t) === n)).filter(Boolean).map(t => ({ t, c: ring(t) })).filter(o => o.c);
            opts.forEach(o => {
                link(o.t, () => {
                    opts.forEach(x => { const d = dotOf(x.c); if (d) d.setAttribute("visibility", "hidden"); });
                    let d = dotOf(o.c);
                    if (!d) {
                        d = document.createElementNS(NS, "circle");
                        d.setAttribute("cx", o.c.cx.baseVal.value); d.setAttribute("cy", o.c.cy.baseVal.value);
                        d.setAttribute("r", 6); d.setAttribute("fill", "#3F3832");
                        o.c.after(d); circles.push(d);
                    }
                    d.setAttribute("visibility", "visible");
                }, { pad: 30 });
            });
        });
    }

    /* ---------- Чекбокси у фільтрі ---------- */

    // Квадратик ліворуч від підпису: якщо позначено — ховаємо галочку, якщо ні — копіюємо галочку сюди
    const checks = Array.from(svg.querySelectorAll('g[id^="ion:checkbox"]'));
    function checkbox(t) {
        const r = rect(t), cy = r.y + r.height / 2;
        let mark = checks.find(g => { const q = rect(g); return Math.abs(q.y + q.height / 2 - cy) < 10 && r.x - (q.x + q.width) > -2 && r.x - (q.x + q.width) < 40; });
        let square = Array.from(svg.querySelectorAll("rect, path")).find(el => {
            if (el.closest('g[id^="ion:checkbox"]')) return false;
            const q = rect(el);
            return q.width > 12 && q.width < 22 && Math.abs(q.height - q.width) < 3 && Math.abs(q.y + q.height / 2 - cy) < 10 && r.x - (q.x + q.width) > -2 && r.x - (q.x + q.width) < 40;
        });
        if (!mark && !square) return;
        link(t, () => {
            if (mark) {
                const hide = mark.getAttribute("visibility") !== "hidden";
                mark.setAttribute("visibility", hide ? "hidden" : "visible");
                if (hide && !square) {
                    // порожній квадратик на місці галочки
                    const q = rect(mark);
                    square = document.createElementNS(NS, "rect");
                    square.setAttribute("x", q.x + 0.5); square.setAttribute("y", q.y + 0.5);
                    square.setAttribute("width", q.width - 1); square.setAttribute("height", q.height - 1);
                    square.setAttribute("rx", 1.5); square.setAttribute("fill", "none");
                    square.setAttribute("stroke", "#292420"); square.setAttribute("stroke-opacity", "0.32");
                    mark.before(square);
                }
                return;
            }
            if (!checks.length) return;
            const src = checks[0], q = rect(square), sr = rect(src);
            mark = src.cloneNode(true);
            mark.removeAttribute("id");
            mark.setAttribute("transform", "translate(" + (q.x + q.width / 2 - (sr.x + sr.width / 2)) + " " + (q.y + q.height / 2 - (sr.y + sr.height / 2)) + ")");
            mark.setAttribute("pointer-events", "none");
            square.after(mark);
            checks.push(mark);
        }, { pad: 8 });
    }
    if (PAGE.includes("filter") || PAGE.startsWith("shop/")) {
        texts.forEach(t => {
            const s = label(t);
            if (/^(xs|s|m|l|xl|xxl|бежевий|білий|блактиний|жовтий|зелений|коричневий|осінь-зіма|весна-літо)$/.test(s) && zoneOf(rect(t)) === "body") checkbox(t);
            if (s === "показати більше") link(t, "toast:Усі кольори — у повній версії");
        });
    }

    /* ---------- Поля вводу поверх полів макета ---------- */

    const FIELDS = /^(e-mail|пароль|ім'я|прізвище|призвіще|телефон|підтвердити пароль|я шукаю\.\.\.|введіть текст|пошук|ваш email|область|місто|відділення нової пошти)$/;
    texts.forEach(t => {
        const s = label(t);
        if (!FIELDS.test(s) || t.closest("a")) return;
        const r = rect(t);
        const cs = getComputedStyle(t);
        // ширина поля — до лінії під текстом (шукаємо найближчу горизонтальну лінію)
        let width = DEVICE === "mob" ? 300 : 400;
        const line = Array.from(svg.querySelectorAll("path, rect, line")).find(el => {
            const q = rect(el);
            return q.height <= 2 && q.width > 120 && q.y > r.y && q.y - (r.y + r.height) < 24 && Math.abs(q.x - r.x) < 16;
        });
        if (line) width = rect(line).width - (r.x - rect(line).x) - 30;
        const fo = document.createElementNS(NS, "foreignObject");
        fo.setAttribute("x", r.x - 2); fo.setAttribute("y", r.y - 6);
        fo.setAttribute("width", Math.max(120, width)); fo.setAttribute("height", r.height + 12);
        const input = document.createElement("input");
        input.className = "field";
        input.placeholder = t.textContent.trim();
        input.type = /пароль/.test(s) ? "password" : /e-?mail/.test(s) ? "email" : /телефон/.test(s) ? "tel" : "text";
        input.setAttribute("aria-label", input.placeholder);
        input.style.font = cs.fontWeight + " " + cs.fontSize + "/" + (r.height + 12) + "px " + cs.fontFamily;
        input.style.letterSpacing = cs.letterSpacing;
        input.style.color = cs.fill && cs.fill !== "none" ? cs.fill : "";
        fo.append(input);
        t.after(fo);
        t.setAttribute("visibility", "hidden");
        // Пошук: Enter → результати або «нічого не знайдено»
        if (/я шукаю|^пошук$/.test(s)) {
            input.addEventListener("keydown", e => {
                if (e.key !== "Enter") return;
                const q = input.value.trim().toLowerCase();
                if (PAGE.startsWith("info/")) { toast("Шукаємо статті: «" + input.value.trim() + "»"); return; }
                go(!q ? "found" : /топ|джамп|кардиг|светр|спідн/.test(q) ? "found" : "notFound");
            });
        }
        if (s === "ваш email") {
            input.addEventListener("keydown", e => {
                if (e.key !== "Enter") return;
                const ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(input.value.trim());
                toast(ok ? "Дякуємо! Ви підписані на новини" : "Перевірте e-mail");
                if (ok) input.value = "";
            });
        }
    });

    // Показати / сховати пароль
    function eyeToggle(a) {
        const fo = Array.from(svg.querySelectorAll("foreignObject input[type=password], foreignObject input.was-password"))
            .sort((p, q) => Math.abs(rect(p.parentNode).y - rect(a).y) - Math.abs(rect(q.parentNode).y - rect(a).y))[0];
        if (!fo) return;
        const show = fo.type === "password";
        fo.type = show ? "text" : "password";
        fo.classList.toggle("was-password", show);
    }

    /* ---------- Напівпрозорий фон за панеллю пошуку/меню → закрити ---------- */

    const OVERLAY = { "menu/desktop": 700, "search/desktop": 420, "search/results": 820, "search/empty": 420 };
    if (OVERLAY[PAGE]) {
        svg.addEventListener("click", e => {
            if (e.target.closest("a, foreignObject")) return;
            const p = new DOMPoint(e.clientX, e.clientY).matrixTransform(svg.getScreenCTM().inverse());
            if (p.y > OVERLAY[PAGE]) go("home");
        });
    }

    /* ---------- Сторінка кейсу може попросити прокрутити екран угору ---------- */

    window.addEventListener("message", e => {
        if (e.data && e.data.type === "gd:scrollTop") window.scrollTo({ top: 0, behavior: "smooth" });
    });
})();
