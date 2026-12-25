/* ==========================================================
   Загальна логіка сайту:
   1) переклад EN <-> UA (словник нижче, текст береться з data-i18n)
   2) годинник за київським часом (з автоматичним переходом
      на літній/зимовий час, не залежить від часового поясу відвідувача)
   ========================================================== */

(function () {
    "use strict";

    /* ---------- Словник перекладів ---------- */
    const I18N = {
        en: {
            "design.title": "Design Side",
            "design.desc": "Hi! I’m Anhelina, a Brand Designer & Design Engineer. I don’t just design interfaces — I bring them to life with code, creating digital products from idea to launch.",
            "art.title": "Artist Side",
            "art.desc": "Hi! I’m Anhelina, an artist who specializes in digital 2D illustration with original characters. I also write stories about them.",
            "explore": "explore",
            "chip.order": "Order Service",
            "chip.about": "About Me",
            "chip.legal": "Legal",
            "chip.uiux": "UI/UX Projects",
            "chip.products": "Products",
            "chip.cv": "CV",
            "chip.graphic": "Graphic design Projects",
            "chip.characters": "Characters",
            "chip.stories": "Stories",
            "chip.commission": "Commission Price",
            "chip.gallery": "Art Gallery",
            "chip.shop": "Shop",
            "search.placeholder": "Search by keywords...",
            "time.label": "Local time (Kyiv):",
            "side.design": "Design side",
            "side.art": "Artist side",

            "menu.about": "About me",
            "menu.order": "Order service",
            "menu.portfolio": "Portfolio",
            "menu.products": "Products",
            "menu.legal": "Legal",
            "menu.open": "Open menu",
            "menu.close": "Close menu",
            "nav.home": "Home Page",
            "nav.art": "Art Side",
            "nav.design": "Design Side",

            /* Меню Art Side */
            "artmenu.universe": "About Universe",
            "artmenu.characters": "Characters",
            "artmenu.species": "Species",
            "artmenu.locations": "Locations",
            "artmenu.stories": "Side stories",
            "artmenu.shop": "Shop",
            "artmenu.gallery": "Gallery",
            "artmenu.about": "About me",
            "artmenu.legal": "Legal",

            /* About Universe (art.html) */
            "universe.cta": "Want to see full story illustrations? Head over to the gallery.",
            "universe.p1": "The story of this universe follows Echo, a blind dragoness whose life was filled with pain and abuse from the start because she was weak and couldn’t see. A tragic accident changed her fate forever, turning her into a demon. For years she ravaged the city in an uncontrollable beast state, leaving dozens of victims behind.",
            "universe.p2": "When her mind returned, Echo became the first demon capable of sincere remorse and empathy. She was kept alive only for research, but people never forgave the past. Even in the human form she takes for the safety of others, Echo remains an exile, met everywhere with hostility and the desire to kill her.",
            "universe.p3": "Despite the hatred and the heavy burden of guilt, Echo’s main goal becomes finding her own meaning of life, the one thing she has lacked all her life. Longing for peace of mind and knowing the road to redemption will be long, she unexpectedly finds new acquaintances and friends who help her move closer to that goal, step by step.",
            "universe.tabs": "Universe sections",
            "universe.empty": "This section is still in the works.",
            "stories.filter": "Filter stories",
            "stories.full": "Full stories",
            "stories.drafts": "Drafts",
            "stories.empty": "Nothing here yet.",
            "character.species": "Species",
            "character.sex.f": "Female",
            "character.sex.m": "Male",
            "character.sort": "Sort and filter characters",
            "character.sort.az": "A to Z",
            "character.sort.za": "Z to A",
            "character.sort.young": "Youngest to oldest",
            "character.sort.old": "Oldest to youngest",
            "character.birthday": "Birthday",
            "character.type": "Personality",
            "character.height": "Height",

            /* Галерея (gallery.html) */
            "gallery.description": "Here are my art and sketches from all the years, along with art from my audience, credited to the artists.",
            "gallery.youtube": "Curious how I draw? Speedpaints are waiting on",
            "gallery.order": "Order commission",
            "gallery.tabs": "Gallery sections",
            "gallery.tab.mine": "OC Art",
            "gallery.tab.refs": "References",
            "gallery.tab.commissions": "Commissions",
            "gallery.tags": "Filter by framing and background",
            "gallery.tab.audience": "From the audience",
            "gallery.kind.label": "Type",
            "gallery.kind.all": "All types",
            "gallery.kind.art": "Full render",
            "gallery.kind.sketch": "Sketch",
            "gallery.kind.trad": "Traditional",
            "gallery.kind.location": "Location",
            "gallery.kind.audience": "From the audience",
            "gallery.kind.request": "Request",
            "gallery.kind.ref": "Ref",
            "gallery.kind.refs": "Characters",
            "gallery.kind.concept": "Location concept",
            "gallery.year.all": "All years",
            "gallery.year.label": "Year",
            "gallery.sort": "Sort art",
            "gallery.characters": "Filter by character",
            "gallery.together": "Only together",
            "gallery.reset": "Reset filters",
            "gallery.count.one": "work",
            "gallery.count.few": "works",
            "gallery.count.many": "works",
            "gallery.by": "Art by",
            "gallery.for": "For",
            "gallery.collab": "Collab with",
            "gallery.empty": "Nothing here yet. Try another year or section.",

            "settings.title": "Settings",
            "settings.cookies": "Cookies",
            "settings.font": "Dyslexia",
            "settings.theme": "Light / Dark theme",

            "about.open": "Open to work",
            "about.available": "Available: Mon-fri (10AM - 6PM)",
            "about.p1": "Hi! I’m Angelina, a Brand Designer & Design Engineer. I create brands people remember and design websites and apps they understand right away. Then I build the website in code myself, so you get a live site, not just a layout.",
            "about.p3": "Design should work for your business, not just look good. So I start with questions: what you offer, who it’s for, and what result you need. Colors and style come after that.",
            "about.p2": "I’ve been in design since 2023. I also do print, media visuals, and illustration. Behind my work are a Graphic Design degree and 9 years of art school. That’s where my eye for color, composition, and detail comes from. I work with international clients and teams.",

            "cta.cv": "Download and explore my experience",
            "cta.download": "Download CV",
            "cta.connect": "Let’s connect and build a product!",
            "cta.order": "Order Service",
            "cta.projects": "Check out more about my projects",

            "products.description": "Here you will find completed products — programs, applications, and the like — that I either helped develop or created entirely myself.",
            "products.apps": "Apps",
            "products.programs": "Programs",
            "products.empty.title": "Nothing has been created here yet",
            "products.empty.text": "But we can create something new together! Or I can join your team and help you — my contact details are below.",
            "products.or": "or",
            "products.cta": "Check out more about me",

            "order.intro": "Let’s create a new product or update an existing one! I offer services in illustration, UI/UX, product design, and graphic design. You can find my experience and the niches I work in below. You can view my work on the Portfolio page.",
            "order.services": "Services",
            "order.uiux.desc": "I develop adaptive websites, apps, and software interfaces that enhance user interaction. Beyond design, I refine interaction strategies to boost product performance and drive higher profits for your business.",
            "order.niches": "Working in niches",
            "order.niche.personal": "Personal projects",
            "order.can": "I can do",
            "order.do.uiux": "UI/UX design (desktop & mob)",
            "order.do.product": "Product design",
            "order.do.landing": "Landing Page",
            "order.do.program": "Program",
            "order.do.ios": "iOS Apps",
            "order.do.android": "Android Apps",
            "order.do.redesign": "Redesign",
            "order.uiux.anim": "Beyond static prototypes, I create interactive UI animations to demonstrate concepts. I also build websites in Webflow and Framer, or develop custom, full-fledged sites through the following workflow:",
            "order.uiux.team": "If more complex development is required, I have a team I can refer you to once the design is finalized.",
            "order.graphic.desc": "I create print-ready designs—from business cards to large-format banners—alongside engaging digital assets like social media posts, Stories, and simple custom animations.",
            "order.graphic.list.title": "In general, here is what I do:",
            "order.graphic.polygraphy": "Print Production",
            "order.graphic.digital": "Digital Production",
            "order.graphic.illustration": "Illustration (Vector + Raster)",
            "order.graphic.redesign": "Redesign",
            "order.graphic.brand": "Brand Identity",
            "order.graphic.closing": "I work across all niches, so you can confidently order designs from me—whether you run a medical center or a coffee shop.",
            "order.illustration.desc": "I create custom vector and raster illustrations for any purpose— from wallpaper and packaging patterns to sticker sets, book illustrations, and apparel prints.",
            "order.illustration.tools": "Proficient in Photoshop, Illustrator, Figma, and Procreate, I prepare print-ready illustrations and provide realistic mockups of the final product.",
            "order.why.title": "Why is it better to hire a designer for your needs?",
            "order.why.text": "AI is evolving, yet it cannot replace human critical thinking and precision in details. It won't build intuitive UX, prep materials for print and production, and often creates visual noise instead of highlighting what truly matters. A neural network can generate visuals, but only a human specialist can ensure a customer doesn't get lost, remembers the brand, and trusts it.",
            "order.form.title": "Contact Form",
            "order.form.name": "Name*",
            "order.form.email": "E-mail*",
            "order.form.phone": "+380 (__) ___ __ __",
            "order.form.task": "Description of Task*",
            "order.form.contact": "Preferred way to contact*",
            "order.contact.email": "E-mail",
            "order.contact.telegram": "Telegram",
            "order.contact.discord": "Discord",
            "order.contact.whatsapp": "WhatsApp",
            "order.contact.instagram": "Instagram",
            "order.consent.before": "I consent to the processing of my",
            "order.consent.link": "Personal Data",
            "order.form.submit": "Submit Form",
            "order.form.or": "or you can directly write to me",
            "order.status.required": "Please fill in the required fields and agree to the processing of your personal data.",
            "order.status.email": "Please enter a valid e-mail address.",
            "order.status.phone": "Please enter the full phone number or leave the field empty.",
            "order.status.sent": "Thank you! Your message has been sent.",
            "order.status.mailto": "Your e-mail app should open with the message ready to send.",
            "order.status.failed": "Something went wrong. Please try again or write to me directly.",

            "price.title": "Price list",
            "price.note.lead": "*The listed prices are approximate and indicate the starting cost of my services.",
            "price.note.rest": "We will calculate and finalize the exact project budget together once we discuss all the details and tasks.",
            "price.category": "Price list category",
            "price.col.service": "Service",
            "price.col.price": "Price",
            "price.col.details": "Details",
            "price.additional": "Additional",
            "price.additional.note": "Additional suggestions for the demonstration",
            "price.empty": "Prices for this category will be added soon.",
            "price.nda": "NDA / Confidentiality Fee: +40% to the total project cost.",
            "price.nda.text": "By default, I reserve the right to showcase completed work in my portfolio. If you require strict confidentiality and prohibit publishing the project, a 40% fee applies as compensation for lost marketing value.",
            "price.dev.note": "If professional development is required, once the design is planned, I can connect you with a team of professional developers.",
            "price.rev.title": "Revisions",
            "price.rev.p1": "The base price includes 3 rounds of minor revisions (replacing text or photos, adjusting details within the established style).",
            "price.rev.p2": "Changes to the overall concept, color scheme, or structure—or any substantial reworking of the concept after a stage has been approved—will incur an additional charge of 20% of the total order value for each new round of revisions.",
            "price.rev.footnote": "*One round consists of a single, consolidated list of all comments on the current version of the layout, rather than multiple consecutive messages.",
            "pay.title": "Payment method",
            "pay.p1": "After you approve the sketch or layout, 100% upfront payment is due within 48 hours so I can jump straight into the final piece. If the payment takes a bit longer, no worries — the main stage will just be put on hold until it comes through.",
            "pay.banks": "Banks I accept payments through",
            "pay.p2": "I accept payment in US dollars, euros, and Ukrainian hryvnias, based on the current official NBU exchange rate. If a project remains unpaid for an extended period, it will simply be cancelled.",
            "faq.title": "FAQ",
            "faq.q1": "How long does development take?",
            "faq.q2": "What is required from me for development?",
            "faq.q3": "Is there cooperation with the developers?",
            "faq.q5": "How do we get started?",
            "faq.q7": "What may cost extra?",
            "faq.a5": "Fill out the contact form on this page or message me directly. I reply within 1–2 business days, we discuss your task, and I name the price and timeline. Then I prepare a sketch for your approval.",
            "faq.a7": "Paid fonts, stock images, and icons, unless they’re in the estimate — I’ll warn you in advance. Work beyond the agreed scope, custom development, priority turnaround (+30%), and an NDA (+40%) are also paid separately.",
            "faq.a1": "The estimated turnaround time is roughly 1 to 3–4 months, depending on the type and scope of your project. Deadlines are discussed individually.",
            "faq.a2": "To kick off the project, please come with visual references and a clear idea of your goals so we use our time efficiently. Depending on the task, I may also need media files (photos/videos), ready-to-use copy, and documents. All details are discussed individually.",
            "faq.a3": "If your project requires custom software development, I can connect you with a trusted team of developers. They will build the project for an additional fee, and I will ensure a smooth design handoff.",

            "cal.title": "Public calendar",
            "cal.note.lead": "*Important note: Even if my calendar looks fully booked, feel free to message me directly.",
            "cal.note.rest": "If you have a small task (such as a logo or a few ad creatives), I can take it on and deliver it within a tight timeframe outside of my main queue.",
            "cal.prev": "Previous month",
            "cal.next": "Next month",
            "cal.form": "Fill out Form",
            "cal.legend.design": "The color intensity indicates the level of workload: the brighter it is, the more tasks there are.",
            "cal.legend.illustration": "Blue means a raster illustration project",
            "cal.legend.off": "Weekend or vacation. Work on projects may continue, but not in an active mode. No new requests are accepted during this period.",
            "cal.note1": "The project is added to the calendar after payment, as work begins.",
            "cal.note2": "Reservation is open for discussion.",
            "cal.note3": "I respond within 1–2 business days.",
            "cal.note4": "For an additional 30% of the project cost, I will prioritize your project and complete it faster.",

            "collab.title": "Collaborations",
            "reviews.title": "Reviews",
            "reviews.soon": "Reviews will appear later...",

            "legal.title": "Legal Page",
            "legal.tab.privacy": "Privacy Policy",
            "legal.tab.tos": "TOS",
            "legal.tab.disclaimer": "Disclaimer",
            "legal.tab.dmca": "Copyright / DMCA Policy",
            "legal.sections": "Sections",
            "legal.documents": "Legal documents",
            "legal.toc": "Privacy Policy sections",
            "legal.pp.intro": "Here I explain what data you share with me through this website, why I need it, where it is kept and how to have it deleted.",
            "legal.pp.who.title": "Who I am",
            "legal.pp.who.p1": "I’m Anhelina Bilan, a brand designer and design engineer from Ukraine. I run this website myself, and I’m the only person who handles your data.",
            "legal.pp.who.p2": "I follow the Law of Ukraine “On Personal Data Protection” and, for visitors from the EU, the GDPR.",
            "legal.pp.data.title": "What data I receive",
            "legal.pp.data.intro": "Through the order form:",
            "legal.pp.data.name": "your name and email",
            "legal.pp.data.phone": "phone number, if you add it",
            "legal.pp.data.contact": "how you prefer to be contacted",
            "legal.pp.data.task": "the description of your task",
            "legal.pp.data.p2": "If you write to me directly or we start working together, I also get what you send me: messages, files, logos, texts and photos.",
            "legal.pp.data.p3": "Please don’t send passwords, card details or other people’s personal data through the form.",
            "legal.pp.data.p4": "The website has no analytics, ads or tracking cookies. Your browser only remembers the language, theme and font you chose, and the sentences you marked and the page you stopped at in a character biography — this stays on your device.",
            "legal.pp.purpose.title": "Why I need it",
            "legal.pp.purpose.reply": "to reply to your request and discuss the project",
            "legal.pp.purpose.offer": "to prepare an estimate and a contract",
            "legal.pp.purpose.work": "to do the work, send files and accept payment",
            "legal.pp.purpose.p1": "I don’t send newsletters or ads, and I never sell your data.",
            "legal.pp.basis.title": "Legal basis",
            "legal.pp.basis.p1": "I process your data based on your consent (the checkbox in the form), to take steps before a contract and to perform it, and where the law requires it — for example, for payment records.",
            "legal.pp.sharing.title": "Who else has access",
            "legal.pp.sharing.intro": "Only the services this website and our work depend on:",
            "legal.pp.sharing.github": "GitHub Pages — hosts the website and may log your IP address",
            "legal.pp.sharing.formsubmit": "FormSubmit — delivers the form to my email",
            "legal.pp.sharing.gmail": "Gmail — where your emails arrive",
            "legal.pp.sharing.messengers": "the messenger you choose: Telegram, Discord, WhatsApp or Instagram",
            "legal.pp.sharing.payments": "Payoneer, PayPal, Monobank or Privat24 — only when you pay",
            "legal.pp.sharing.fonts": "Google Fonts — only if you turn on the Dyslexia setting",
            "legal.pp.sharing.p1": "Some of them are based outside Ukraine and the EU, mostly in the US, and handle data under their own privacy policies.",
            "legal.pp.retention.title": "How long I keep it",
            "legal.pp.retention.noproject": "a request that didn’t turn into a project — up to 6 months",
            "legal.pp.retention.project": "project messages and files — for the project and 3 years after it",
            "legal.pp.retention.withdraw": "if you withdraw consent — I delete your data within 30 days",
            "legal.pp.retention.p1": "I keep payment records as long as tax law requires.",
            "legal.pp.rights.title": "Your rights",
            "legal.pp.rights.intro": "You can ask me at any time to:",
            "legal.pp.rights.access": "tell you what data I have and send you a copy",
            "legal.pp.rights.fix": "correct it",
            "legal.pp.rights.delete": "delete it",
            "legal.pp.rights.limit": "stop or limit using it",
            "legal.pp.rights.move": "pass it to you or another service",
            "legal.pp.rights.consent": "withdraw your consent",
            "legal.pp.rights.p1": "Just email me — I’ll reply within 30 days, usually much sooner.",
            "legal.pp.rights.p2": "You can also complain to the Ukrainian Parliament Commissioner for Human Rights or, if you’re in the EU, to your local data protection authority.",
            "legal.pp.materials.title": "Your materials and my portfolio",
            "legal.pp.materials.p1": "I use the files you send only for your project.",
            "legal.pp.materials.p2": "I may show the finished work in my portfolio, as described in the Terms of Service. Before that, I hide personal data and confidential information.",
            "legal.pp.materials.p3": "I’ll mention your personal name or tag you on social media only if you agree.",
            "legal.pp.security.title": "Security",
            "legal.pp.security.p1": "The website works over HTTPS. Requests come only to my email, and only I have access to it and to project files.",
            "legal.pp.changes.title": "Changes",
            "legal.pp.changes.p1": "When I update this policy, I change the date at the top. Requests you’ve already sent stay under the version that was in force at the time.",
            "legal.pp.contact.title": "Contact",
            "legal.pp.contact.text": "Questions about your data or a request to delete it — write to me by email or in Telegram:",
            "legal.tos.intro.p1": "These terms explain how I work with clients: orders, payment, revisions, and the rights to the design.",
            "legal.tos.intro.p2": "By sending an order, you agree to them. If we sign a contract, the contract takes priority.",
            "legal.tos.general.title": "How an order starts",
            "legal.tos.general.p1": "You send a request through the form or a messenger. We discuss the task, and I name the price and timeline.",
            "legal.tos.general.p2": "We fix the scope in a brief or estimate: pages, screens, formats. After the wireframe is approved, I send you a contract for electronic signature.",
            "legal.tos.general.p3": "Anything beyond the agreed scope is extra work and is priced separately.",
            "legal.tos.payment.title": "Price and payment",
            "legal.tos.payment.p1": "Prices on the Order page are starting prices. We agree on the final budget once we’ve discussed the details.",
            "legal.tos.payment.p2": "After you approve the sketch or wireframe, 100% payment is due within 48 hours. If it takes longer, the main stage waits until it comes through.",
            "legal.tos.payment.p3": "I accept Payoneer, PayPal, Monobank and Privat24 in US dollars, euros or hryvnias at the official NBU rate.",
            "legal.tos.payment.p4": "Want it faster? Priority is +30% to the project cost.",
            "legal.tos.payment.p5": "If a project stays unpaid for a long time, I cancel it.",
            "legal.tos.timelines.title": "Timelines",
            "legal.tos.timelines.p1": "A project usually takes from 1 to 3–4 months, depending on its scope. We agree on deadlines individually.",
            "legal.tos.timelines.p2": "I reply within 1–2 business days. If materials or feedback from you are delayed, the deadlines shift by the same time.",
            "legal.tos.revisions.title": "Revisions",
            "legal.tos.revisions.p1": "The price includes 3 rounds of minor revisions — replacing text or photos, adjusting details within the chosen style.",
            "legal.tos.revisions.p2": "One round is one combined list of comments on the current version, not a series of separate messages.",
            "legal.tos.revisions.p3": "Changing the concept, colors or structure after a stage is approved costs +20% of the order for each new round.",
            "legal.tos.acceptance.title": "Delivery and acceptance",
            "legal.tos.acceptance.p1": "I deliver the result in the agreed format: a Figma link, exported files or a PDF.",
            "legal.tos.acceptance.p2": "If you don’t send reasoned comments within 5 business days, the work is considered accepted. Changes after that are new work.",
            "legal.tos.copyright.title": "Authorship",
            "legal.tos.copyright.p1": "I always remain the author of the design. Authorship can’t be transferred.",
            "legal.tos.copyright.p2": "Figma source files and unused drafts stay with me, unless we agree otherwise in writing. I may reuse general methods and non-unique elements that aren’t tied to your brand.",
            "legal.tos.license.title": "Your right to use the result",
            "legal.tos.license.p1": "After full payment, you can use the final design for your own project, product or business.",
            "legal.tos.license.p2": "You can’t resell it, hand it to others or use it in other projects without my written consent. Exclusive rights or source files are possible under a separate agreement for an extra fee.",
            "legal.tos.license.p3": "Until full payment, drafts and previews can’t be used or published.",
            "legal.tos.portfolio.title": "Portfolio and NDA",
            "legal.tos.portfolio.p1": "I may show the finished project in my portfolio — on this website, Behance, LinkedIn, Instagram and in presentations — including your company and project name. I hide confidential information and personal data.",
            "legal.tos.portfolio.p2": "If you need full confidentiality, tell me before we start. The NDA fee is +40% of the project cost — it compensates for the work I can’t show to new clients.",
            "legal.tos.portfolio.p3": "If you ask after the work has started, I may agree or decline, and we set the fee separately. Without a written agreement and paid fee, my right to show the project remains.",
            "legal.tos.materials.title": "Your materials",
            "legal.tos.materials.p1": "You confirm that you have the rights to everything you send: logos, texts, photos, fonts. Any third-party claims about them are your responsibility.",
            "legal.tos.materials.p2": "Paid licenses for fonts, stock images or icons are on you, unless they’re in the estimate. I’ll warn you in advance.",
            "legal.tos.cancellation.title": "Cancellation",
            "legal.tos.cancellation.p1": "Please think your decision through: after you approve the sketch or layout, you pay the full cost of the order upfront — I don’t accept payment in installments. This prepayment is non-refundable. You can cancel the order at any time by writing to me, but the money paid will not be returned.",
            "legal.tos.cancellation.p2": "I may stop working if you don’t pay or reply for more than 14 days. Unfinished or unpaid work can’t be used.",
            "legal.tos.liability.title": "Liability",
            "legal.tos.liability.p1": "I’m responsible for quality according to the brief and the approved mockups. I can’t promise business results — sales, conversion or traffic depend on much more than design.",
            "legal.tos.liability.p2": "I’m not responsible for changes made by others or for how other developers implement the design. My total liability is limited to what you paid for the order.",
            "legal.tos.liability.p3": "Neither of us is liable for delays caused by martial law, blackouts, internet outages or other force majeure.",
            "legal.tos.disputes.title": "Disputes",
            "legal.tos.disputes.p1": "First, we talk. I reply to a written claim within 14 days. If we can’t agree, Ukrainian law applies, without limiting your mandatory consumer rights in your country.",
            "legal.tos.changes.title": "Changes",
            "legal.tos.changes.p1": "When I update these terms, I change the date at the top. Orders we’ve already agreed on stay under the old terms.",
            "legal.tos.contact.title": "Contact",
            "legal.tos.contact.text": "Questions about an order or these terms — write to me:",
            "legal.dis.intro": "This website shows my work and services. Here’s what you should keep in mind when reading it.",
            "legal.dis.general.title": "About the information",
            "legal.dis.general.p1": "I keep the information accurate, but something may be outdated or contain a mistake. If you notice one, let me know.",
            "legal.dis.general.p2": "Prices on the website are approximate starting prices, not a public offer. We agree on the final price individually.",
            "legal.dis.portfolio.title": "Portfolio",
            "legal.dis.portfolio.p1": "Some projects are student, concept or volunteer work — I mark them as such. Results and timelines of past projects aren’t a promise for yours.",
            "legal.dis.portfolio.p2": "Third-party names and logos belong to their owners. Showing them doesn’t mean partnership, unless I say so.",
            "legal.dis.results.title": "No guaranteed results",
            "legal.dis.results.p1": "Design is only one part of a product’s success. I don’t promise specific sales, conversion, traffic or rankings.",
            "legal.dis.advice.title": "Not legal advice",
            "legal.dis.advice.p1": "The documents on this page describe how I work. They aren’t legal, financial or other professional advice.",
            "legal.dis.links.title": "External links",
            "legal.dis.links.p1": "Links to LinkedIn, Instagram, Telegram and other services lead to third-party websites. I’m not responsible for their content or privacy practices.",
            "legal.dis.availability.title": "Website availability",
            "legal.dis.availability.p1": "The website may be temporarily unavailable because of hosting, blackouts or martial law. I can change or remove any part of it without notice.",
            "legal.dis.liability.title": "Limitation of liability",
            "legal.dis.liability.p1": "As far as the law allows, I’m not liable for losses from using the website or relying on its content. This doesn’t limit your mandatory consumer rights. Work with clients follows the Terms of Service.",
            "legal.dis.changes.title": "Changes",
            "legal.dis.changes.p1": "I may update this page; the date at the top shows the current version.",
            "legal.dis.contact.title": "Contact",
            "legal.dis.contact.text": "Found a mistake or have a question — write to me:",
            "legal.dmca.intro": "Everything on this website is my work, unless I say otherwise. Here’s what you can do with it, and how to tell me if you think something here infringes your rights.",
            "legal.dmca.ownership.title": "What belongs to me",
            "legal.dmca.ownership.p1": "Designs, illustrations, characters, texts and code on this website are protected by copyright. Third-party materials belong to their owners.",
            "legal.dmca.use.title": "What you can and can’t do",
            "legal.dmca.use.p1": "You can view the website, share links and quote small parts with credit — my name and a link.",
            "legal.dmca.use.p2": "Without my written permission, you can’t copy, change, sell or pass off my work as your own, use it commercially, or use it to train AI models.",
            "legal.dmca.clients.title": "Client projects",
            "legal.dmca.clients.p1": "Rights to client work follow the Terms of Service and the contract. I keep authorship and the right to show the project.",
            "legal.dmca.report.title": "If you think I’ve infringed your rights",
            "legal.dmca.report.intro": "Email me with the subject “Copyright / DMCA” and include:",
            "legal.dmca.report.i1": "your full name and contact details",
            "legal.dmca.report.i2": "the work you own",
            "legal.dmca.report.i3": "a link to the material on my website",
            "legal.dmca.report.i4": "a statement that you’re the owner or act on their behalf",
            "legal.dmca.report.i5": "a statement that the information is accurate, and your signature",
            "legal.dmca.response.title": "What I’ll do",
            "legal.dmca.response.p1": "I’ll review the notice, may hide the material while I check, and usually reply within 14 days.",
            "legal.dmca.response.p2": "Incomplete notices may be rejected. Knowingly false ones may lead to legal liability.",
            "legal.dmca.counter.title": "If your material was removed",
            "legal.dmca.counter.p1": "Send me a counter-notice: your name and contacts, what was removed and where it was, and why you think it was a mistake.",
            "legal.dmca.counter.p2": "I’ll forward it to the person who complained and may restore the material in 10–14 business days, unless they go to court.",
            "legal.dmca.repeat.title": "Repeat infringement",
            "legal.dmca.repeat.p1": "If someone infringes repeatedly, I may restrict their access or end our cooperation.",
            "legal.dmca.changes.title": "Changes",
            "legal.dmca.changes.p1": "I may update this policy; the date at the top shows the current version.",
            "legal.dmca.contact.title": "Contact",
            "legal.dmca.contact.text": "Send notices and counter-notices to my email with the subject “Copyright / DMCA”:",
            "legal.updated": "Last updated: December 14, 2026",

            "legal.tos.toc": "Terms of Service sections",
            "legal.tos.title": "Terms of Service",

            "legal.dis.toc": "Disclaimer sections",
            "legal.dis.title": "Disclaimer",

            "legal.dmca.toc": "Copyright / DMCA Policy sections",
            "legal.dmca.title": "Copyright / DMCA Policy",

            "portfolio.tabs": "Portfolio categories",
            "portfolio.pagination": "Portfolio pages",
            "portfolio.pagination.previous": "Previous page",
            "portfolio.pagination.next": "Next page",
            "portfolio.description": "Here you will find a collection of my projects — including desktop websites, mobile versions, apps, and software — presented as a portfolio with detailed descriptions and explanations.",
            "portfolio.all": "All",
            "portfolio.commercial": "Commercial",
            "portfolio.studies": "Studies & Volunteer",
            "portfolio.filter": "Filter by project type",
            "portfolio.types": "Project types",
            "portfolio.type.uiux": "UI/UX & Product design",
            "portfolio.type.graphic": "Graphic Design",
            "portfolio.type.illustration": "Illustration",
            "portfolio.type.motion": "Motion Design",
            "portfolio.designType.label": "Design type",
            "portfolio.designType.options": "Design types",
            "portfolio.designType.landingPage": "Landing Page",
            "portfolio.designType.uiux": "UI/UX",
            "portfolio.designType.product": "Product Design",
            "portfolio.designType.print": "Print Production",
            "portfolio.designType.branding": "Branding",
            "portfolio.designType.digital": "Digital Design",
            "portfolio.designType.illustration": "Illustration",
            "portfolio.industryFilters": "Filter cases by industry",
            "portfolio.industry.fintech": "FinTech",
            "portfolio.industry.ecommerce": "E-Commerce",
            "portfolio.industry.realEstate": "Real Estate",
            "portfolio.industry.eventTech": "EventTech",
            "portfolio.industry.b2bB2c": "B2B/B2C",
            "portfolio.industry.banking": "Banking",
            "portfolio.industry.personal": "Personal",
            "portfolio.industry.food": "Food",
            "portfolio.caseFilters": "Filter cases by tags",
            "portfolio.tag.shipped": "Shipped (+AI)",
            "portfolio.tag.redesign": "Redesign",
            "portfolio.tag.interactive": "Interactive",
            "portfolio.tag.motion": "Motion",
            "portfolio.tag.raster": "Raster",
            "portfolio.tag.vector": "Vector",
            "portfolio.sort.label": "Sort projects",
            "portfolio.sort.relevant": "Relevant",
            "portfolio.sort.newOld": "New to Old",
            "portfolio.sort.oldNew": "Old to New",
            "portfolio.takeALook": "Take a Look",
            "portfolio.card.tags": "Project tags",
            "case.back": "Go Back",
            "case.next": "Next project",
            "case.prev": "Previous project",
            "case.shipped": "Shipped Website",
            "case.note": "*The website isn't currently available, it means it's still in progress.",
            "case.look": "You can take a look on project there",
            "case.urban.p1": "is a developer that sells and rents homes of every type. Buying a home is a big decision, and most developer sites bury people in endless listings. In this concept project I designed a landing page that makes the choice simple and turns visitors into booked consultations.",
            "case.urban.styleguide": "UI Styleguide",
            "case.urban.p2": "I studied what stops people from getting in touch and fixed it. “Book consultation” is on the first screen, filters find a home in a few clicks, and every card shows how many units are left. An FAQ about permits and documents removes the last doubts.",
            "case.urban.p3": "I chose brutalism because bold geometry and large type feel like architecture. The properties look solid and premium, and the brand stands out among similar developer sites. I aim for design that looks strong and brings real inquiries.",
            "case.urban.p4": "The project achieved high reach on LinkedIn and Pinterest, proving that combining clear UX with brutalism sparks strong audience interest.",
            "case.olena.title": "Olena Petrochenko",
            "case.olena.p1": "is a real website for a Senior UI/UX designer. Her clients are businesses choosing who to trust with their product, so the site had to prove her expertise in seconds and make the first contact easy.",
            "case.olena.p2": "I built the page around the client’s questions, with services in clear formats, projects and results in numbers, and an FAQ about timing, price and contracts. On desktop and mobile, the path to “Contact me” is just as simple.",
            "case.velox.p1": "is a study project for a fintech service that offers loans and ready-made credit products. People are cautious with money, so the site had to build trust in seconds and lead calmly to an application.",
            "case.velox.p2": "The landing explains credit rules up front, lets people pick an amount and see the payment schedule, and leads to one clear action, “Get a Loan”.",
            "case.velox.dash": "The dashboard shows total debt, the next payment and credit score at a glance. A calendar, charts and a payoff goal help people stay in control of their loans.",
            "case.velox.login": "Sign up and sign in share one screen with a simple switch. Errors appear right next to the field, so people fix them without guessing.",
            "case.velox.e404": "A broken link doesn’t break trust. The 404 page keeps the brand’s look, explains what happened and leads back with one button.",
            "case.film.desc": "A college project: a poster for a film from my own universe, “Snowy Mountains”. The task was to combine colour, type and geometry into a single composition.",
            "case.film.ch0": "“Snowy Mountains” is a story from my own universe, and here I imagined it as a film. The poster shows its main setting: a closed mountain territory with a bright sun rising behind the peak. Scroll inside the frame to see the whole project.",
            "case.film.ch1": "I made six variations with the same mountain and title, changing the colour of the type, the sun and the red flag. For the final version I chose the yellow sun: it stands out against the cold blue and matches the title.",
            "case.film.ch2": "A film poster lives on the street, so I placed it on a city kiosk, in a lightbox, and on wooden and brick walls. The large title and the contrast of yellow and blue help it stay noticeable in different surroundings.",
            "case.film.ch3": "Films often come with merch, so I moved the poster onto a tote bag and a hoodie. This way the story goes beyond the poster, and fans of the universe can take a part of it with them.",
            "case.film.ch4": "The palette comes from the mountains: sky blue, snow white, night navy and a sunny yellow accent. Heavy Franklin Gothic gives the title weight, Edwardian Script adds a decorative “M”, and Myriad Pro keeps the small text readable.",
            "case.myart.desc": "Poster design with my own hand-drawn art: original characters turned into posters in different styles, shown on mockups and Instagram layouts.",
            "case.myart.ch0": "In this project I combined the two things I love most: drawing and graphic design. I drew every artwork by hand, and all the characters are my own. Scroll inside the frame to see how they became posters.",
            "case.myart.ch1": "There are six posters, and each has its own style, colours and typefaces. Four are built around my characters Tenshi, Kashi, Fuyo and Lai Sheng, one around Fuyo’s town, and one tells about the city of Heiva.",
            "case.myart.ch2": "Tenshi is my favourite character, and this was the first poster in the series. Bright blue and white work together here, while a script typeface and star symbols support the calm, dreamy mood of the drawing.",
            "case.myart.ch3": "Fuyo walks through the city with a lantern in hand. I used 3D as a base for the steps and drew the rest by hand. A pixel typeface next to a decorative italic gives this full artwork its own character.",
            "case.myart.ch4": "Kashi is on a lake with the koi carp he adores. I often use this drawing, without the lettering, to show my illustration skills. On the poster I added light type on top, so the painting stays the main focus.",
            "case.myart.ch5": "This poster grew out of a college project about the city, where the task was to work with contrast and nuance. This is the contrasting version: Fuyo walks around the town, surrounded by bright colours.",
            "case.myart.ch6": "Lai Sheng is a monk, so the scene takes place in a Buddhist temple. I wanted to bring the feel of traditional painting into digital art and used my favourite mix of red, blue and yellow, softened with green.",
            "case.myart.ch7": "Heiva is a fictional city with four districts, where the main events of my characters’ stories take place. I took the nuance version of my college project and combined it with facts about the city, like a page from a guidebook.",
            "case.myart.ch8": "I also adapted the posters for Instagram and showed how they look as posts in the feed. The series works both in print and on a phone screen.",
            "case.myart.ch9": "Thanks for watching! I’m happy with the result and plan to make more posters with my drawings.",
            "case.stickers.desc": "A college project: first a concept and design for a character, then the same character recreated as a sticker pack.",
            "case.stickers.ch0": "The project has two parts: first I designed a character, then I turned him into a sticker pack. Scroll inside the frame to follow the way from the concept to the finished stickers.",
            "case.stickers.ch1": "The task was to create a unique, expressive character and then show his emotions, poses and personality in stickers. I took one of my own characters and reworked his design so that he relates to graphic design.",
            "case.stickers.ch2": "This is Fear, my main mascot. He fights creatures from the world of “artblock”, and his weapon is a giant mock-up knife, the tool designers use to work with packaging.",
            "case.stickers.ch3": "Printer cartridges are his ink and fill up with emotions in a fight: cyan is sadness, magenta is aggression, yellow is joy, and black comes from the creatures. His bag holds a tablet and a sketchbook.",
            "case.stickers.ch4": "I made ten stickers and added two of his knives as extra details on the sheet. Some have captions and some don’t, some are static and some dynamic, so the pack shows different sides of his character.",
            "case.stickers.ch5": "Short Ukrainian captions make the emotion clear at a glance: “Бісить!” (annoying), “Клас!” (cool) and “Ха-ха!”. Other stickers work without words, like the one where Fear throws a file into the bin.",
            "case.stickers.ch6": "Here Fear keeps calm, panics, meets a ghost and gets confused in front of a laptop. The white outline separates each sticker from the background, so it stays readable in a chat or in print.",
            "case.stickers.ch7": "The finished pack is shown on mockups as a printed sheet. I worked in Procreate, Photoshop and Illustrator. Thanks for watching!",
            "velox.play": "Play animation",
            "velox.pause": "Pause animation",
            "velox.hint": "Press Space or click the video to play or pause it",
            "portfolio.project.velox.description": "Velox is a website operating on a B2B/B2C basis to provide credit services and sell ready-made credit products.",
            "portfolio.project.cashmere.description": "A full-scale redesign of a premium clothing website. It required improved usability and the creation of a luxury brand feel.",
            "portfolio.project.olena.description": "Personal website for a Senior UI/UX Designer, offering design services, mentoring and consulting.",
            "portfolio.project.urbanlife.description": "This is my first UI/UX training project. Urbanlife is a company that sells and rents out various types of real estate.",

            "columns.title": "Columns",
            "columns.about": "About Me",
            "columns.contacts": "Contacts",
            "columns.experience": "Experience",
            "columns.education": "Education",
            "columns.skills": "Skills & Tools",

            "h.contacts": "Contacts",
            "h.experience": "Experience",
            "h.education": "Education",
            "h.skills": "Skills & tools",

            "contacts.copy": "Copy",
            "contacts.copied": "Copied",
            "contacts.failed": "Copy failed",
            "contacts.direct": "— for direct contact",

            "skills.ux": "UX thinking",
            "skills.strategy": "Strategic thinking",
            "skills.vibe": "Vibe coding",
            "skills.animation": "Animation",
            "skills.responsive": "Responsive design",

            "exp4.title": "Graphic Designer - Print House (Nov 2026 - Present)",
            "exp4.a": "Preparing layouts for print, designing custom print materials on request, and producing branded merchandise, from artwork setup to the finished item. I also take photos for clients and work in CorelDRAW.",
            "exp1.title": "Freelance - Brand Designer & Design Engineer (May 2026 - Present)",
            "exp1.a.name": "Garden Prostir",
            "exp1.a.text": "— end-to-end mobile website for an event agency, streamlining service discovery and boosting consultation bookings.",
            "exp1.b.name": "GD Cashmere",
            "exp1.b.text": "— desktop and mobile redesign for a premium clothing brand, elevating brand aesthetics and streamlining catalog navigation and checkout.",
            "exp2.title": "Junior UI/UX - Assistance for Senior UI/UX designer (Jan 2026 - Apr 2026)",
            "exp2.a.name": "Olena Petrochenko",
            "exp2.a.text": "— designed a high-converting website and mobile experience to establish a mentor’s personal brand.",
            "exp3.title": "Freelance - Digital 2D Illustrator / Concept Art (Dec 2023 - Jan 2025)",
            "exp3.a": "Creating character designs for commercial use — offered for sale on platforms such as VGen and DeviantArt — and producing custom illustrations for clients’ personal use.",

            "edu1.title": "\"Universum\" Professional College of Borys Grinchenko Kyiv Metropolitan University (2023–2027)",
            "edu1.a.name": "Graphic Design",
            "edu1.a.text": "— strong foundation in branding, market positioning, and business-driven visual communication. Deep expertise in typography, composition, color theory, print production, and physical material applications.",
            "edu2.title": "Art School (2014–2023)",
            "edu2.a": "I studied fine arts (drawing and painting), color theory, applied arts, and art history. In the applied arts course, we covered some of the material taught in graphic design (such as stylization, layout, and print production)."
        },
        uk: {
            "design.title": "Дизайн",
            "design.desc": "Привіт! Я Ангеліна, бренд-дизайнерка й дизайн-інженерка. Я не просто створюю інтерфейси, а оживляю їх кодом і веду цифрові продукти від ідеї до запуску.",
            "art.title": "Арт",
            "art.desc": "Привіт! Я Ангеліна, художниця, що спеціалізується на цифровій 2D-ілюстрації з авторськими персонажами. Також пишу історії про них.",
            "explore": "відкрити",
            "chip.order": "Замовити послугу",
            "chip.about": "Про мене",
            "chip.legal": "Правова інформація",
            "chip.uiux": "UI/UX-проєкти",
            "chip.products": "Продукти",
            "chip.cv": "Резюме",
            "chip.graphic": "Графічний дизайн",
            "chip.characters": "Персонажі",
            "chip.stories": "Історії",
            "chip.commission": "Прайс на комішки",
            "chip.gallery": "Арт-галерея",
            "chip.shop": "Магазин",
            "search.placeholder": "Пошук за ключовими словами...",
            "time.label": "Місцевий час (Київ):",
            "side.design": "Дизайн-сторона",
            "side.art": "Арт-сторона",

            "menu.about": "Про мене",
            "menu.order": "Замовити послугу",
            "menu.portfolio": "Портфоліо",
            "menu.products": "Продукти",
            "menu.legal": "Правова інформація",
            "menu.open": "Відкрити меню",
            "menu.close": "Закрити меню",
            "nav.home": "На головну",
            "nav.art": "Арт Сторінка",
            "nav.design": "Дизайн Сторінка",

            /* Меню Art Side */
            "artmenu.universe": "Про всесвіт",
            "artmenu.characters": "Персонажі",
            "artmenu.species": "Види",
            "artmenu.locations": "Локації",
            "artmenu.stories": "Додаткові історії",
            "artmenu.shop": "Магазин",
            "artmenu.gallery": "Галерея",
            "artmenu.about": "Про мене",
            "artmenu.legal": "Правова інформація",

            /* About Universe (art.html) */
            "universe.cta": "Хочете побачити повноцінні сюжетні ілюстрації? Переходьте до галереї.",
            "universe.p1": "Історія цього всесвіту розгортається навколо сліпої драконихи Ехо, чиє життя від початку було сповнене болю та знущань через її слабкість і незрячість. Нещасний випадок назавжди змінив її долю, перетворивши на демона, через що вона роками в неконтрольованому звіриному стані нищила місто й залишала по собі десятки жертв.",
            "universe.p2": "Коли свідомість повернулася, Ехо стала першим демоном, здатним на щире каяття й емпатію. Її залишили живою лише заради досліджень, проте люди не пробачили минулого. Навіть у людській подобі, яку вона приймає заради безпеки інших, Ехо залишається вигнанкою, яку всюди зустрічають з ворожістю та прагненням вбити.",
            "universe.p3": "Попри ненависть та важкий тягар провини, головною метою Ехо стає пошук власного сенсу життя, якого їй так бракувало все життя. Прагнучи душевного спокою й усвідомлюючи, що шлях до спокути буде довгим, вона несподівано знаходить нових знайомих та друзів, які допомагають їй крок за кроком наближатися до цієї цілі.",
            "universe.tabs": "Розділи всесвіту",
            "universe.empty": "Цей розділ ще в роботі.",
            "stories.filter": "Фільтр історій",
            "stories.full": "Повноцінні історії",
            "stories.drafts": "Начерки",
            "stories.empty": "Тут поки порожньо.",
            "character.species": "Вид",
            "character.sex.f": "Жінки",
            "character.sex.m": "Чоловіки",
            "character.sort": "Сортувати й фільтрувати персонажів",
            "character.sort.az": "Від А до Я",
            "character.sort.za": "Від Я до А",
            "character.sort.young": "Від молодших до старших",
            "character.sort.old": "Від старших до молодших",
            "character.birthday": "День народження",
            "character.type": "Тип особистості",
            "character.height": "Зріст",

            /* Галерея (gallery.html) */
            "gallery.description": "Тут зібрані мої арти та скетчі за всі роки, а також арти від аудиторії з кредитами авторів.",
            "gallery.youtube": "Цікаво, як я малюю? Спідпейнти чекають на",
            "gallery.order": "Замовити комішен",
            "gallery.tabs": "Розділи галереї",
            "gallery.tab.mine": "Арти з ОС",
            "gallery.tab.refs": "Референси",
            "gallery.tab.commissions": "Комішени",
            "gallery.tags": "Фільтр за кадром і фоном",
            "gallery.tab.audience": "Від аудиторії",
            "gallery.kind.label": "Тип",
            "gallery.kind.all": "Усі типи",
            "gallery.kind.art": "Фул рендер",
            "gallery.kind.sketch": "Скетч",
            "gallery.kind.trad": "Традиційний",
            "gallery.kind.location": "Локація",
            "gallery.kind.audience": "Від аудиторії",
            "gallery.kind.request": "Реквест",
            "gallery.kind.ref": "Реф",
            "gallery.kind.refs": "Персонажі",
            "gallery.kind.concept": "Концепт локації",
            "gallery.year.all": "Усі роки",
            "gallery.year.label": "Рік",
            "gallery.sort": "Сортувати арти",
            "gallery.characters": "Фільтр за персонажем",
            "gallery.together": "Лише разом",
            "gallery.reset": "Скинути фільтри",
            "gallery.count.one": "робота",
            "gallery.count.few": "роботи",
            "gallery.count.many": "робіт",
            "gallery.by": "Арт:",
            "gallery.for": "Для",
            "gallery.collab": "Колаб із",
            "gallery.empty": "Тут поки порожньо. Спробуйте інший рік або розділ.",

            "settings.title": "Налаштування",
            "settings.cookies": "Кукі",
            "settings.font": "Дислексія",
            "settings.theme": "Світла / темна тема",

            "about.open": "Відкрита до роботи",
            "about.available": "Доступна: пн–пт (10:00 – 18:00)",
            "about.p1": "Привіт! Я Ангеліна, бренд-дизайнерка й дизайн-інженерка. Створюю бренди, які запам’ятовують, і проєктую сайти й застосунки, зрозумілі з першого погляду. Сайт сама ж і втілюю в коді, тож ви отримаєте не просто макет, а готову сторінку в інтернеті.",
            "about.p3": "Дизайн має працювати на ваш бізнес, а не просто гарно виглядати. Тому я починаю з питань: що ви пропонуєте, кому та який результат потрібен. Кольори й стиль будуть потім.",
            "about.p2": "У дизайні я з 2023 року. Ще роблю поліграфію, візуали для медіа та ілюстрації. За плечима диплом із графічного дизайну й 9 років художньої школи. Звідти й увага до кольору, композиції та деталей. Працюю з міжнародними клієнтами й командами.",

            "cta.cv": "Завантажте резюме та ознайомтеся з моїм досвідом",
            "cta.download": "Завантажити резюме",
            "cta.connect": "Давайте зв’яжемося та створимо продукт!",
            "cta.order": "Замовити послугу",
            "cta.projects": "Дізнайтеся більше про мої проєкти",

            "products.description": "Тут ви знайдете готові продукти — програми, застосунки тощо, — до розробки яких я долучалася або які створила повністю сама.",
            "products.apps": "Застосунки",
            "products.programs": "Програми",
            "products.empty.title": "Тут поки що нічого не створено",
            "products.empty.text": "Але ми можемо створити щось нове разом! Або я можу приєднатися до вашої команди й допомогти — мої контакти нижче.",
            "products.or": "або",
            "products.cta": "Дізнайтеся більше про мене",

            "order.intro": "Давайте створимо новий продукт або оновимо наявний! Я пропоную послуги з ілюстрації, UI/UX, продуктового та графічного дизайну. Мій досвід і ніші, в яких я працюю, наведено нижче. Мої роботи можна переглянути на сторінці «Портфоліо».",
            "order.services": "Послуги",
            "order.uiux.desc": "Я розробляю адаптивні вебсайти, застосунки та інтерфейси програмного забезпечення, які покращують взаємодію користувачів. Окрім дизайну, я вдосконалюю стратегії взаємодії, щоб підвищити ефективність продукту й принести вашому бізнесу більший прибуток.",
            "order.niches": "Працюю в нішах",
            "order.niche.personal": "Особисті проєкти",
            "order.can": "Що я можу зробити",
            "order.do.uiux": "UI/UX-дизайн (десктоп і моб.)",
            "order.do.product": "Продуктовий дизайн",
            "order.do.landing": "Лендінг",
            "order.do.program": "Програми",
            "order.do.ios": "iOS-застосунки",
            "order.do.android": "Android-застосунки",
            "order.do.redesign": "Редизайн",
            "order.uiux.anim": "Окрім статичних прототипів, я створюю інтерактивні UI-анімації, щоб продемонструвати концепції. Також будую сайти у Webflow і Framer або розробляю кастомні повноцінні сайти за таким процесом:",
            "order.uiux.team": "Якщо потрібна складніша розробка, у мене є команда, до якої я можу вас направити після завершення дизайну.",
            "order.graphic.desc": "Я створюю макети для друку — від візитівок до широкоформатних банерів, а також цікаві цифрові матеріали: дописи для соцмереж, Stories і прості авторські анімації.",
            "order.graphic.list.title": "Загалом я виконую такі роботи:",
            "order.graphic.polygraphy": "Виготовлення поліграфії",
            "order.graphic.digital": "Цифровий дизайн",
            "order.graphic.illustration": "Ілюстрація (векторна та растрова)",
            "order.graphic.redesign": "Редизайн",
            "order.graphic.brand": "Фірмовий стиль",
            "order.graphic.closing": "Я працюю з різними нішами, тож ви можете впевнено замовити в мене дизайн — чи то для медичного центру, чи для кав’ярні.",
            "order.illustration.desc": "Я створюю векторні та растрові ілюстрації на будь-яку тему — від шпалер і візерунків для паковання до наборів наліпок, книжкових ілюстрацій та принтів для одягу.",
            "order.illustration.tools": "Впевнено працюю у Photoshop, Illustrator, Figma та Procreate, готую ілюстрації до друку й створюю реалістичні мокапи готового виробу.",
            "order.why.title": "Чому для ваших завдань краще найняти дизайнера?",
            "order.why.text": "ШІ розвивається, але не може замінити людське критичне мислення й точність у деталях. Він не побудує інтуїтивний UX, не підготує матеріали до друку та виробництва і часто створює візуальний шум замість того, щоб виділити справді важливе. Нейромережа може згенерувати картинку, але лише фахівець-людина подбає, щоб клієнт не загубився, запамʼятав бренд і довіряв йому.",
            "order.form.title": "Контактна форма",
            "order.form.name": "Ім’я*",
            "order.form.email": "E-mail*",
            "order.form.phone": "+380 (__) ___ __ __",
            "order.form.task": "Опис завдання*",
            "order.form.contact": "Бажаний спосіб зв’язку*",
            "order.contact.email": "Пошта (e-mail)",
            "order.contact.telegram": "Telegram",
            "order.contact.discord": "Discord",
            "order.contact.whatsapp": "WhatsApp",
            "order.contact.instagram": "Instagram",
            "order.consent.before": "Я погоджуюся на обробку моїх",
            "order.consent.link": "персональних даних",
            "order.form.submit": "Надіслати форму",
            "order.form.or": "або напишіть мені напряму",
            "order.status.required": "Заповніть обов’язкові поля та погодьтеся на обробку персональних даних.",
            "order.status.email": "Введіть коректну адресу електронної пошти.",
            "order.status.phone": "Введіть номер телефону повністю або залиште поле порожнім.",
            "order.status.sent": "Дякую! Ваше повідомлення надіслано.",
            "order.status.mailto": "Поштова програма має відкрити лист, готовий до надсилання.",
            "order.status.failed": "Щось пішло не так. Спробуйте ще раз або напишіть мені напряму.",

            "price.title": "Прайс-лист",
            "price.note.lead": "*Вказані ціни є орієнтовними та відображають стартову вартість моїх послуг.",
            "price.note.rest": "Точний бюджет проєкту ми розрахуємо й узгодимо разом, коли обговоримо всі деталі та завдання.",
            "price.category": "Категорія прайс-листа",
            "price.col.service": "Послуга",
            "price.col.price": "Ціна",
            "price.col.details": "Деталі",
            "price.additional": "Додатково",
            "price.additional.note": "Додаткові пропозиції для демонстрації",
            "price.empty": "Ціни для цієї категорії буде додано найближчим часом.",
            "price.nda": "NDA / плата за конфіденційність: +40% до загальної вартості проєкту.",
            "price.nda.text": "За замовчуванням я залишаю за собою право показувати виконані роботи в портфоліо. Якщо вам потрібна сувора конфіденційність і заборона публікувати проєкт, застосовується надбавка 40% як компенсація втраченої маркетингової цінності.",
            "price.dev.note": "Якщо потрібна професійна розробка, після планування дизайну я можу звʼязати вас із командою професійних розробників.",
            "price.rev.title": "Правки",
            "price.rev.p1": "Базова вартість включає 3 раунди дрібних правок (заміна тексту чи фото, коригування деталей у межах затвердженого стилю).",
            "price.rev.p2": "Зміни загальної концепції, колірної гами чи структури, а також будь-яке суттєве перероблення концепції після затвердження етапу оплачуються додатково: 20% від загальної вартості замовлення за кожен новий раунд правок.",
            "price.rev.footnote": "*Один раунд — це єдиний зведений список усіх коментарів до поточної версії макета, а не кілька повідомлень поспіль.",
            "pay.title": "Спосіб оплати",
            "pay.p1": "Після того як ви затвердите ескіз або макет, потрібно внести 100% передоплату протягом 48 годин, щоб я могла одразу приступити до фінальної роботи. Якщо оплата затримується — нічого страшного: основний етап просто буде призупинено до її надходження.",
            "pay.banks": "Банки та сервіси, через які я приймаю оплату",
            "pay.p2": "Я приймаю оплату в доларах США, євро та українських гривнях за поточним офіційним курсом НБУ. Якщо проєкт тривалий час залишається неоплаченим, його буде просто скасовано.",
            "faq.title": "Часті запитання",
            "faq.q1": "Скільки триває розробка?",
            "faq.q2": "Що потрібно від мене для розробки?",
            "faq.q3": "Чи є співпраця з розробниками?",
            "faq.q5": "Як розпочати співпрацю?",
            "faq.q7": "За що може бути доплата?",
            "faq.a5": "Заповніть контактну форму на цій сторінці або напишіть мені напряму. Я відповідаю протягом 1–2 робочих днів, ми обговорюємо завдання, і я називаю ціну та строки. Потім готую ескіз на ваше затвердження.",
            "faq.a7": "Платні шрифти, стокові зображення та іконки, якщо їх немає в кошторисі, — я попереджу заздалегідь. Окремо оплачуються також робота поза узгодженим обсягом, індивідуальна розробка, пріоритетне виконання (+30%) та NDA (+40%).",
            "faq.a1": "Орієнтовний термін виконання — приблизно від 1 до 3–4 місяців, залежно від типу та обсягу вашого проєкту. Дедлайни обговорюються індивідуально.",
            "faq.a2": "Для старту проєкту, будь ласка, підготуйте візуальні референси та чітке уявлення про ваші цілі, щоб ми ефективно використали час. Залежно від завдання мені також можуть знадобитися медіафайли (фото/відео), готові тексти та документи. Усі деталі обговорюються індивідуально.",
            "faq.a3": "Якщо ваш проєкт потребує індивідуальної програмної розробки, я можу познайомити вас із перевіреною командою розробників. Вони реалізують проєкт за додаткову плату, а я забезпечу злагоджену передачу дизайну.",

            "cal.title": "Публічний календар",
            "cal.note.lead": "*Важлива примітка: навіть якщо мій календар виглядає повністю заповненим, сміливо пишіть мені напряму.",
            "cal.note.rest": "Якщо у вас невелике завдання (наприклад, логотип або кілька рекламних креативів), я можу взяти його в роботу й виконати в стислі терміни поза основною чергою.",
            "cal.prev": "Попередній місяць",
            "cal.next": "Наступний місяць",
            "cal.form": "Заповнити форму",
            "cal.legend.design": "Інтенсивність кольору показує рівень завантаженості: що він яскравіший, то більше завдань.",
            "cal.legend.illustration": "Синій колір означає проєкт за растровими ілюстраціями",
            "cal.legend.off": "Вихідні або відпустка. Робота над проєктами може тривати, але не в активному режимі. Нові заявки в цей період не приймаються.",
            "cal.note1": "Проєкт додається в календар після оплати, оскільки тоді починається робота.",
            "cal.note2": "Бронювання можна обговорити.",
            "cal.note3": "Відповідаю протягом 1–2 робочих днів.",
            "cal.note4": "За додаткові 30% від вартості проєкту я візьму ваш проєкт у пріоритет і виконаю швидше.",

            "collab.title": "Співпраця",
            "reviews.title": "Відгуки",
            "reviews.soon": "Відгуки зʼявляться пізніше...",

            "legal.title": "Правова інформація",
            "legal.tab.privacy": "Політика конфіденційності",
            "legal.tab.tos": "Умови використання",
            "legal.tab.disclaimer": "Застереження",
            "legal.tab.dmca": "Авторське право / Політика DMCA",
            "legal.sections": "Розділи",
            "legal.documents": "Правові документи",
            "legal.toc": "Розділи Політики конфіденційності",
            "legal.pp.intro": "Тут я пояснюю, які дані ви передаєте мені через цей сайт, навіщо вони мені, де зберігаються і як їх видалити.",
            "legal.pp.who.title": "Хто я",
            "legal.pp.who.p1": "Я Ангеліна Білан, бренд-дизайнерка й дизайн-інженерка з України. Я сама веду цей сайт і сама працюю з вашими даними.",
            "legal.pp.who.p2": "Я дотримуюся Закону України «Про захист персональних даних», а для відвідувачів з ЄС — GDPR.",
            "legal.pp.data.title": "Які дані я отримую",
            "legal.pp.data.intro": "Через форму замовлення:",
            "legal.pp.data.name": "ім’я та email",
            "legal.pp.data.phone": "номер телефону, якщо ви його вкажете",
            "legal.pp.data.contact": "зручний для вас спосіб зв’язку",
            "legal.pp.data.task": "опис вашого завдання",
            "legal.pp.data.p2": "Якщо ви пишете мені напряму або ми починаємо працювати, я також отримую те, що ви надсилаєте: повідомлення, файли, логотипи, тексти, фото.",
            "legal.pp.data.p3": "Будь ласка, не надсилайте через форму паролі, дані карток чи персональні дані інших людей.",
            "legal.pp.data.p4": "На сайті немає аналітики, реклами й cookie для відстеження. Браузер лише запам’ятовує обрану мову, тему та шрифт, а ще речення, які ви позначили, і сторінку, на якій зупинилися в біографії персонажа — це лишається на вашому пристрої.",
            "legal.pp.purpose.title": "Навіщо мені ці дані",
            "legal.pp.purpose.reply": "щоб відповісти на запит і обговорити проєкт",
            "legal.pp.purpose.offer": "щоб підготувати кошторис і договір",
            "legal.pp.purpose.work": "щоб виконати роботу, передати файли й прийняти оплату",
            "legal.pp.purpose.p1": "Я не роблю розсилок і реклами та ніколи не продаю ваші дані.",
            "legal.pp.basis.title": "Правові підстави",
            "legal.pp.basis.p1": "Я обробляю дані на підставі вашої згоди (галочка у формі), для підготовки й виконання договору, а також коли цього вимагає закон — наприклад, для обліку оплат.",
            "legal.pp.sharing.title": "Хто ще має доступ",
            "legal.pp.sharing.intro": "Лише сервіси, без яких не працює сайт і наша співпраця:",
            "legal.pp.sharing.github": "GitHub Pages — хостинг сайту, може фіксувати вашу IP-адресу",
            "legal.pp.sharing.formsubmit": "FormSubmit — доставляє форму мені на пошту",
            "legal.pp.sharing.gmail": "Gmail — куди приходять ваші листи",
            "legal.pp.sharing.messengers": "месенджер, який ви оберете: Telegram, Discord, WhatsApp чи Instagram",
            "legal.pp.sharing.payments": "Payoneer, PayPal, Monobank чи Privat24 — лише коли ви платите",
            "legal.pp.sharing.fonts": "Google Fonts — лише якщо ви вмикаєте налаштування «Дислексія»",
            "legal.pp.sharing.p1": "Частина з них працює за межами України та ЄС, здебільшого у США, і обробляє дані за власними політиками конфіденційності.",
            "legal.pp.retention.title": "Скільки я зберігаю дані",
            "legal.pp.retention.noproject": "запит, який не став проєктом, — до 6 місяців",
            "legal.pp.retention.project": "листування та файли проєкту — на час проєкту і 3 роки після",
            "legal.pp.retention.withdraw": "якщо ви відкличете згоду — видалю дані протягом 30 днів",
            "legal.pp.retention.p1": "Записи про оплати зберігаю стільки, скільки вимагає податкове законодавство.",
            "legal.pp.rights.title": "Ваші права",
            "legal.pp.rights.intro": "Ви будь-коли можете попросити мене:",
            "legal.pp.rights.access": "розповісти, які дані в мене є, і надіслати їх копію",
            "legal.pp.rights.fix": "виправити їх",
            "legal.pp.rights.delete": "видалити їх",
            "legal.pp.rights.limit": "припинити або обмежити їх використання",
            "legal.pp.rights.move": "передати їх вам або іншому сервісу",
            "legal.pp.rights.consent": "відкликати вашу згоду",
            "legal.pp.rights.p1": "Просто напишіть мені — відповім протягом 30 днів, зазвичай набагато швидше.",
            "legal.pp.rights.p2": "Ви також можете поскаржитися Уповноваженому Верховної Ради з прав людини або, якщо ви в ЄС, — до місцевого органу із захисту даних.",
            "legal.pp.materials.title": "Ваші матеріали і моє портфоліо",
            "legal.pp.materials.p1": "Файли, які ви надсилаєте, я використовую лише для вашого проєкту.",
            "legal.pp.materials.p2": "Готову роботу я можу показати в портфоліо, як описано в Умовах використання. Перед цим я приховую персональні дані й конфіденційну інформацію.",
            "legal.pp.materials.p3": "Ваше особисте ім’я чи позначку в соцмережах додам лише з вашої згоди.",
            "legal.pp.security.title": "Захист",
            "legal.pp.security.p1": "Сайт працює через HTTPS. Заявки надходять лише мені на пошту, і доступ до неї та файлів проєктів маю тільки я.",
            "legal.pp.changes.title": "Зміни",
            "legal.pp.changes.p1": "Коли я оновлюю політику, змінюю дату вгорі. Заявки, які ви вже надіслали, лишаються за тією редакцією, що діяла тоді.",
            "legal.pp.contact.title": "Контакти",
            "legal.pp.contact.text": "Питання про ваші дані чи запит на видалення — напишіть мені на пошту або в Telegram:",
            "legal.tos.intro.p1": "Тут я описую, як працюю з клієнтами: замовлення, оплата, правки й права на дизайн.",
            "legal.tos.intro.p2": "Надсилаючи замовлення, ви погоджуєтеся з цими умовами. Якщо ми підписуємо договір, пріоритет має договір.",
            "legal.tos.general.title": "Як починається замовлення",
            "legal.tos.general.p1": "Ви надсилаєте заявку через форму або в месенджер. Ми обговорюємо завдання, я називаю ціну й строки.",
            "legal.tos.general.p2": "Обсяг ми фіксуємо в брифі або кошторисі: сторінки, екрани, формати. Після затвердження скетчу я надсилаю договір на електронний підпис.",
            "legal.tos.general.p3": "Усе, що виходить за межі узгодженого обсягу, — додаткова робота, вона оцінюється окремо.",
            "legal.tos.payment.title": "Ціна та оплата",
            "legal.tos.payment.p1": "Ціни на сторінці замовлення — стартові. Точний бюджет ми узгоджуємо після обговорення деталей.",
            "legal.tos.payment.p2": "Після затвердження скетчу чи макета оплата 100% — протягом 48 годин. Якщо оплата затримується, основний етап чекає на неї.",
            "legal.tos.payment.p3": "Я приймаю оплату через Payoneer, PayPal, Monobank і Privat24 у доларах, євро або гривнях за офіційним курсом НБУ.",
            "legal.tos.payment.p4": "Потрібно швидше? Пріоритет — +30% до вартості проєкту.",
            "legal.tos.payment.p5": "Якщо проєкт довго лишається неоплаченим, я його скасовую.",
            "legal.tos.timelines.title": "Строки",
            "legal.tos.timelines.p1": "Проєкт зазвичай триває від 1 до 3–4 місяців, залежно від обсягу. Строки ми узгоджуємо індивідуально.",
            "legal.tos.timelines.p2": "Я відповідаю протягом 1–2 робочих днів. Якщо матеріали чи відгук від вас затримуються, строки зсуваються на той самий час.",
            "legal.tos.revisions.title": "Правки",
            "legal.tos.revisions.p1": "У ціну входять 3 раунди дрібних правок — заміна тексту чи фото, доопрацювання деталей у межах обраного стилю.",
            "legal.tos.revisions.p2": "Один раунд — це один зведений список коментарів до поточної версії, а не кілька окремих повідомлень.",
            "legal.tos.revisions.p3": "Зміна концепції, кольорів чи структури після затвердження етапу — +20% від вартості замовлення за кожен новий раунд.",
            "legal.tos.acceptance.title": "Передача роботи",
            "legal.tos.acceptance.p1": "Результат я передаю в узгодженому форматі: посилання на Figma, експортовані файли чи PDF.",
            "legal.tos.acceptance.p2": "Якщо протягом 5 робочих днів ви не надіслали обґрунтованих зауважень, робота вважається прийнятою. Зміни після цього — нова робота.",
            "legal.tos.copyright.title": "Авторство",
            "legal.tos.copyright.p1": "Я завжди лишаюся авторкою дизайну. Авторство не передається.",
            "legal.tos.copyright.p2": "Вихідні файли Figma й невикористані чернетки лишаються в мене, якщо ми письмово не домовилися інакше. Загальні методи й неунікальні елементи, не прив’язані до вашого бренду, я можу використовувати знову.",
            "legal.tos.license.title": "Ваше право на результат",
            "legal.tos.license.p1": "Після повної оплати ви можете використовувати фінальний дизайн для свого проєкту, продукту чи бізнесу.",
            "legal.tos.license.p2": "Перепродавати його, передавати іншим чи використовувати в інших проєктах без моєї письмової згоди не можна. Виключні права або вихідні файли — за окремою угодою й доплатою.",
            "legal.tos.license.p3": "До повної оплати чернетки й прев’ю не можна використовувати чи публікувати.",
            "legal.tos.portfolio.title": "Портфоліо та NDA",
            "legal.tos.portfolio.p1": "Готовий проєкт я можу показати в портфоліо — на цьому сайті, Behance, LinkedIn, Instagram і в презентаціях — разом із назвою компанії та проєкту. Конфіденційну інформацію й персональні дані я приховую.",
            "legal.tos.portfolio.p2": "Якщо вам потрібна повна конфіденційність, скажіть до початку роботи. NDA — це +40% до вартості проєкту: компенсація за роботу, яку я не зможу показати новим клієнтам.",
            "legal.tos.portfolio.p3": "Якщо ви просите про це вже під час роботи, я можу погодитися або відмовити, а суму обговорюємо окремо. Без письмової домовленості й оплати моє право показувати проєкт зберігається.",
            "legal.tos.materials.title": "Ваші матеріали",
            "legal.tos.materials.p1": "Ви підтверджуєте, що маєте права на все, що надсилаєте: логотипи, тексти, фото, шрифти. Претензії третіх осіб щодо них — ваша відповідальність.",
            "legal.tos.materials.p2": "Платні ліцензії на шрифти, стокові зображення чи іконки купуєте ви, якщо їх немає в кошторисі. Я попереджу заздалегідь.",
            "legal.tos.cancellation.title": "Скасування",
            "legal.tos.cancellation.p1": "Будь ласка, ухвалюйте рішення зважено: після затвердження скетчу чи макета ви сплачуєте повну вартість замовлення наперед — оплату частинами я не приймаю. Ця передоплата не повертається. Скасувати замовлення можна будь-коли, написавши мені, але сплачені кошти не повертаються.",
            "legal.tos.cancellation.p2": "Я можу припинити роботу, якщо ви не платите чи не відповідаєте понад 14 днів. Незавершену чи неоплачену роботу використовувати не можна.",
            "legal.tos.liability.title": "Відповідальність",
            "legal.tos.liability.p1": "Я відповідаю за якість згідно з брифом і затвердженими макетами. Бізнес-результатів — продажів, конверсії, трафіку — гарантувати не можу: вони залежать не лише від дизайну.",
            "legal.tos.liability.p2": "Я не відповідаю за зміни, внесені іншими, і за те, як дизайн реалізують інші розробники. Моя відповідальність обмежена сумою, яку ви сплатили за замовлення.",
            "legal.tos.liability.p3": "Ніхто з нас не відповідає за затримки через воєнний стан, блекаути, відсутність інтернету чи інший форс-мажор.",
            "legal.tos.disputes.title": "Спори",
            "legal.tos.disputes.p1": "Спершу ми домовляємося. На письмову претензію я відповідаю протягом 14 днів. Якщо не дійшли згоди, діє право України — без обмеження ваших обов’язкових прав споживача у вашій країні.",
            "legal.tos.changes.title": "Зміни",
            "legal.tos.changes.p1": "Коли я оновлюю умови, змінюю дату вгорі. Уже узгоджені замовлення лишаються за попередніми умовами.",
            "legal.tos.contact.title": "Контакти",
            "legal.tos.contact.text": "Питання щодо замовлення чи цих умов — напишіть мені:",
            "legal.dis.intro": "Цей сайт показує мої роботи й послуги. Ось що варто знати, коли ви його читаєте.",
            "legal.dis.general.title": "Про інформацію",
            "legal.dis.general.p1": "Я стежу, щоб інформація була точною, але щось може застаріти чи містити помилку. Якщо помітите — напишіть мені.",
            "legal.dis.general.p2": "Ціни на сайті — орієнтовні й стартові, це не публічна оферта. Остаточну ціну ми узгоджуємо індивідуально.",
            "legal.dis.portfolio.title": "Портфоліо",
            "legal.dis.portfolio.p1": "Частина проєктів — навчальні, концептуальні чи волонтерські, я їх так і позначаю. Результати й строки минулих проєктів — не обіцянка для вашого.",
            "legal.dis.portfolio.p2": "Назви й логотипи третіх сторін належать їхнім власникам. Їхня поява не означає партнерства, якщо я цього не вказую.",
            "legal.dis.results.title": "Без гарантій результату",
            "legal.dis.results.p1": "Дизайн — лише одна зі складових успіху продукту. Я не обіцяю конкретних продажів, конверсії, трафіку чи позицій у пошуку.",
            "legal.dis.advice.title": "Не юридична консультація",
            "legal.dis.advice.p1": "Документи на цій сторінці описують, як я працюю. Це не юридична, фінансова чи інша професійна консультація.",
            "legal.dis.links.title": "Зовнішні посилання",
            "legal.dis.links.p1": "Посилання на LinkedIn, Instagram, Telegram та інші сервіси ведуть на сторонні сайти. За їхній вміст і роботу з даними я не відповідаю.",
            "legal.dis.availability.title": "Робота сайту",
            "legal.dis.availability.p1": "Сайт може тимчасово не працювати через хостинг, блекаути чи воєнний стан. Будь-яку його частину я можу змінити або прибрати без попередження.",
            "legal.dis.liability.title": "Обмеження відповідальності",
            "legal.dis.liability.p1": "Наскільки дозволяє закон, я не відповідаю за збитки від використання сайту чи його вмісту. Це не обмежує ваших обов’язкових прав споживача. Співпраця з клієнтами регулюється Умовами використання.",
            "legal.dis.changes.title": "Зміни",
            "legal.dis.changes.p1": "Я можу оновлювати цей текст; дата вгорі показує актуальну редакцію.",
            "legal.dis.contact.title": "Контакти",
            "legal.dis.contact.text": "Помітили помилку чи маєте питання — напишіть мені:",
            "legal.dmca.intro": "Усе на цьому сайті — моя робота, якщо не вказано інше. Ось що з нею можна робити і як повідомити мене, якщо вважаєте, що тут порушено ваші права.",
            "legal.dmca.ownership.title": "Що належить мені",
            "legal.dmca.ownership.p1": "Дизайни, ілюстрації, персонажі, тексти й код на сайті захищені авторським правом. Матеріали третіх сторін належать їхнім власникам.",
            "legal.dmca.use.title": "Що можна і що не можна",
            "legal.dmca.use.p1": "Можна переглядати сайт, ділитися посиланнями й цитувати невеликі частини із зазначенням авторства — мого імені та посилання.",
            "legal.dmca.use.p2": "Без моєї письмової згоди не можна копіювати, змінювати, продавати чи видавати мої роботи за свої, використовувати їх комерційно або для навчання моделей ШІ.",
            "legal.dmca.clients.title": "Клієнтські проєкти",
            "legal.dmca.clients.p1": "Права на клієнтські роботи визначають Умови використання й договір. Авторство та право показувати проєкт лишаються за мною.",
            "legal.dmca.report.title": "Якщо вважаєте, що я порушила ваші права",
            "legal.dmca.report.intro": "Напишіть мені на пошту з темою «Copyright / DMCA» і вкажіть:",
            "legal.dmca.report.i1": "ваше ім’я та контакти",
            "legal.dmca.report.i2": "вашу роботу, про яку йдеться",
            "legal.dmca.report.i3": "посилання на матеріал на моєму сайті",
            "legal.dmca.report.i4": "підтвердження, що ви власник або дієте від його імені",
            "legal.dmca.report.i5": "заяву, що інформація правдива, і ваш підпис",
            "legal.dmca.response.title": "Що я зроблю",
            "legal.dmca.response.p1": "Я розгляну звернення, можу приховати матеріал на час перевірки й зазвичай відповідаю протягом 14 днів.",
            "legal.dmca.response.p2": "Неповні звернення можу відхилити. За свідомо неправдиві може настати юридична відповідальність.",
            "legal.dmca.counter.title": "Якщо ваш матеріал видалили",
            "legal.dmca.counter.p1": "Надішліть мені заперечення: ваше ім’я та контакти, що саме видалено й де воно було, і чому ви вважаєте це помилкою.",
            "legal.dmca.counter.p2": "Я передам його тому, хто скаржився, і можу повернути матеріал через 10–14 робочих днів, якщо він не звернеться до суду.",
            "legal.dmca.repeat.title": "Повторні порушення",
            "legal.dmca.repeat.p1": "Якщо хтось порушує права повторно, я можу обмежити йому доступ або припинити співпрацю.",
            "legal.dmca.changes.title": "Зміни",
            "legal.dmca.changes.p1": "Я можу оновлювати цю політику; дата вгорі показує актуальну редакцію.",
            "legal.dmca.contact.title": "Контакти",
            "legal.dmca.contact.text": "Звернення й заперечення надсилайте на пошту з темою «Copyright / DMCA»:",
            "legal.updated": "Редакція від 14 грудня 2026 року",

            "legal.tos.toc": "Розділи Умов використання",
            "legal.tos.title": "Умови використання",

            "legal.dis.toc": "Розділи Застереження",
            "legal.dis.title": "Застереження",

            "legal.dmca.toc": "Розділи Політики авторського права / DMCA",
            "legal.dmca.title": "Авторське право / Політика DMCA",

            "portfolio.tabs": "Категорії портфоліо",
            "portfolio.pagination": "Сторінки портфоліо",
            "portfolio.pagination.previous": "Попередня сторінка",
            "portfolio.pagination.next": "Наступна сторінка",
            "portfolio.description": "Тут ви знайдете добірку моїх проєктів — десктопні вебсайти, мобільні версії, застосунки та програмне забезпечення, зібрані в портфоліо з детальними описами й поясненнями.",
            "portfolio.all": "Усі",
            "portfolio.commercial": "Комерційні",
            "portfolio.studies": "Навчання та волонтерство",
            "portfolio.filter": "Фільтрувати за типом проєкту",
            "portfolio.types": "Типи проєктів",
            "portfolio.type.uiux": "UI/UX та продуктовий дизайн",
            "portfolio.type.graphic": "Графічний дизайн",
            "portfolio.type.illustration": "Ілюстрація",
            "portfolio.type.motion": "Моушн-дизайн",
            "portfolio.designType.label": "Тип дизайну",
            "portfolio.designType.options": "Типи дизайну",
            "portfolio.designType.landingPage": "Лендінг",
            "portfolio.designType.uiux": "UI/UX",
            "portfolio.designType.product": "Продуктовий дизайн",
            "portfolio.designType.print": "Поліграфія",
            "portfolio.designType.branding": "Брендинг",
            "portfolio.designType.digital": "Діджитал продукція",
            "portfolio.designType.illustration": "Ілюстрація",
            "portfolio.industryFilters": "Фільтрувати кейси за сферою",
            "portfolio.industry.fintech": "FinTech",
            "portfolio.industry.ecommerce": "E-Commerce",
            "portfolio.industry.realEstate": "Real Estate",
            "portfolio.industry.eventTech": "EventTech",
            "portfolio.industry.b2bB2c": "B2B/B2C",
            "portfolio.industry.banking": "Банкінг",
            "portfolio.industry.personal": "Персональні",
            "portfolio.industry.food": "Їжа",
            "portfolio.caseFilters": "Фільтрувати кейси за тегами",
            "portfolio.tag.shipped": "Shipped (+AI)",
            "portfolio.tag.redesign": "Редизайн",
            "portfolio.tag.interactive": "Інтерактив",
            "portfolio.tag.motion": "Моушн",
            "portfolio.tag.raster": "Растр",
            "portfolio.tag.vector": "Вектор",
            "portfolio.sort.label": "Сортувати проєкти",
            "portfolio.sort.relevant": "За релевантністю",
            "portfolio.sort.newOld": "Від нових до старих",
            "portfolio.sort.oldNew": "Від старих до нових",
            "portfolio.takeALook": "Переглянути",
            "portfolio.card.tags": "Теги проєкту",
            "case.back": "Назад",
            "case.next": "Наступний проєкт",
            "case.prev": "Попередній проєкт",
            "case.shipped": "Запущений сайт",
            "case.note": "*Якщо сайт зараз недоступний, це означає, що він ще в роботі.",
            "case.look": "Переглянути проєкт можна тут",
            "case.urban.p1": "— це забудовник, який продає та здає в оренду житло будь-якого типу. Купівля житла — велике рішення, а сайти забудовників часто топлять людину в нескінченних списках. У цьому концепт-проєкті я створила лендинг, який робить вибір простим і перетворює відвідувачів на записи на консультацію.",
            "case.urban.styleguide": "UI стайлгайд",
            "case.urban.p2": "Я з’ясувала, що заважає людям звернутися, і прибрала це. «Записатися на консультацію» тепер на першому екрані, фільтри знаходять житло за кілька кліків, а картки показують, скільки квартир лишилось. FAQ про дозволи й документи знімає останні сумніви.",
            "case.urban.p3": "Я обрала бруталізм, бо смілива геометрія та великий шрифт нагадують архітектуру. Об’єкти виглядають солідно й дорого, а бренд вирізняється серед схожих сайтів забудовників. Я роблю дизайн, який виглядає сильно і приносить реальні заявки.",
            "case.urban.p4": "Проєкт отримав високі охоплення в LinkedIn і Pinterest, довівши, що поєднання зрозумілого UX із бруталізмом викликає жвавий інтерес аудиторії.",
            "case.olena.title": "Олена Петроченко",
            "case.olena.p1": "— це справжній сайт Senior UI/UX дизайнерки. Її клієнти — бізнеси, які обирають, кому довірити свій продукт, тож сайт мав за секунди показати експертність і спростити перший контакт.",
            "case.olena.p2": "Я побудувала сторінку навколо питань клієнта. Тут є послуги з чіткими форматами, проєкти й результати в цифрах, FAQ про терміни, вартість і договір. На десктопі й телефоні шлях до «Зв’язатися зі мною» однаково простий.",
            "case.velox.p1": "— це навчальний проєкт фінтех-сервісу, що надає кредити й готові кредитні продукти. Із грошима люди обережні, тож сайт мав за секунди викликати довіру й спокійно доводити до заявки.",
            "case.velox.p2": "Лендинг одразу пояснює правила кредиту, дає обрати суму й побачити графік платежів і веде до однієї чіткої дії — «Get a Loan».",
            "case.velox.dash": "Дешборд одразу показує загальний борг, наступний платіж і кредитний рейтинг. Календар, графіки й ціль погашення допомагають тримати кредити під контролем.",
            "case.velox.login": "Реєстрація і вхід — на одному екрані з простим перемикачем. Помилки з’являються просто біля поля, тож їх легко виправити без здогадок.",
            "case.velox.e404": "Бите посилання не руйнує довіру. Сторінка 404 зберігає стиль бренду, пояснює, що сталося, і повертає назад однією кнопкою.",
            "case.film.desc": "Коледжанський проєкт: постер до фільму з моєї власної вселенної «Snowy Mountains». Завданням було поєднати колір, шрифт і геометрію в одній композиції.",
            "case.film.ch0": "«Snowy Mountains» — історія з моєї власної вселенної, яку я уявила як фільм. Постер показує головне місце подій: закриту гірську територію та яскраве сонце, що сходить за вершиною. Гортайте всередині фрейму, щоб побачити весь проєкт.",
            "case.film.ch1": "Я зробила шість варіантів з тією самою горою й назвою, змінюючи колір тексту, сонце та червоний прапор. Фінальним обрала варіант із жовтим сонцем: воно виділяється на холодному синьому й перегукується з назвою.",
            "case.film.ch2": "Кіноплакат живе на вулиці, тому я розмістила його на міському кіоску, в лайтбоксі, на дерев’яній і цегляній стінах. Велика назва та контраст жовтого й синього допомагають йому лишатися помітним у різному оточенні.",
            "case.film.ch3": "До фільмів часто випускають мерч, тому я перенесла постер на шопер і худі. Так історія виходить за межі плаката, а прихильники вселенної можуть узяти її частинку із собою.",
            "case.film.ch4": "Палітра взята з гір: небесний синій, сніжно-білий, нічний темно-синій і сонячний жовтий акцент. Важкий Franklin Gothic робить назву вагомою, Edwardian Script додає декоративну «M», а Myriad Pro зберігає дрібний текст читабельним.",
            "case.myart.desc": "Дизайн постерів із моїми власними малюнками: авторські персонажі стали постерами в різних стилях, показаними на мокапах і в макетах для Instagram.",
            "case.myart.ch0": "У цьому проєкті я поєднала дві речі, які люблю найбільше: малювання та графічний дизайн. Усі арти намальовані вручну, а персонажі — мої власні. Гортайте всередині фрейму, щоб побачити, як вони стали постерами.",
            "case.myart.ch1": "У серії шість постерів, і кожен має свій стиль, кольори та шрифти. Чотири побудовані навколо моїх персонажів Tenshi, Kashi, Fuyo та Lai Sheng, один — навколо містечка Fuyo, а ще один розповідає про місто Heiva.",
            "case.myart.ch2": "Tenshi — мій улюблений персонаж, і це перший постер серії. Тут поєднуються яскравий синій і білий, а рукописний шрифт і зірки підтримують спокійний, мрійливий настрій малюнка.",
            "case.myart.ch3": "Fuyo гуляє містом із ліхтарем у руках. Для сходів я взяла за основу 3D, решту намалювала вручну. Піксельний шрифт поруч із декоративним курсивом надає роботі власного характеру.",
            "case.myart.ch4": "Kashi на озері з коропами кої, яких він обожнює. Цей малюнок без тексту я часто показую як приклад своєї ілюстрації. На постері додала світлий шрифт зверху, щоб головним лишався сам арт.",
            "case.myart.ch5": "Цей постер виріс із коледжанського проєкту на тему міста, де треба було попрацювати з контрастом і нюансом. Це контрастний варіант: Fuyo гуляє містом серед яскравих кольорів.",
            "case.myart.ch6": "Lai Sheng — монах, тому дія відбувається в буддійському храмі. Я хотіла передати в діджиталі відчуття живопису й взяла улюблене поєднання червоного, синього та жовтого, розбавлене зеленим.",
            "case.myart.ch7": "Heiva — вигадане місто з чотирма районами, де відбуваються головні події історій моїх персонажів. Я взяла нюансний варіант коледжанського проєкту й поєднала його з фактами про місто, ніби це сторінка путівника.",
            "case.myart.ch8": "Також я адаптувала постери для Instagram і показала, як вони виглядають у стрічці. Серія працює і в друці, і на екрані телефона.",
            "case.myart.ch9": "Дякую за перегляд! Я задоволена результатом і планую робити ще більше постерів зі своїми малюнками.",
            "case.stickers.desc": "Коледжанський проєкт: спершу концепт і дизайн персонажа, а потім той самий персонаж у вигляді стікерпаку.",
            "case.stickers.ch0": "Проєкт складається з двох частин: спершу я розробила персонажа, а потім перетворила його на стікерпак. Гортайте всередині фрейму, щоб пройти шлях від концепту до готових стікерів.",
            "case.stickers.ch1": "Завданням було створити унікального, виразного персонажа, а потім показати його емоції, пози й характер у стікерах. Я взяла свого персонажа й пов’язала його з графічним дизайном.",
            "case.stickers.ch2": "Це Fear, мій головний маскот. Він б’ється зі створіннями зі світу «артблоку», а його зброя — величезний макетний ніж, яким дизайнери працюють із пакованням.",
            "case.stickers.ch3": "Картриджі — його чорнило, що в бою наповнюється емоціями: блакитний — смуток, пурпуровий — агресія, жовтий — радість, а чорний береться зі створінь. У сумці він носить планшет і скетчбук.",
            "case.stickers.ch4": "Я зробила десять стікерів і додала два його ножі як доповнення до композиції. Одні стікери з підписами, інші без, є статичні й динамічні, тож набір показує різні сторони його характеру.",
            "case.stickers.ch5": "Короткі українські підписи одразу передають емоцію: «Бісить!», «Клас!», «Ха-ха!». Інші стікери працюють без слів, наприклад той, де Fear викидає файл у смітник.",
            "case.stickers.ch6": "Тут Fear зберігає спокій, панікує, зустрічає привида й губиться перед ноутбуком. Біла обводка відділяє кожен стікер від тла, тож він добре читається і в чаті, і в друці.",
            "case.stickers.ch7": "Готовий набір показано на мокапах як надрукований аркуш. Працювала в Procreate, Photoshop та Illustrator. Дякую за перегляд!",
            "velox.play": "Запустити анімацію",
            "velox.pause": "Зупинити анімацію",
            "velox.hint": "Натисніть пробіл або один раз на відео, щоб запустити чи зупинити його",
            "portfolio.project.velox.description": "Сайт Velox працює за моделлю B2B/B2C, надаючи кредитні послуги та продаючи готові кредитні продукти.",
            "portfolio.project.cashmere.description": "Повний редизайн сайту преміального одягу. Потрібно було покращити зручність користування та передати відчуття розкішного бренду.",
            "portfolio.project.olena.description": "Персональний сайт старшої UI/UX дизайнерки з послугами дизайну, менторства та консультування.",
            "portfolio.project.urbanlife.description": "Мій перший навчальний UI/UX проєкт. Urbanlife — компанія, що продає та здає в оренду різні типи нерухомості.",

            "columns.title": "Розділи",
            "columns.about": "Про мене",
            "columns.contacts": "Контакти",
            "columns.experience": "Досвід",
            "columns.education": "Освіта",
            "columns.skills": "Навички та інструменти",

            "h.contacts": "Контакти",
            "h.experience": "Досвід",
            "h.education": "Освіта",
            "h.skills": "Навички та інструменти",

            "contacts.copy": "Копіювати",
            "contacts.copied": "Скопійовано",
            "contacts.failed": "Не вдалося",
            "contacts.direct": "— для прямого зв’язку",

            "skills.ux": "UX-мислення",
            "skills.strategy": "Стратегічне мислення",
            "skills.vibe": "Вайбкодинг",
            "skills.animation": "Анімація",
            "skills.responsive": "Адаптивність",

            "exp4.title": "Графічна дизайнерка — поліграфія (листопад 2026 — дотепер)",
            "exp4.a": "Підготовка макетів до друку, дизайн поліграфічної продукції на замовлення та виготовлення сувенірної продукції: від підготовки макета до готового виробу. Також роблю фото для клієнтів і працюю в CorelDRAW.",
            "exp1.title": "Фріланс — бренд-дизайнерка й дизайн-інженерка (травень 2026 — дотепер)",
            "exp1.a.name": "Garden Prostir",
            "exp1.a.text": "— мобільний вебсайт «під ключ» для івент-агенції, що спрощує пошук послуг і збільшує кількість записів на консультацію.",
            "exp1.b.name": "GD Cashmere",
            "exp1.b.text": "— редизайн десктопної та мобільної версій для преміального бренду одягу: підсилена естетика бренду, простіші навігація каталогом і оформлення замовлення.",
            "exp2.title": "Junior UI/UX — асистування Senior UI/UX дизайнеру (січень 2026 — квітень 2026)",
            "exp2.a.name": "Olena Petrochenko",
            "exp2.a.text": "— спроєктовано висококонверсійний вебсайт і мобільну версію для побудови особистого бренду наставниці.",
            "exp3.title": "Фріланс — Digital 2D ілюстраторка / Concept Art (грудень 2023 — січень 2025)",
            "exp3.a": "Створення дизайнів персонажів для комерційного використання (на продаж на платформах VGen і DeviantArt) та авторських ілюстрацій на замовлення для особистого використання клієнтів.",

            "edu1.title": "Фаховий коледж «Універсум» Київського столичного університету імені Бориса Грінченка (2023–2027)",
            "edu1.a.name": "Графічний дизайн",
            "edu1.a.text": "— міцна база з брендингу, ринкового позиціонування та візуальної комунікації, орієнтованої на бізнес. Глибока експертиза в типографіці, композиції, теорії кольору, друкованій продукції та роботі з фізичними матеріалами.",
            "edu2.title": "Художня школа (2014–2023)",
            "edu2.a": "Вивчала образотворче мистецтво (малюнок і живопис), теорію кольору, прикладне мистецтво та історію мистецтв. На курсі прикладного мистецтва ми проходили частину матеріалу з графічного дизайну (стилізація, верстка, підготовка до друку)."
        }
    };

    const STORAGE_KEY = "echoji07-lang";
    let lang = "en";

    function t(key) {
        const dict = I18N[lang] || I18N.en;
        return dict[key] !== undefined ? dict[key] : (I18N.en[key] || key);
    }

    /* ---------- Київський час ---------- */
    const TZ_CANDIDATES = ["Europe/Kyiv", "Europe/Kiev"];
    const formatters = {};

    function kyivFormatter(kind) {
        if (formatters[kind]) return formatters[kind];
        for (const tz of TZ_CANDIDATES) {
            try {
                const opts = kind === "offset"
                    ? { timeZone: tz, timeZoneName: "shortOffset" }
                    : kind === "weekday-en" || kind === "weekday-uk"
                        ? { timeZone: tz, weekday: "short" }
                        : kind === "en"
                            ? { timeZone: tz, hour: "numeric", minute: "2-digit", hour12: true }
                            : { timeZone: tz, hour: "2-digit", minute: "2-digit", hour12: false };
                const locale = kind === "uk"
                    ? "en-GB"
                    : kind === "weekday-uk"
                        ? "uk-UA"
                        : "en-US";
                formatters[kind] = new Intl.DateTimeFormat(locale, opts);
                return formatters[kind];
            } catch (e) { /* пробуємо наступну назву зони */ }
        }
        return null;
    }

    function updateClock() {
        const el = document.getElementById("kyiv-time");
        if (!el) return;
        const now = new Date();
        const fmt = kyivFormatter(lang === "uk" ? "uk" : "en");
        const weekdayFmt = kyivFormatter(lang === "uk" ? "weekday-uk" : "weekday-en");
        if (!fmt || !weekdayFmt) { el.textContent = ""; return; }

        // EN: "4:56PM" (без пробілу, як у макеті), UA: "16:56"
        let text = fmt.format(now).replace(/\s/g, "");
        if (lang === "uk") text = text.replace(/^24:/, "00:");
        const weekday = weekdayFmt.format(now).replace(/\.$/, "").toLocaleUpperCase(lang === "uk" ? "uk-UA" : "en-US");
        el.textContent = `${text} ${weekday}`;
        // Додаткові копії часу на сторінці (наприклад, у блоці календаря)
        document.querySelectorAll(".kyiv-time-copy").forEach(n => { n.textContent = el.textContent; });

        // Підказка при наведенні: поточне зміщення відносно UTC (допомагає іноземцям)
        const offFmt = kyivFormatter("offset");
        if (offFmt) {
            try {
                const part = offFmt.formatToParts(now).find(p => p.type === "timeZoneName");
                if (part) el.parentElement.title = "Kyiv: " + part.value.replace("GMT", "UTC");
            } catch (e) { /* підказка не критична */ }
        }
    }

    /* ---------- Застосування мови ---------- */
    function applyLang(next) {
        lang = I18N[next] ? next : "en";
        document.documentElement.lang = lang === "uk" ? "uk" : "en";

        document.querySelectorAll("[data-i18n]").forEach(el => {
            el.textContent = t(el.getAttribute("data-i18n"));
        });
        document.querySelectorAll("[data-i18n-placeholder]").forEach(el => {
            el.setAttribute("placeholder", t(el.getAttribute("data-i18n-placeholder")));
        });
        document.querySelectorAll("[data-i18n-aria]").forEach(el => {
            el.setAttribute("aria-label", t(el.getAttribute("data-i18n-aria")));
        });
        document.querySelectorAll("[data-i18n-title]").forEach(el => {
            el.setAttribute("title", t(el.getAttribute("data-i18n-title")));
        });

        document.querySelectorAll(".lang-btn").forEach(btn => {
            const active = btn.getAttribute("data-lang") === lang;
            btn.classList.toggle("is-active", active);
            btn.setAttribute("aria-pressed", active ? "true" : "false");
        });

        try { localStorage.setItem(STORAGE_KEY, lang); } catch (e) { /* приватний режим */ }
        updateClock();
        document.dispatchEvent(new CustomEvent("sitelanguagechange", { detail: { lang } }));
    }

    // Доступно для інших скриптів (наприклад, search.js)
    window.SiteI18n = { t, getLang: () => lang, setLang: applyLang };

    document.querySelectorAll(".lang-btn").forEach(btn => {
        btn.addEventListener("click", () => applyLang(btn.getAttribute("data-lang")));
    });

    let saved = null;
    try { saved = localStorage.getItem(STORAGE_KEY); } catch (e) { /* ігноруємо */ }
    applyLang(saved === "uk" ? "uk" : "en");

    updateClock();
    setInterval(updateClock, 5000);
})();

