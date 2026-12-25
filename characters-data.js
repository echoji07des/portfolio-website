/* ==========================================================
   Анкети персонажів для карток на сторінці About Universe (art.html → Characters).
   Картки малює art.js. id — ті самі, що в gallery-data.js (теги галереї).

   name      { uk, en }
   sex       "f" або "m" — для фільтра. Без нього персонаж є в обох списках: маскот (стать невідома), Фуйо (інтерсекс)
   intersex  true — у довідці на сторінці персонажа стать «Інтерсекс»
   age       число або "??", якщо вік невідомий
   species   { uk, en } — вид • рід, обидва з великої: "Outcast • Marine"
   birthday  "ММ-ДД", напр. "09-29" = 29 вересня, або "??"
   type      тип особистості (MBTI)
   height    зріст у см або { uk, en } готовим текстом
   dragonSize  { uk, en } — розмір у драконячій подобі: на сторінці персонажа після зросту, через риску
   src       малюнок для картки, 8:9, напр. 1200×1350: "images/characters/gagan.webp".
             Без src — сірий фон
   first     true — картка стоїть перед усіма

   Чого ще немає — просто не вказуємо: на картці це місце лишиться порожнім.
   ========================================================== */

window.CHARACTERS = [
    { id: "fear", name: { uk: '"Страх" \\ Маскот', en: '"Fear" \\ Mascot' }, first: true, age: "??", height: { uk: "?? см", en: "?? cm" }, birthday: "??", type: "ENTP",
      species: { uk: "??", en: "??" } },
    { id: "echo", name: { uk: "Ехо", en: "Echo" }, sex: "f", age: 32, height: 210, dragonSize: { uk: "3,5×15 м", en: "3.5×15 m" }, birthday: "12-30", type: "ISFJ",
      species: { uk: "Дракон • Вітряний • Йокай", en: "Dragon • Wind • Yokai" } },
    { id: "fuyo", name: { uk: "Фуйо", en: "Fuyo" }, intersex: true, age: 15, height: 177, birthday: "12-27", type: "INFP",
      species: { uk: "Людина", en: "Human" } },
    { id: "gagan", name: { uk: "Гаган", en: "Gagan" }, sex: "m", age: 23, height: 198, birthday: "09-29", type: "ESTP",
      species: { uk: "Невизнаний • Морський", en: "Outcast • Marine" } },
    { id: "hiroshi", name: { uk: "Хіроші Кої", en: "Hiroshi Koi" }, sex: "m", age: 64, height: 173, birthday: "08-10", type: "INTJ",
      species: { uk: "Людина", en: "Human" } },
    { id: "hokka", name: { uk: "Хокка", en: "Hokka" }, sex: "m", age: 12, height: 158, birthday: "06-03", type: "ISFJ",
      species: { uk: "Йокай", en: "Yokai" } },
    { id: "ikari", name: { uk: "Ікарі", en: "Ikari" }, sex: "m", age: 26, height: { uk: "2,8×12 м", en: "2.8×12 m" }, birthday: "01-17", type: "ISFP",
      species: { uk: "Дракон • Морський", en: "Dragon • Marine" } },
    { id: "kai-wei", name: { uk: "Кеджин \\ Кай Вей", en: "Kyojin \\ Kai Wei" }, sex: "m", age: 27, height: 205, birthday: "05-09", type: "ESTJ",
      species: { uk: "Людина", en: "Human" } },
    { id: "kai-wen", name: { uk: "Кай Вен", en: "Kai Wen" }, sex: "f", age: 14, height: 173, birthday: "02-05", type: "ENFP",
      species: { uk: "Людина", en: "Human" } },
    { id: "kashi", name: { uk: "Каші", en: "Kashi" }, sex: "m", age: 13, height: 167, birthday: "07-07", type: "ENTP",
      species: { uk: "Невизнаний • Правітряний", en: "Outcast • Ancient Wind" } },
    { id: "lai-sheng", name: { uk: "Лай Шен", en: "Lai Sheng" }, sex: "m", age: 24, height: 175, birthday: "02-15", type: "INFJ",
      species: { uk: "Невизнаний • Вогняний", en: "Outcast • Flame" } },
    { id: "miran", name: { uk: "Міран", en: "Miran" }, sex: "f", age: 26, height: 182, birthday: "07-12", type: "??",
      species: { uk: "Невизнана • Вітряна", en: "Outcast • Wind" } },
    { id: "shugo", name: { uk: "Шуго", en: "Shugo" }, sex: "m", age: "??", height: 212, birthday: "04-26", type: "INFJ",
      species: { uk: "Невизнаний • Вітряний", en: "Outcast • Wind" } },
    { id: "tenshi", name: { uk: "Тенші", en: "Tenshi" }, sex: "m", age: 15, height: { uk: "163 (+11) см", en: "163 (+11) cm" }, birthday: "03-25", type: "INTJ",
      species: { uk: "Йокай", en: "Yokai" } },
    { id: "toko", name: { uk: "Токо", en: "Toko" }, sex: "f", age: 65, height: 183, birthday: "10-11", type: "ISTJ",
      species: { uk: "Йокай • Мононоке", en: "Yokai • Mononoke" } },
    { id: "wang-mo", name: { uk: "Ван Мо", en: "Wang Mo" }, sex: "f", age: 33, height: 157, birthday: "12-21", type: "ENFJ",
      species: { uk: "Людина", en: "Human" } }
];

// Сторінка кожного персонажа — character.html?id=… (одна на всіх, малює character.js).
// Туди ведуть картки в анкеті й кнопка на дошці взаємин
window.CHARACTERS.forEach(person => { person.page = person.page || "character.html?id=" + person.id; });
