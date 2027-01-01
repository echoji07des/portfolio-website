/* ==========================================================
   Кейс Velox: медіа, слайдери й відео.

   Головне прев'ю — живий прототип velox/desktop/index.html (див. «Живі прототипи»).
   Куди класти файли — images/velox/:
     (телефон праворуч — живий прототип velox/mobile/index.html)
     слайдер 1: перший слайд — живий прототип velox/dashboard/index.html,
     dashboard-2 (анімація, відео) і dashboard-3 (статична картинка)
     слайдер 2: живі прототипи velox/signup/ і velox/signin/, далі login-1 (відео) … login-6;
       телефон перемикається разом зі слайдом: signup-mobile → signin-mobile
     слайдер 3: перший слайд — живий прототип velox/404/index.html,
       далі error404-2 … error404-6 (статичні фото); телефон — error404-mob
   Розширення будь-яке з: .mp4, .webm (відео) або .png, .jpg, .webp (картинка).
   Якщо є і відео, і картинка з тим самим ім'ям — береться відео.

   Відео стоїть на першому кадрі з кнопкою Play. Запуск і зупинка:
   кнопка або пробіл (керує відео, яке зараз
   найбільше видно на екрані). Клік по самому відео відкриває його
   в переглядачі (lightbox.js). Під час відтворення кнопка паузи
   прихована й з'являється при наведенні.

   Поки файлів немає, на їхніх місцях видно підписані заглушки.
   Якщо в слайдері є хоч один файл — показуються лише наявні.
   ========================================================== */

