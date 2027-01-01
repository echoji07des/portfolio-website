/* ==========================================================
   Адопти для магазину (shop.html → Цифровий магазин → Адопти) і галереї (gallery.html → Адопти).
   Картки магазину малює shop.js, у такому порядку, як тут; у галереї (gallery.js) порядок — за датою.

   number  номер і
   name    назва англійською, однакова в обох мовах сайту, можна без неї: на картці буде «ADOPT #2 - Blind Bat»
   date    дата публікації в t.me/echoji07: за нею працюють рік і сортування в галереї. Без дати адопт буде лише в магазині
   price   ціна в доларах: { usd: 25 }. Євро й гривні рахує shop.js (fromUsd, курс — UAH.rate);
           свою ціну можна вписати поруч: { usd: 25, eur: 25, uah: 1130 }
   types   для фільтра, можна кілька: "chibi", "full" (на повний зріст), "sensitive" (відвертий дизайн)
   sold    true — «Продано», false — «Відкрито». На сторінці адопту (adopt.html) відкритий можна купити
   vgen    посилання саме на цей адопт у VGen: "https://vgen.co/…". Без нього кнопка веде на весь магазин VGen
   files   що отримає покупець, напр. ["PNG 4000×4000", "PSD"]. Без нього рядка «Файли» на сторінці не буде
   src     повний аркуш, відкривається кліком: "images/adopts/назва.webp"
   w, h    розміри аркуша src
   preview менша копія всього аркуша для галереї (до 900px), можна без неї
   thumb   малюнок для картки, 8:9, напр. 960×1080. Без нього картка обріже src по центру
   ========================================================== */

window.ADOPTS = [
    { number: 14, date: "2026-10-30", name: "Red Fox", price: { usd: 55.25 }, types: ["full", "sensitive"], sold: false,   /* ТИМЧАСОВО для тесту купівлі: насправді продано, повернути true */
      src: "images/adopts/adopt-14.webp", w: 2400, h: 1967, preview: "images/adopts/adopt-14-thumb.webp", thumb: "images/adopts/adopt-14-card.webp?v=2" },
    { number: 13, date: "2026-10-30", name: "Fencer Feline", price: { usd: 60 }, types: ["full"], sold: true,
      src: "images/adopts/adopt-13.webp", w: 2200, h: 1247, preview: "images/adopts/adopt-13-thumb.webp", thumb: "images/adopts/adopt-13-card.webp?v=2" },
    { number: 12, date: "2026-10-30", name: "White Tiger Samurai", price: { usd: 50 }, types: ["chibi"], sold: true,
      src: "images/adopts/adopt-12.webp", w: 1829, h: 1980, preview: "images/adopts/adopt-12-thumb.webp", thumb: "images/adopts/adopt-12-card.webp?v=2" },
    { number: 11, date: "2026-10-30", name: "Alpaca Postgirl", price: { usd: 37.5 }, types: ["chibi"], sold: true,
      src: "images/adopts/adopt-11.webp", w: 2400, h: 1395, preview: "images/adopts/adopt-11-thumb.webp", thumb: "images/adopts/adopt-11-card.webp?v=2" },
    { number: 10, date: "2026-10-30", name: "Jade Guardian Twins", price: { usd: 28 }, types: ["chibi"], sold: true,
      src: "images/adopts/adopt-10.webp", w: 1782, h: 1980, preview: "images/adopts/adopt-10-thumb.webp", thumb: "images/adopts/adopt-10-card.webp?v=3" },
    { number: 9, date: "2026-09-16", name: "Crane Artist", price: { usd: 25 }, types: ["chibi"], sold: true,
      src: "images/adopts/adopt-9.webp", w: 2030, h: 1980, preview: "images/adopts/adopt-9-thumb.webp", thumb: "images/adopts/adopt-9-card.webp?v=2" },
    { number: 8, date: "2026-02-07", name: "Jade Dragon", price: { usd: 47 }, types: ["full"], sold: true,
      src: "images/adopts/adopt-8.webp", w: 2400, h: 2305, preview: "images/adopts/adopt-8-thumb.webp", thumb: "images/adopts/adopt-8-card.webp?v=2" },
    { number: 7, date: "2026-01-04", name: "Snake Boy", price: { usd: 75 }, types: ["full"], sold: true,
      src: "images/adopts/adopt-7.webp", w: 1991, h: 1281, preview: "images/adopts/adopt-7-thumb.webp", thumb: "images/adopts/adopt-7-card.webp?v=2" },
    { number: 6, date: "2025-12-23", name: "Aristocratic Wild Dog", price: { usd: 55 }, types: ["full"], sold: true,
      src: "images/adopts/adopt-6.webp", w: 2400, h: 1088, preview: "images/adopts/adopt-6-thumb.webp", thumb: "images/adopts/adopt-6-card.webp?v=2" },
    { number: 5, date: "2025-12-15", name: "Caramel Worker", price: { usd: 10 }, types: ["full"], sold: true,
      src: "images/adopts/adopt-5.webp", w: 1538, h: 2400, preview: "images/adopts/adopt-5-thumb.webp", thumb: "images/adopts/adopt-5-card.webp?v=2" },
    { number: 4, date: "2025-12-15", name: "Sea Princess", price: { usd: 11 }, types: ["full", "sensitive"], sold: true,
      src: "images/adopts/adopt-4.webp", w: 1514, h: 2400, preview: "images/adopts/adopt-4-thumb.webp", thumb: "images/adopts/adopt-4-card.webp?v=2" },
    { number: 3, date: "2025-12-09", name: "Dragon Magician", price: { usd: 30 }, types: ["full"], sold: true,
      src: "images/adopts/adopt-3.webp", w: 2400, h: 1943, preview: "images/adopts/adopt-3-thumb.webp", thumb: "images/adopts/adopt-3-card.webp?v=3" },
    { number: 2, date: "2025-10-20", name: "Blind Bat", price: { usd: 25 }, types: ["full", "chibi", "sensitive"], sold: true,
      src: "images/adopts/blind-bat.webp", w: 2114, h: 2166, preview: "images/adopts/blind-bat-thumb.webp", thumb: "images/adopts/blind-bat-card.webp?v=2" }
];
