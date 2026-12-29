/* ==========================================================
   Адопти для магазину (shop.html → Цифровий магазин → Адопти).
   Картки малює shop.js, у такому порядку, як тут.

   number  номер і
   name    назва, одна для обох мов або { uk, en }, можна без неї: на картці буде «ADOPT #2 - Blind Bat»
   price   ціна в доларах: { usd: 25 }. Євро й гривні рахує shop.js (fromUsd, курс — UAH.rate);
           свою ціну можна вписати поруч: { usd: 25, eur: 25, uah: 1130 }
   sold    true — «Продано», false — «Відкрито»
   src     повний аркуш, відкривається кліком: "images/adopts/назва.webp"
   thumb   малюнок для картки, 8:9, напр. 960×1080. Без нього картка обріже src по центру
   ========================================================== */

window.ADOPTS = [
    { number: 14, name: { uk: "Руда лисиця", en: "Red Fox" }, price: { usd: 55.25 }, sold: true,
      src: "images/adopts/adopt-14.webp", thumb: "images/adopts/adopt-14-card.webp?v=2" },
    { number: 13, name: { uk: "Кішка-фехтувальниця", en: "Fencer Feline" }, price: { usd: 60 }, sold: true,
      src: "images/adopts/adopt-13.webp", thumb: "images/adopts/adopt-13-card.webp?v=2" },
    { number: 12, name: { uk: "Білий тигр-самурай", en: "White Tiger Samurai" }, price: { usd: 50 }, sold: true,
      src: "images/adopts/adopt-12.webp", thumb: "images/adopts/adopt-12-card.webp?v=2" },
    { number: 11, name: { uk: "Альпака-листоноша", en: "Alpaca Postgirl" }, price: { usd: 37.5 }, sold: true,
      src: "images/adopts/adopt-11.webp", thumb: "images/adopts/adopt-11-card.webp?v=2" },
    { number: 10, name: { uk: "Джейд Твінс", en: "Jade Guardian Twins" }, price: { usd: 28 }, sold: true,
      src: "images/adopts/adopt-10.webp", thumb: "images/adopts/adopt-10-card.webp?v=3" },
    { number: 9, name: { uk: "Художник-журавель", en: "Crane Artist" }, price: { usd: 25 }, sold: true,
      src: "images/adopts/adopt-9.webp", thumb: "images/adopts/adopt-9-card.webp?v=2" },
    { number: 8, name: { uk: "Нефритовий дракон", en: "Jade Dragon" }, price: { usd: 47 }, sold: true,
      src: "images/adopts/adopt-8.webp", thumb: "images/adopts/adopt-8-card.webp?v=2" },
    { number: 7, name: { uk: "Зміїний хлопчик", en: "Snake Boy" }, price: { usd: 75 }, sold: true,
      src: "images/adopts/adopt-7.webp", thumb: "images/adopts/adopt-7-card.webp?v=2" },
    { number: 6, name: { uk: "Гієнова собака-аристократ", en: "Aristocratic Wild Dog" }, price: { usd: 55 }, sold: true,
      src: "images/adopts/adopt-6.webp", thumb: "images/adopts/adopt-6-card.webp?v=2" },
    { number: 5, name: { uk: "Карамельна робітниця", en: "Caramel Worker" }, price: { usd: 10 }, sold: true,
      src: "images/adopts/adopt-5.webp", thumb: "images/adopts/adopt-5-card.webp?v=2" },
    { number: 4, name: { uk: "Морська принцеса", en: "Sea Princess" }, price: { usd: 11 }, sold: true,
      src: "images/adopts/adopt-4.webp", thumb: "images/adopts/adopt-4-card.webp?v=2" },
    { number: 3, name: { uk: "Дракон-фокусник", en: "Dragon Magician" }, price: { usd: 30 }, sold: true,
      src: "images/adopts/adopt-3.webp", thumb: "images/adopts/adopt-3-card.webp?v=2" },
    { number: 2, name: { uk: "Сліпа кажаниця", en: "Blind Bat" }, price: { usd: 25 }, sold: true,
      src: "images/adopts/blind-bat.webp", thumb: "images/adopts/blind-bat-card.webp?v=2" }
];
