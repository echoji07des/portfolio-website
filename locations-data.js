/* ==========================================================
   Карта континенту на сторінці About Universe (art.html → Locations).
   Малює universe-map.js, стилі — universe-map.css.

   Координати x, y — у клітинках карти; північ угорі, захід ліворуч. Карта — за скетчем, без точного масштабу.
   Щоб посунути точку, достатньо змінити її x і y.

   ATLAS.image   своя карта замість намальованої кодом: "images/locations/map.webp" (440×330 клітинок, 4:3)
   ATLAS.view    що видно спочатку: x, y — центр, w — ширина
   ATLAS.km      скільки кілометрів в одній клітинці — для масштабу на карті ліворуч унизу.
                 Приблизно: дорога Гагана за 15 днів, десь по 20 км на день, — це 300 км
   ATLAS.walk    скільки кілометрів проходять пішки за день — для вимірювання відстані
   ATLAS.pace    скільки кілометрів проходять пішки за годину: відстані, коротші за 8 годин, рахуються в годинах, а менші за годину — у хвилинах
   ATLAS.zoom    наскільки наблизити арт у віконці, щоб сховати чорні смуги по краях: назва файлу й число
   ATLAS.route   дорога Гагана: скільки днів, місце підпису й лінія; show: true — показати її на карті
   ATLAS.rail    залізниця (лінія)
   ATLAS.rails   інші колії від Станції: дві на північ, одна на захід повз сніг; кінець видно, до рамки не доходять: лише малюнок, без картки
   ATLAS.railway картка, що відкривається після натискання на рейки. times — скільки триває дорога;
                 рядок без value не показується
   regions       зони, на які можна натиснути: zone — контур, view — що видно зблизька, lines — межі районів,
                 districts — частини міста з власним описом. Контури й межі видно лише після натискання;
                 label — де стоїть невидима кнопка для клавіатури
                 population — скільки жителів, приблизно (і в regions, і в districts; за бажанням). Звідки числа — у species-data.js.
                 Хейва — лише чотири райони, без околиці
   marks         підписи без картки: племена, порт
   places        точки. region — у якій зоні; people — чиї картки показати (id з characters-data.js), [] — лише опис;
                 kind — чий це дім або що це; where — адреса внизу картки (без неї береться where зони); text — про місце; event — важлива подія (за бажанням);
                 side — з якого боку точки назва (зараз назв на карті немає, тож не діє);
                 src — малюнок місця (за бажанням; без нього береться перший з arts);
                 arts — арти саме з цього місця: назви файлів з images/gallery без .webp
   ========================================================== */

