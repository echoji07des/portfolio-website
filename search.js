/* ==========================================================
   Site-wide keyword search.
   Static entries cover pages and sections that are most useful to find.
   Headings and portfolio cards on the current page are indexed as well.
   ========================================================== */

const SUGGESTIONS = [
    { title: "Home", titleUk: "Головна", side: "design", url: "index.html", keywords: "home portfolio echoji07" },
    { title: "Design Side", titleUk: "Дизайн-сторона", side: "design", url: "design.html", keywords: "designer about bio experience education skills tools ui ux" },
    { title: "About me", titleUk: "Про мене", side: "design", url: "design.html#about", keywords: "about biography designer introduction" },
    { title: "Experience", titleUk: "Досвід", side: "design", url: "design.html#experience", keywords: "experience work jobs career" },
    { title: "Education", titleUk: "Освіта", side: "design", url: "design.html#education", keywords: "education courses university study" },
    { title: "Skills & tools", titleUk: "Навички та інструменти", side: "design", url: "design.html#skills", keywords: "skills tools figma photoshop illustrator indesign" },
    { title: "Contacts", titleUk: "Контакти", side: "design", url: "design.html#contacts", keywords: "contact email social telegram instagram linkedin" },
    { title: "Portfolio", titleUk: "Портфоліо", side: "design", url: "portfolio.html", keywords: "projects cases commercial studies work ui ux product graphic illustration" },
    { title: "VELOX", titleUk: "VELOX", side: "design", url: "portfolio.html", keywords: "velox fintech credit services study landing motion ui ux" },
    { title: "VELOX Branding", titleUk: "VELOX — брендинг", side: "design", url: "portfolio-velox-branding.html", keywords: "velox neobank bank branding identity logo fintech credit card social media poster graphic design" },
    { title: "GD Cashmere", titleUk: "GD Cashmere", side: "design", url: "portfolio-gd-cashmere.html", keywords: "gd cashmere e commerce clothing fashion redesign product premium" },
    { title: "Olena Petrochenko", titleUk: "Олена Петроченко", side: "design", url: "portfolio-olena-petrochenko.html", keywords: "olena petrochenko senior ui ux personal website services mentoring consulting product" },
    { title: "Urbanlife", titleUk: "Urbanlife", side: "design", url: "portfolio-urbanlife.html", keywords: "urbanlife real estate landing study ui ux" },
    { title: "Character & Stickers", titleUk: "Персонаж і стікери", side: "design", url: "portfolio-character-stickers.html", keywords: "character concept stickers sticker pack fear mascot college study graphic design illustration" },
    { title: "Snowy Mountains", titleUk: "Snowy Mountains", side: "design", url: "portfolio-snowy-mountains.html", keywords: "snowy mountains book illustration cover print college study graphic design story kashi echo procreate" },
    { title: "Chiesa", titleUk: "Chiesa — чайна", side: "design", url: "portfolio-chiesa.html", keywords: "chiesa teahouse tea room cafe identity branding logo menu packaging signage social media college study graphic design чайна брендинг" },
    { title: "Tea Packaging", titleUk: "Пакування чаю", side: "design", url: "portfolio-tea-packing.html", keywords: "tea packaging packing pu-erh puer chinese zodiac stamp commercial illustration college study graphic design print mockup" },
    { title: "Ad Creatives", titleUk: "Рекламні креативи", side: "design", url: "portfolio-ad-creatives.html", keywords: "ad creatives advertising banners social media instagram pinterest facebook target real estate cosmetology education crypto medicine graphic design digital" },
    { title: "Order Service", titleUk: "Замовити послугу", side: "design", url: "order.html", keywords: "order service hire price pricing payment revision faq calendar contact" },
    { title: "Services", titleUk: "Послуги", side: "design", url: "order.html#order-services", keywords: "services ui ux product design landing website audit" },
    { title: "FAQ", titleUk: "Часті запитання", side: "design", url: "order.html#faq-title", keywords: "faq questions answers payment revisions deadline" },
    { title: "Public calendar", titleUk: "Публічний календар", side: "design", url: "order.html#cal-title", keywords: "calendar availability schedule booking" },
    { title: "Reviews", titleUk: "Відгуки", side: "design", url: "order.html#reviews-title", keywords: "reviews feedback testimonials" },
    { title: "Products", titleUk: "Продукти", side: "design", url: "products.html", keywords: "products templates resources downloads" },
    { title: "Legal", titleUk: "Правова інформація", side: "design", url: "legal.html", keywords: "legal privacy policy terms cookies disclaimer copyright dmca" },
    { title: "Privacy Policy", titleUk: "Політика конфіденційності", side: "design", url: "legal.html#privacy-policy", keywords: "privacy personal data cookies gdpr" },
    { title: "Terms of Service", titleUk: "Умови користування", side: "design", url: "legal.html#terms-of-service", keywords: "terms service agreement timelines revisions nda disputes" },
    { title: "Commission Terms", titleUk: "Умови для артів", side: "art", url: "legal-art.html#commission-terms", keywords: "commission terms art payment refund revisions nda license комішени умови оплата правки повернення" },
    { title: "Legal (Art Side)", titleUk: "Правова інформація (арти)", side: "art", url: "legal-art.html", keywords: "legal privacy policy commission terms disclaimer copyright art політика умови арти" },
    { title: "Privacy Policy (Art Side)", titleUk: "Політика конфіденційності (арти)", side: "art", url: "legal-art.html#privacy-policy", keywords: "privacy personal data cookies gdpr art комішени адопти дані" },
    { title: "Copyright / DMCA (Art Side)", titleUk: "Авторські права / DMCA (арти)", side: "art", url: "legal-art.html#copyright-dmca-policy", keywords: "copyright dmca art characters авторське право арти персонажі" },
    { title: "Disclaimer", titleUk: "Застереження", side: "design", url: "legal.html#disclaimer", keywords: "disclaimer availability liability results" },
    { title: "Copyright / DMCA", titleUk: "Авторські права / DMCA", side: "design", url: "legal.html#copyright-dmca-policy-title", keywords: "copyright dmca takedown intellectual property" },
    { title: "Artist Side", titleUk: "Арт-сторона", side: "art", url: "art.html", keywords: "artist art illustration illustration art side" },
    { title: "Snowy Mountains (story)", titleUk: "Засніжені Гори (історія)", side: "art", url: "story.html?id=snowy-mountains", keywords: "snowy mountains side story comic kashi echo додаткова історія комікс каші ехо засніжені гори" },
    { title: "About me", titleUk: "Про мене", side: "art", url: "about.html", keywords: "about me artist echoji07 про мене художниця" },
    { title: "Shop", titleUk: "Магазин", side: "art", url: "shop.html", keywords: "shop store merch keychains postcards prints adopts commissions магазин мерч брелки листівки поліграфія адопти комішени" },
    { title: "Commission calendar", titleUk: "Календар комішенів", side: "art", url: "shop.html#calendar", keywords: "calendar availability schedule booking commissions календар зайнятість бронювання комішени" },
    { title: "Gallery", titleUk: "Галерея", side: "art", url: "gallery.html", keywords: "gallery art sketches references refs concepts концепти audience fanart characters adopts адопти галерея арти скетчі рефи персонажі" }
];

