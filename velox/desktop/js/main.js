/* ==========================================================
   Velox — інтерактив десктопного прототипу.
   Хедер, відгуки, стаття, лічильники, форми, калькулятор,
   календар подій, тарифи, сповіщення.
   ========================================================== */

(function () {
    "use strict";

    const $ = (sel, root = document) => root.querySelector(sel);
    const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));
    const money = (n, digits = 0) => "$" + n.toLocaleString("en-US", { minimumFractionDigits: digits, maximumFractionDigits: digits });
    if (window.self !== window.top) document.documentElement.classList.add("is-embedded");

    const reduceMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;


    /* ---------- Сповіщення ---------- */

    const toastEl = $("#toast");
    let toastTimer = 0;
    function toast(text) {
        toastEl.textContent = text;
        toastEl.classList.add("is-on");
        clearTimeout(toastTimer);
        toastTimer = setTimeout(() => toastEl.classList.remove("is-on"), 2600);
    }
    $$("[data-toast]").forEach(el => el.addEventListener("click", e => {
        e.preventDefault();
        toast(el.dataset.toast);
    }));

    /* ---------- Хедер: фон після прокрутки, активний пункт меню ---------- */

    const header = $(".header");
    const nav = $(".nav");
    const indicator = $(".nav-indicator");
    const navLinks = $$(".nav-link");

    function moveIndicator(link) {
        indicator.style.width = link.offsetWidth + "px";
        indicator.style.transform = "translateX(" + link.offsetLeft + "px)";
    }
    function setActive(name) {
        navLinks.forEach(l => {
            const on = l.dataset.nav === name;
            l.classList.toggle("is-active", on);
            if (on) { l.setAttribute("aria-current", "true"); moveIndicator(l); }
            else l.removeAttribute("aria-current");
        });
    }

    // Пункти меню відповідають секціям сторінки
    const spy = [
        ["top", $("#top")],
        ["support", $("#support")],
        ["services", $("#services")],
        ["events", $("#events")],
        ["about", $("#about")],
        ["contacts", $("#contacts")]
    ];
    function onScroll() {
        const y = window.scrollY;
        header.classList.toggle("is-scrolled", y > 40);
        const line = y + window.innerHeight * 0.35;
        let current = "top", best = -1;
        spy.forEach(([name, el]) => {
            if (!el || name === "top") return;
            const top = el.offsetTop;
            if (top <= line && top > best) { best = top; current = name; }
        });
        // Футер короткий — коли дійшли до низу, активуємо «Contacts»
        if (y + window.innerHeight >= document.documentElement.scrollHeight - 4) current = "contacts";
        if (current !== onScroll.last) { onScroll.last = current; setActive(current); }
    }
    window.addEventListener("scroll", onScroll, { passive: true });
    document.fonts && document.fonts.ready.then(() => setActive(onScroll.last || "top"));
    setActive("top");
    onScroll();

    /* ---------- Мова ---------- */

    const lang = $("#lang");
    const langBtn = $(".lang-btn", lang);
    langBtn.addEventListener("click", () => {
        const open = !lang.classList.contains("is-open");
        lang.classList.toggle("is-open", open);
        langBtn.setAttribute("aria-expanded", String(open));
    });
    $$(".lang-menu li", lang).forEach(li => li.addEventListener("click", () => {
        $$(".lang-menu li", lang).forEach(x => x.setAttribute("aria-selected", String(x === li)));
        $(".lang-current", lang).textContent = li.dataset.lang;
        lang.classList.remove("is-open");
        langBtn.setAttribute("aria-expanded", "false");
        if (li.dataset.lang !== "ENG") toast("Translation is not part of this prototype");
    }));
    document.addEventListener("click", e => {
        if (!lang.contains(e.target)) { lang.classList.remove("is-open"); langBtn.setAttribute("aria-expanded", "false"); }
    });

    /* ---------- Відгуки ---------- */

    const reviews = [
        { name: "Vanessa Rigo", stars: 3, avatar: "img/avatar-1.jpg", date: "27 Oct, 2026",
          text: "The flexible repayment terms allowed me to set a payment schedule. Everything feels completely safe, and explicitly designed around the customer’s ultimate comfort." },
        { name: "Tom Halender", stars: 4, avatar: "img/avatar-2.jpg", date: "27 Oct, 2026",
          text: "I chose the standard option and received my money instantly. The platform hidden fees are non-existent, and a transparent calculation helped me plan my budget carefully." },
        { name: "Max Colles", stars: 4, avatar: "img/avatar-3.jpg", date: "27 Oct, 2026",
          text: "I was skeptical at first, but the final contract matches the initial website calculation perfectly. It is a fully reliable service with zero hidden catches." }
    ];
    const track = $(".reviews-track");
    const SLOT = 426; // ширина картки 408 + відступ 18
    const cards = reviews.map(r => {
        const card = document.createElement("article");
        card.className = "review";
        const stars = Array.from({ length: 5 }, (_, i) =>
            '<svg class="' + (i < r.stars ? "" : "off") + '"><use href="#i-star"/></svg>').join("");
        card.innerHTML =
            '<div class="review-top">' +
                '<div class="review-person">' +
                    '<span class="review-avatar"><img src="' + r.avatar + '" alt="" width="44" height="44"></span>' +
                    '<div><p class="review-name">' + r.name + '</p><p class="review-role">Customer</p></div>' +
                '</div>' +
                '<span class="review-stars" role="img" aria-label="' + r.stars + ' of 5 stars">' + stars + '</span>' +
            '</div>' +
            '<p class="review-text">' + r.text + '</p>' +
            '<p class="review-date"><svg><use href="#i-cal16"/></svg>' + r.date + '</p>';
        track.appendChild(card);
        return card;
    });
    let center = 1;
    function layoutReviews(dir) {
        const n = cards.length;
        cards.forEach((card, i) => {
            let pos = ((i - center) % n + n) % n; // 0 = центр, 1 = праворуч, n-1 = ліворуч
            if (pos === n - 1) pos = -1;
            const left = (pos + 1) * SLOT;
            // Картка, що переходить з одного краю на інший, переїжджає непомітно
            const wrapped = card.dataset.pos !== undefined && Math.abs(Number(card.dataset.pos) - pos) > 1;
            if (wrapped && dir) {
                card.style.transition = "none";
                card.style.left = (left + dir * SLOT) + "px";
                card.classList.add("is-hidden");
                card.getBoundingClientRect();
                card.style.transition = "";
                card.classList.remove("is-hidden");
            }
            card.style.left = left + "px";
            card.dataset.pos = pos;
            card.classList.toggle("is-side", pos !== 0);
            card.setAttribute("aria-hidden", pos !== 0 ? "true" : "false");
        });
    }
    function stepReviews(dir) {
        center = (center + dir + cards.length) % cards.length;
        layoutReviews(dir);
    }
    $(".reviews-arrow--prev").addEventListener("click", () => stepReviews(-1));
    $(".reviews-arrow--next").addEventListener("click", () => stepReviews(1));
    cards.forEach(card => card.addEventListener("click", () => {
        const pos = Number(card.dataset.pos);
        if (pos !== 0) stepReviews(pos);
    }));
    layoutReviews(0);

    /* ---------- Стаття «Consequences for the Consumer» ---------- */

    const article = $("#article");
    const articleBtn = $("#article-toggle");
    articleBtn.addEventListener("click", () => {
        const open = !article.classList.contains("is-open");
        const body = $(".article-body", article);
        article.style.height = (open ? body.scrollHeight + 24 : 299) + "px";
        article.classList.toggle("is-open", open);
        articleBtn.textContent = open ? "Show Less" : "Learn More";
        articleBtn.setAttribute("aria-expanded", String(open));
    });

    /* ---------- Лічильники ---------- */

    function countUp(el) {
        const target = parseFloat(el.dataset.count);
        const decimals = Number(el.dataset.decimals || 0);
        const prefix = el.dataset.prefix || "";
        const suffix = el.dataset.suffix || "";
        if (reduceMotion) return;
        const start = performance.now();
        const dur = 1400;
        (function frame(now) {
            const t = Math.min(1, (now - start) / dur);
            const eased = 1 - Math.pow(1 - t, 3);
            el.textContent = prefix + (target * eased).toFixed(decimals) + suffix;
            if (t < 1) requestAnimationFrame(frame);
        })(start);
    }

    /* ---------- Поява під час прокрутки ---------- */

    const revealTargets = [
        ".hero-above", ".hero-main", ".reviews",
        ".credit-left", ".credit-right", ".credit-tags",
        ".quality-head", ".stats", ".call-form",
        ".loan-head", ".calc", ".loan-info", ".loan-tags",
        ".loyalty-head", "#notify-events", ".cal", ".loyalty-tags",
        ".plans-head", ".plans", ".plans-btns",
        ".partner-title", ".partner-lead", ".partner-btn", ".features",
        ".footer-notify", ".footer-cols"
    ];
    const revealEls = revealTargets.map(s => $(s)).filter(Boolean);
    if ("IntersectionObserver" in window && !reduceMotion) {
        revealEls.forEach(el => el.classList.add("reveal"));
        const io = new IntersectionObserver(entries => {
            entries.forEach(entry => {
                if (!entry.isIntersecting) return;
                entry.target.classList.add("is-in");
                if (entry.target.classList.contains("stats")) $$(".stat-num", entry.target).forEach(countUp);
                io.unobserve(entry.target);
            });
        }, { threshold: 0.12 });
        revealEls.forEach(el => io.observe(el));
    }

    /* ---------- Форми ---------- */

    // Маска телефону. Код країни ставить phone-countries.js у input.dataset.dial.
    // +1 (США, Канада): (555) 123 - 4567; інші країни: до 12 цифр групами 3 3 2 2 2
    const isNanp = input => (input.dataset.dial || "1") === "1";
    $$('input[type="tel"]').forEach(input => input.addEventListener("input", () => {
        const nanp = isNanp(input);
        const d = input.value.replace(/\D/g, "").slice(0, nanp ? 10 : 12);
        let out = "";
        if (nanp) {
            if (d.length) out = "(" + d.slice(0, 3);
            if (d.length >= 3) out += ") " + d.slice(3, 6);
            if (d.length >= 6) out += " - " + d.slice(6);
        } else {
            let i = 0;
            const parts = [];
            [3, 3, 2, 2, 2].forEach(n => { if (i < d.length) { parts.push(d.slice(i, i + n)); i += n; } });
            out = parts.join(" ");
        }
        input.value = out;
    }));

    function validate(input) {
        const v = input.value.trim();
        let ok = v.length > 0;
        if (input.type === "email") ok = /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v);
        if (input.type === "tel") {
            const len = v.replace(/\D/g, "").length;
            ok = isNanp(input) ? len === 10 : len >= 6 && len <= 12;
        }
        input.closest(".field").classList.toggle("is-invalid", !ok);
        return ok;
    }
    function wireForm(form, message) {
        if (!form) return;
        const inputs = $$(".field > input", form); // поле пошуку країни не перевіряється
        inputs.forEach(i => i.addEventListener("input", () => i.closest(".field").classList.remove("is-invalid")));
        form.addEventListener("submit", e => {
            e.preventDefault();
            const ok = inputs.map(validate).every(Boolean);
            if (!ok) { toast("Please check the highlighted fields"); return; }
            const done = $(".form-done", form);
            if (done) done.hidden = false;
            inputs.forEach(i => { i.value = ""; });
            toast(message);
        });
    }
    wireForm($("#call-form"), "Request sent — we will call you soon");
    wireForm($("#notify-events"), "You are subscribed to event alerts");
    wireForm($("#notify-footer"), "You are subscribed to drop alerts");

    /* ---------- Калькулятор ---------- */

    // Ставка підібрана так, щоб $55,500 на 36 місяців давали $1,774.69 на місяць, як у макеті
    const RATE = 0.007815795557668353;
    // Частки відсотків і комісій у переплаті — так, щоб за замовчуванням вийшли цифри з макета ($1,744 і $7,145)
    const INTEREST_SHARE = 1744 / 8389;
    const FEE_SHARE = 7145 / 8389;
    const START = new Date(2026, 5, 29); // перший платіж — 29.06.2026
    const calc = $("#calc");
    const state = { amount: 55500, term: 36 };

    const pad = n => String(n).padStart(2, "0");
    const fmtDate = d => pad(d.getDate()) + "." + pad(d.getMonth() + 1) + "." + d.getFullYear();
    function out(key, text) { $$('[data-out="' + key + '"]', calc).forEach(el => { el.textContent = text; }); }

    function renderCalc() {
        const P = state.amount;
        const n = state.term;
        const monthly = P * RATE / (1 - Math.pow(1 + RATE, -n));
        const total = Math.round(monthly * n);
        const over = total - P;
        const fees = Math.round(over * FEE_SHARE);
        const interest = Math.round(over * INTEREST_SHARE);

        out("term-text", n + (n === 1 ? " month" : " months"));
        out("term-short", n + " month");
        out("total", money(total));
        out("principal", money(P));
        out("principal-usd", money(P) + " USD");
        out("interest", money(interest));
        out("fees", money(fees));
        out("monthly", money(monthly, 2));
        out("first", fmtDate(START));

        const list = $(".schedule-list", calc);
        const rows = [];
        for (let i = 0; i < n; i++) {
            const d = new Date(START.getFullYear(), START.getMonth() + i, 29);
            rows.push('<p class="pay-row"><span>' + fmtDate(d) + '</span><span>' + money(monthly, 2) + '</span></p>');
        }
        list.innerHTML = rows.join("");

        $$(".range", calc).forEach(range => {
            const key = range.dataset.key;
            const input = $(".range-input", range);
            const min = Number(input.min), max = Number(input.max);
            input.value = state[key];
            const p = (state[key] - min) / (max - min);
            // Заливка доріжки заходить під бігунок майже до його правого краю, як у макеті
            const rail = input.parentElement;
            const centre = p * (rail.clientWidth - 24) + 12;
            rail.style.setProperty("--p", Math.min(rail.clientWidth - 4, centre + 7) + "px");
            $(".range-value", range).textContent = key === "amount" ? money(state[key]) : state[key];
        });
    }
    $$(".range", calc).forEach(range => {
        const key = range.dataset.key;
        const input = $(".range-input", range);
        input.addEventListener("input", () => { state[key] = Number(input.value); renderCalc(); });
        $$(".range-step", range).forEach(btn => btn.addEventListener("click", () => {
            const step = Number(input.step);
            const next = state[key] + Number(btn.dataset.dir) * step;
            state[key] = Math.min(Number(input.max), Math.max(Number(input.min), next));
            renderCalc();
        }));
    });
    const schedToggle = $(".schedule-toggle", calc);
    schedToggle.addEventListener("click", () => {
        const open = schedToggle.getAttribute("aria-expanded") !== "true";
        schedToggle.setAttribute("aria-expanded", String(open));
        $("#schedule").classList.toggle("is-closed", !open);
    });
    $("#promo").addEventListener("submit", e => {
        e.preventDefault();
        const code = $("#promo input").value.trim();
        toast(code ? "Promocode «" + code.toUpperCase() + "» applied. Application sent!" : "Application for " + money(state.amount) + " sent!");
    });
    renderCalc();

    /* ---------- Календар подій ---------- */

    const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
    const TODAY = new Date(2026, 0, 15); // «Today’s date: 01.15.2026» з макета
    const EVENTS = [
        { from: new Date(2026, 0, 2), to: new Date(2026, 0, 2), name: "New Year Cashback", band: false },
        { from: new Date(2026, 0, 18), to: new Date(2026, 1, 18), name: "Grand $100 000 Giveaway", band: true }
    ];
    const calEl = $("#cal");
    const monthsEl = $(".cal-months", calEl);
    let viewYear = 2026, viewMonth = 0;
    let selected = new Date(TODAY);

    const sameDay = (a, b) => a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate();
    const usDate = d => pad(d.getMonth() + 1) + "." + pad(d.getDate()) + "." + d.getFullYear();
    const eventOn = d => EVENTS.find(ev => d >= ev.from && d <= ev.to);

    function buildMonth(year, month, side) {
        const wrap = document.createElement("div");
        wrap.className = "cal-month";
        const first = new Date(year, month, 1);
        const shift = (first.getDay() + 6) % 7; // тиждень з понеділка
        const start = new Date(year, month, 1 - shift);
        const weeks = Math.ceil((shift + new Date(year, month + 1, 0).getDate()) / 7);

        let html =
            '<div class="cal-head">' +
                '<button type="button" class="cal-nav cal-nav--prev" aria-label="Previous month"' + (side === 0 ? "" : " hidden") + '><svg><use href="#i-chev"/></svg></button>' +
                '<h4>' + MONTHS[month] + '</h4>' +
                '<button type="button" class="cal-nav cal-nav--next" aria-label="Next month"' + (side === 1 ? "" : " hidden") + '><svg><use href="#i-chev"/></svg></button>' +
            '</div>' +
            '<div class="cal-week"><span>Mon</span><span>Tue</span><span>Wed</span><span>Thu</span><span>Fri</span><span>Sat</span><span>Sun</span></div>' +
            '<div class="cal-grid">';
        for (let w = 0; w < weeks; w++) {
            html += '<div class="cal-row">';
            let bandFrom = -1, bandTo = -1;
            for (let c = 0; c < 7; c++) {
                const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + w * 7 + c);
                const ev = eventOn(d);
                if (ev && ev.band) { if (bandFrom < 0) bandFrom = c; bandTo = c; }
            }
            if (bandFrom >= 0) {
                const col = (286 - 60) / 7;
                html += '<span class="cal-band" style="left:' + (bandFrom * (col + 10)) + 'px;width:' + ((bandTo - bandFrom + 1) * col + (bandTo - bandFrom) * 10) + 'px"></span>';
            }
            for (let c = 0; c < 7; c++) {
                const d = new Date(start.getFullYear(), start.getMonth(), start.getDate() + w * 7 + c);
                const ev = eventOn(d);
                const cls = ["cal-day"];
                if (d.getMonth() !== month) cls.push("is-other");
                if (ev && sameDay(d, ev.from)) cls.push("is-event");
                if (ev && ev.band && sameDay(d, ev.to)) cls.push("is-end");
                if (sameDay(d, TODAY)) cls.push("is-today");
                if (sameDay(d, selected)) cls.push("is-selected");
                html += '<button type="button" class="' + cls.join(" ") + '" data-date="' + d.toISOString() + '" aria-label="' + MONTHS[d.getMonth()] + " " + d.getDate() + (ev ? ", " + ev.name : "") + '">' + d.getDate() + '</button>';
            }
            html += '</div>';
        }
        html += '</div>';
        wrap.innerHTML = html;
        return wrap;
    }
    function renderCal() {
        const second = new Date(viewYear, viewMonth + 1, 1);
        monthsEl.replaceChildren(buildMonth(viewYear, viewMonth, 0), buildMonth(second.getFullYear(), second.getMonth(), 1));
        monthsEl.classList.toggle("is-six", $$(".cal-month", monthsEl).some(m => $$(".cal-row", m).length > 5));
        const ev = eventOn(selected);
        $('[data-cal="date"]', calEl).textContent = usDate(selected);
        $('[data-cal="event"]', calEl).textContent = ev ? ev.name : "None";
        $('[data-cal="date"]', calEl).previousElementSibling.textContent = sameDay(selected, TODAY) ? "Today’s date:" : "Selected date:";
        $('[data-cal="event"]', calEl).previousElementSibling.textContent = sameDay(selected, TODAY) ? "Today’s event:" : "Event:";
        const soon = EVENTS.find(e => e.from > selected) || EVENTS[EVENTS.length - 1];
        $('[data-cal="soon"]', calEl).textContent = usDate(soon.from) + " - " + usDate(soon.to) + " — «" + soon.name + "»";
    }
    calEl.addEventListener("click", e => {
        const day = e.target.closest(".cal-day");
        const navBtn = e.target.closest(".cal-nav");
        if (day) {
            selected = new Date(day.dataset.date);
            const m = selected.getMonth() + selected.getFullYear() * 12;
            const v = viewMonth + viewYear * 12;
            if (m < v) { viewMonth--; }
            if (m > v + 1) { viewMonth++; }
            const nd = new Date(viewYear, viewMonth, 1); viewYear = nd.getFullYear(); viewMonth = nd.getMonth();
            renderCal();
        } else if (navBtn) {
            const nd = new Date(viewYear, viewMonth + (navBtn.classList.contains("cal-nav--next") ? 1 : -1), 1);
            viewYear = nd.getFullYear(); viewMonth = nd.getMonth();
            renderCal();
        }
    });
    renderCal();

    /* ---------- Тарифи ---------- */

    const PLANS = [
        { name: "Common", amount: "$2,000 - $25,000", term: "Up to 1 month", first: "0% interest", payout: "3 minutes", rate: "0,8%" },
        { name: "Standart", amount: "$4,000 - $45,000", term: "Up to 5 month", first: "3% interest", payout: "8 minutes", rate: "1,1%" },
        { name: "Classic", amount: "$3,000 - $30,000", term: "Up to 24 month", first: "2% interest", payout: "5 minutes", rate: "0,9%" },
        { name: "Practical", amount: "$5,000 - $55,000", term: "Up to 12 month", first: "6% interest", payout: "10 minutes", rate: "0,6%" },
        { name: "Effective", amount: "$7,000 - $75,000", term: "Up to 36 month", first: "4% interest", payout: "3 minutes", rate: "1,3%" }
    ];
    const grid = $(".plans-grid");
    PLANS.forEach((p, i) => {
        const el = document.createElement("article");
        el.className = "plan" + (i === 2 ? " is-active" : "");
        el.tabIndex = 0;
        el.setAttribute("aria-label", p.name + " plan");
        el.innerHTML =
            '<div class="plan-top"><h3 class="plan-name">' + p.name + '</h3>' +
                '<p class="plan-desc">For everyday expenses, quick cash, groceries, subscriptions. <a href="#support">Learn more</a></p></div>' +
            '<div class="plan-feat" style="left:24px;top:160px"><span class="plan-feat-label is-bright"><svg><use href="#i-p-wallet"/></svg>Loan amount</span><span class="plan-feat-value">' + p.amount + '</span></div>' +
            '<div class="plan-feat" style="left:258px;top:160px"><span class="plan-feat-label"><svg><use href="#i-p-cal"/></svg>Loan term</span><span class="plan-feat-value">' + p.term + '</span></div>' +
            '<div class="plan-feat" style="left:24px;top:232px"><span class="plan-feat-label"><svg><use href="#i-p-chart"/></svg>First loan</span><span class="plan-feat-value is-roman">' + p.first + '</span></div>' +
            '<div class="plan-feat" style="left:258px;top:232px"><span class="plan-feat-label" style="gap:6px"><svg><use href="#i-p-time"/></svg>Payout time</span><span class="plan-feat-value" style="padding-left:30px">' + p.payout + '</span></div>' +
            '<span class="plan-sep"></span>' +
            '<span class="plan-rate">' + p.rate + '</span><span class="plan-per">per day*</span>' +
            '<a class="btn btn--ghost" href="#loan">Get a Loan</a><a class="btn btn--primary" href="#loan">Get a Loan</a>';
        grid.appendChild(el);
    });
    function activatePlan(el) {
        $$(".plan", grid).forEach(p => p.classList.toggle("is-active", p === el));
    }
    $$(".plan", grid).forEach(el => {
        el.addEventListener("mouseenter", () => activatePlan(el));
        el.addEventListener("focus", () => activatePlan(el));
        el.addEventListener("click", e => {
            activatePlan(el);
            if (e.target.closest(".btn")) toast(el.querySelector(".plan-name").textContent + " plan selected — set the amount in the calculator");
        });
    });
    const plans = $("#plans");
    const plansToggle = $("#plans-toggle");
    plansToggle.addEventListener("click", () => {
        const open = !plans.classList.contains("is-open");
        plans.classList.toggle("is-open", open);
        $(".page").classList.toggle("plans-open", open);
        plansToggle.textContent = open ? "Hide Services" : "All Services";
        plansToggle.setAttribute("aria-expanded", String(open));
    });

    /* ---------- Зовнішня сторінка може попросити прокрутити прототип ---------- */

    window.addEventListener("message", e => {
        if (e.data && e.data.type === "velox:scrollTop") window.scrollTo({ top: 0, behavior: "smooth" });
    });
})();
