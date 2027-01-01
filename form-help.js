/* ==========================================================
   Запасний шлях для форм (order.html, shop.html): якщо заявка не надіслалась,
   під повідомленням з'являються «Написати листом» і «Написати в Telegram» з готовим текстом заявки.
   Пошта береться з data-mailto у <form>, нік Telegram — з data-telegram.
   FormHelp.show(form, після_якого_елемента, { subject, lines }) — показати; FormHelp.hide() — сховати.
   ========================================================== */

window.FormHelp = (function () {
    "use strict";

    const t = key => (window.SiteI18n ? window.SiteI18n.t(key) : key);
    let box = null;

    function link(key, href) {
        const a = document.createElement("a");
        a.className = "pill";
        a.href = href;
        a.target = "_blank";
        a.rel = "noopener noreferrer";
        a.dataset.key = key;
        a.textContent = t(key);
        return a;
    }

    function hide() {
        if (box) box.remove();
        box = null;
    }

    function show(form, after, letter) {
        hide();
        const text = letter.lines.join("\n");
        box = document.createElement("div");
        box.className = "form-help";
        box.append(
            link("form.help.mail", "mailto:" + form.dataset.mailto + "?subject=" + encodeURIComponent(letter.subject)
                + "&body=" + encodeURIComponent(text.replace(/\n/g, "\r\n"))),
            link("form.help.telegram", "https://t.me/" + form.dataset.telegram + "?text=" + encodeURIComponent(text.slice(0, 1500)))
        );
        after.after(box);
    }

    // Написи на кнопках перекладаються разом із сайтом
    document.addEventListener("sitelanguagechange", () => {
        if (box) box.querySelectorAll("[data-key]").forEach(a => { a.textContent = t(a.dataset.key); });
    });

    return { show, hide };
})();
