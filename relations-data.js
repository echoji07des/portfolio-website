/* ==========================================================
   Дошка взаємин під картками персонажів (art.html → Characters). Малює її relations.js.

   types   види взаємин: color — колір ниточки й позначки в легенді, uk і en — назви.
           Порядок тут = порядок у легенді: перші шість — лівий стовпчик, решта — правий
   links   ниточки: [хто, з ким, вид, коментар українською, коментар англійською].
           id персонажів — ті самі, що в characters-data.js.
           Нерівні почуття: замість одного виду — два, ["love", "friend"]. Перший — що відчуває перший
           персонаж, другий — що відчуває другий. Ниточка біля кожного має колір його почуття
   names   інше ім'я персонажа лише на дошці; в анкеті лишається те, що в characters-data.js
   about   короткий опис поруч із відкритою карткою
   layout  місця карток: [x, y] середини верхнього краю у відсотках дошки. wide — комп'ютер, tall — телефон

   Щоб додати стосунки, досить дописати рядок у links.
   Персонаж без ниточок теж висить на дошці, просто ні з ким не з'єднаний.
   Кого немає в layout, того немає й на дошці (так прибрано маскота fear).
   Сторінка персонажа: поле page: "адреса.html" у characters-data.js. Поки його немає,
   кнопка біля відкритої картки веде до його картки в анкеті вище.
   ========================================================== */

