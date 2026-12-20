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
            "Колишній наставник, який навчив її битися й дав прихисток у своїй лісовій хатині. Після перетворення Ехо на демона погодився на угоду з Центром відлову й ручається за неї власним життям.",
            "Her former mentor, who taught her to fight and gave her shelter in his forest hut. After Echo became a demon, he made a deal with the Capture Center and vouches for her with his own life."],
        ["echo", "kashi", ["care", "friend"],
            "Бачилися ще в дитинстві Каші в племені Вітру, а згодом зустрілися на блошиному ринку. Попри її минуле, хлопець не боїться Ехо, а вона допомагає йому в побуті й тренує його.",
            "They first saw each other in the Wind tribe when Kashi was little, and met again at a flea market. Despite her past, he isn’t afraid of Echo, and she helps him around the house and trains him."],
        ["echo", "tenshi", "friend",
            "Познайомилися під час сутички на території храму Тенші, де з’ясували, що обоє стали демонами проти власної волі. Регулярно спілкуються, хоча Тенші часто ховає прив’язаність за грубістю.",
            "They met in a clash on the grounds of Tenshi’s temple and found out that both had become demons against their will. They talk often, though Tenshi tends to hide his attachment behind rudeness."],
        ["echo", "shugo", "family",
            "Рідний дядько, який у юності не зміг забрати її з племені, але через роки врятував від смерті й зупинив Токо. Зараз у них тихі, теплі стосунки, і вони час від часу бачаться за чаєм.",
            "Her uncle, who as a young man couldn’t take her away from the tribe, but years later saved her from death and stopped Toko. Now they share a quiet, warm bond and meet over tea from time to time."],
        ["echo", "toko", "known",
            "Колись Токо вимагала ліквідувати Ехо як небезпечного демона. Після втручання Шуго ставиться до неї байдуже-нейтрально.",
            "Toko once demanded that Echo be eliminated as a dangerous demon. Since Shugo stepped in, she treats her with cool indifference."],
        ["echo", "lai-sheng", ["known", "hate"],
            "Під час нападу демонів Ехо зруйнувала його монастир. Вона перепросила за минуле, проте чернець їй не довіряє й тримає холодну дистанцію, терплячи її лише заради Каші.",
            "During a demon attack, Echo destroyed his monastery. She has apologised for the past, but the monk doesn’t trust her and keeps a cold distance, putting up with her only for Kashi’s sake."],
        ["echo", "ikari", "tension",
            "У минулому билися на узбережжі: Ехо залишила дракону шрам на боці, а він їй — страх перед водою. Разом лагодили дім Каші, але попри вибачення Ехо Ікарі досі тримається обережно.",
            "They once fought on the coast: Echo left the dragon a scar on his side, and he left her with a fear of water. They repaired Kashi’s house together, but despite her apology Ikari is still wary."],
        ["echo", "gagan", "tension",
            "Колись Гаган напав на неї на березі й вибив око заради угоди з демоном, але Ехо не стала мститися. У Засніжених Горах вони порозумілися, проте напруга залишилася.",
            "Gagan once attacked her on the shore and knocked out her eye for a deal with a demon, but Echo didn’t take revenge. In the Snowy Mountains they came to an understanding, yet the tension remains."],
        ["echo", "hokka", "friend",
            "Познайомилися через Каші на узбережжі. Дружать і разом стають на захист дітей, коли тим загрожує небезпека.",
            "They met through Kashi on the coast. They are friends and stand together to protect the children when danger comes."],
        ["echo", "kai-wen", ["friend", "known"],
            "Вен входить до компанії Каші, з якою Ехо проводить час на узбережжі. Ехо ставиться до дівчини по-дружньому, а Вен спокійно приймає її попри попередження брата.",
            "Wen is part of Kashi’s crew, with whom Echo spends time on the coast. Echo is friendly towards her, and Wen calmly accepts her despite her brother’s warnings."],
        ["echo", "kai-wei", "hate",
            "Для Кеджина вона демон, якого треба знищити за минулі руйнування міста. Їхнє перемир’я тримається лише заради спокою його молодшої сестри.",
            "To Kyojin she is a demon who must be destroyed for wrecking the city in the past. Their truce holds only for his younger sister’s peace of mind."],
        ["echo", "wang-mo", ["friend", "known"],
            "Познайомилися в Засніжених Горах, куди Ехо приїхала разом із Лай Шеном і Каші допомагати в пошуках батьків хлопчика. Спілкуються спокійно.",
            "They met in the Snowy Mountains, where Echo came with Lai Sheng and Kashi to help search for the boy’s parents. They get on calmly."],
        ["echo", "fuyo", ["friend", "known"],
            "Познайомилися в Засніжених Горах під час експедиції Каші. Для Ехо це тепле нове знайомство, а Фуйо ще звикає до незвичної гості.",
            "They met in the Snowy Mountains during Kashi’s expedition. For Echo it’s a warm new bond, while Fuyo is still getting used to the unusual guest."],

        // Гаган, Лай Шен і Засніжені Гори
        ["gagan", "lai-sheng", "family",
            "Двоюрідні брати, які в дитинстві таємно ділилися їжею біля інтернату. Після п’яти років розлуки й взаємних образ возз’єдналися на залізничній станції та повністю порозумілися.",
            "Cousins who secretly shared food by the boarding school as children. After five years apart and mutual grudges, they reunited at the railway station and fully made up."],
        ["gagan", "fuyo", ["care", "family"],
            "Виросли поруч у Засніжених Горах, де Гаган доглядав малу Фуйо й став їй майже рідним братом. Підтримують зв’язок листами й зустрічами під час його рейсів.",
            "They grew up side by side in the Snowy Mountains, where Gagan looked after little Fuyo and became almost a brother to her. They keep in touch through letters and meet during his runs."],
        ["gagan", "wang-mo", "care",
            "Ван Мо прихистила Гагана в горах і спокійно довіряла йому доглядати свою дитину. Він вважає її дім своєю другою родиною.",
            "Wang Mo took Gagan in when he was in the mountains and calmly trusted him to look after her child. He sees her home as his second family."],
        ["wang-mo", "fuyo", "family",
            "Мати й дитина, які разом долають упередження односельців і суворий клімат Гір. Ван Мо — головна опора Фуйо в її важкій підлітковій кризі.",
            "Mother and child, who face the villagers’ prejudice and the harsh mountain climate together. Wang Mo is Fuyo’s main support through her hard teenage crisis."],
        ["lai-sheng", "wang-mo", "care",
            "Ван Мо прихистила ченця у своїй хатині під час ремонту храму й розповіла, що його брат Гаган живий. Відтоді Шен завжди зупиняється в неї, коли приїздить у Гори.",
            "Wang Mo sheltered the monk in her hut while the temple was being repaired and told him his brother Gagan was alive. Since then Sheng always stays with her when he visits the Mountains."],
        ["lai-sheng", "fuyo", ["care", "family"],
            "Шен познайомився з Фуйо в горах і став одним із небагатьох, із ким вона наважується говорити. Разом із Гаганом шукає способи допомогти їй подолати саморуйнування.",
            "Sheng met Fuyo in the mountains and became one of the few people she dares to talk to. Together with Gagan, he looks for ways to help her overcome her self-destruction."],

        // Каші та його коло
        ["kashi", "lai-sheng", ["friend", "care"],
            "Наставник і учень. Шен навчив Каші готувати, надавати першу допомогу й захищатися, допоміг облаштувати дім на узбережжі та супроводжував у пошуках батьків.",
            "Mentor and student. Sheng taught Kashi to cook, give first aid and defend himself, helped him set up his home on the coast and went with him to search for his parents."],
        ["kashi", "ikari", ["friend", "care"],
            "Морський дракон опікується Каші з трьох років і навіть після вигнання з племені таємно навідує його. Він допоміг відремонтувати хатину, навчив хлопця рибалити й залишається його найближчим захисником.",
            "The marine dragon has looked after Kashi since he was three, and even after his exile from the tribe he secretly visits him. He helped repair the hut, taught him to fish and remains his closest protector."],
        ["kashi", "hokka", "friend",
            "Найкращі друзі-однолітки, які разом проводять час на узбережжі, збирають деталі для механізмів і рибалять. Хокка трохи ревнує Каші до інших, але завжди прикриває його в небезпеці.",
            "Best friends of the same age who spend time on the coast, collecting parts for machines and fishing. Hokka is a little jealous of others, but always covers for Kashi when there’s danger."],
        ["kashi", "kai-wen", ["unsure", "friend"],
            "Однокласники й напарники з інженерії, які разом працюють над літальним апаратом. Каші щиро цінує їхню дружбу, хоча потай хвилюється, що суспільство припише їхні майбутні відкриття лише Вен.",
            "Classmates and engineering partners working together on a flying machine. Kashi truly values their friendship, though he secretly worries that society will credit their future discoveries to Wen alone."],
        ["kashi", "tenshi", "friend",
            "Тенші врятував Каші від демона в лісі, а хлопчик не побоявся прийти до його покинутого храму з ліками. Завдяки наполегливості Каші вони почали регулярно спілкуватися.",
            "Tenshi saved Kashi from a demon in the forest, and the boy wasn’t afraid to come to his abandoned temple with medicine. Thanks to Kashi’s persistence, they started talking regularly."],
        ["kashi", "fuyo", "friend",
            "Познайомилися в Засніжених Горах, куди Каші приїхав шукати інформацію про батьків. Відтоді тісно дружать і постійно обмінюються довгими листами.",
            "They met in the Snowy Mountains, where Kashi came to look for news of his parents. Since then they’ve been close friends and keep exchanging long letters."],
        ["kashi", "gagan", "friend",
            "Історія успіху Гагана надихнула Каші, тож хлопець напросився до нього в учні. Гаган допоміг організувати поїздку в Гори й навчає його складної механіки.",
            "Gagan’s success story inspired Kashi, so he talked his way into becoming his apprentice. Gagan helped arrange the trip to the Mountains and teaches him complex mechanics."],
        ["kashi", "kai-wei", ["fear", "tension"],
            "Кеджин зневажає «невизнаних» і ледь не вбив Каші в зимовому лісі. Заради спокою сестри він погодився на перемир’я, але висунув хлопцеві жорсткі вимоги.",
            "Kyojin despises outcasts and nearly killed Kashi in the winter forest. For his sister’s peace of mind he agreed to a truce, but set the boy strict conditions."],

        // Кай Вей, Кай Вен
        ["kai-wei", "kai-wen", "family",
            "Старший брат і молодша сестра, які вижили після пожежі. Кеджин надмірно опікується Вен, в’яже їй теплий одяг і працює найманцем, щоб прогодувати її.",
            "An older brother and younger sister who survived a fire. Kyojin is overprotective of Wen, knits her warm clothes and works as a mercenary to feed her."],
        ["kai-wei", "hokka", ["hate", "fear"],
            "Через ненависть до демонів Кеджин намагався вбити 12-річного пораненого Хокку. Тепер він змушений терпіти його в компанії сестри, але забороняє йому з’являтися на очі.",
            "Out of hatred for demons, Kyojin tried to kill the wounded 12-year-old Hokka. Now he has to put up with him in his sister’s company, but forbids him to show his face."],
        ["kai-wei", "lai-sheng", "tension",
            "Під час першої зустрічі Кеджин замахнувся на ченця мечем, коли той рятував його сестру. Пізніше Шен урятував пораненого Каші, і чоловіки зберігають холодний нейтралітет.",
            "At their first meeting Kyojin swung his sword at the monk while Sheng was saving his sister. Later Sheng saved the wounded Kashi, and the two men keep a cold neutrality."],
        ["kai-wen", "hokka", "friend",
            "Спочатку Хокка ревнував до неї свого друга Каші, але згодом вони потоваришували. Разом гуляють містом, шукають деталі на сміттєзвалищі та рибалять.",
            "At first Hokka was jealous of her friendship with Kashi, but in time they became friends. They walk around the city together, hunt for parts at the dump and go fishing."],
        ["kai-wen", "tenshi", "friend",
            "Після порятунку в лісі Вен разом із друзями принесла застудженому Тенші домашні ліки й допомогла прибрати в храмі. Її щирість пробила його звичну закритість.",
            "After the rescue in the forest, Wen and her friends brought Tenshi home-made medicine for his cold and helped clean up the temple. Her sincerity broke through his usual reserve."],
        ["kai-wen", "gagan", "friend",
            "Гаган прихистив дівчину на станції в ніч, коли вона втекла після сварки з братом. Він влаштував її на таємний підробіток, щоб допомогти зібрати кошти на навчання.",
            "Gagan took her in at the station on the night she ran away after a fight with her brother. He found her a secret part-time job to help her save up for her studies."],
        ["kai-wen", "toko", "known",
            "Токо викладає в школі для бідних, де навчається Вен. Саме вчителька помітила інтерес дівчинки до Каші й підштовхнула їх до знайомства після уроків.",
            "Toko teaches at the school for the poor where Wen studies. It was the teacher who noticed the girl’s interest in Kashi and nudged them to meet after class."],
        ["hokka", "tenshi", "friend",
            "Спершу Хокка боявся Тенші через страшні чутки серед демонів. Після спільних пригод діти подружилися, і Хокка береже таємницю про вразливість Тенші перед хворобами.",
            "At first Hokka feared Tenshi because of scary rumours among demons. After their adventures together the two became friends, and Hokka keeps the secret of how easily Tenshi falls ill."],

        // Токо, Тенші, Шуго, Ікарі
        ["toko", "shugo", ["care", "friend"],
            "Наставниця й напарник. Токо забрала Шуго з підпільних боїв, допомогла вивчитися на психолога й навчила разом із нею знищувати демонів і допомагати постраждалим.",
            "Mentor and partner. Toko took Shugo away from underground fights, helped him train as a psychologist and taught him to destroy demons and help victims alongside her."],
        ["toko", "tenshi", ["care", "hurt"],
            "Токо врятувала смертельно пораненого хлопчика власною кров’ю, перетворивши його на демона. Тенші сприйняв це як зраду, розірвав контакт і заборонив їй наближатися до свого храму.",
            "Toko saved the fatally wounded boy with her own blood, turning him into a demon. Tenshi saw it as a betrayal, cut off contact and forbade her to come near his temple."],
        ["shugo", "lai-sheng", ["friend", "love"],
            "Познайомилися після нападу на храм Шена. Спокій Шуго врівноважує запальний характер ченця, а сам Шен щиро прив’язався до нього.",
            "They met after the attack on Sheng’s temple. Shugo’s calm balances the monk’s fiery temper, and Sheng has grown truly attached to him."],
        ["ikari", "tenshi", ["tension", "friend"],
            "Ікарі першим вислухав сповідь Тенші на березі моря. На знак вдячності за те, що дракон не прогнав його, Тенші подарував йому золотий ланцюжок із якорем.",
            "Ikari was the first to hear Tenshi’s confession on the seashore. In thanks for not being sent away, Tenshi gave the dragon a gold chain with an anchor."],

        // Міран
        ["miran", "gagan", "friend",
            "Дружать. Гаган знає її як 26-річну власницю публічного дому, яка не має упереджень проти «невизнаних».",
            "They are friends. Gagan knows her as the 26-year-old owner of a brothel who holds no prejudice against outcasts."],
        ["miran", "kashi", "known",
            "Познайомилися випадково через Гагана. Завітавши до Міран у гості, Каші дізнався, де живе 12-річний Хокка.",
            "They met by chance through Gagan. When Kashi visited Miran, he found out where 12-year-old Hokka lives."],
        ["miran", "hokka", "care",
            "Міран опікується 12-річним хлопчиком-демоном і дає йому прихисток, але водночас використовує його для своїх таємних експериментів над демонами.",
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
            "Колишні вчителька та учень. Каші ходив до Токо на індивідуальні вечірні заняття, щоб уникнути цькування в школі, і досі іноді навідується до неї по пораду.",
            "Former teacher and student. Kashi took private evening lessons with Toko to escape bullying at school, and still sometimes visits her for advice."],
        ["tenshi", "gagan", ["hurt", "known"],
            "У юності Гаган уклав із Тенші угоду, підсунувши йому замість власної плоті вибите око демона Ехо. Через цей обман Тенші досі тримає на нього образу.",
            "In his youth Gagan made a deal with Tenshi, slipping him the knocked-out eye of the demon Echo instead of his own flesh. Tenshi still holds a grudge over the trick."],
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
            "Знайомі через Лай Шена й поїздки до Засніжених Гір, куди Гаган водить потяг.",
            "They know each other through Lai Sheng and trips to the Snowy Mountains, where Gagan drives the train."],
        ["shugo", "wang-mo", "known",
            "Познайомилися, коли Шуго приїздив до Засніжених Гір разом із Лай Шеном, щоб допомогти Фуйо.",
            "They met when Shugo came to the Snowy Mountains with Lai Sheng to help Fuyo."],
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
            "Разом ремонтували хатину Каші на узбережжі й поділили опіку над хлопцем: Шен навчає його самозахисту, а Ікарі — рибалити. Між собою тримають стриману дистанцію.",
            "They repaired Kashi’s hut on the coast together and share in looking after him: Sheng teaches him self-defence, Ikari teaches him to fish. Between themselves they keep a reserved distance."],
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
            "Познайомилися в Засніжених Горах, куди Лай Шен привіз Шуго як психолога, щоб допомогти підлітку впоратися з душевним болем.",
            "They met in the Snowy Mountains, where Lai Sheng brought Shugo as a psychologist to help the teenager cope with emotional pain."]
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
