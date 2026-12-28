/* ==========================================================
   Малюнок континенту: берег, острови, сніг. Один на дві карти:
   universe-map.js (art.html → Locations) і story-map.js (під сторінками історії).
   Вигляд (кольори, лінії) — universe-map.css, місця й контури зон — locations-data.js
   ========================================================== */

window.ATLAS_ART = (function () {
    "use strict";

    // Берег: опорні точки за скетчем, з північного сходу навколо Хейви на південний захід.
    // Щоб змінити форму, достатньо посунути точку: дрібні бухти й миси домальовує shore()
    const COAST = [[457, -85], [424, -52], [394, -25], [370, 0], [350, 10], [333, 22], [327, 40], [318, 65], [316, 84], [323, 96], [350, 93], [384, 99], [399, 129], [408, 156], [407, 186], [399, 219], [380, 250], [353, 270], [323, 282], [300, 279], [283, 277], [266, 259], [243, 250], [216, 259], [184, 260], [159, 241], [136, 231], [102, 230], [82, 245], [62, 259], [35, 265], [7, 271], [-25, 270], [-59, 281], [-99, 278], [-146, 290]];
    const ISLANDS = [[352, 60, 5.5], [364, 48, 3], [372, 72, 2.4], [424, 268, 5], [434, 279, 2.6], [213, 291, 6], [228, 300, 3], [152, 279, 3.6], [92, 287, 5], [78, 297, 2.4], [416, 84, 3]];   // x, y, розмір

    let seed = 58;   // той самий візерунок щоразу
    const random = () => {
        seed = (seed * 16807) % 2147483647;
        return seed / 2147483647 * 2 - 1;
    };

    // Ділить кожен відрізок навпіл і зсуває середину вбік: так береги стають порізаними, а загальна форма лишається
    function shore(points, steps) {
        for (const rough of steps) {   // від великих бухт до дрібних зазубрин
            points = points.flatMap((a, i) => {
                const b = points[i + 1];
                if (!b) return [a];
                const dx = b[0] - a[0], dy = b[1] - a[1], shift = random() * rough;
                return [a, [(a[0] + b[0]) / 2 - dy * shift, (a[1] + b[1]) / 2 + dx * shift]];
            });
        }
        return points;
    }

    // Лінія через середини відрізків: кути м'які, як на мальованій карті
    const soft = points => points.slice(1, -1).map((p, i) => {
        const n = points[i + 2];
        return "Q" + [p[0], p[1], (p[0] + n[0]) / 2, (p[1] + n[1]) / 2].map(v => v.toFixed(2)).join(" ");
    }).join("");

    // Плавна крива крізь опорні точки: по дві точки на відрізок
    const smooth = COAST.flatMap((b, i) => {
        const a = COAST[i - 1] || b, c = COAST[i + 1], d = COAST[i + 2] || c;
        return c ? [b, [0, 1].map(k => (9 * (b[k] + c[k]) - a[k] - d[k]) / 16)] : [b];
    });
    const LAND = "M-600 -600H" + COAST[0][0] + "V" + COAST[0][1] + soft(shore(smooth, [0.5, 0.42, 0.26, 0.16])) + "L-600 330Z" +
        ISLANDS.map(([x, y, r]) => {
            const ring = [0, 1, 2, 3, 4, 5, 6].map(i => {
                const angle = i / 7 * Math.PI * 2, far = r * (1 + random() * 0.35);
                return [x + Math.cos(angle) * far * 1.25, y + Math.sin(angle) * far * 0.85];
            });
            const line = shore([...ring, ring[0]], [0.3, 0.25, 0.15]);
            return "M" + line[0].map(v => v.toFixed(2)).join(" ") + soft(line) + "Z";
        }).join("");

    return {
        land: '<clipPath id="atlas-land"><path d="' + LAND + '"/></clipPath>',
        // Зима — великий овал із центром на північному заході, тому її межа заокруглена; на південь, до моря, снігу немає
        snow: '<radialGradient id="atlas-snowfall" gradientUnits="userSpaceOnUse" cx="0" cy="0" r="1" gradientTransform="translate(-40 -200) scale(392 370)"><stop offset="0.76"/><stop offset="0.84" stop-opacity="0.8"/><stop offset="0.92" stop-opacity="0.25"/><stop offset="1" stop-opacity="0"/></radialGradient>',
        ground:
            '<rect class="atlas-sea" x="-600" y="-600" width="1700" height="1700"/>' +
            '<g class="atlas-drawn">' +
                '<path class="atlas-shallow is-wide" d="' + LAND + '"/><path class="atlas-shallow" d="' + LAND + '"/>' +
                '<path class="atlas-ground" d="' + LAND + '"/>' +
                '<path class="atlas-cliff" clip-path="url(#atlas-land)" d="' + LAND + '"/>' +
                '<rect class="atlas-frost" clip-path="url(#atlas-land)" x="-600" y="-600" width="1700" height="1700" fill="url(#atlas-snowfall)"/>' +
            '</g>'
    };
})();
