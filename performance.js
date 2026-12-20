(function () {
    "use strict";

    function optimizeImages(root) {
        root.querySelectorAll("img").forEach(function (img) {
            if (!img.getAttribute("loading")) img.loading = "lazy";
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
