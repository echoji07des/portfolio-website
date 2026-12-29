/* ==========================================================
   Дошка взаємин під картками персонажів (art.html → Characters). Малює її relations.js.

   types   види взаємин: color — колір ниточки й позначки в легенді, uk і en — назви.
           Порядок тут = порядок у легенді: перші шість — лівий стовпчик, решта — правий
   links   ниточки: [хто, з ким, вид, коментар українською, коментар англійською].
           id персонажів — ті самі, що в characters-data.js.
           Нерівні почуття: замість одного виду — два, ["love", "friend"]. Перший — що відчуває перший
           персонаж, другий — що відчуває другий. Ниточка біля кожного має колір його почуття
   names   інше ім'я персонажа лише на дошці; в анкеті лишається те, що в characters-data.js
   about   опис поруч із відкритою карткою; \n у тексті ділить його на абзаци
   layout  місця карток: [x, y] середини верхнього краю у відсотках дошки. wide — усі екрани; tall — колишня телефонна, зараз не використовується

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
            uk: "Колишній мисливець на демонів і творець унікальних бойових технік, який з дитинства має рідкісну форму альбінізму. Залишив службу через хронічну хворобу та важкі опіки, отримані в бою.\nРазом із драконихою Томою виховував сліпу Ехо. Коли вона перетворилася на некерованого демона, погодився на угоду з Центром відлову під заставу власного життя. Тепер живе усамітнено в лісовій хатині за містом і через ускладнення доживає останні роки.",
            en: "A former demon hunter and the creator of unique fighting techniques, born with a rare form of albinism. He left the service because of a chronic illness and severe burns from battle.\nWith the dragoness Toma he raised the blind Echo. When she turned into an uncontrollable demon, he made a deal with the Capture Center, staking his own life on her. Now he lives alone in a forest hut outside the city, and complications mean these are his last years." },
        kashi: {
            uk: "Юний винахідник, який народився у Вітряному племені. Там панував хаос, тож одразу після народження його перенесли до морського племені, яке й виховало його після зникнення батьків у Засніжених Горах.\nУспадкувавши стару хатину на узбережжі, сам облаштовує побут під постійним наглядом дракона Ікарі та Ехо. Бойового мистецтва вчиться в Лай Шена, механіки — у Гагана. Разом із подругою Кай Вен працює над майбутньою кар’єрою інженерів, а Хокка й Фуйо підтримують їх на початку шляху.",
            en: "A young inventor born into the Wind tribe. The tribe was in chaos, so right after his birth he was taken to the Marine tribe, which raised him after his parents went missing in the Snowy Mountains.\nHaving inherited an old hut on the coast, he runs his own household under the constant watch of the dragon Ikari and Echo. He learns martial arts from Lai Sheng and mechanics from Gagan. He and his friend Kai Wen are working towards careers as engineers, with Hokka and Fuyo backing them from the start." },
        tenshi: {
            uk: "Підліток-йокай, якого виховала вулиця. Учителька Токо проти його волі перетворила його на демона, рятуючи від смертельного поранення.\nЖиве відлюдником у покинутому храмі разом із безпритульними котами й ховає своє минуле за байдужістю та агресією. Тримає дистанцію з колишньою наставницею, але поступово відкривається морському дракону Ікарі, Ехо та компанії Каші — Хоккі, Кай Вен і Фуйо.",
            en: "A street-raised yokai teenager whom his teacher Toko turned into a demon against his will to save him from a fatal wound.\nHe lives as a recluse in an abandoned temple with stray cats and hides his past behind indifference and aggression. He keeps his former mentor at a distance, but is slowly opening up to the marine dragon Ikari, Echo and Kashi’s crew: Hokka, Kai Wen and Fuyo." },
        shugo: {
            uk: "Невизнаний, який у шістнадцять років утік із жорстокого вітряного племені до міста й почав жити людським життям. Пройшов шлях від дрібного злодюжки й підпільного бійця до напарника Токо.\nРазом із нею таємно полює на демонів, а ще працює психологом і допомагає постраждалим. Підтримує зв’язок із Лай Шеном і намагається вберегти від небезпеки свою племінницю Ехо.",
            en: "An outcast who fled his cruel Wind tribe for the city at sixteen and took up a human way of life. He went from petty thief and underground fighter to Toko’s partner.\nWith her he secretly hunts demons, and he also works as a psychologist, helping victims. He keeps in touch with Lai Sheng and tries to keep his niece Echo out of danger." },
        toko: {
            uk: "Йокай-мононоке, яка відмовилася полювати на людей і зайняла тіло хворої на той час літньої жінки. Сили підтримує донорською кров’ю. Працює вчителькою в бідній школі на околиці та психотерапевткою.\nРазом із напарником Шуго таємно винищує демонів і допомагає жертвам після нападів. Рятуючи свого учня Тенші, вона незворотно перетворила його на демона, передавши частину своєї сили. Але одного дня через один випадок утратила його довіру.",
            en: "A mononoke yokai who gave up hunting people and took over the body of an elderly woman who was ill at the time. She keeps her strength up with donor blood. She teaches at a poor school on the outskirts and works as a psychotherapist.\nWith her partner Shugo she secretly wipes out demons and helps victims after attacks. To save her student Tenshi, she irreversibly turned him into a demon, passing on part of her power. But one day a single incident cost her his trust." },
        "lai-sheng": {
            uk: "Бойовий монах, який виріс у духовній школі-інтернаті на околиці Хейви. Після того як батьки загинули через нечисть, присвятив себе тренуванням і винищенню демонів. Захоплюється астрологією.\nСпівпрацює з Шуго, тренує Каші й підтримує зв’язок із мисливцями з Центру. Після довгих років пошуків зумів відновити зв’язок зі своїм двоюрідним братом Гаганом.",
            en: "A warrior monk who grew up at a spiritual boarding school on the outskirts of Heiwa. After his parents died because of evil spirits, he devoted himself to training and to wiping out demons. His hobby is astrology.\nHe works with Shugo, trains Kashi and keeps in touch with the hunters of the Center. After long years of searching, he found his way back to his cousin Gagan." },
        ikari: {
            uk: "Морський дракон у вигнанні, якого рідне плем’я несправедливо затаврувало братовбивцею після підступної зради покійного брата Намі. Оселився на кам’яному узбережжі й став негласним сповідником для самотніх людей, драконів і демона Тенші, від якого отримав у подарунок золотий ланцюжок із якорем.\nЩе в племені наглядав за Каші й робить це досі, бо хвилюється за нього, як за молодшого брата.",
            en: "A marine dragon in exile, whom his own tribe unjustly branded a fratricide after the treacherous betrayal of his late brother Nami. He settled on the rocky coast and quietly became a confessor to lonely people, dragons and the demon Tenshi, who gave him a gold chain with an anchor.\nHe already watched over Kashi back in the tribe and still does, worrying about him like a younger brother." },
        gagan: {
            uk: "Один із рідкісних «невизнаних», хто власними силами здобув освіту й офіційно став машиністом на найскладнішому маршруті між Хейвою та Засніженими Горами. У дитинстві сам пройшов крізь хуртовини, щоб учитися в гірському храмі й зустрітися з двоюрідним братом.\nЗгодом він таки зустрівся з Лай Шеном. Тепер живе на залізничній станції, грає на акордеоні й допомагає біднякам із ринку. Навчає механіки Каші, дає підробіток Кай Вен і досі разом із Шеном піклується про Фуйо.",
            en: "One of the rare outcasts who earned an education by his own efforts and officially became a train driver on the hardest route between Heiwa and the Snowy Mountains. As a child he made his own way through blizzards to study at a mountain temple and meet his cousin.\nLater he did meet Lai Sheng. He now lives at the railway station, plays the accordion and helps the poor at the market. He teaches Kashi mechanics, gives Kai Wen a part-time job and, together with Sheng, still looks after Fuyo." },
        hokka: {
            uk: "Йокай і найкращий друг Каші. Трохи ревнивий, зате завжди підставить плече.",
            en: "A yokai and Kashi’s best friend. A little jealous, but he always has your back." },
        "kai-wen": {
            uk: "Юна винахідниця, яка дивом вижила в пожежі в дитинстві. Разом із братом утратила батьків і отримала важкі опіки правого боку тіла, через що має складнощі з дрібною моторикою.\nВсупереч суворій забороні старшого брата Кеджина дружить із «невизнаним» Каші та демоном Хоккою. Навчається в школі в Токо, таємно підробляє на залізничній станції в Гагана й разом із Каші вперто працює над своєю мрією — підкорити небо.",
            en: "A young inventor who miraculously survived a fire as a child. She and her brother lost their parents, and she was badly burned down the right side of her body, which makes fine motor skills hard for her.\nDespite a strict ban from her older brother Kyojin, she is friends with the outcast Kashi and the demon Hokka. She studies at Toko’s school, secretly works part-time at Gagan’s railway station and, with Kashi, keeps working towards her dream: to conquer the sky." },
        "kai-wei": {
            uk: "Найманець і мисливець на демонів, відомий у нетрях Хейви як «Божевільний» за безжальний стиль бою великим мечем занбато. Після того як батьки загинули в пожежі через демонів, сам дбає про молодшу сестру Кай Вен та їхню некомату Кобомару, яка згодом прибилася до них.\nУ вільний час в’яже для котика теплі светрики. Вороже ставиться до «невизнаних», але змушений миритися з друзями сестри заради її спокою.",
            en: "A mercenary and demon hunter known in the slums of Heiwa as “the Madman” for his merciless fighting style with a huge zanbato sword. After their parents died in a fire caused by demons, he has looked after his younger sister Kai Wen on his own, along with their nekomata Kobomaru, who later took up with them.\nIn his free time he knits warm sweaters for the cat. He is hostile to outcasts, but has to put up with his sister’s friends for her peace of mind." },
        "wang-mo": {
            uk: "Мешканка Засніжених Гір, яку замолоду, вагітну, зрадив чернець — батько дитини. Попри це вона сама поставила дитину на ноги.\nПопри забобони й ворожість односельців лишається головною опорою для Фуйо й допомагає впоратися з підлітковою кризою, пов’язаною з гендерною дисфорією. Її дім — постійний прихисток для братів Гагана й Лай Шена, яких вона прихищала ще з дитинства.",
            en: "A woman of the Snowy Mountains who, when young and pregnant, was betrayed by the monk who fathered her child. Even so, she raised the child on her own.\nDespite the superstition and hostility of the villagers, she remains Fuyo’s main support and helps her through a teenage crisis tied to gender dysphoria. Her home is a constant refuge for the brothers Gagan and Lai Sheng, whom she has sheltered since they were children." },
        fuyo: {
            uk: "Підліток із Засніжених Гір, яка майстерно займається прикладним мистецтвом. Через рідкісний вроджений стан, утрату наставника й плітки односельців носить на вулиці маску дракона й уникає розмов із чужими, здебільшого спілкуючись мовою жестів.\nБлизька лише з матір’ю Ван Мо та братами Гаганом і Шеном. Після знайомства з Каші почала з ним листуватися й дружити, а згодом і з Кай Вен, Хоккою та Тенші.",
            en: "A teenager from the Snowy Mountains with a gift for applied arts. Because of a rare congenital condition, the loss of a mentor and village gossip, she wears a dragon mask outside and avoids talking to strangers, relying mostly on sign language.\nShe is close only to her mother Wang Mo and the brothers Gagan and Sheng. After meeting Kashi, she began writing to him and became his friend, and later Kai Wen’s, Hokka’s and Tenshi’s too." },
        miran: {
            uk: "Невизнана вітряного роду. Опікає Хокку й дружить із Гаганом.",
            en: "An outcast of the Wind kin. She looks after Hokka and is friends with Gagan." }
    },

    links: [
        // Ехо
        ["echo", "hiroshi", ["friend", "care"],
            "Колишній наставник, який навчив її битися й прихистив у лісовій хатині. Тепер ручається за неї власним життям перед Центром відлову.",
            "Her former mentor, who taught her to fight and sheltered her in his forest hut. Now he vouches for her with his own life before the Capture Center."],
        ["echo", "kashi", ["care", "friend"],
            "Уперше бачилися в племені Вітру, вдруге — на блошиному ринку. Каші не боїться Ехо, а вона допомагає йому в побуті й тренує його.",
            "They first met in the Wind tribe, then again at a flea market. Kashi isn’t afraid of Echo, and she helps him at home and trains him."],
        ["echo", "tenshi", "friend",
            "Зійшлися в сутичці біля храму Тенші: обоє стали демонами проти волі. Тепер часто спілкуються, хоч він ховає прив’язаність за грубістю.",
            "They met in a clash at Tenshi’s temple: both became demons against their will. They talk often, though he hides his attachment behind rudeness."],
        ["echo", "shugo", "family",
            "Дядько, який не зміг забрати її з племені, але згодом урятував від смерті й зупинив Токо. Тепер вони тихо бачаться за чаєм.",
            "Her uncle couldn’t take her from the tribe, but later saved her from death and stopped Toko. Now they meet quietly over tea."],
        ["echo", "toko", "known",
            "Колись Токо вимагала ліквідувати Ехо як небезпечного демона. Після втручання Шуго ставиться до неї байдуже-нейтрально.",
            "Toko once demanded that Echo be eliminated as a dangerous demon. Since Shugo stepped in, she treats her with cool indifference."],
        ["echo", "lai-sheng", ["known", "hate"],
            "Колись Ехо зруйнувала його монастир і завдала шкоди багатьом людям. Вона перепросила, але Шен її не любить і терпить лише заради Каші.",
            "Echo once destroyed his monastery and harmed many people. She apologised, but Sheng dislikes her and puts up with her only for Kashi."],
        ["echo", "ikari", "tension",
            "Колись билися на узбережжі: вона лишила йому шрам, він їй — страх води. Разом лагодили дім Каші, але Ікарі досі обережний.",
            "They once fought on the coast: she left him a scar, he left her a fear of water. They fixed Kashi’s house together, but Ikari is still wary."],
        ["echo", "gagan", "tension",
            "Гаган вибив їй око заради угоди з демоном, але Ехо не помстилася. У Засніжених Горах вони порозумілися, та напруга лишилася.",
            "Gagan knocked out her eye for a deal with a demon, yet Echo took no revenge. They made peace in the Snowy Mountains, but tension remains."],
        ["echo", "hokka", "friend",
            "Познайомилися через Каші на узбережжі. Дружать і разом стають на захист дітей, коли тим загрожує небезпека.",
            "They met through Kashi on the coast. They are friends and stand together to protect the children when danger comes."],
        ["echo", "kai-wen", ["friend", "known"],
            "Вен — із компанії Каші. Ехо ставиться до неї по-дружньому, а Вен приймає її попри попередження брата.",
            "Wen is part of Kashi’s crew. Echo is friendly to her, and Wen accepts her despite her brother’s warnings."],
        ["echo", "kai-wei", "hate",
            "Для Кеджина вона демон, якого треба знищити за руйнування міста. Перемир’я тримається лише заради його сестри.",
            "To Kyojin she is a demon to be destroyed for wrecking the city. Their truce holds only for his sister’s sake."],
        ["echo", "wang-mo", ["friend", "known"],
            "Познайомилися в Засніжених Горах, куди Ехо приїхала з Лай Шеном і Каші шукати його батьків. Спілкуються спокійно.",
            "They met in the Snowy Mountains, where Echo came with Lai Sheng and Kashi to help search for the boy’s parents. They get on calmly."],
        ["echo", "fuyo", ["friend", "known"],
            "Познайомилися в Засніжених Горах. Для Ехо це тепле знайомство, а Фуйо ще звикає до незвичної гості.",
            "They met in the Snowy Mountains. For Echo it’s a warm new bond; Fuyo is still getting used to the unusual guest."],

        // Гаган, Лай Шен і Засніжені Гори
        ["gagan", "lai-sheng", "family",
            "Двоюрідні брати, які в дитинстві таємно ділилися їжею. Після восьми років розлуки й образ помирилися на залізничній станції.",
            "Cousins who secretly shared food as children. After eight years apart and old grudges, they made up at the railway station."],
        ["gagan", "fuyo", ["care", "family"],
            "Виросли поруч у Горах: Гаган доглядав малу Фуйо й став їй майже братом. Тепер пишуть листи й бачаться під час його рейсів.",
            "They grew up together in the Mountains: Gagan looked after little Fuyo and became almost a brother. Now they write and meet on his runs."],
        ["gagan", "wang-mo", "care",
            "Ван Мо прихистила Гагана в горах і спокійно довіряла йому доглядати свою дитину. Він вважає її дім своєю другою родиною.",
            "Wang Mo took Gagan in and trusted him to look after her child. He sees her home as his second family."],
        ["wang-mo", "fuyo", "family",
            "Мати й дитина, які разом долають упередження односельців і суворий клімат Гір. Ван Мо — головна опора Фуйо в її важкій підлітковій кризі.",
            "Mother and child facing the villagers’ prejudice and the harsh Mountains together. Wang Mo is Fuyo’s main support in her teenage crisis."],
        ["lai-sheng", "wang-mo", "care",
            "Ван Мо прихистила Шена під час ремонту храму й розповіла, що Гаган живий. Відтоді він завжди зупиняється в неї.",
            "Wang Mo sheltered Sheng while the temple was repaired and told him Gagan was alive. He has stayed with her ever since."],
        ["lai-sheng", "fuyo", ["care", "family"],
            "Шен — один із небагатьох, із ким Фуйо наважується говорити. Разом із Гаганом він шукає, як допомогти їй подолати саморуйнування.",
            "Sheng is one of the few Fuyo dares to talk to. With Gagan, he looks for ways to help her overcome self-destruction."],

        // Каші та його коло
        ["kashi", "lai-sheng", ["friend", "care"],
            "Наставник і учень. Шен навчив Каші готувати, надавати першу допомогу й захищатися, облаштував із ним дім і шукав його батьків.",
            "Mentor and student. Sheng taught Kashi to cook, give first aid and fight, helped set up his home and searched for his parents."],
        ["kashi", "ikari", ["friend", "care"],
            "Ікарі оберігає Каші змалечку і таємно навідує навіть після вигнання. Допоміг відремонтувати хатину й навчив рибалити.",
            "Ikari has guarded Kashi since he was little and visits him in secret even after exile. He helped fix the hut and taught him to fish."],
        ["kashi", "hokka", "friend",
            "Найкращі друзі: разом рибалять і збирають деталі на узбережжі. Хокка трохи ревнує Каші, але завжди прикриває його.",
            "Best friends who fish and collect parts on the coast. Hokka gets a little jealous, but always has Kashi’s back."],
        ["kashi", "kai-wen", ["unsure", "friend"],
            "Однокласники, які разом будують літальний апарат. Каші цінує дружбу, але боїться, що відкриття припишуть лише Вен.",
            "Classmates building a flying machine together. Kashi values the friendship, but fears their discoveries will be credited to Wen alone."],
        ["kashi", "tenshi", "friend",
            "Тенші врятував Каші від демона, а той прийшов до нього в храм із ліками. Завдяки наполегливості Каші вони тепер спілкуються.",
            "Tenshi saved Kashi from a demon, and Kashi brought medicine to his temple. Thanks to his persistence, they now talk regularly."],
        ["kashi", "fuyo", "friend",
            "Познайомилися в Засніжених Горах, де Каші шукав батьків. Відтоді тісно дружать і пишуть одне одному довгі листи.",
            "They met in the Snowy Mountains, where Kashi searched for his parents. Now they’re close friends who write long letters."],
        ["kashi", "gagan", "friend",
            "Історія Гагана надихнула Каші, і той напросився в учні. Гаган допоміг із поїздкою в Гори й навчає його механіки.",
            "Gagan’s story inspired Kashi to become his apprentice. Gagan helped with the trip to the Mountains and teaches him mechanics."],
        ["kashi", "kai-wei", ["fear", "tension"],
            "Кеджин зневажає «невизнаних» і ледь не вбив Каші в лісі. Заради сестри погодився на перемир’я, але з жорсткими умовами.",
            "Kyojin despises outcasts and nearly killed Kashi in the forest. For his sister he agreed to a truce, on strict terms."],

        // Кай Вей, Кай Вен
        ["kai-wei", "kai-wen", "family",
            "Брат і сестра, які вижили в пожежі. Кеджин надмірно опікає Вен, в’яже їй теплий одяг і заробляє найманцем.",
            "Siblings who survived a fire. Kyojin is overprotective of Wen, knits her warm clothes and works as a mercenary to feed her."],
        ["kai-wei", "hokka", ["hate", "fear"],
            "Кеджин намагався вбити пораненого 12-річного Хокку. Тепер терпить його поруч із сестрою, але бачити не хоче.",
            "Kyojin tried to kill the wounded 12-year-old Hokka. Now he puts up with him near his sister, but won’t have him in sight."],
        ["kai-wei", "lai-sheng", "tension",
            "Кеджин замахнувся на Шена мечем, коли той рятував його сестру. Згодом Шен урятував Каші, і тепер між ними холодний нейтралітет.",
            "Kyojin swung a sword at Sheng while he was saving his sister. Later Sheng saved Kashi, and now they keep a cold neutrality."],
        ["kai-wen", "hokka", "friend",
            "Спершу Хокка ревнував до неї Каші, але вони потоваришували. Разом гуляють містом, шукають деталі й рибалять.",
            "Hokka was jealous of her at first, but they became friends. They roam the city, hunt for parts and go fishing together."],
        ["kai-wen", "tenshi", "friend",
            "Вен із друзями принесла застудженому Тенші ліки й допомогла прибрати в храмі. Її щирість пробила його закритість.",
            "Wen and her friends brought Tenshi medicine for his cold and tidied his temple. Her sincerity broke through his reserve."],
        ["kai-wen", "gagan", "friend",
            "Гаган прихистив Вен на станції, коли вона втекла після сварки з братом, і дав їй таємний підробіток на навчання.",
            "Gagan took Wen in at the station when she ran away after a fight with her brother, and gave her a secret job to save for school."],
        ["kai-wen", "toko", "known",
            "Токо — учителька Вен у школі для бідних. Вона помітила інтерес дівчинки до Каші й допомогла їм познайомитися.",
            "Toko teaches Wen at the school for the poor. She noticed the girl’s interest in Kashi and helped them meet."],
        ["hokka", "tenshi", "friend",
            "Спершу Хокка боявся Тенші через чутки. Тепер вони друзі, і Хокка береже таємницю про його слабке здоров’я.",
            "Hokka feared Tenshi at first because of rumours. Now they’re friends, and Hokka keeps the secret of his poor health."],

        // Токо, Тенші, Шуго, Ікарі
        ["toko", "shugo", ["care", "friend"],
            "Наставниця й напарник. Токо забрала Шуго з підпільних боїв, допомогла стати психологом і навчила полювати на демонів.",
            "Mentor and partner. Toko took Shugo out of underground fights, helped him become a psychologist and taught him to hunt demons."],
        ["toko", "tenshi", ["care", "hurt"],
            "Токо врятувала смертельно пораненого Тенші власною кров’ю, і він став демоном. Він вважає це зрадою й не підпускає її до храму.",
            "Toko saved the dying Tenshi with her own blood, turning him into a demon. He sees it as betrayal and keeps her away from his temple."],
        ["shugo", "lai-sheng", ["friend", "love"],
            "Познайомилися після нападу на храм Шена. Спокій Шуго врівноважує запальний характер ченця, а сам Шен щиро прив’язався до нього.",
            "They met after the attack on Sheng’s temple. Shugo’s calm balances the monk’s fiery temper, and Sheng has grown truly attached to him."],
        ["ikari", "tenshi", ["tension", "friend"],
            "Ікарі першим вислухав сповідь Тенші на березі. Вдячний, що його не прогнали, Тенші подарував йому золотий ланцюжок із якорем.",
            "Ikari was the first to hear Tenshi’s confession on the shore. Grateful not to be sent away, Tenshi gave him a gold chain with an anchor."],

        // Міран
        ["miran", "gagan", "friend",
            "Дружать. Гаган знає її як 26-річну власницю публічного дому, яка не має упереджень проти «невизнаних».",
            "They are friends. Gagan knows her as the 26-year-old owner of a brothel who holds no prejudice against outcasts."],
        ["miran", "kashi", "known",
            "Познайомилися випадково через Гагана. Завітавши до Міран у гості, Каші дізнався, де живе 12-річний Хокка.",
            "They met by chance through Gagan. When Kashi visited Miran, he found out where 12-year-old Hokka lives."],
        ["miran", "hokka", "care",
            "Міран дає 12-річному Хоккі прихисток, але водночас використовує його для таємних експериментів над демонами.",
            "Miran looks after the 12-year-old demon boy and gives him shelter, but she also uses him for her secret experiments on demons."],

        // З анкет авторки (20.12.2026)
        ["echo", "miran", "tension",
            "Напружені стосунки: Міран прагне спіймати Ехо, щоб проводити над нею експерименти.",
            "A tense relationship: Miran wants to catch Echo to experiment on her."],
        ["kashi", "wang-mo", "friend",
            "Познайомилися під час експедиції Каші до Засніжених Гір, де Ван Мо тепло прийняла хлопця у своєму домі.",
            "They met during Kashi’s expedition to the Snowy Mountains, where Wang Mo warmly welcomed the boy into her home."],
        ["kashi", "hiroshi", "known",
            "Познайомилися через Ехо та Ікарі. Хлопець знає колишнього мисливця як наставника своєї подруги.",
            "They met through Echo and Ikari. Kashi knows the former hunter as his friend’s mentor."],
        ["kashi", "toko", "known",
            "Колишні вчителька й учень. Каші ходив до Токо на вечірні заняття, рятуючись від цькування, і досі приходить по пораду.",
            "Former teacher and student. Kashi took private evening lessons with Toko to escape bullying at school, and still sometimes visits her for advice."],
        ["tenshi", "gagan", ["hurt", "known"],
            "Гаган уклав із Тенші угоду, підсунувши замість своєї плоті вибите око Ехо. Тенші досі ображений через цей обман.",
            "Gagan made a deal with Tenshi, slipping him Echo’s knocked-out eye instead of his own flesh. Tenshi still resents the trick."],
        ["tenshi", "kai-wei", ["tension", "hate"],
            "Зіткнулися в бою, коли захищали Каші. Кеджин ненавидить усіх демонів без винятку, тому Тенші завжди тримається з ним насторожі.",
            "They clashed in a fight while protecting Kashi. Kyojin hates all demons without exception, so Tenshi is always on guard around him."],
        ["tenshi", "fuyo", "friend",
            "Познайомилися через компанію Каші й знайшли спільну мову завдяки схожому досвіду самотності та ізоляції.",
            "They met through Kashi’s crew and found common ground in a similar experience of loneliness and isolation."],
        ["tenshi", "lai-sheng", ["known", "stranger"],
            "Особисто не знайомі, проте Тенші бачив Шена біля хатини Токо й знає його як наставника Каші.",
            "They haven’t met in person, but Tenshi has seen Sheng near Toko’s hut and knows him as Kashi’s mentor."],
        ["hokka", "fuyo", "friend",
            "Познайомилися через спільних друзів із компанії Каші й дружньо спілкуються.",
            "They met through mutual friends in Kashi’s crew and are on friendly terms."],
        ["fuyo", "kai-wen", ["friend", "known"],
            "Знайомі через Каші. Фуйо вже вважає Вен своєю подругою, а для Кай Вен це поки що знайомство на відстані.",
            "They know each other through Kashi. Fuyo already sees Wen as a friend, while for Kai Wen it’s still a distant acquaintance."],
        ["lai-sheng", "hiroshi", "known",
            "Знайомі через спільну боротьбу з демонами й роботу Центру відлову. Підтримують стриманий контакт.",
            "They know each other through the shared fight against demons and the work of the Capture Center, and keep in reserved contact."],
        ["lai-sheng", "hokka", "known",
            "Знайомі через Каші. Чернець знає про дружбу свого учня з 12-річним демоном, але ставиться до неї обережно.",
            "They know each other through Kashi. The monk knows about his student’s friendship with the 12-year-old demon, but is cautious about it."],
        ["lai-sheng", "kai-wen", "known",
            "Знайомі через Каші. Саме в хатині Шена Вен та її брат рятували пораненого друга після зимової сутички.",
            "They know each other through Kashi. It was in Sheng’s hut that Wen and her brother tended their wounded friend after the winter clash."],
        ["shugo", "gagan", "known",
            "Знайомі через Лай Шена та Фуйо, якій обидва допомагають.",
            "They know each other through Lai Sheng and Fuyo, whom they both help."],
        ["shugo", "wang-mo", "known",
            "Знайомі через Лай Шена й Фуйо: Ван Мо знає Шуго як психолога, який допомагає її дитині.",
            "They know each other through Lai Sheng and Fuyo: to Wang Mo, Shugo is the psychologist helping her child."],
        ["gagan", "hokka", "known",
            "Знайомі через Каші й Міран. Гаган знає 12-річного демона як друга свого юного учня-механіка.",
            "They know each other through Kashi and Miran. Gagan knows the 12-year-old demon as a friend of his young mechanic apprentice."],
        ["ikari", "hokka", "known",
            "Знайомі через Каші: обоє регулярно навідують хлопця в його хатині на морському узбережжі.",
            "They know each other through Kashi, since both regularly visit the boy at his hut on the coast."],
        ["ikari", "kai-wen", "known",
            "Знайомі через Каші. Ікарі бачить дівчину на узбережжі, коли та приходить у гості до його вихованця.",
            "They know each other through Kashi. Ikari sees the girl on the coast when she comes to visit his ward."],
        ["ikari", "lai-sheng", "known",
            "Разом ремонтували хатину Каші й ділять опіку над ним: Шен учить самозахисту, Ікарі — рибалити. Між собою стримані.",
            "They fixed Kashi’s hut together and share in caring for him: Sheng teaches self-defence, Ikari fishing. With each other they’re reserved."],
        ["ikari", "gagan", ["known", "stranger"],
            "Особисто не знайомі, проте Ікарі знає про машиніста-«невизнаного» з розповідей Каші.",
            "They haven’t met in person, but Ikari knows of the outcast train driver from Kashi’s stories."],
        ["ikari", "fuyo", ["known", "stranger"],
            "Особисто не бачилися, але Ікарі знає про гірську подругу Каші з розповідей хлопця.",
            "They’ve never met, but Ikari knows of Kashi’s friend from the mountains through the boy’s stories."],
        ["ikari", "kai-wei", ["tension", "stranger"],
            "Особисто не знайомі. Кеджин спокійно ставиться до драконів, проте Ікарі насторожено сприймає небезпечного брата Кай Вен.",
            "They haven’t met in person. Kyojin is calm about dragons, but Ikari is wary of Kai Wen’s dangerous brother."],
        ["gagan", "kai-wei", ["fear", "stranger"],
            "Особисто не перетиналися, але Гаган чув чутки про жорстокість «Божевільного» й побоюється його, знаючи, що Кай Вен — його сестра.",
            "They’ve never crossed paths, but Gagan has heard rumours of the Madman’s cruelty and is wary of him, knowing that Kai Wen is his sister."],
        ["fuyo", "kai-wei", ["fear", "stranger"],
            "Особисто не знайомі, але Фуйо боїться Кеджина відтоді, як дізналася від Каші, як сильно той побив його в лісі.",
            "They haven’t met in person, but Fuyo has feared Kyojin ever since Kashi told her how badly he beat him in the forest."],
        ["miran", "kai-wei", ["fear", "stranger"],
            "Особисто не зустрічалися, проте Міран боїться зіткнутися з Кеджином через його репутацію безжального вбивці «невизнаних».",
            "They’ve never met, but Miran is afraid of running into Kyojin because of his reputation as a ruthless killer of outcasts."],
        ["shugo", "fuyo", "friend",
            "Познайомилися через Лай Шена. Фуйо їздить до Шуго в Хейву: він психолог і допомагає їй упоратися з душевним болем.",
            "They met through Lai Sheng. Fuyo travels to Heiwa to see Shugo, a psychologist who helps her cope with emotional pain."]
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