/* ==========================================================
   Плавне гортання коліщатком миші.
   Сторінка не стрибає на крок коліщатка, а м'яко «доїжджає» до потрібного місця.
   Не чіпає: тачпад (він і так плавний), телефони, Ctrl+коліщатко (масштаб),
   внутрішні блоки з власним гортанням (меню, списки) і режим «зменшити анімацію».
   Плавність задає EASE: менше число — плавніше й довше.
   ========================================================== */
(function () {
    "use strict";

    const EASE = 0.1;
    if (!document.body || !document.body.classList.contains("design-page")) return;
    if (!window.matchMedia("(pointer: fine)").matches) return;
    const reduced = window.matchMedia("(prefers-reduced-motion: reduce)");

    const root = document.scrollingElement || document.documentElement;
    let target = window.scrollY;
    let current = window.scrollY;
    let frame = 0;
    let last = 0;

    const maxScroll = () => root.scrollHeight - window.innerHeight;
    const jump = y => window.scrollTo({ top: y, behavior: "instant" });

    // Чи може внутрішній блок під курсором сам гортатися в цьому напрямку
    function innerScrollable(el, dy) {
        for (; el && el !== document.body && el !== root; el = el.parentElement) {
            if (el.scrollHeight <= el.clientHeight) continue;
            const oy = getComputedStyle(el).overflowY;
            if (oy !== "auto" && oy !== "scroll") continue;
            if (dy > 0 ? el.scrollTop + el.clientHeight < el.scrollHeight - 1 : el.scrollTop > 0) return true;
        }
        return false;
    }

    function stop() {
        cancelAnimationFrame(frame);
        frame = 0;
        target = current = window.scrollY;
    }

    function tick(now) {
        const dt = last ? Math.min(now - last, 50) : 16.7;
        last = now;
        const k = 1 - Math.pow(1 - EASE, dt / 16.7);   // однаково на 60 і 144 Гц
        current += (target - current) * k;
        if (Math.abs(target - current) < 0.5) {
            current = target;
            jump(current);
            frame = 0;
            return;
        }
        jump(current);
        frame = requestAnimationFrame(tick);
    }

    window.addEventListener("wheel", e => {
        if (reduced.matches || e.ctrlKey || e.defaultPrevented) return;
        if (Math.abs(e.deltaX) > Math.abs(e.deltaY)) return;

        let dy = e.deltaY;
        if (e.deltaMode === 1) dy *= 40;                        // рядки
        else if (e.deltaMode === 2) dy *= window.innerHeight;   // сторінки
        // Тачпад дає дрібні часті кроки — його лишаємо системним
        else if (Math.abs(dy) < 40) { if (frame) stop(); return; }

        if (innerScrollable(e.target, dy)) return;

        e.preventDefault();
        if (!frame) { current = window.scrollY; target = current; last = 0; }
        target = Math.max(0, Math.min(maxScroll(), target + dy));
        if (!frame) frame = requestAnimationFrame(tick);
    }, { passive: false });

    // Клавіатура, клік чи дотик зупиняють анімацію, щоб не сперечатися з ними
    ["keydown", "mousedown", "touchstart"].forEach(type => {
        window.addEventListener(type, () => { if (frame) stop(); }, { passive: true });
    });
    window.addEventListener("resize", () => { target = Math.min(target, maxScroll()); });
})();