window.RELATIONS = {
    types: {
        couple:   { color: "#E63946", uk: "Любов / Відносини", en: "Love / Relationship" },
        love:     { color: "#FF8FA3", uk: "Закоханість",       en: "Crush" },
        family:   { color: "#E76F51", uk: "Родина",            en: "Family" },
        friend:   { color: "#F4A261", uk: "Дружба",            en: "Friendship" },
        tension:  { color: "#E9C46A", uk: "Напруга",           en: "Tension" },
        care:     { color: "#52B788", uk: "Опіка",             en: "Care" },
        known:    { color: "#4CC9F0", uk: "Знайомі",           en: "Acquaintances" },
        hurt:     { color: "#3A86FF", uk: "Образа",            en: "Resentment" },
        fear:     { color: "#9D4EDD", uk: "Страх",             en: "Fear" },
        unsure:   { color: "#B8B8D1", uk: "Невизначеність",    en: "Uncertainty" },
        stranger: { color: "#8D99AE", uk: "Незнайомі",         en: "Strangers" },
        hate:     { color: "#9E0031", uk: "Ворожість",         en: "Hostility" }
    },

    names: {
        "kai-wei": { uk: "Кеджин", en: "Kyojin" }
    },

    about: {
        echo: {
            uk: "Сліпа дракониха, яку нещасний випадок перетворив на демона. Тепер вона шукає спокою й власний сенс життя.",
            en: "A blind dragoness turned into a demon by an accident. Now she is looking for peace and a meaning of her own." },
        hiroshi: {
            uk: "Майстер, який навчив Ехо битися й дав їй прихисток. Ручається за неї власним життям.",
            en: "The master who taught Echo to fight and gave her shelter. He vouches for her with his own life." },
        kashi: {
            uk: "Юний винахідник, який разом із Кай Вен мріє підкорити небо. Вчиться в Лай Шена й Гагана.",
            en: "A young inventor who dreams of conquering the sky with Kai Wen. He learns from Lai Sheng and Gagan." },
        tenshi: {
            uk: "Йокай, який ховається за колючим захистом і тримає інших на відстані. Поруч з Ехо його лід тане.",
            en: "A yokai who hides behind prickly defences and keeps others at a distance. Around Echo, his ice melts." },
        shugo: {
            uk: "Дядько Ехо й напарник Токо. Своїм спокоєм гасить чужі спалахи, а разом із Токо рятує людей.",
            en: "Echo’s uncle and Toko’s partner. His calm cools other people’s tempers, and together with Toko he saves lives." },
        toko: {
            uk: "Учителька, яка підібрала Шуго з вулиці й вивчила. Тепер вони напарники й рятують людей удвох.",
            en: "The teacher who took Shugo off the streets and gave him an education. Now they save people together." },
        "lai-sheng": {
            uk: "Запальний цілитель, чий монастир розгромила Ехо. Навчає Каші готувати й захищатися.",
            en: "A hot-tempered healer whose monastery Echo destroyed. He teaches Kashi to cook and defend himself." },
        ikari: {
            uk: "Морський дракон у вигнанні. Оберігає Каші змалку й уміє вислухати.",
            en: "A marine dragon in exile. He has protected Kashi since childhood and knows how to listen." },
        gagan: {
            uk: "«Невизнаний», який довів, що здатен на більше. Має власний потяг і другу родину в Засніжених Горах.",
            en: "An outcast who proved he can achieve more. He has his own train and a second family in the Snowy Mountains." },
        hokka: {
            uk: "Йокай і найкращий друг Каші. Трохи ревнивий, зате завжди підставить плече.",
            en: "A yokai and Kashi’s best friend. A little jealous, but he always has your back." },
        "kai-wen": {
            uk: "Винахідниця й сестра Кеджина. Працює провідницею на потязі Гагана й мріє прославитися разом із Каші.",
            en: "An inventor and Kyojin’s sister. She works as a conductor on Gagan’s train and dreams of fame with Kashi." },
        "kai-wei": {
            uk: "Брат Кай Вен, який ненавидить демонів і не терпить «невизнаних». Заради безпеки сестри готовий на все.",
            en: "Kai Wen’s brother, who hates demons and can’t stand outcasts. He would do anything to keep his sister safe." },
        "wang-mo": {
            uk: "Мама Фуйо із Засніжених Гір. Прихистила Лай Шена від холоду й стала другою родиною для Гагана.",
            en: "Fuyo’s mother from the Snowy Mountains. She sheltered Lai Sheng from the cold and became a second family to Gagan." },
        fuyo: {
            uk: "Дитина Ван Мо із Засніжених Гір. Мало з ким говорить, зате пише друзям довгі листи.",
            en: "Wang Mo’s child from the Snowy Mountains. Talks to very few people, but writes long letters to friends." },
        miran: {
            uk: "Невизнана вітряного роду. Опікає Хокку й дружить із Гаганом.",
            en: "An outcast of the Wind kin. She looks after Hokka and is friends with Gagan." }
    },

    links: [
        // Ехо
        ["echo", "hiroshi", ["friend", "care"],
            "Майстер, який навчив її битися й дав прихисток. Тепер він ручається за Ехо власним життям.",
            "The master who taught her to fight and gave her shelter. Now he vouches for Echo with his own life."],
        ["echo", "kashi", ["care", "friend"],
            "Він знає про її минуле й усе одно вірить, що вона змінилася. Одне для одного вони майже рідні.",
            "He knows about her past and still believes she has changed. They are almost family to each other."],
        ["echo", "tenshi", "friend",
            "Зійшлися в запеклому двобої, а стали вірними союзниками. Поруч із нею його лід тане.",
            "They met in a fierce duel and became loyal allies. Around her, his ice starts to melt."],
        ["echo", "shugo", "family",
            "Дядько, який досі шкодує, що не забрав її з племені. Тепер вони тихо розмовляють за чаєм.",
            "The uncle who still regrets not taking her away from the tribe. Now they talk quietly over tea."],
        ["echo", "toko", "known",
            "Колись Токо хотіла назавжди її позбутися. Тепер ставиться до Ехо байдуже-нейтрально.",
            "Toko once wanted to get rid of her for good. Now she treats Echo with cool indifference."],
        ["echo", "lai-sheng", ["known", "hate"],
            "Вона розгромила його монастир. Ехо просила вибачення, але Шен їй не вірить і не пробачає.",
            "She destroyed his monastery. Echo has apologised, but Sheng neither trusts nor forgives her."],
        ["echo", "ikari", "tension",
            "Її пазурі лишили шрам на його боці, а він — її страх перед водою. Ехо перепросила, але він досі обережний.",
            "Her claws left a scar on his side, and he left her with a fear of water. She apologised, yet he stays wary."],
        ["echo", "gagan", "tension",
            "Колись він вирвав їй око, а вона не стала мститися. У Засніжених Горах вони порозумілися, та напруга лишилася.",
            "He once tore out her eye, and she never took revenge. In the Snowy Mountains they made peace, but the tension remains."],
        ["echo", "hokka", "friend",
            "Подружилися через Каші. Коли дітям загрожує небезпека, вони разом стають на захист.",
            "They became friends through Kashi. When the children are in danger, both step in to protect them."],
        ["echo", "kai-wen", ["friend", "known"],
            "Вен входить до компанії Каші, з якою Ехо щиро подружилася.",
            "Wen is part of Kashi’s circle, and Echo has sincerely befriended them all."],
        ["echo", "kai-wei", "hate",
            "Для нього вона демон, якого треба вбити. Їхнє перемир’я тримається лише заради спокою його сестри.",
            "To him she is a demon to be killed. Their truce holds only for his sister’s peace of mind."],
        ["echo", "wang-mo", ["friend", "known"],
            "Познайомилися в Засніжених Горах, куди Ехо приїхала допомогти Каші.",
            "They met in the Snowy Mountains, where Echo came to help Kashi."],
        ["echo", "fuyo", ["friend", "known"],
            "Нове знайомство з подорожі до Засніжених Гір.",
            "A new bond from the journey to the Snowy Mountains."],

        // Гаган, Лай Шен і Засніжені Гори
        ["gagan", "lai-sheng", "family",
            "Двоюрідні брати. У дитинстві Шен ділився з ним їжею, потім вони загубили один одного й помирилися на пероні.",
            "Cousins. As a child Sheng shared his food with him, then they lost each other and made up on a station platform."],
        ["gagan", "fuyo", ["care", "family"],
            "Виросли поруч у Горах і стали майже рідними. У розлуці пишуть одне одному листи.",
            "They grew up side by side in the Mountains and became almost siblings. When apart, they write letters."],
        ["gagan", "wang-mo", "care",
            "У її домі він знайшов другу родину, а вона спокійно лишала на нього свою дитину.",
            "In her home he found a second family, and she trusted him to look after her child."],
        ["wang-mo", "fuyo", "family",
            "Мати й дитина. Ван Мо любить Фуйо понад усе й стоїть поруч у найважчі дні.",
            "Mother and child. Wang Mo loves Fuyo above all and stays close through the hardest days."],
        ["lai-sheng", "wang-mo", "care",
            "Вона прихистила його від холоду й розповіла, що його брат живий.",
            "She sheltered him from the cold and told him that his brother was alive."],
        ["lai-sheng", "fuyo", ["care", "family"],
            "Шен — один із небагатьох, з ким Фуйо говорить. Він шукає, як допомогти.",
            "Sheng is one of the few people Fuyo talks to. He keeps looking for ways to help."],

        // Каші та його коло
        ["kashi", "lai-sheng", ["friend", "care"],
            "Учитель і учень. Шен навчив його готувати й захищатися та допоміг облаштувати власну домівку.",
            "Teacher and student. Sheng taught him to cook and defend himself, and helped him set up his own home."],
        ["kashi", "ikari", ["friend", "care"],
            "Дракон оберігає Каші змалку, навіть у вигнанні. Найближчий друг і майже рідня.",
            "The dragon has protected Kashi since he was little, even in exile. His closest friend, almost kin."],
        ["kashi", "hokka", "friend",
            "Найкращі друзі. Хокка трохи ревнує його до інших, зате завжди підставить плече.",
            "Best friends. Hokka gets a little jealous of others, but he always has Kashi’s back."],
        ["kashi", "kai-wen", ["unsure", "friend"],
            "Однокласники й винахідники з однією мрією: разом прославитися і підкорити небо.",
            "Classmates and inventors with one dream: to become famous together and conquer the sky."],
        ["kashi", "tenshi", "friend",
            "Тенші врятував його в лісі, а Каші не побоявся повернутися й подякувати.",
            "Tenshi saved him in the forest, and Kashi was not afraid to come back and thank him."],
        ["kashi", "fuyo", "friend",
            "Познайомилися в Засніжених Горах і відтоді обмінюються довгими листами.",
            "They met in the Snowy Mountains and have been exchanging long letters ever since."],
        ["kashi", "gagan", "friend",
            "Гаган довів, що «невизнані» здатні на більше. Каші напросився до нього в учні.",
            "Gagan proved that outcasts can achieve more. Kashi talked his way into becoming his apprentice."],
        ["kashi", "kai-wei", ["fear", "tension"],
            "Кеджин не терпить «невизнаних» і вже нападав на нього. Тепер дозволяє дружбу з сестрою, але з умовами.",
            "Kyojin can’t stand outcasts and has attacked him before. Now he allows the friendship with his sister, on his terms."],

        // Кай Вей, Кай Вен
        ["kai-wei", "kai-wen", "family",
            "Брат і сестра. Заради її безпеки він готовий на все, навіть проти її волі.",
            "Brother and sister. He would do anything to keep her safe, even against her will."],
        ["kai-wei", "hokka", ["hate", "fear"],
            "Кеджин ненавидить демонів і ледь не вбив Хокку. Бачити його поруч із сестрою він не хоче.",
            "Kyojin hates demons and nearly killed Hokka. He does not want to see him near his sister."],
        ["kai-wei", "lai-sheng", "tension",
            "Шен лікував його сестру, а той замахнувся на нього мечем. Тепер вони просто терплять один одного.",
            "Sheng was treating his sister when he raised a sword at him. Now they simply tolerate each other."],
        ["kai-wen", "hokka", "friend",
            "Спершу він ревнував до неї Каші, а тепер вони нерозлучна компанія.",
            "At first he was jealous of her friendship with Kashi. Now they are an inseparable crew."],
        ["kai-wen", "tenshi", "friend",
            "Вона з друзями принесла йому ліки, коли він хворів, і так пробилася крізь його колючий захист.",
            "She and her friends brought him medicine when he was ill, and so got past his prickly defences."],
        ["kai-wen", "gagan", "friend",
            "Гаган підтримав її у скрутну ніч і взяв провідницею на свій потяг.",
            "Gagan supported her on a hard night and took her on as a conductor on his train."],
        ["kai-wen", "toko", "known",
            "Учителька, яка помітила її самотність і підштовхнула до дружби з Каші.",
            "The teacher who noticed how lonely she was and nudged her towards a friendship with Kashi."],
        ["hokka", "tenshi", "friend",
            "Хокка боявся його через чутки, а тепер береже його таємницю.",
            "Hokka used to fear him because of the rumours. Now he keeps his secret."],

        // Токо, Тенші, Шуго, Ікарі
        ["toko", "shugo", ["care", "friend"],
            "Вона підібрала його з вулиці й вивчила. Тепер вони напарники й рятують людей удвох.",
            "She took him off the streets and gave him an education. Now they are partners who save people together."],
        ["toko", "tenshi", ["care", "hurt"],
            "Вона хотіла його врятувати, а він вважає це зрадою й досі тримає її на відстані.",
            "She wanted to save him, but he sees it as a betrayal and still keeps her at a distance."],
        ["shugo", "lai-sheng", ["friend", "love"],
            "Спокій Шуго гасить спалахи Шена, а Шен не дає йому закритися в собі. Теплі й близькі стосунки.",
            "Shugo’s calm cools Sheng’s temper, and Sheng keeps him from shutting himself away. Warm and close."],
        ["ikari", "tenshi", ["tension", "friend"],
            "Ікарі першим вислухав його сповідь. Після розмови на березі Тенші тихо подякував за це.",
            "Ikari was the first to hear him out. After that talk on the shore, Tenshi thanked him for listening."],

        // Міран
        ["miran", "gagan", "friend",
            "Міран і Гаган дружать.",
            "Miran and Gagan are friends."],
        ["miran", "kashi", "known",
            "Познайомилися випадково, через Гагана. Каші зайшов до Міран у гості й так дізнався, де живе Хокка.",
            "They met by chance, through Gagan. Kashi came to visit Miran and found out where Hokka lives."],
        ["miran", "hokka", "care",
            "Міран опікає Хокку.",
            "Miran looks after Hokka."],

        // З анкет авторки (20.12.2026)
        ["echo", "miran", "tension",
            "Міран хоче зловити Ехо для експериментів.",
            "Miran wants to capture Echo for experiments."],
        ["kashi", "wang-mo", "friend",
            "Каші й Ван Мо дружать.",
            "Kashi and Wang Mo are friends."],
        ["kashi", "hiroshi", "known",
            "Каші й Хіроші знайомі.",
            "Kashi and Hiroshi know each other."],
        ["kashi", "toko", "known",
            "Каші й Токо знайомі.",
            "Kashi and Toko know each other."],
        ["tenshi", "gagan", ["hurt", "known"],
            "Колись Гаган прийшов до Тенші укласти договір, щоб у нього все склалося. Тенші тримає на нього образу.",
            "Gagan once came to Tenshi to make a deal, so that things would work out for him. Tenshi holds a grudge against him."],
        ["tenshi", "kai-wei", ["tension", "hate"],
            "Кеджин ненавидить демонів, і Тенші не виняток. Тенші поруч із ним насторожі.",
            "Kyojin hates demons, and Tenshi is no exception. Tenshi stays on guard around him."],
        ["tenshi", "fuyo", "friend",
            "Тенші й Фуйо дружать.",
            "Tenshi and Fuyo are friends."],
        ["tenshi", "lai-sheng", ["known", "stranger"],
            "Тенші знає про Лай Шена, але особисто вони не знайомі.",
            "Tenshi knows of Lai Sheng, but they have never met."],
        ["hokka", "fuyo", "friend",
            "Хокка й Фуйо дружать.",
            "Hokka and Fuyo are friends."],
        ["fuyo", "kai-wen", ["friend", "known"],
            "Для Фуйо це дружба, а для Кай Вен — поки що знайомство.",
            "To Fuyo it is a friendship, to Kai Wen it is an acquaintance so far."],
        ["lai-sheng", "hiroshi", "known",
            "Лай Шен і Хіроші знайомі.",
            "Lai Sheng and Hiroshi know each other."],
        ["lai-sheng", "hokka", "known",
            "Лай Шен і Хокка знайомі.",
            "Lai Sheng and Hokka know each other."],
        ["lai-sheng", "kai-wen", "known",
            "Лай Шен і Кай Вен знайомі.",
            "Lai Sheng and Kai Wen know each other."],
        ["shugo", "gagan", "known",
            "Шуго й Гаган знайомі.",
            "Shugo and Gagan know each other."],
        ["shugo", "wang-mo", "known",
            "Шуго й Ван Мо знайомі.",
            "Shugo and Wang Mo know each other."],
        ["gagan", "hokka", "known",
            "Гаган і Хокка знайомі.",
            "Gagan and Hokka know each other."],
        ["ikari", "hokka", "known",
            "Ікарі й Хокка знайомі.",
            "Ikari and Hokka know each other."],
        ["ikari", "kai-wen", "known",
            "Ікарі й Кай Вен знайомі.",
            "Ikari and Kai Wen know each other."],
        ["ikari", "lai-sheng", ["known", "stranger"],
            "Ікарі знає про Лай Шена, але особисто вони не знайомі.",
            "Ikari knows of Lai Sheng, but they have never met."],
        ["ikari", "gagan", ["known", "stranger"],
            "Ікарі знає про Гагана, але особисто вони не знайомі.",
            "Ikari knows of Gagan, but they have never met."],
        ["ikari", "fuyo", ["known", "stranger"],
            "Ікарі знає про Фуйо, але особисто вони не знайомі.",
            "Ikari knows of Fuyo, but they have never met."],
        ["ikari", "kai-wei", ["tension", "stranger"],
            "Особисто вони не знайомі. До драконів Кеджин ставиться більш-менш спокійно, але Ікарі з ним насторожі.",
            "They have never met. Kyojin is more or less fine with dragons, but Ikari is still wary of him."],
        ["gagan", "kai-wei", ["fear", "stranger"],
            "Особисто вони не знайомі. Гаган чув про Кеджина чутки й знає, що його провідниця Кай Вен — сестра того самого Кеджина, тому боїться його.",
            "They have never met. Gagan has heard the rumours and knows that Kai Wen, his conductor, is Kyojin’s sister, so he is afraid of him."],
        ["fuyo", "kai-wei", ["fear", "stranger"],
            "Особисто вони не знайомі. Фуйо боїться Кеджина через історію від Каші: той ударив його так сильно, що Каші знепритомнів.",
            "They have never met. Fuyo fears Kyojin because of Kashi’s story: Kyojin once hit him so hard that he passed out."],
        ["miran", "kai-wei", ["fear", "stranger"],
            "Особисто вони не знайомі. Міран чула, що Кеджин ненавидить «невизнаних» і вбиває їх без жалю, тому боїться зустрічі з ним.",
            "They have never met. Miran has heard that Kyojin hates outcasts and kills them without mercy, so she is afraid of running into him."],
        ["shugo", "fuyo", "friend",
            "Шуго й Фуйо дружать.",
            "Shugo and Fuyo are friends."]
    ],

    // За макетом авторки (20.12.2026): місця карток точно звідти, лише розтягнуті під формат дошки
    layout: {
        wide: {
            echo: [51.7, 37.6],
            fuyo: [41.2, 54.9],
            gagan: [59.7, 74.4],
            hiroshi: [6.6, 18.2],
            hokka: [68, 28.4],
            ikari: [91.7, 42.4],
            "kai-wei": [29.8, 5.3],
            "kai-wen": [56.5, 2.9],
            kashi: [70.2, 50.7],
            "lai-sheng": [31.6, 81],
            miran: [91.7, 77.7],
            shugo: [20.4, 42.7],
            tenshi: [93.4, 18.2],
            toko: [36.5, 24.8],
            "wang-mo": [11.1, 66.1]
        },
        tall: {
            echo: [51.6, 40.2],
            fuyo: [33.1, 89.9],
            gagan: [41.8, 59.9],
            hiroshi: [88.4, 86.1],
            hokka: [10.1, 17.9],
            ikari: [66.6, 29.6],
            "kai-wei": [89.9, 17.9],
            "kai-wen": [37.6, 25.5],
            kashi: [22.8, 45.9],
            "lai-sheng": [68.6, 55.1],
            miran: [14.2, 72.7],
            shugo: [88.4, 45.6],
            tenshi: [31.4, 3.1],
            toko: [56, 0.4],
            "wang-mo": [58.9, 82.3]
        }
    }
};