(function () {
    "use strict";

    const VIDEO_RE = /\.(mp4|webm|mov|m4v)(\?|#|$)/i;
    const DIR_EXT = [
        ["video", "mp4"], ["video", "webm"],
        ["image", "webp"], ["image", "png"], ["image", "jpg"]
    ];

    const t = key => (window.SiteI18n ? window.SiteI18n.t(key) : key);
    const players = [];

    /* ---------- Пошук файлу ---------- */

    function probe(kind, url) {
        return new Promise(resolve => {
            if (kind === "video") {
                const video = document.createElement("video");
                video.muted = true;
                video.defaultMuted = true;
                video.playsInline = true;
                video.loop = true;
                video.preload = "metadata";   // решта відео — лише після Play
                video.setAttribute("muted", "");
                video.setAttribute("playsinline", "");
                video.addEventListener("loadedmetadata", () => resolve(video), { once: true });
                video.addEventListener("error", () => resolve(null), { once: true });
                // #t=0.001 — щоб браузер (і Safari теж) намалював перший кадр
                video.src = url + "#t=0.001";
            } else {
                const img = new Image();
                img.decoding = "async";
                img.onload = () => resolve(img);
                img.onerror = () => resolve(null);
                img.src = url;
            }
        });
    }

    // Чи є файл на сервері: самі заголовки, без завантаження
    function exists(url) {
        return fetch(url, { method: "HEAD" }).then(r => r.ok, () => false);
    }

    // Дізнаємося, які розширення є, і завантажуємо лише перше за пріоритетом
    function find(base) {
        return Promise.all(DIR_EXT.map(([, ext]) => exists(base + "." + ext)))
            .then(found => {
                const i = found.indexOf(true);
                return i < 0 ? null : probe(DIR_EXT[i][0], base + "." + DIR_EXT[i][1]);
            });
    }

    /* ---------- Збирання слота ---------- */

    function placeholder(slot, base, w, h) {
        slot.classList.add("is-empty");
        const label = document.createElement("span");
        label.className = "velox-ph";
        const name = document.createElement("b");
        name.textContent = base.split("/").pop();
        const meta = document.createElement("span");
        meta.textContent = w + " × " + h + " · .mp4 / .png";
        label.append(name, meta);
        slot.replaceChildren(label);
    }

    function fill(slot, el, alt) {
        slot.classList.remove("is-empty");
        if (el.tagName === "IMG") {
            el.alt = alt;
            slot.replaceChildren(el);
            // Фото, помітно вище за рамку слайдера, не обрізаємо, а гортаємо всередині
            const w = parseFloat(slot.style.getPropertyValue("--w")), h = parseFloat(slot.style.getPropertyValue("--h"));
            if (w && h && el.naturalHeight / el.naturalWidth > (h / w) * 1.05) slot.classList.add("is-tall");
            return;
        }
        slot.classList.add("is-video");
        el.setAttribute("aria-label", alt);
        const button = document.createElement("button");
        button.type = "button";
        button.className = "velox-play";
        button.setAttribute("aria-keyshortcuts", "Space");
        button.innerHTML =
            '<svg class="velox-play-icon velox-play-icon--play" aria-hidden="true"><use href="#i-play"/></svg>' +
            '<svg class="velox-play-icon velox-play-icon--pause" aria-hidden="true"><use href="#i-pause"/></svg>';
        slot.replaceChildren(el, button);

        const player = { slot, video: el, button };
        players.push(player);

        // Після першого запуску кнопка з'являється лише на 1,5 с (після кліку, пробілу чи руху миші) і ховається
        let hideTimer = 0;
        function wake() {
            slot.classList.add("is-awake");
            clearTimeout(hideTimer);
            hideTimer = setTimeout(() => slot.classList.remove("is-awake"), 1500);
        }
        slot.addEventListener("mousemove", () => { if (slot.classList.contains("was-started")) wake(); });
        slot.addEventListener("mouseleave", () => { clearTimeout(hideTimer); slot.classList.remove("is-awake"); });

        button.addEventListener("click", () => { toggle(el); button.blur(); });
        // Клік по самому відео відкриває його в переглядачі (lightbox.js); запуск на місці — кнопкою або пробілом
        el.addEventListener("play", () => { slot.classList.add("was-started"); wake(); sync(player); });
        el.addEventListener("pause", () => { wake(); sync(player); });
        sync(player);
    }

    function makeSlot(base, w, h, alt) {
        const slot = document.createElement("div");
        slot.className = "velox-media";
        slot.style.setProperty("--w", w);
        slot.style.setProperty("--h", h);
        slot.dataset.src = base;
        slot.dataset.alt = alt;
        return slot;
    }

    /* ---------- Відтворення ---------- */

    function toggle(video) {
        if (video.paused) {
            // Одночасно грає лише одне відео
            players.forEach(p => { if (p.video !== video) p.video.pause(); });
            const playing = video.play();
            if (playing) playing.catch(() => {});
        } else {
            video.pause();
        }
    }

    function sync(player) {
        const playing = !player.video.paused;
        player.slot.classList.toggle("is-playing", playing);
        player.button.setAttribute("aria-label", t(playing ? "velox.pause" : "velox.play"));
        player.button.title = t("velox.hint");
    }

    document.addEventListener("sitelanguagechange", () => players.forEach(sync));

    // Відео, яке найбільше видно у вікні (з урахуванням прокрутки всередині прев'ю)
    function visibleArea(el) {
        if (el.closest("[hidden]")) return 0;
        let r = el.getBoundingClientRect();
        let top = Math.max(r.top, 0);
        let bottom = Math.min(r.bottom, window.innerHeight);
        let left = Math.max(r.left, 0);
        let right = Math.min(r.right, window.innerWidth);
        const clip = el.closest(".case-scroll, .velox-phone");
        if (clip) {
            const c = clip.getBoundingClientRect();
            top = Math.max(top, c.top); bottom = Math.min(bottom, c.bottom);
            left = Math.max(left, c.left); right = Math.min(right, c.right);
        }
        return Math.max(0, bottom - top) * Math.max(0, right - left);
    }

    function currentPlayer() {
        let best = null;
        let bestArea = 0;
        players.forEach(p => {
            const area = visibleArea(p.video);
            if (area > bestArea) { best = p; bestArea = area; }
        });
        // Відео має займати помітну частину екрана, інакше пробіл просто гортає сторінку
        const enough = Math.min(window.innerWidth * window.innerHeight * 0.15, best ? best.video.clientWidth * best.video.clientHeight * 0.5 : 0);
        return best && bestArea >= enough ? best : null;
    }

    document.addEventListener("keydown", event => {
        if (event.code !== "Space" && event.key !== " ") return;
        if (event.defaultPrevented || event.repeat || event.altKey || event.ctrlKey || event.metaKey) return;
        // Пробіл у полях, кнопках і посиланнях працює як зазвичай
        if (event.target.closest && event.target.closest("input, textarea, select, button, a, [contenteditable], [role='switch']")) return;
        const player = currentPlayer();
        if (!player) return;
        event.preventDefault();
        toggle(player.video);
    });

    /* ---------- Живі прототипи в рамках ---------- */

    // Сторінка прототипу має фіксовану ширину макета (--proto-w), рамка — гумову.
    // Тож iframe зменшуємо: масштаб = ширина рамки / ширина макета.
    const protos = Array.from(document.querySelectorAll(".velox-proto"));
    function fitProto(box) {
        const base = parseFloat(getComputedStyle(box).getPropertyValue("--proto-w")) || 1920;
        const width = box.clientWidth;
        if (width) box.style.setProperty("--s", String(width / base));
    }
    const ro = "ResizeObserver" in window ? new ResizeObserver(entries => entries.forEach(e => fitProto(e.target))) : null;
    function watchProto(box) {
        if (ro) ro.observe(box);
        fitProto(box);
        guardProto(box);
    }

    // Затримка перед керуванням прототипом. Над рамкою лежить прозора «шторка»:
    // поки курсор щойно навели або сторінку гортають — коліщатко гортає сайт.
    // Прототип «оживає», коли курсор постоїть над ним HOLD мс без гортання, або одразу після кліку.
    // Курсор пішов з рамки — шторка повертається.
    const HOLD = 700;
    const liveProtos = new Set();
    function guardProto(box) {
        if (box.querySelector(":scope > .proto-shield")) return;
        const shield = document.createElement("div");
        shield.className = "proto-shield";
        shield.setAttribute("aria-hidden", "true");
        box.append(shield);
        let timer = 0;
        const wake = () => {
            clearTimeout(timer);
            box.classList.add("is-live");
            liveProtos.add(box);
        };
        const arm = () => { clearTimeout(timer); timer = setTimeout(wake, HOLD); };
        box._sleep = () => {
            clearTimeout(timer);
            box.classList.remove("is-live");
            liveProtos.delete(box);
        };
        shield.addEventListener("pointerenter", arm);
        shield.addEventListener("wheel", arm, { passive: true }); // гортають сайт — відкладаємо
        shield.addEventListener("pointerleave", () => clearTimeout(timer));
        shield.addEventListener("click", wake);                     // клік = фокус на прототипі
    }
    // Над живим прототипом події йдуть в iframe; щойно курсор знову над сторінкою — «присипляємо» його
    document.addEventListener("pointerover", e => {
        liveProtos.forEach(box => { if (!box.contains(e.target)) box._sleep(); });
    }, { passive: true });
    if (!ro) window.addEventListener("resize", () => document.querySelectorAll(".velox-proto").forEach(fitProto));
    protos.forEach(watchProto);

    // Слайд-прототип для слайдера (data-proto на рядку)
    // stills — статичні картинки цього прототипу для галереї (lightbox.js): видно лише в переглядачі
    function makeProtoSlot(src, protoW, alt, stills) {
        const slot = document.createElement("div");
        slot.className = "velox-media velox-proto velox-proto--slide";
        slot.style.setProperty("--proto-w", protoW);
        const frame = document.createElement("iframe");
        frame.src = src;
        frame.title = alt;
        frame.loading = "lazy";
        slot.append(frame);
        (stills || []).forEach(still => {
            const ghost = document.createElement("span");
            ghost.hidden = true;
            ghost.dataset.lbSrc = still;
            ghost.dataset.lbAlt = alt;
            slot.append(ghost);
        });
        return slot;
    }

    /* ---------- Окремі слоти (прев'ю, телефон) ---------- */

    document.querySelectorAll(".velox-media[data-src]").forEach(slot => {
        const style = getComputedStyle(slot);
        const w = style.getPropertyValue("--w").trim();
        const h = style.getPropertyValue("--h").trim();
        find(slot.dataset.src).then(el => {
            if (el) fill(slot, el, slot.dataset.alt || "");
            else placeholder(slot, slot.dataset.src, w, h);
        });
    });

    /* ---------- Телефон біля слайдера (292 × 600, гортається) ----------
       data-src — одна або кілька назв через кому; картинки стають одна під одною. */

    document.querySelectorAll(".velox-mob[data-src]").forEach(box => {
        const bases = box.dataset.src.split(",").map(s => s.trim()).filter(Boolean);
        const alt = box.dataset.alt || "";
        Promise.all(bases.map(find)).then(found => {
            const els = found.filter(Boolean);
            if (!els.length) { placeholder(box, bases[0], 292, 600); return; }
            box.classList.remove("is-empty");
            els.forEach((el, i) => {
                if (el.tagName === "IMG") el.alt = i === 0 ? alt : "";
                else { el.setAttribute("aria-label", alt); el.autoplay = true; el.play().catch(() => {}); }
            });
            box.replaceChildren(...els);
        });
    });

    /* ---------- Слайдери ---------- */

    document.querySelectorAll(".velox-row[data-slides]").forEach(row => {
        const name = row.dataset.slides;
        const dir = row.dataset.dir || "images/velox/";
        const max = Number(row.dataset.max) || 1;
        const alt = row.dataset.alt || "";
        const style = getComputedStyle(row);
        const w = style.getPropertyValue("--w").trim();
        const h = style.getPropertyValue("--h").trim();
        const frame = row.querySelector(".velox-frame");
        const dots = row.querySelector(".velox-dots");
        const prev = row.querySelector("[data-step='-1']");
        const next = row.querySelector("[data-step='1']");
        let index = 0;

        // Якщо в рядка є data-proto, перший слайд — живий прототип, а файли беруться з другого номера
        // (або з номера в data-first, якщо файли вже пронумеровано з одиниці)
        // Кілька прототипів — через кому в data-proto (назви — через | у data-proto-title)
        const protos = (row.dataset.proto || "").split(",").map(s => s.trim()).filter(Boolean);
        const protoTitles = (row.dataset.protoTitle || "").split("|").map(s => s.trim());
        const first = Number(row.dataset.first) || (protos.length ? 2 : 1);
        const bases = Array.from({ length: max - first + 1 }, (_, i) => dir + name + "-" + (i + first));

        Promise.all(bases.map(find)).then(found => {
            const any = found.some(Boolean);
            const slides = [];
            // data-proto-stills: картинки для галереї — для кожного прототипу через кому, всередині через пробіл
            const stills = (row.dataset.protoStills || "").split(",").map(s => s.trim().split(/\s+/).filter(Boolean));
            protos.forEach((src, i) => slides.push(makeProtoSlot(src, row.dataset.protoW || "1600", protoTitles[i] || protoTitles[0] || alt, stills[i])));
            bases.forEach((base, i) => {
                if (any && !found[i]) return;
                const slot = makeSlot(base, w, h, alt);
                if (found[i]) fill(slot, found[i], alt);
                else placeholder(slot, base, w, h);
                slides.push(slot);
            });
            frame.replaceChildren(...slides);
            slides.filter(sl => sl.classList.contains("velox-proto")).forEach(watchProto);

            // Кроків слайдера може бути більше, ніж кадрів десктопа: якщо в data-mob-media більше пунктів,
            // зайві кроки гортають лише телефон, а десктоп лишається на останньому кадрі
            const phoneEl = row.querySelector("[data-mob-media]");
            const phoneSteps = phoneEl ? phoneEl.dataset.mobMedia.split(",").filter(s => s.trim()).length : 0;
            const steps = Math.max(slides.length, phoneSteps);

            const buttons = Array.from({ length: steps }, (_, i) => {
                const dot = document.createElement("button");
                dot.type = "button";
                dot.className = "velox-dot";
                dot.setAttribute("aria-label", String(i + 1));
                dot.addEventListener("click", () => show(i));
                return dot;
            });
            dots.replaceChildren(...buttons);

            // Телефон біля слайдера може йти слідом за слайдом: data-mob — список сторінок через кому
            // (для слайдів далі за кінцем списку лишається остання).
            // Працює і для .velox-mob, і для будь-якої рамки з iframe (як телефон у GD Cashmere)
            const mob = row.querySelector("[data-mob]");
            const mobPages = mob ? mob.dataset.mob.split(",").map(s => s.trim()).filter(Boolean) : [];
            // Телефон може йти слідом за слайдом і файлами: data-mob-media — список через кому на кожен слайд:
            // «proto» — живий прототип (iframe телефона), або шлях до відео (.mp4/.webm — без звуку, по колу;
            // запускається кнопкою Play / пробілом, як інші відео кейсу)
            // чи картинки (гортається всередині). Для слайдів далі за кінцем списку лишається останній пункт.
            const media = row.querySelector("[data-mob-media]");
            const mediaList = media ? media.dataset.mobMedia.split(",").map(s => s.trim()).filter(Boolean) : [];
            const mediaEls = {};
            function syncMedia() {
                if (!mediaList.length) return;
                const want = mediaList[Math.min(index, mediaList.length - 1)];
                const frameEl = media.querySelector(":scope > iframe");
                if (frameEl) frameEl.hidden = want !== "proto";
                media.classList.toggle("is-media", want !== "proto");
                Object.keys(mediaEls).forEach(src => {
                    const el = mediaEls[src];
                    el.hidden = src !== want;
                    const v = el.querySelector("video");
                    if (v && src !== want) v.pause();
                });
                if (want === "proto" || mediaEls[want]) return;
                // Обгортка на весь екран телефона; у галереї телефон показує статична картинка (data-lb-src)
                const slot = document.createElement("div");
                slot.className = "velox-media velox-mob-media";
                slot.setAttribute("data-lb-ignore", "");
                media.append(slot);
                mediaEls[want] = slot;
                const alt = media.dataset.alt || "";
                if (VIDEO_RE.test(want)) {
                    // Як інші відео кейсу: стоїть на першому кадрі з кнопкою Play, саме не вмикається
                    probe("video", want).then(v => { if (v) fill(slot, v, alt); });
                } else {
                    const img = document.createElement("img");
                    img.src = want;
                    img.decoding = "async";
                    img.alt = alt;
                    slot.append(img);
                    // data-mob-lb (список на кожен крок, «-» — нічого): клік по картинці в телефоні
                    // відкриває галерею одразу на відповідному фото (lightbox.js, data-lb-open)
                    const lbList = (media.dataset.mobLb || "").split(",").map(s => s.trim());
                    const lb = lbList[mediaList.indexOf(want)];
                    if (lb && lb !== "-") slot.dataset.lbOpen = lb;
                }
            }

            function syncPhone() {
                syncMedia();
                if (!mobPages.length) return;
                const frameEl = mob.querySelector("iframe");
                const src = mobPages[Math.min(index, mobPages.length - 1)];
                if (frameEl && frameEl.getAttribute("src") !== src) frameEl.setAttribute("src", src);
            }

            function show(i) {
                index = Math.max(0, Math.min(i, steps - 1));
                syncPhone();
                const shown = Math.min(index, slides.length - 1);   // кадр десктопа для цього кроку
                slides.forEach((s, k) => {
                    s.hidden = k !== shown;
                    if (k === shown && s.classList.contains("velox-proto")) fitProto(s);
                    const video = s.querySelector("video");
                    if (video && k !== shown) video.pause();
                });
                buttons.forEach((b, k) => b.setAttribute("aria-current", k === index ? "true" : "false"));
                prev.disabled = index === 0;
                next.disabled = index === steps - 1;
            }

            // З одним слайдом стрілки лишаються, але неактивні (клас — для стилів, якщо знадобиться)
            row.classList.toggle("is-single", steps < 2);

            // Перемикання стрілками не суває сторінку: слайдер лишається там, де був на екрані.
            // (Новий слайд із живим прототипом довантажується, і браузер інколи «вирівнює» прокрутку —
            //  тоді повертаємо слайдер на місце, поки відвідувач сам не почав гортати.)
            let pinTop = null, pinUntil = 0;
            function keepInPlace() {
                if (pinTop === null || performance.now() > pinUntil) { pinTop = null; return; }
                const shift = row.getBoundingClientRect().top - pinTop;
                if (Math.abs(shift) > 1) window.scrollBy({ top: shift, behavior: "instant" });
                requestAnimationFrame(keepInPlace);
            }
            const unpin = () => { pinTop = null; };
            ["wheel", "touchstart", "keydown"].forEach(t => window.addEventListener(t, unpin, { passive: true }));

            function step(dir, btn) {
                pinTop = row.getBoundingClientRect().top;
                pinUntil = performance.now() + 700;   // коротко, щоб не заважати гортанню над прототипом
                show(index + dir);
                requestAnimationFrame(keepInPlace);
                // Кнопка стала неактивною (крайній слайд) — фокус на сусідню, а не на всю сторінку
                if (btn.disabled && document.activeElement === btn) {
                    const other = btn === next ? prev : next;
                    if (!other.disabled) other.focus({ preventScroll: true });
                }
            }
            // Мишею стрілки не забирають фокус (з клавіатури — як звичайно)
            [prev, next].forEach(b => b.addEventListener("mousedown", e => e.preventDefault()));
            prev.addEventListener("click", () => step(-1, prev));
            next.addEventListener("click", () => step(1, next));
            show(0);
        });
    });
})();
