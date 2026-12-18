/* ==========================================================
   Дошка взаємин під картками персонажів (art.html → Characters). Малює її relations.js.

   types   види взаємин: color — колір ниточки й позначки в легенді, uk і en — назви.
           Порядок тут = порядок у легенді
   links   ниточки: [хто, з ким, вид, коментар українською, коментар англійською].
           id персонажів — ті самі, що в characters-data.js.
           Нерівні почуття: замість одного виду — два, ["love", "friend"]. Перший — що відчуває перший
           персонаж, другий — що відчуває другий. Ниточка біля кожного має колір його почуття
   layout  місця карток: [x, y] шпильки у відсотках дошки. wide — комп'ютер, tall — телефон

   Щоб додати стосунки, досить дописати рядок у links.
   Персонаж без ниточок теж висить на дошці, просто ні з ким не з'єднаний.
   Сторінка персонажа: поле page: "адреса.html" у characters-data.js. Поки його немає,
   кнопка у віконці веде до артів персонажа в галереї.
   ========================================================== */

window.RELATIONS = {
    types: {
        love:    { color: "#FF6FB5", uk: "Закоханість",        en: "Love" },
        family:  { color: "#FFD84D", uk: "Родина",             en: "Family" },
        friend:  { color: "#5CCB8A", uk: "Дружба",             en: "Friendship" },
        known:   { color: "#CDB79A", uk: "Знайомі",            en: "Acquaintances" },
        tension: { color: "#FF9838", uk: "Напруга",            en: "Tension" },
        hurt:    { color: "#B79BFF", uk: "Образа",             en: "Resentment" },
        fear:    { color: "#7C5CFF", uk: "Страх",              en: "Fear" },
        hate:    { color: "#FF4B4B", uk: "Ненависть",          en: "Hatred" },
        broken:  { color: "#141418", uk: "Розірваний зв’язок", en: "Broken bond" },
        unsure:  { color: "#E9E9EE", uk: "Під питанням",       en: "Uncertain" }
    },

    links: [
        // Ехо
        ["echo", "hiroshi", "friend",
            "Майстер, який навчив її битися й дав прихисток. Тепер він ручається за Ехо власним життям.",
            "The master who taught her to fight and gave her shelter. Now he vouches for Echo with his own life."],
        ["echo", "kashi", "friend",
            "Він знає про її минуле й усе одно вірить, що вона змінилася. Одне для одного вони майже рідні.",
            "He knows about her past and still believes she has changed. They are almost family to each other."],
        ["echo", "tenshi", "friend",
            "Зійшлися в запеклому двобої, а стали вірними союзниками. Поруч із нею його лід тане.",
            "They met in a fierce duel and became loyal allies. Around her, his ice starts to melt."],
        ["echo", "shugo", "family",
            "Дядько, який досі шкодує, що не забрав її з племені. Тепер вони тихо розмовляють за чаєм.",
            "The uncle who still regrets not taking her away from the tribe. Now they talk quietly over tea."],
        ["echo", "toko", "tension",
            "Колись Токо хотіла назавжди її позбутися. Тепер ставиться до Ехо байдуже-нейтрально.",
            "Toko once wanted to get rid of her for good. Now she treats Echo with cool indifference."],
        ["echo", "lai-sheng", "hate",
            "Вона розгромила його монастир. Ехо просила вибачення, але Шен їй не вірить і не пробачає.",
            "She destroyed his monastery. Echo has apologised, but Sheng neither trusts nor forgives her."],
        ["echo", "ikari", "tension",
            "Її пазурі лишили шрам на його боці, а він — її страх перед водою. Ехо перепросила, але він досі обережний.",
            "Her claws left a scar on his side, and he left her with a fear of water. She apologised, yet he stays wary."],
        ["echo", "gagan", "tension",
            "Колись він напав на неї, а вона не стала мститися. У Засніжених Горах вони налагодили стосунки.",
            "He once attacked her, and she never took revenge. In the Snowy Mountains they mended things."],
        ["echo", "hokka", "friend",
            "Подружилися через Каші. Коли дітям загрожує небезпека, вони разом стають на захист.",
            "They became friends through Kashi. When the children are in danger, both step in to protect them."],
        ["echo", "kai-wen", "friend",
            "Вен входить до компанії Каші, з якою Ехо щиро подружилася.",
            "Wen is part of Kashi’s circle, and Echo has sincerely befriended them all."],
        ["echo", "kai-wei", "hate",
            "Для нього вона демон, якого треба вбити. Їхнє перемир’я тримається лише заради спокою його сестри.",
            "To him she is a demon to be killed. Their truce holds only for his sister’s peace of mind."],
        ["echo", "wang-mo", "friend",
            "Познайомилися в Засніжених Горах, куди Ехо приїхала допомогти Каші.",
            "They met in the Snowy Mountains, where Echo came to help Kashi."],
        ["echo", "fuyo", "friend",
            "Нове знайомство з подорожі до Засніжених Гір.",
            "A new bond from the journey to the Snowy Mountains."],

        // Гаган, Лай Шен і Засніжені Гори
        ["gagan", "lai-sheng", "family",
            "Двоюрідні брати. У дитинстві Шен ділився з ним їжею, потім вони загубили один одного й помирилися на пероні.",
            "Cousins. As a child Sheng shared his food with him, then they lost each other and made up on a station platform."],
        ["gagan", "fuyo", "friend",
            "Виросли поруч у Горах і стали майже рідними. У розлуці пишуть одне одному листи.",
            "They grew up side by side in the Mountains and became almost siblings. When apart, they write letters."],
        ["gagan", "wang-mo", "friend",
            "У її домі він знайшов другу родину, а вона спокійно лишала на нього свою дитину.",
            "In her home he found a second family, and she trusted him to look after her child."],
        ["wang-mo", "fuyo", "family",
            "Мати й дитина. Ван Мо любить Фуйо понад усе й стоїть поруч у найважчі дні.",
            "Mother and child. Wang Mo loves Fuyo above all and stays close through the hardest days."],
        ["lai-sheng", "wang-mo", "friend",
            "Вона прихистила його від холоду й розповіла, що його брат живий.",
            "She sheltered him from the cold and told him that his brother was alive."],
        ["lai-sheng", "fuyo", "friend",
            "Шен — один із небагатьох, з ким Фуйо говорить. Він шукає, як допомогти.",
            "Sheng is one of the few people Fuyo talks to. He keeps looking for ways to help."],

        // Каші та його коло
        ["kashi", "lai-sheng", "friend",
            "Учитель і учень. Шен навчив його готувати й захищатися та допоміг облаштувати власну домівку.",
            "Teacher and student. Sheng taught him to cook and defend himself, and helped him set up his own home."],
        ["kashi", "ikari", "friend",
            "Дракон оберігає Каші змалку, навіть у вигнанні. Найближчий друг і майже рідня.",
            "The dragon has protected Kashi since he was little, even in exile. His closest friend, almost kin."],
        ["kashi", "hokka", "friend",
            "Найкращі друзі. Хокка трохи ревнує його до інших, зате завжди підставить плече.",
            "Best friends. Hokka gets a little jealous of others, but he always has Kashi’s back."],
        ["kashi", "kai-wen", "friend",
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
        ["kashi", "kai-wei", "tension",
            "Кеджин не терпить «невизнаних» і вже нападав на нього. Тепер дозволяє дружбу з сестрою, але з умовами.",
            "Kyojin can’t stand outcasts and has attacked him before. Now he allows the friendship with his sister, on his terms."],

        // Кай Вей, Кай Вен
        ["kai-wei", "kai-wen", "family",
            "Брат і сестра. Заради її безпеки він готовий на все, навіть проти її волі.",
            "Brother and sister. He would do anything to keep her safe, even against her will."],
        ["kai-wei", "hokka", "hate",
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
        ["kai-wen", "toko", "friend",
            "Учителька, яка помітила її самотність і підштовхнула до дружби з Каші.",
            "The teacher who noticed how lonely she was and nudged her towards a friendship with Kashi."],
        ["hokka", "tenshi", "friend",
            "Хокка боявся його через чутки, а тепер береже його таємницю.",
            "Hokka used to fear him because of the rumours. Now he keeps his secret."],

        // Токо, Тенші, Шуго, Ікарі
        ["toko", "shugo", "friend",
            "Вона підібрала його з вулиці й вивчила. Тепер вони напарники й рятують людей удвох.",
            "She took him off the streets and gave him an education. Now they are partners who save people together."],
        ["toko", "tenshi", ["friend", "hurt"],
            "Вона хотіла його врятувати, а він вважає це зрадою й досі тримає її на відстані.",
            "She wanted to save him, but he sees it as a betrayal and still keeps her at a distance."],
        ["shugo", "lai-sheng", "friend",
            "Спокій Шуго гасить спалахи Шена, а Шен не дає йому закритися в собі. Теплі й близькі стосунки.",
            "Shugo’s calm cools Sheng’s temper, and Sheng keeps him from shutting himself away. Warm and close."],
        ["ikari", "tenshi", "friend",
            "Ікарі першим вислухав його сповідь. Після розмови на березі Тенші тихо подякував за це.",
            "Ikari was the first to hear him out. After that talk on the shore, Tenshi thanked him for listening."]
    ],

    layout: {
        wide: {
            fear: [7, 4],
            echo: [50, 36.6],
            fuyo: [70.3, 70],
            gagan: [78.4, 38.5],
            hiroshi: [75.6, 12.6],
            hokka: [21.9, 71.1],
            ikari: [9.5, 60.3],
            "kai-wei": [34, 75.6],
            "kai-wen": [27.8, 24],
            kashi: [46.1, 72.7],
            "lai-sheng": [58.3, 75.6],
            miran: [94, 20],
            shugo: [56.3, 3],
            tenshi: [9.6, 33],
            toko: [39.8, 3.3],
            "wang-mo": [82.3, 71]
        },
        tall: {
            fear: [88.4, 65.7],
            echo: [50, 40.8],
            fuyo: [20.3, 83.3],
            gagan: [37.5, 65.7],
            hiroshi: [83.5, 47.6],
            hokka: [11.1, 2.1],
            ikari: [88.9, 11.6],
            "kai-wei": [12, 23.3],
            "kai-wen": [37.5, 5.4],
            kashi: [25.4, 40.9],
            "lai-sheng": [11.1, 63.9],
            miran: [73.4, 83.3],
            shugo: [61.3, 62.2],
            tenshi: [66.8, 2.1],
            toko: [78.4, 29.6],
            "wang-mo": [47.1, 83.3]
        }
    }
};
