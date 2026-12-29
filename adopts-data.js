/* ==========================================================
   Адопти для магазину (shop.html → Цифровий магазин → Адопти).
   Картки малює shop.js, у такому порядку, як тут.

   number  номер і
   name    назва: на картці буде «[ADOPT] Blind Bat - #2»
   price   ціна готовим текстом, напр. "$25"
   sold    true — «Продано», false — «Відкрито»
   src     повний аркуш, відкривається кліком: "images/adopts/назва.webp"
   thumb   малюнок для картки, 8:9, напр. 960×1080. Без нього картка обріже src по центру
   ========================================================== */

window.ADOPTS = [
    { number: 2, name: "Blind Bat", price: "$25", sold: true,
      src: "images/adopts/blind-bat.webp", thumb: "images/adopts/blind-bat-card.webp" }
];
