/* Velox — клікабельний прототип мобільного дешборда.
   Меню, що плавно виїжджає зліва, «My Loans», копіювання ID, випадні списки періоду, графік з підказкою
   (дотик або курсор), таблиця з прокруткою та сортуванням, календар, датчик цілі. */
(function () {
    "use strict";

    if (window.self !== window.top) document.documentElement.classList.add("is-embedded");
    const $ = (s, r = document) => r.querySelector(s);
    const $$ = (s, r = document) => Array.from(r.querySelectorAll(s));
    const money = n => "$" + Math.round(n).toLocaleString("en-US");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;

    /* ---------- Тост ---------- */
    const toastEl = $("#toast");
    let toastT;
    function toast(msg) {
        toastEl.textContent = msg;
        toastEl.classList.add("is-on");
        clearTimeout(toastT);
        toastT = setTimeout(() => toastEl.classList.remove("is-on"), 2200);
    }
    $$("[data-toast]").forEach(el => el.addEventListener("click", e => { e.preventDefault(); toast(el.dataset.toast); }));

    /* ---------- Меню ---------- */
    const menu = $("#menu"), menuBtn = $("#menu-btn"), panel = $(".menu-panel", menu);
    let closing = 0;
    function openMenu() {
        clearTimeout(closing);
        menu.classList.remove("is-closing");
        menu.hidden = false;
        void panel.offsetWidth; // щоб перехід стартував з лівого краю
        menu.classList.add("is-open");
        document.body.classList.add("menu-open");
        menuBtn.setAttribute("aria-expanded", "true");
        $("#menu-close").focus({ preventScroll: true });
    }
    function closeMenu() {
        if (menu.hidden) return;
        menu.classList.remove("is-open");
        menu.classList.add("is-closing");
        document.body.classList.remove("menu-open");
        menuBtn.setAttribute("aria-expanded", "false");
        closing = setTimeout(() => { menu.hidden = true; menu.classList.remove("is-closing"); }, reduce ? 0 : 320);
    }
    menuBtn.addEventListener("click", openMenu);
    $("#menu-close").addEventListener("click", closeMenu);
    document.addEventListener("keydown", e => { if (e.key === "Escape") closeMenu(); });

    const navItems = $$(".nav-item[data-nav], .sub-item", menu);
    navItems.forEach(item => item.addEventListener("click", e => {
        e.preventDefault();
        navItems.forEach(i => i.classList.remove("is-active"));
        item.classList.add("is-active");
        closeMenu();
        if (item.dataset.nav !== "overview") setTimeout(() => toast(item.textContent.trim() + " — this prototype shows the Overview screen"), 250);
    }));
    const loans = $("#loans");
    $("[data-toggle=loans]").addEventListener("click", e => {
        e.preventDefault();
        const open = loans.classList.toggle("is-open");
        e.currentTarget.setAttribute("aria-expanded", String(open));
    });

    /* ---------- Копіювання ID ---------- */
    const copyBtn = $(".copy");
    copyBtn.addEventListener("click", () => {
        const done = () => { copyBtn.classList.add("is-done"); toast("ID 481024 copied"); setTimeout(() => copyBtn.classList.remove("is-done"), 1600); };
        if (navigator.clipboard && window.isSecureContext) navigator.clipboard.writeText("481024").then(done, done); else done();
    });

    /* ---------- Виписка ---------- */
    const dl = $(".download");
    dl.addEventListener("click", () => {
        if (dl.classList.contains("is-loading")) return;
        dl.classList.add("is-loading");
        toast("Preparing your statement…");
        setTimeout(() => { dl.classList.remove("is-loading"); toast("Statement_Sep_2026.pdf is ready"); }, 1400);
    });

    /* ---------- Лічильники KPI ---------- */
    $$("[data-count]").forEach(el => {
        const end = +el.dataset.count, pre = el.dataset.prefix || "";
        const t0 = performance.now(), dur = 1200;
        const step = t => {
            const k = Math.min(1, (t - t0) / dur), e = 1 - Math.pow(1 - k, 3);
            el.textContent = pre + Math.round(end * e).toLocaleString("en-US");
            if (k < 1) requestAnimationFrame(step);
        };
        requestAnimationFrame(step);
    });

    /* ---------- Випадні списки періоду ---------- */
    const REPAY = { 1: { total: "$2,150", delta: "12.6%" }, 3: { total: "$6,450", delta: "34.3%" }, 6: { total: "$12,880", delta: "21.8%" } };
    $$(".dd").forEach(dd => {
        const btn = $(".dd-btn", dd), label = $("span", btn);
        btn.addEventListener("click", e => {
            e.stopPropagation();
            const was = dd.classList.contains("is-open");
            $$(".dd.is-open").forEach(d => d.classList.remove("is-open"));
            if (!was) dd.classList.add("is-open");
        });
        $$("li", dd).forEach(li => li.addEventListener("click", () => {
            $$("li", dd).forEach(x => x.classList.toggle("is-sel", x === li));
            label.textContent = li.textContent;
            dd.classList.remove("is-open");
            if (dd.dataset.dd === "repay") {
                const d = REPAY[li.dataset.v];
                $(".repay-value").textContent = d.total;
                $(".repay-delta b").textContent = d.delta;
                drawChart(true);
            } else {
                renderTable(li.dataset.v);
            }
        }));
    });
    document.addEventListener("click", () => $$(".dd.is-open").forEach(d => d.classList.remove("is-open")));

    /* ---------- Графік ---------- */
    // Ті самі дані, що й у десктопному дешборді (полотно 330 × 196), розтягнуті на ширину 254
    const THIS = [[0,127],[4,129],[7,131],[10,128],[16,123],[22,131.5],[28,139],[38,134.5],[44,124],[56,106.5],[60,113],[65,113],[68,111],[74,119.5],[89,132],[99,137],[112,124],[126,100],[141,84.5],[153,66.5],[162,82],[172,88],[186,98],[198,94],[208,84],[217,56],[220,62],[223,69],[235,52.5],[250,14],[262,42],[271,59.5],[274,63],[284,52],[307,83],[316,70],[322,81],[330,73]];
    const LAST = [[0,103],[12,102],[22,108],[29,112],[37,104],[41,112],[47,127.5],[55,135],[61,136],[67,142],[72,147],[77,139],[81,132],[86,118.5],[89,102.5],[93,89.5],[99,82],[120,95],[140,110],[160,100],[175,88],[186,82],[195,72],[203,85],[215,96],[234,90],[251,70],[262,82],[272,107],[290,105],[302,100],[309,97],[317,134],[322,128],[330,113]];
    const TICKS = [[14, 6400], [66, 4700], [118, 2200], [168, 0]];
    const SX = 254 / 330;
    const toPath = pts => pts.map((p, i) => (i ? "L" : "M") + p[0] + " " + p[1]).join("");
    const yAt = (pts, x) => {
        for (let i = 1; i < pts.length; i++) {
            if (x <= pts[i][0]) { const a = pts[i - 1], b = pts[i], k = (x - a[0]) / (b[0] - a[0] || 1); return a[1] + (b[1] - a[1]) * k; }
        }
        return pts[pts.length - 1][1];
    };
    const valAt = y => {
        if (y <= TICKS[0][0]) return TICKS[0][1];
        for (let i = 1; i < TICKS.length; i++) {
            if (y <= TICKS[i][0]) { const a = TICKS[i - 1], b = TICKS[i], k = (y - a[0]) / (b[0] - a[0]); return a[1] + (b[1] - a[1]) * k; }
        }
        return 0;
    };
    const MONTHS = [[11, new Date(2026, 5, 15)], [111, new Date(2026, 6, 15)], [212, new Date(2026, 7, 15)], [316, new Date(2026, 8, 15)]];
    const dateAt = x => {
        let a = MONTHS[0], b = MONTHS[1];
        for (let i = 1; i < MONTHS.length; i++) { a = MONTHS[i - 1]; b = MONTHS[i]; if (x <= b[0]) break; }
        const t = +a[1] + (+b[1] - +a[1]) * (x - a[0]) / (b[0] - a[0]);
        return new Date(t).toLocaleDateString("en-US", { month: "long", day: "numeric", year: "numeric" });
    };

    const chart = $("#chart"), lineThis = $("#c-this"), lineLast = $("#c-last"), area = $("#c-area");
    const hLine = $("#c-hline"), dot = $("#c-dot"), tip = $("#c-tip");
    lineThis.setAttribute("d", toPath(THIS));
    lineLast.setAttribute("d", toPath(LAST));
    area.setAttribute("d", toPath(THIS) + "L330 196L0 196Z");
    function drawChart(again) {
        // Лінія масштабується по ширині, тож довжину рахуємо в пікселях екрана
        const len = Math.ceil(lineThis.getTotalLength() * 1.05);
        lineThis.style.setProperty("--len", len);
        chart.classList.remove("is-drawn");
        if (again) void chart.offsetWidth;
        chart.classList.add("is-drawn");
    }
    drawChart(false);

    function moveTo(px) {
        const x = Math.max(1, Math.min(329, px / SX)); // координата полотна 330
        const yT = yAt(THIS, x), yL = yAt(LAST, x);
        const sx = x * SX;
        hLine.style.transform = `translateX(${sx - .5}px)`;
        dot.style.transform = `translate(${sx - 3.5}px, ${yT - 3.5}px)`;
        const tx = sx + 132 + 8 > 254 ? sx - 132 - 8 : sx + 8;
        const ty = Math.max(4, Math.min(196 - 78, yT - 3.5));
        tip.style.transform = `translate(${tx}px, ${ty}px)`;
        $(".tip-date", tip).textContent = dateAt(x);
        const b = $$(".tip-row b", tip);
        b[0].textContent = money(valAt(yT));
        b[1].textContent = money(valAt(yL));
    }
    const fromEvent = e => { const r = chart.getBoundingClientRect(); moveTo((e.clientX - r.left) / (r.width / 254)); };
    chart.addEventListener("pointermove", fromEvent);
    chart.addEventListener("pointerdown", e => { chart.classList.add("is-active"); fromEvent(e); });
    // На дотик підказка лишається, доки не торкнутися поза графіком
    document.addEventListener("pointerdown", e => { if (!chart.contains(e.target)) chart.classList.remove("is-active"); });
    moveTo(92.5 * SX); // як у макеті: 17 червня

    /* ---------- Таблиця ---------- */
    const ROWS = [
        { id: "#658329", name: "Interest Rate", value: 5.5, dir: "up" },
        { id: "#754854", name: "Loan Insurance", value: 2.3, dir: "down" },
        { id: "#120573", name: "Principal Paid", value: 10.5, dir: "down" },
        { id: "#093513", name: "Escrow Account", value: 1.8, dir: "up" },
        { id: "#372016", name: "Autopay Discount", value: 0.3, dir: "up" },
        { id: "#588241", name: "Credit Utilization", value: 38, dir: "down" }
    ];
    const SHIFT = { 1: -0.4, 3: 0, 6: 0.7 };
    const tbody = $("#track-body");
    let sortKey = null, sortDir = 1, period = 3;
    function renderTable(p) {
        if (p) period = +p;
        const rows = ROWS.map(r => Object.assign({}, r, { value: Math.max(0.1, +(r.value + SHIFT[period] * (r.dir === "up" ? 1 : -1)).toFixed(1)) }));
        if (sortKey) rows.sort((a, b) => (a[sortKey] > b[sortKey] ? 1 : a[sortKey] < b[sortKey] ? -1 : 0) * sortDir);
        tbody.innerHTML = rows.map(r => `<tr><td>${r.id}</td><td>${r.name}</td><td><span class="v ${r.dir}">${r.value}%<svg><use href="#i-${r.dir}"/></svg></span></td></tr>`).join("");
    }
    renderTable();
    $$(".track th").forEach(th => th.addEventListener("click", () => {
        const k = th.dataset.sort;
        sortDir = sortKey === k ? -sortDir : 1;
        sortKey = k;
        $$(".track th").forEach(t => t.classList.remove("asc", "desc"));
        th.classList.add(sortDir > 0 ? "asc" : "desc");
        renderTable();
    }));

    /* ---------- Календар ---------- */
    const TODAY = new Date(2026, 8, 3);
    let view = new Date(2026, 8, 1), selected = null;
    const grid = $("#cal-grid"), calTitle = $("#cal-title");
    function renderCal() {
        const y = view.getFullYear(), m = view.getMonth();
        calTitle.textContent = view.toLocaleDateString("en-US", { month: "long", year: "numeric" });
        const first = new Date(y, m, 1), lead = (first.getDay() + 6) % 7;
        const start = new Date(y, m, 1 - lead);
        const daysIn = new Date(y, m + 1, 0).getDate();
        const weeks = Math.ceil((lead + daysIn) / 7);
        grid.classList.toggle("is-six", weeks > 5);
        let html = "";
        for (let i = 0; i < weeks * 7; i++) {
            const d = new Date(start); d.setDate(start.getDate() + i);
            const out = d.getMonth() !== m;
            const cls = ["day"];
            if (out) cls.push("is-out");
            if (!out && d.getDate() === 15) cls.push("is-due");
            if (+d === +TODAY) cls.push("is-today");
            if (selected && +d === +selected) cls.push("is-sel");
            html += `<button type="button" class="${cls.join(" ")}" data-t="${+d}">${d.getDate()}</button>`;
        }
        grid.innerHTML = html;
    }
    grid.addEventListener("click", e => {
        const b = e.target.closest(".day");
        if (!b) return;
        const d = new Date(+b.dataset.t);
        selected = +selected === +d ? null : d;
        if (d.getMonth() !== view.getMonth()) view = new Date(d.getFullYear(), d.getMonth(), 1);
        renderCal();
        if (selected) toast(d.getDate() === 15 ? "Autodeduct $1,280 · " + d.toLocaleDateString("en-US", { month: "short", day: "numeric" }) : "No payments on " + d.toLocaleDateString("en-US", { month: "short", day: "numeric" }));
    });
    $(".cal-nav--prev").addEventListener("click", () => { view = new Date(view.getFullYear(), view.getMonth() - 1, 1); renderCal(); });
    $(".cal-nav--next").addEventListener("click", () => { view = new Date(view.getFullYear(), view.getMonth() + 1, 1); renderCal(); });
    renderCal();

    /* ---------- Датчик цілі ---------- */
    const fill = $("#gauge-fill");
    const L = fill.getTotalLength();
    const ns = "http://www.w3.org/2000/svg";
    const svg = fill.ownerSVGElement;
    const mask = document.createElementNS(ns, "mask");
    mask.id = "gauge-mask";
    mask.setAttribute("maskUnits", "userSpaceOnUse");
    const mp = document.createElementNS(ns, "path");
    mp.setAttribute("d", fill.getAttribute("d"));
    mp.setAttribute("fill", "none");
    mp.setAttribute("stroke", "#fff");
    mp.setAttribute("stroke-width", "26");
    mp.setAttribute("stroke-dasharray", `${L} ${L}`);
    mp.setAttribute("stroke-dashoffset", String(L));
    mask.appendChild(mp);
    $("defs", svg).appendChild(mask);
    fill.setAttribute("mask", "url(#gauge-mask)");
    const pctEl = $("#goal-pct");
    const g0 = performance.now(), gd = 1400;
    const gstep = t => {
        const k = Math.min(1, (t - g0) / gd), e = 1 - Math.pow(1 - k, 3);
        mp.setAttribute("stroke-dashoffset", String(L - L * 0.5 * e + 2));
        pctEl.textContent = Math.round(54 * e);
        if (k < 1) requestAnimationFrame(gstep);
    };
    requestAnimationFrame(gstep);
})();
