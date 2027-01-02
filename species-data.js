/* ==========================================================
   Види на сторінці About Universe (art.html → Species).
   Картки малює art.js, порядок — як у цьому списку.

   id     коротка назва латиницею
   name   { uk, en } — назва виду
   src    малюнок для картки, 8:9, напр. 1200×1350: "images/species/dragons.webp". Без src — сірий фон
   text   { uk, en } — короткий опис під назвою. Без нього на картці лише назва
   ========================================================== */

window.SPECIES = [
    { id: "humans", name: { uk: "Люди", en: "Humans" } },
    { id: "outcasts", name: { uk: "Невизнані", en: "Outcasts" } },
    { id: "dragons", name: { uk: "Дракони", en: "Dragons" } },
    { id: "demons", name: { uk: "Демони", en: "Demons" } }
];
