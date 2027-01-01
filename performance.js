(function () {
    "use strict";

    function optimizeImages(root) {
        root.querySelectorAll("img").forEach(function (img) {
            // Картинки з data-src підвантажує скрипт самої сторінки (my-art.js). До появи вони сховані clip-path,
            // тож із loading="lazy" браузер вважав би їх невидимими й не завантажив ніколи
            if (!img.getAttribute("loading") && !img.dataset.src && !img.classList.contains("ma-el")) img.loading = "lazy";
            if (!img.getAttribute("decoding")) img.decoding = "async";
        });
    }

    if (document.readyState === "loading") {
        document.addEventListener("DOMContentLoaded", function () { optimizeImages(document); }, { once: true });
    } else {
        optimizeImages(document);
    }

    if ("IntersectionObserver" in window) {
        var observer = new IntersectionObserver(function (entries) {
            entries.forEach(function (entry) {
                if (!entry.isIntersecting) return;
                var root = entry.target;
                if (root.querySelectorAll) optimizeImages(root);
                observer.unobserve(root);
            });
        }, { rootMargin: "600px 0px" });

        document.querySelectorAll("main, article, section").forEach(function (section) {
            observer.observe(section);
        });
    }
})();
