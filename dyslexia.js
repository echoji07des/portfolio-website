/* ==========================================================
   Режим «Зручне читання / Easy reading» (тумблер у Settings).
   Шрифт, кернінг і міжрядковий тут свої, незалежні від основного шрифту сайту (стилі — style.css, html.font-accessible).
   Тексти для читання (біографії, історії, політики, описи, відповіді) скрипт не стискає: їх вигляд — у style.css,
   блок «Зручне читання», а сторінка просто стає довшою. Решту інтерфейсу він тримає в тих самих розмірах:
   1) міряє кожен текст у звичайному вигляді сайту;
   2) вмикає режим і підбирає для нього найпросторіші значення, які ще вміщуються в той самий розмір:
      - абзаци: спершу широкі відступи між літерами, далі вужчі, в кінці — трохи менший кегль (не дрібніше MIN_TEXT);
        зайвий рядок забирає порожнє місце під текстом, тож картка чи колонка не ростуть;
      - кнопки, вкладки, пункти меню: ширина й висота лишаються початковими, розрядка береться з бічних полів;
      - однакові елементи (усі теги, усі описи карток) мають однаковий кегль і відступи;
      - заголовки: майже без розрядки, бо великі літери й так добре розрізняються.
   Рекомендації: British Dyslexia Association Style Guide і WCAG 1.4.12 (міжрядковий 1.5,
   проміжок між словами щонайменше 3.5 проміжку між літерами, без курсиву й суцільних великих літер).
   Підключає prefs.js, і лише тоді, коли режим увімкнено.
   ========================================================== */