// Підпис сторони береться з перекладів (site.js), щоб відповідати вибраній мові
function sideLabel(side) {
    const t = window.SiteI18n && window.SiteI18n.t;
    if (t) return t("side." + side);
    return side === "art" ? "Artist side" : "Design side";
}

function normalizeText(value) {
    return (value || "")
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .replace(/[^\p{L}\p{N}]+/gu, " ")
        .trim();
}

function entryTitle(entry) {
    const lang = window.SiteI18n && window.SiteI18n.getLang
        ? window.SiteI18n.getLang()
        : "en";
    return lang === "uk" ? (entry.titleUk || entry.title) : entry.title;
}

function currentPageEntries() {
    const entries = [];
    const pageUrl = window.location.pathname.split("/").pop() || "index.html";

    document.querySelectorAll("h1[id], h2[id], h3[id]").forEach(heading => {
        const title = heading.textContent.trim();
        if (!title) return;
        entries.push({
            title,
            titleUk: title,
            side: document.body.classList.contains("art-page") ? "art" : "design",
            url: pageUrl + "#" + heading.id,
            keywords: heading.closest("section")?.textContent || title
        });
    });

    document.querySelectorAll(".portfolio-card h2").forEach(heading => {
        const card = heading.closest(".portfolio-card");
        if (!heading.textContent.trim()) return;
        const description = card.querySelector(".portfolio-card-description")?.textContent || "";
        const tags = Array.from(card.querySelectorAll(".portfolio-card-tag-row span"))
            .map(tag => tag.textContent)
            .join(" ");
        const title = heading.textContent.trim();
        entries.push({
            title,
            titleUk: title,
            side: "design",
            url: card.querySelector(".portfolio-card-cta[href]")?.getAttribute("href") || "portfolio.html",
            keywords: description + " " + tags
        });
    });

    return entries;
}

