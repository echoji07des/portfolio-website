/* ==========================================================
   Сторінка 404: вішалку можна потягнути мишкою або пальцем
   в будь-який бік — після відпускання вона гойдається на гачку
   й поступово заспокоюється (як маятник із затуханням).
   Реагує лише на затискання й відтягування (мишею чи пальцем), на наведення — ні.
   Підключається на 404/desktop.html і 404/mob.html після screen.js.
   ========================================================== */

(function () {
    "use strict";

    const NS = "http://www.w3.org/2000/svg";
    const svg = document.querySelector("svg.screen");
    const img = svg && svg.querySelector('[id="image 16"]');   // шар з вішалкою (картинка у візерунку)
    if (!img) return;

    // Точка підвісу — верхівка гачка. У картинці 1024×1024 гачок починається в (562, 108);
    // картинка займає ширину шару і 1.106 його висоти (як задано у візерунку з Figma)
    const x = +img.getAttribute("x"), y = +img.getAttribute("y");
    const w = +img.getAttribute("width"), h = +img.getAttribute("height");
    const PX = x + w * (562 / 1024);
    const PY = y + h * 1.10617 * (108 / 1024);

    // Обгортаємо вішалку в групу, яку й повертаємо навколо гачка
    const hanger = document.createElementNS(NS, "g");
    hanger.setAttribute("class", "hanger");
    img.parentNode.insertBefore(hanger, img);
    hanger.append(img);

    // Домальовуємо гачок: на фото його ліва частина була схована за «0», і під час гойдання
    // видно розрив. Координати — у пікселях картинки 1024×1024, група масштабує їх під шар.
    const hook = document.createElementNS(NS, "g");
    hook.setAttribute("transform", "translate(" + x + " " + y + ") scale(" + (w / 1024) + " " + (h * 1.10617 / 1024) + ")");
    const curl = document.createElementNS(NS, "path");
    curl.setAttribute("d", "M603 130 C594 112 566 104 545 114 C524 125 512 144 511 168");
    curl.setAttribute("fill", "none");
    curl.setAttribute("stroke", "#464848");
    curl.setAttribute("stroke-width", "11");
    curl.setAttribute("stroke-linecap", "round");
    hook.append(curl);
    hanger.append(hook);
    hanger.style.cursor = "grab";
    hanger.style.touchAction = "none";

    const MAX = 1.3;       // найбільший кут відхилення, рад (~75°)
    const G = 16;          // «сила тяжіння»: чим більше, тим швидше гойдається
    const DAMP = 1.1;      // затухання: чим більше, тим швидше зупиняється
    let angle = 0, vel = 0, raf = 0, last = 0, drag = null;

    function render() {
        hanger.setAttribute("transform", "rotate(" + (angle * 180 / Math.PI).toFixed(3) + " " + PX + " " + PY + ")");
    }

    // Координати курсора в системі SVG
    function toSvg(e) {
        const pt = svg.createSVGPoint();
        pt.x = e.clientX; pt.y = e.clientY;
        return pt.matrixTransform(svg.getScreenCTM().inverse());
    }
    // Кут від вертикалі вниз до точки (за годинниковою стрілкою — додатний, як у rotate)
    const pointerAngle = p => Math.atan2(-(p.x - PX), p.y - PY);

    function step(now) {
        const dt = Math.min(0.032, (now - last) / 1000 || 0.016);
        last = now;
        if (!drag) {
            vel += (-G * Math.sin(angle) - DAMP * vel) * dt;
            angle = Math.max(-MAX, Math.min(MAX, angle + vel * dt));
            if (Math.abs(angle) < 0.0015 && Math.abs(vel) < 0.002) {
                angle = 0; vel = 0; render(); raf = 0; return;
            }
        }
        render();
        raf = requestAnimationFrame(step);
    }
    function run() {
        if (!raf) { last = performance.now(); raf = requestAnimationFrame(step); }
    }

    hanger.addEventListener("pointerdown", e => {
        e.preventDefault();
        hanger.setPointerCapture(e.pointerId);
        hanger.style.cursor = "grabbing";
        drag = { id: e.pointerId, start: pointerAngle(toSvg(e)) - angle, t: performance.now() };
        vel = 0;
        run();
    });

    hanger.addEventListener("pointermove", e => {
        // Кнопку миші відпустили десь поза екраном — повернулися вже без затискання
        if (drag && e.pointerType === "mouse" && e.buttons === 0) { release(); return; }
        if (drag && e.pointerId === drag.id) {
            const now = performance.now();
            const next = Math.max(-MAX, Math.min(MAX, pointerAngle(toSvg(e)) - drag.start));
            const dt = Math.max(0.008, (now - drag.t) / 1000);
            vel = vel * 0.5 + ((next - angle) / dt) * 0.5;   // швидкість руки — для «кидка»
            angle = next;
            drag.t = now;
        }
        // Без затискання (просто навели чи провели) вішалка не реагує
    });

    function release(e) {
        if (!drag || (e && e.pointerId !== undefined && e.pointerId !== drag.id)) return;
        drag = null;
        hanger.style.cursor = "grab";
        vel = Math.max(-8, Math.min(8, vel));
        run();
    }
    hanger.addEventListener("pointerup", release);
    hanger.addEventListener("pointercancel", release);
    hanger.addEventListener("lostpointercapture", release);
    // Курсор пішов за межі екрана (чи рамки прототипу в кейсі), вікно втратило фокус
    // або сторінку сховано — вішалка одразу відпускається й гойдається, а не «застрягає» в руці
    const letGo = () => release();
    document.documentElement.addEventListener("mouseleave", letGo);
    document.addEventListener("pointerout", e => { if (!e.relatedTarget) letGo(); });
    window.addEventListener("blur", letGo);
    document.addEventListener("visibilitychange", () => { if (document.hidden) letGo(); });
})();