(function () {
    "use strict";

    const root = document.documentElement;
    const LEADING = 1.5;       // міжрядковий у абзацах
    const MIN_TEXT = 15;       // найменший кегль абзацу, якщо в дизайні він більший
    const TITLE_FROM = 24;     // від цього кегля текст вважаємо заголовком
    // Кроки від найпросторішого до найщільнішого: [між літерами, між словами (em), масштаб кегля]
    const TEXT_STEPS  = [[0.12, 0.42, 1], [0.08, 0.28, 1], [0.05, 0.18, 1], [0.035, 0.125, 1], [0.035, 0.125, 0.97], [0.035, 0.125, 0.94]];
    const LABEL_STEPS = [[0.05, 0.18, 1], [0.035, 0.125, 1], [0.02, 0.08, 1], [0.01, 0.06, 0.97], [0, 0.05, 0.94], [0, 0.04, 0.9], [0, 0.03, 0.86]];
    const TITLE_STEPS = [[0.02, 0.08, 1], [0.01, 0.06, 0.95], [0, 0.05, 0.9], [0, 0.04, 0.85], [0, 0.03, 0.8], [0, 0, 0.75], [0, 0, 0.7], [0, 0, 0.65]];
    // Слайди презентацій — це картинка-дизайн, їхні шрифти не чіпаємо. Тексти для читання ростуть вільно (style.css)
    const SKIP = ".fp-scroll, .lb, svg, script, style, noscript, iframe, .sprite, " +
        ".char-bio-page > p, .legal-copy :is(p, li), .acc-body :is(p, li), .section-text p";
    const PROPS = ["--dys-fs", "--dys-lh", "--dys-ls", "--dys-ws", "--dys-mb", "--dys-px", "--dys-mx", "--dys-ih"];
    const MARKS = ["data-dys", "data-dys-mb", "data-dys-px", "data-dys-mx", "data-dys-ih"];
    const KEEP_GAP = 10;       // стільки порожнього місця лишати під абзацом

    const on = () => root.classList.contains("font-accessible");

    // Елементи, у яких є власний текст (без вкладених у рядок <b>, <a>, <span> — вони успадковують від абзацу)
    function hosts() {
        const found = [];
        const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
        const seen = new Set();
        while (walker.nextNode()) {
            if (!walker.currentNode.data.trim()) continue;
            let el = walker.currentNode.parentElement;
            if (!el || el.closest(SKIP)) continue;
            while (el.parentElement && getComputedStyle(el).display === "inline") el = el.parentElement;
            if (!seen.has(el)) { seen.add(el); found.push(el); }
        }
        return found;
    }

    const range = document.createRange();
    function textBox(el) {
        range.selectNodeContents(el);
        return range.getBoundingClientRect();
    }

    // Порожнє місце під текстом до наступного елемента
    function gapBelow(el, box) {
        let node = el;
        for (let i = 0; i < 4 && node && node !== document.body; i += 1) {
            const next = node.nextElementSibling;
            if (next) {
                const r = next.getBoundingClientRect();
                return r.height && r.top >= box.bottom - 1 ? r.top - box.bottom : 0;
            }
            node = node.parentElement;
            if (node && node.getBoundingClientRect().bottom - box.bottom > 2) return 0;
        }
        return 0;
    }

    const sidePadding = cs => parseFloat(cs.paddingLeft) + parseFloat(cs.paddingRight);

    function clear() {
        document.querySelectorAll("[data-dys], [data-dys-ih]").forEach(el => {
            MARKS.forEach(m => el.removeAttribute(m));
            PROPS.forEach(p => el.style.removeProperty(p));
        });
    }

    function set(item, step) {
        const [ls, ws, scale] = step;
        let size = item.size * scale;
        if (item.kind === "text") size = Math.max(size, Math.min(item.size, MIN_TEXT));
        const s = item.el.style;
        s.setProperty("--dys-fs", size.toFixed(2) + "px");
        s.setProperty("--dys-ls", ls + "em");
        s.setProperty("--dys-ws", ws + "em");
        // Абзац — 1.5 від кегля; кнопки й заголовки — як було, щоб не змінилася висота
        s.setProperty("--dys-lh", (item.kind === "text" ? size * LEADING : item.leading).toFixed(2) + "px");
    }

    function fits(item) {
        if (item.kind === "text") return item.el.getBoundingClientRect().height <= item.height + item.slack + 1;
        const box = textBox(item.el);
        return box.width <= item.room + 0.5 && box.height <= item.textHeight + item.leading * 0.5;
    }

    function fit() {
        if (!on() || !document.body) return;
        const scrollY = window.scrollY;
        root.classList.add("dys-measure");

        // 1. Розміри у звичайному вигляді
        clear();
        root.classList.remove("font-accessible");
        const items = [];
        hosts().forEach(el => {
            const box = el.getBoundingClientRect();
            if (!box.width || !box.height) return;      // схований елемент — порахуємо, коли з'явиться
            const cs = getComputedStyle(el);
            const size = parseFloat(cs.fontSize);
            const leading = parseFloat(cs.lineHeight) || size * 1.2;
            const text = textBox(el);
            const inner = el.clientWidth ? el.clientWidth - sidePadding(cs) : text.width;
            const many = text.height > leading * 1.6;
            const kind = size >= TITLE_FROM ? "title" : many ? "text" : "label";
            // Кнопка завширшки як текст: половину бічних полів (своїх або батька) можна віддати розрядці
            let spare = 0, padOf = "", pad = 0;
            if (kind === "label" && inner - text.width < 2) {
                pad = sidePadding(cs);
                padOf = "own";
                if (pad < 8 && el.parentElement.matches("a, button")) {
                    const outer = getComputedStyle(el.parentElement);
                    // Пункт меню на всю ширину має власний запас (порожнє місце до стрілки), текст не зсуваємо
                    const used = Array.from(el.parentElement.children).reduce((sum, c) => sum + c.getBoundingClientRect().width, 0);
                    const wide = el.parentElement.clientWidth - sidePadding(outer) - used > 40;
                    pad = wide ? 0 : sidePadding(outer);
                    padOf = wide ? "" : "parent";
                }
                spare = pad * 0.5;
            }
            items.push({
                el, size, leading,
                kind, pad, padOf,
                height: box.height,
                slack: kind === "text" ? Math.max(0, gapBelow(el, box) - KEEP_GAP) : 0,
                marginBottom: parseFloat(cs.marginBottom) || 0,
                textWidth: text.width,
                textHeight: text.height,
                room: Math.max(text.width, inner) + spare,
                // Однакові елементи — однакова типографіка
                group: [kind, size, el.tagName, el.className && el.className.baseVal === undefined ? el.classList[0] || "" : "", el.parentElement.classList[0] || ""].join("|")
            });
        });

        // Картки проєктів: під описом немає запасу, тому зайвий рядок компенсує висота фото
        const cards = Array.from(document.querySelectorAll(".portfolio-card")).map(card => {
            const img = card.querySelector(".portfolio-card-image");
            return img && { card, img, height: card.getBoundingClientRect().height, photo: img.getBoundingClientRect().height };
        }).filter(c => c && c.height && c.photo);

        // 2. Режим: усі починають із найпросторішого кроку, хто не вмістився — переходить на щільніший
        root.classList.add("font-accessible");
        let rest = items;
        items.forEach(item => {
            item.steps = item.kind === "text" ? TEXT_STEPS : item.kind === "title" ? TITLE_STEPS : LABEL_STEPS;
            item.el.setAttribute("data-dys", item.kind);
        });
        for (let n = 0; rest.length && n < 8; n += 1) {
            rest = rest.filter(item => item.steps[n]);
            rest.forEach(item => { item.step = n; set(item, item.steps[n]); });
            rest = rest.filter(item => !fits(item));
        }
        const groups = {};
        items.forEach(item => { groups[item.group] = Math.max(groups[item.group] || 0, item.step); });
        items.forEach(item => {
            if (item.step !== groups[item.group]) set(item, item.steps[groups[item.group]]);
        });

        // 3. Що текст додав — забираємо з полів і проміжків, розмір блока лишається початковим
        items.forEach(item => {
            item.grew = item.kind === "text" ? item.el.getBoundingClientRect().height - item.height
                : item.padOf ? textBox(item.el).width - item.textWidth : 0;
        });
        items.forEach(item => {
            const s = item.el.style;
            if (item.kind === "text") {
                const take = Math.min(item.grew, item.slack);
                if (Math.abs(take) < 0.5) return;
                s.setProperty("--dys-mb", (item.marginBottom - take).toFixed(2) + "px");
                item.el.setAttribute("data-dys-mb", "");
            } else if (item.padOf === "own" && item.pad) {
                const side = Math.max(item.pad / 4, (item.pad - item.grew) / 2);
                s.setProperty("--dys-px", side.toFixed(2) + "px");
                item.el.setAttribute("data-dys-px", "");
            } else if (item.padOf === "parent") {
                const side = Math.min(item.pad / 4, item.grew / 2);
                s.setProperty("--dys-mx", (-side).toFixed(2) + "px");
                item.el.setAttribute("data-dys-mx", "");
            }
        });

        // Усі фото — однаково, щоб ряд карток лишався рівним
        const extra = Math.max(0, ...cards.map(c => c.card.getBoundingClientRect().height - c.height));
        if (extra > 1) cards.forEach(c => {
            c.img.style.setProperty("--dys-ih", Math.max(c.photo * 0.75, c.photo - extra).toFixed(2) + "px");
            c.img.setAttribute("data-dys-ih", "");
        });

        void root.offsetWidth;
        root.classList.remove("dys-measure");
        if (window.scrollY !== scrollY) window.scrollTo({ top: scrollY, behavior: "instant" });
        lastWidth = pageWidth();
    }

    let timer = 0;
    function request(delay) {
        clearTimeout(timer);
        timer = setTimeout(fit, delay === undefined ? 60 : delay);
    }

    // ---------- Коли перераховувати ----------
    const page = () => document.querySelector(".page") || document.body;
    const pageWidth = () => page() ? Math.round(page().getBoundingClientRect().width) : 0;
    let lastWidth = 0;

    function start() {
        // Вимірюємо лише готовим шрифтом, інакше ширина буде чужа
        const ready = document.fonts && document.fonts.load
            ? Promise.all([document.fonts.load('400 16px "Andika"', "Aя"), document.fonts.load('700 16px "Andika"', "Aя"), document.fonts.ready])
            : Promise.resolve();
        ready.catch(() => {}).then(() => request(0));

        // Ширина сторінки змінилася (вікно, бічне меню)
        if (window.ResizeObserver) {
            new ResizeObserver(() => { if (on() && Math.abs(pageWidth() - lastWidth) > 1) request(200); }).observe(page());
        }
        document.addEventListener("sitelanguagechange", () => { if (on()) request(0); });
        // Відкрилася вкладка, список чи нова картка — там може бути ще не порахований текст
        new MutationObserver(list => {
            if (!on()) return;
            const changed = list.some(m => m.type === "attributes" ||
                Array.from(m.addedNodes).some(node => node.nodeType === 1));
            if (changed) request();
        }).observe(document.body, { subtree: true, childList: true, attributes: true, attributeFilter: ["hidden", "aria-expanded", "aria-selected", "open"] });
    }

    window.SiteDyslexia = { fit: () => request(0), clear };
    if (document.readyState === "loading") document.addEventListener("DOMContentLoaded", start);
    else start();
})();