const ALL_ENTRIES = SUGGESTIONS.concat(currentPageEntries());

(function () {
    const box     = document.querySelector(".search");
    if (!box) return;
    const input   = box.querySelector(".search-input");
    const clear   = box.querySelector(".search-clear");
    const results = box.querySelector(".search-results");
    input.setAttribute("role", "combobox");
    input.setAttribute("aria-expanded", "false");
    input.setAttribute("aria-controls", "site-search-results");
    results.id = "site-search-results";
    results.setAttribute("role", "listbox");

    function render() {
        const q = input.value.trim().toLowerCase();
        const normalizedQuery = normalizeText(q);
        clear.hidden = input.value.length === 0;
        results.innerHTML = "";

        const found = normalizedQuery
            ? ALL_ENTRIES
                .map(entry => {
                    const title = entryTitle(entry);
                    const haystack = normalizeText(
                        title + " " + (entry.title || "") + " " + (entry.titleUk || "") + " " + (entry.keywords || "")
                    );
                    const terms = normalizedQuery.split(" ").filter(Boolean);
                    const matches = terms.every(term => haystack.includes(term));
                    if (!matches) return null;

                    const normalizedTitle = normalizeText(title);
                    const startsWithQuery = normalizedTitle.startsWith(normalizedQuery);
                    const exactTitle = normalizedTitle === normalizedQuery;
                    return { entry, title, score: exactTitle ? 0 : startsWithQuery ? 1 : 2 };
                })
                .filter(Boolean)
                .sort((a, b) => a.score - b.score)
                .slice(0, 8)
            : [];

        found.forEach(({ entry }) => {
            const a = document.createElement("a");
            a.className = "search-result";
            a.href = entry.url;

            const title = document.createElement("span");
            title.className = "search-result-title";
            title.textContent = entryTitle(entry);

            const side = document.createElement("span");
            side.className = "search-result-side";
            side.textContent = sideLabel(entry.side);

            const arrow = document.createElement("img");
            arrow.className = "search-result-arrow";
            arrow.src = "images/arrow-right-icon.svg";
            arrow.alt = "";

            a.append(title, side, arrow);
            results.appendChild(a);
        });

        box.classList.toggle("is-open", found.length > 0);
        input.setAttribute("aria-expanded", found.length > 0 ? "true" : "false");
    }

    input.addEventListener("input", render);

    box.addEventListener("submit", event => {
        event.preventDefault();
        const first = results.querySelector(".search-result");
        if (first) window.location.href = first.href;
    });

    input.addEventListener("keydown", event => {
        if (event.key !== "ArrowDown" && event.key !== "Enter") return;
        const links = Array.from(results.querySelectorAll(".search-result"));
        if (!links.length) return;
        event.preventDefault();
        if (event.key === "Enter") {
            window.location.href = links[0].href;
        } else {
            links[0].focus();
        }
    });

    clear.addEventListener("click", () => {
        input.value = "";
        render();
        input.focus();
    });

    document.addEventListener("keydown", e => {
        if (e.key === "Escape") {
            input.value = "";
            render();
            input.blur();
        }
    });

    document.addEventListener("click", e => {
        if (!box.contains(e.target)) box.classList.remove("is-open");
    });

    document.addEventListener("sitelanguagechange", render);

    input.addEventListener("focus", () => {
        if (results.children.length) box.classList.add("is-open");
    });
})();