window.ATLAS = {
    image: "",
    name: { uk: "Континент", en: "The Continent" },
    text: {
        uk: "Тут розгортаються всі події історії. На сході, біля моря, стоїть місто Хейва, а далеко на заході здіймаються Засніжені Гори. Згодом місць на карті побільшає.",
        en: "This is where the whole story unfolds. The city of Heiwa stands by the sea in the east, and the Snowy Mountains rise far to the west. More places will appear on the map in time."
    },

    view: { x: 175, y: 150, w: 570 },
    km: 1,
    walk: 20,
    pace: 5,
    zoom: { "temple-2023": 1.13 },

    route: { show: false, days: 15, label: { x: 95, y: 104 }, path: "M174.2 182.6 C166 179.7 142.1 174 125.3 165.3 C108.5 156.7 89.2 141.1 73.3 130.9 C57.4 120.8 44.8 112.3 30.6 104.6 C16.4 96.9 -0.1 91.7 -12.3 84.9 C-24.5 78.1 -35.1 70.9 -42.8 63.7 C-50.4 56.6 -55.5 45.6 -58.1 42" },
    rail: "M279.7 116.6 C275.8 112.2 266.4 96.2 256.5 90.1 C246.6 84.1 232.6 81.5 220.1 80.3 C207.6 79 192.2 85.5 181.2 82.5 C170.3 79.6 163 70.1 154.3 62.7 C145.6 55.3 140.1 44.6 129.4 38.1 C118.7 31.5 103.5 25.3 90.5 23.5 C77.5 21.7 62.8 24.2 51.5 27.4 C40.2 30.6 31.7 38.6 23 42.6 C14.4 46.6 6.3 50.7 -0.3 51.7 C-7 52.7 -14.1 49.2 -16.9 48.7",
    rails: [
        "M279.7 116.6 C279.1 112.8 277.9 102.1 276 94 C274.1 85.9 269.5 76.7 268 68 C266.5 59.3 268.7 51.3 267 42 C265.3 32.7 261.7 22.7 258 12 C254.3 1.3 248.5 -10 245 -22 C241.5 -34 241.2 -47 237 -60",
        "M279.7 116.6 C280.9 113.5 285.1 104.8 287 98 C288.9 91.2 290.5 83.3 291 76 C291.5 68.7 288 61.7 290 54 C292 46.3 297 38 303 30 C309 22 318.8 15 326 6 C333.2 -3 339.3 -13.7 346 -24 C352.7 -34.3 358.3 -45 366 -56",
        "M279.7 116.6 C277.6 115.2 271.9 110.3 267 108.5 C262.1 106.7 256.3 106.8 250 106 C243.7 105.2 236.2 103.1 229 103.5 C221.8 103.9 214.8 106.6 207 108.5 C199.2 110.4 190.5 112 182 115 C173.5 118 164.8 123.3 156 126.5 C147.2 129.7 138.2 130.9 129 134 C119.8 137.1 110.3 142.1 101 145 C91.7 147.9 82.3 148.8 73 151.5 C63.7 154.2 54.8 158.3 45 161 C35.2 163.7 24.5 165.9 14 167.5 C3.5 169.1 -7.2 170.2 -18 170.5 C-28.8 170.8 -40 168.7 -51 169 C-62 169.3 -78.5 171.9 -84 172.5 C-89.5 173.1 -94.5 173.3 -99 173.3 C-102.5 173.3 -105.5 173.1 -109 172.9"
    ],

    railway: {
        id: "railway", people: ["gagan"], arts: [],
        view: { x: 131, y: 70, w: 380 }, label: { x: 155, y: 63 },
        name: { uk: "Залізниця", en: "Railway" },
        kind: { uk: "Маршрут Гагана «Хейва — Засніжені Гори»", en: "Gagan’s route, Heiwa — Snowy Mountains" },
        text: {
            uk: "Єдиний потяг у Гори, і водить його лише Гаган. Інші машиністи не взялися за цей рейс через суворі зими, постійні замети й важкий догляд за паровою машиною на морозі.",
            en: "The only train to the Mountains, and Gagan is the only one who drives it. No other driver would take the route because of the harsh winters, constant snowdrifts and hard upkeep of the steam engine in the frost."
        },
        times: [
            { name: { uk: "Потягом", en: "By train" }, value: null },   // впишіть час: { uk: "…", en: "…" }
            { name: { uk: "Пішки", en: "On foot" }, value: { uk: "≈ 15 днів", en: "≈ 15 days" } }
        ]
    },

    regions: [
        {
            id: "heiwa",
            name: { uk: "Хейва", en: "Heiwa" },
            where: { uk: "м. Хейва", en: "Heiwa" },
            population: 2180000,
            text: {
                uk: "Місто біля моря, поділене на чотири райони: північно-західний, північно-східний, південно-західний і південно-східний. На південному заході бідно, там тісняться нетрі. Південний схід, ближче до портів, значно багатший.",
                en: "A city by the sea, divided into four districts: northwestern, northeastern, southwestern and southeastern. The southwest is poor and crowded with slums. The southeast, closer to the ports, is far wealthier."
            },
            zone: "M331.3 23.8 C324.6 26.5 305.2 32.5 289.8 39.9 C274.4 47.2 253.6 58 239.5 68.7 C225.5 79.4 215.4 91.5 206 105.5 C196.6 119.6 186.6 137.7 181.2 152.4 C175.9 167.2 173.9 182.6 172.5 196 C171.2 209.4 171.9 222.1 173.2 232.8 C174.5 243.5 178.6 256.3 179.9 261 L189.3 306.5 L440.5 306.5 L440.5 68.7 L336.7 68.7 Z",
            label: { x: 292, y: 172 },
            view: { x: 292, y: 172, w: 330 },
            // Частини міста: на них можна натиснути, коли Хейва відкрита. shape — фігура (обрізається берегом і контуром city),
            // без shape — усе, що за межами міста; label — куди стає фокус із клавіатури
            city: "M317.9 97.5 C311.2 100.8 289.1 108.2 276.4 117.6 C263.6 127 249.6 142.4 242.9 155.8 C236.2 169.2 237.5 183.2 236.8 199.3 C236.2 215.4 237.5 244.2 237.5 252.9 L237.5 306.5 L440.5 306.5 L440.5 80 L330 84 Z",
            districts: [
                {
                    id: "outskirts", label: { x: 205, y: 190 },
                    name: { uk: "Околиця", en: "Outskirts" },
                    population: 320000,
                    text: {
                        uk: "Передмістя, що огортає місто з півночі й заходу. Тут народився й досі живе Лай Шен, бо гамір міста йому не до смаку. Є тут і безкоштовна школа, де навчаються Каші та Кай Вен.",
                        en: "The suburbs that wrap around the city from the north and west. Lai Sheng was born here and still lives here, as the noise of the city is not to his taste. There is also a free school, attended by Kashi and Kai Wen."
                    }
                },
                {
                    id: "north-west", label: { x: 290, y: 150 }, shape: "M200 60 L335.1 60 L328.5 185.2 L200 184.4 Z",
                    name: { uk: "Північно-західний район", en: "Northwestern district" },
                    text: {
                        uk: "Бідна західна частина міста. Тут, серед нетрів, стоїть саморобна хатина Кеджина й Кай Вен, у якій вони оселилися після пожежі.",
                        en: "The poor western side of the city. Here, among the slums, stands the makeshift hut where Kyojin and Kai Wen settled after the fire."
                    }
                },
                {
                    id: "north-east", label: { x: 370, y: 145 }, shape: "M335.1 60 L450 60 L450 186.2 L328.5 185.2 Z",
                    name: { uk: "Північно-східний район", en: "Northeastern district" },
                    text: {
                        uk: "Північно-східна частина міста, що виходить до самого моря.",
                        en: "The northeastern part of the city, reaching right down to the sea."
                    }
                },
                {
                    id: "south-west", label: { x: 280, y: 215 }, shape: "M200 184.4 L328.5 185.2 L322 310 L200 310 Z",
                    name: { uk: "Південно-західний район", en: "Southwestern district" },
                    text: {
                        uk: "Найбідніша й найнебезпечніша частина Хейви. Тут тісняться нетрі, а безхатьки виживають у покинутих будівлях. Поруч блошиний ринок, де невизнані можуть не ховати своїх драконячих ознак.",
                        en: "The poorest and most dangerous part of Heiwa. Slums crowd together here, and the homeless survive in abandoned buildings. Nearby is the flea market, where outcasts need not hide their dragon features."
                    }
                },
                {
                    id: "south-east", label: { x: 365, y: 215 }, shape: "M328.5 185.2 L450 186.2 L450 310 L322 310 Z",
                    name: { uk: "Південно-східний район", en: "Southeastern district" },
                    text: {
                        uk: "Район ближче до портів, значно багатший за західну частину міста. Колись у порту підробляв вантажником юний Кеджин.",
                        en: "The district closer to the ports, far wealthier than the western side of the city. Kyojin worked at the port as a loader when he was young."
                    }
                }
            ],
            // Околиця | місто, далі північ | південь і захід | схід
            lines: [
                "M317.9 97.5 C311.2 100.8 289.1 108.2 276.4 117.6 C263.6 127 249.6 142.4 242.9 155.8 C236.2 169.2 237.5 183.2 236.8 199.3 C236.2 215.4 237.5 244.2 237.5 252.9",
                "M238.9 184.6 L407.7 185.9",
                "M333.3 94.1 L323.3 283.1"
            ]
        },
        {
            id: "snowy-mountains",
            name: { uk: "Засніжені Гори", en: "Snowy Mountains" },
            where: { uk: "Засніжені Гори", en: "Snowy Mountains" },
            population: 14000,
            text: {
                uk: "Закритий високогірний край, куди пускають лише за дозволом. Колись потяг доходив тільки до підніжжя, а далі йшли ще дві-три доби пішки. Гаган пройшов увесь шлях із Хейви сам, приблизно за п’ятнадцять днів.",
                en: "A closed land high in the mountains, open only to those with a permit. The train once went no further than the foothills, with two or three more days on foot from there. Gagan walked the whole way from Heiwa alone, in about fifteen days."
            },
            zone: "M15.6 40.7 C13.8 44.8 11.4 58.7 5 65.3 C-1.4 71.9 -12.3 78 -22.6 80.5 C-32.9 83 -46.5 83 -56.8 80.5 C-67.1 78 -78 71.9 -84.4 65.3 C-90.8 58.7 -94.9 48.9 -94.9 40.7 C-94.9 32.5 -90.8 22.7 -84.4 16.1 C-78 9.5 -67.1 3.4 -56.8 0.9 C-46.5 -1.6 -32.9 -1.6 -22.6 0.9 C-12.3 3.4 -1.4 9.5 5 16.1 C11.4 22.7 13.8 36.6 15.6 40.7 Z",
            label: { x: -40, y: 70 },
            view: { x: -39.7, y: 44.7, w: 190 }
        }
    ],

    marks: [
        { x: 122.3, y: 182.6, name: { uk: "Плем’я вітряних", en: "Wind tribe" } },
        { x: 45, y: 240, name: { uk: "Плем’я морських", en: "Marine tribe" } },
        { x: -40, y: 210, name: { uk: "Плем’я вогняних", en: "Flame tribe" } },
        { x: 402.0, y: 252.9, name: { uk: "Порт", en: "Port" } }
    ],

    places: [
        {
            id: "south-shore", region: "heiwa", people: ["kashi", "ikari"], x: 183.2, y: 258.3,
            name: { uk: "Південний берег", en: "South Shore" },
            kind: { uk: "Домівка Каші, поруч Ікарі", en: "Kashi’s home, with Ikari nearby" },
            text: { uk: "Дерев’яна хатинка біля самого моря. У ній немає ні дверей, ні скла у вікнах: так захотів сам Каші.", en: "A small wooden hut right by the sea. It has no doors and no glass in the windows, just as Kashi wanted." },
            event: { uk: "Покинуту хатину два тижні лагодили Каші, Ехо та Ікарі.", en: "Kashi, Echo and Ikari spent two weeks repairing the abandoned hut." },
            arts: []
        },
        {
            id: "station", region: "heiwa", people: ["gagan"], x: 279.7, y: 116.9, side: "right",
            name: { uk: "Станція", en: "Station" },
            where: { uk: "м. Хейва, околиця", en: "Heiwa, outskirts" },
            kind: { uk: "Вартівня Гагана", en: "Gagan’s guardhouse" },
            text: { uk: "Гаган живе у вартівні біля перону, охороняє станцію й прибирає на ній. Він виріс у Засніжених Горах, має досвід і єдиний погодився курсувати туди попри складні умови й ризики. Таємно від брата в нього підпрацьовує Кай Вен.", en: "Gagan lives in the guardhouse by the platform, guarding and cleaning the station. He grew up in the Snowy Mountains, has the experience and is the only one who agreed to drive there despite the risks. Kai Wen works for him in secret from her brother." },
            arts: []
        },
        {
            id: "abandoned-temple", region: "heiwa", people: ["tenshi"], x: 210.7, y: 157.8, side: "left",
            name: { uk: "Покинутий храм", en: "Abandoned Temple" },
            where: { uk: "м. Хейва, околиця", en: "Heiwa, outskirts" },
            kind: { uk: "Домівка Тенші", en: "Tenshi’s home" },
            text: { uk: "Старий храм неподалік від міста. Кажуть, тут можна зустріти істоту, яка за плату виконає будь-яке бажання.", en: "An old temple just outside the city. They say a creature lives here that will grant any wish for a price." },
            event: { uk: "Саме тут Гаган уклав угоду з демоном.", en: "This is where Gagan made his deal with the demon." },
            arts: ["temple-2023"]
        },
        {
            id: "hiroshi-home", region: "heiwa", people: ["hiroshi"], x: 178.6, y: 214.7, side: "left",
            name: { uk: "Дім Хіроші", en: "Hiroshi’s Home" },
            where: { uk: "м. Хейва, околиця", en: "Heiwa, outskirts" },
            kind: { uk: "Домівка Хіроші Кої", en: "Home of Hiroshi Koi" },
            text: { uk: "Маленька заміська хатина, де Хіроші сховався від людських очей.", en: "A small hut outside the city, where Hiroshi hid away from people." },
            event: { uk: "Сюди Тома привела малу Ехо, і Хіроші став її вчителем.", en: "Toma brought little Echo here, and Hiroshi became her teacher." },
            arts: []
        },
        {
            id: "kai-home", region: "heiwa", people: ["kai-wen", "kai-wei"], x: 271.8, y: 122.8, side: "right",
            name: { uk: "Дім Кай Вен і Кеджина", en: "Kai Wen and Kyojin’s Home" },
            where: { uk: "м. Хейва, північно-західний район", en: "Heiwa, northwestern district" },
            kind: { uk: "Домівка сестри й брата", en: "Home of a sister and brother" },
            text: { uk: "Саморобна хатина в найбідніших нетрях міста.", en: "A makeshift hut in the poorest slums of the city." },
            event: { uk: "Кеджин забрав сюди Кай Вен після пожежі, що знищила їхній дім.", en: "Kyojin brought Kai Wen here after a fire destroyed their home." },
            arts: []
        },
        {
            id: "outskirts", region: "heiwa", people: ["lai-sheng"], x: 233.5, y: 125.6, side: "left",
            name: { uk: "Околиця", en: "Outskirts" },
            where: { uk: "м. Хейва, околиця", en: "Heiwa, outskirts" },
            kind: { uk: "Домівка Лай Шена", en: "Lai Sheng’s home" },
            text: { uk: "Передмістя Хейви, де народився Лай Шен.", en: "The edge of Heiwa, where Lai Sheng was born." },
            event: { uk: "Шукаючи зниклого Гагана, він обійшов передмістя, центр і всі чотири райони.", en: "Searching for the missing Gagan, he walked the outskirts, the centre and all four districts." },
            arts: []
        },
        {
            id: "miran-home", region: "heiwa", people: ["miran", "hokka"], x: 289.7, y: 109.4, side: "right",
            name: { uk: "Публічний дім Міран", en: "Miran’s Brothel" },
            kind: { uk: "Домівка Міран і Хокки", en: "Home of Miran and Hokka" },
            text: { uk: "Тут живуть Міран і Хокка, друг Каші та Кай Вен.", en: "Miran lives here with Hokka, a friend of Kashi and Kai Wen." },
            arts: []
        },
        {
            id: "school", region: "heiwa", people: [], x: 268.5, y: 122.3,
            name: { uk: "Школа", en: "School" },
            where: { uk: "м. Хейва, околиця", en: "Heiwa, outskirts" },
            text: { uk: "Маленька школа за містом для дітей із бідних родин. Молодші класи тут навчає Токо.", en: "A small school outside the city for children from poor families. Toko teaches the younger classes." },
            event: { uk: "Колись серед її учнів був Тенші.", en: "Tenshi was once one of her pupils." },
            arts: []
        },
        {
            id: "temple", region: "heiwa", people: [], x: 248.2, y: 26.5, side: "top",
            name: { uk: "Храм", en: "Temple" },
            where: { uk: "м. Хейва, околиця", en: "Heiwa, outskirts" },
            text: { uk: "Храм на півночі, за межами міста.", en: "A temple to the north, beyond the city." },
            arts: []
        },
        {
            id: "capture-center", region: "heiwa", people: [], x: 302.5, y: 63.3, side: "left",
            name: { uk: "Центр вилову", en: "Capture Center" },
            text: { uk: "Офіційний центр вилову та знищення демонів. Колись тут працював легендарний мисливець Хіроші.", en: "The official Center for the Capture and Elimination of Demons. The legendary hunter Hiroshi once worked here." },
            event: { uk: "Саме тут вирішили залишити Ехо живою заради досліджень.", en: "This is where they decided to keep Echo alive for research." },
            arts: []
        },
        {
            id: "shugo-home", region: "heiwa", people: ["shugo", "toko"], x: 250.2, y: 228.8,
            name: { uk: "Дім Шуго й Токо", en: "Shugo and Toko’s Home" },
            kind: { uk: "Домівка Шуго й Токо", en: "Home of Shugo and Toko" },
            text: { uk: "Тісна хатина, де Шуго й Токо жили в бідності.", en: "A cramped hut where Shugo and Toko lived in poverty." },
            event: { uk: "Вони разом працюють психологами й полюють на демонів.", en: "Together they work as psychologists and hunt demons." },
            arts: []
        },
        {
            id: "main-temple", region: "snowy-mountains", people: [], x: -58.1, y: 34.7,
            name: { uk: "Головний храм", en: "Main Temple" },
            text: { uk: "Чернечий храм високо в горах. Довгий час його ремонтували, тож ченці ночували в навколишніх домівках.", en: "A monks’ temple high in the mountains. It was under repair for a long time, so the monks slept in nearby homes." },
            event: { uk: "Сюди Фуйо мала провести перших гостей із Хейви.", en: "Fuyo was asked to bring the first guests from Heiwa here." },
            arts: []
        },
        {
            id: "wang-mo-home", region: "snowy-mountains", people: ["wang-mo", "fuyo"], x: -16.9, y: 43.1, side: "right",
            name: { uk: "Домівка Ван Мо", en: "Wang Mo’s Home" },
            kind: { uk: "Домівка Ван Мо та Фуйо", en: "Home of Wang Mo and Fuyo" },
            text: { uk: "Затишна хатина, де можна сховатися від гірського холоду.", en: "A cosy hut to shelter from the mountain cold." },
            event: { uk: "Тут довго жив Гаган, а згодом знайшов прихисток і Лай Шен.", en: "Gagan lived here for a long time, and later Lai Sheng found shelter here too." },
            arts: []
        }
    ]
};
