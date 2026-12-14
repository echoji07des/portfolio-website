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
            "design.desc": "Hi! I’m Anhelina, UI/UX designer that don’t just design interfaces — I bring them to life with code, creating digital products from idea to launch.",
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

            "settings.title": "Settings",
            "settings.cookies": "Cookies",
            "settings.font": "Accessible Font",
            "settings.theme": "Light / Dark theme",

            "about.open": "Open to work",
            "about.available": "Available: Mon-fri (10AM - 6PM)",
            "about.p1": "Hi! I’m Angelina, a UI/UX & Product Designer who turns ideas into user-friendly, profitable digital products. I design intuitive websites and iOS/Android apps, combining modern aesthetics with seamless usability gained under Senior Designer mentorship.",
            "about.p2": "Beyond digital interfaces, I create impactful graphic design, including branding, print, media, and custom illustrations. My Graphic Design degree and 9 years of art school bring a sharp sense of color, composition, and detail to every project. With B1–B2 English, I collaborate smoothly with international clients and global teams.",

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
            "order.mustRead": "*Must read!",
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
            "order.contact.slack": "Slack",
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
            "faq.q4": "Are we signing the contract?",
            "faq.a1": "The estimated turnaround time is roughly 1 to 3–4 months, depending on the type and scope of your project. Deadlines are discussed individually.",
            "faq.a2": "To kick off the project, please come with visual references and a clear idea of your goals so we use our time efficiently. Depending on the task, I may also need media files (photos/videos), ready-to-use copy, and documents. All details are discussed individually.",
            "faq.a3": "If your project requires custom software development, I can connect you with a trusted team of developers. They will build the project for an additional fee, and I will ensure a smooth design handoff.",
            "faq.a4": "Yes. Once the sketch (wireframe) is approved, I will send you a contract for electronic signature by both parties, outlining our mutual obligations as client and contractor.",

            "cal.title": "Public calendar",
            "cal.note.lead": "*Important note: Even if my calendar looks fully booked, feel free to message me directly.",
            "cal.note.rest": "If you have a small task (such as a logo or a few ad creatives), I can take it on and deliver it within a tight timeframe outside of my main queue.",
            "cal.prev": "Previous month",
            "cal.next": "Next month",
            "cal.form": "Fill out Form",
            "cal.legend.design": "The intensity of the red indicates the level of workload—the brighter the color, the more tasks there are.",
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
            "legal.intro.before": "This Privacy Policy defines the procedure for collecting, using, storing, and protecting the personal data of users of the website",
            "legal.intro.after": "(hereinafter referred to as the “Website”).",
            "legal.intro.agreement": "By using the Website, you confirm your agreement with the terms of this Privacy Policy.",
            "legal.general.title": "General Provisions",
            "legal.general.p1": "The Website Administration respects the right of users to privacy and the protection of personal data.",
            "legal.general.p2": "Personal data is processed in accordance with the Law of Ukraine “On Personal Data Protection”, the General Data Protection Regulation (GDPR – EU Regulation 2016/679) for users in the European Economic Area (EEA), and applicable US privacy laws, including the California Consumer Privacy Act (CCPA/CPRA), where applicable.",
            "legal.general.p3": "This Policy applies to all information that the Website may receive about the user while using the Website.",
            "legal.data.title": "What Personal Data We Collect",
            "legal.data.intro": "We may collect the following data:",
            "legal.data.name": "First and last name;",
            "legal.data.phone": "Phone number;",
            "legal.data.email": "Email address;",
            "legal.data.other": "Other data that the user voluntarily provides through feedback, registration, or service order forms.",
            "legal.data.technical": "Technical data may also be collected automatically:",
            "legal.data.ip": "IP address;",
            "legal.data.browser": "Browser and device type;",
            "legal.data.visits": "Data about visits to Website pages (analytics and interaction logs).",
            "legal.purpose.title": "Purpose of Collecting Personal Data",
            "legal.purpose.intro": "Personal data is used for the following purposes:",
            "legal.purpose.services": "Providing design and informational services (Legal basis: performance of a contract);",
            "legal.purpose.communication": "Communicating with the user, including consultations and responding to inquiries (Legal basis: legitimate interest or contract performance);",
            "legal.purpose.orders": "Processing and fulfilling orders (Legal basis: performance of a contract);",
            "legal.purpose.marketing": "Sending informational and marketing materials (Legal basis: explicit user consent);",
            "legal.purpose.improvement": "Improving the operation of the Website and the quality of services (Legal basis: legitimate interest);",
            "legal.purpose.compliance": "Complying with applicable legal requirements (Legal basis: legal obligation).",
            "legal.retention.title": "Data Retention",
            "legal.retention.text": "We retain your personal data only for as long as necessary to fulfill the purposes for which it was collected, including for the purposes of satisfying any legal, accounting, or reporting requirements.",
            "legal.protection.title": "Protection of Personal Data",
            "legal.protection.p1": "The Website Administration takes all necessary technical and organizational measures to protect personal data from unauthorized access, loss, destruction, or disclosure.",
            "legal.protection.p2": "Only authorized persons have access to personal data.",
            "legal.transfer.title": "Transfer of Personal Data to Third Parties",
            "legal.transfer.intro": "We do not sell your personal data. Users’ personal data is not transferred to third parties, except in the following cases:",
            "legal.transfer.consent": "With the user’s explicit consent;",
            "legal.transfer.providers": "When necessary to provide services, such as payment processors, hosting providers, analytics tools, and email marketing services;",
            "legal.transfer.law": "In cases provided for by applicable law.",
            "legal.transfer.international": "As we operate internationally, your data may be transferred to and processed in countries outside of your country of residence (including Ukraine, the EU, or the US). When transferring data from the EEA, we ensure appropriate safeguards are in place (such as Standard Contractual Clauses) to protect your information.",
            "legal.cookies.title": "Use of Cookies",
            "legal.cookies.intro": "The Website uses cookies for:",
            "legal.cookies.operation": "Proper operation of the Website (essential cookies);",
            "legal.cookies.analytics": "Analytics and improving the user experience;",
            "legal.cookies.marketing": "Marketing purposes.",
            "legal.cookies.eea": "For users in the EEA, non-essential cookies (such as analytics and marketing cookies) are used only after obtaining your explicit consent via our cookie banner. You can also change cookie settings in your browser or refuse to use them at any time.",
            "legal.rights.title": "User Rights (Including GDPR & US Privacy Rights)",
            "legal.rights.intro": "Depending on your location, you have the following rights regarding your personal data:",
            "legal.rights.access": "Right of Access: Request information about and a copy of the personal data we hold about you;",
            "legal.rights.rectification": "Right to Rectification: Demand the modification or correction of inaccurate personal data;",
            "legal.rights.erasure": "Right to Erasure (“Right to be Forgotten”): Request the deletion of your personal data under certain conditions;",
            "legal.rights.restrict": "Right to Restrict or Object to Processing: Object to the processing of your data for direct marketing or based on legitimate interests;",
            "legal.rights.portability": "Right to Data Portability: Request the transfer of your data to another organization or directly to you;",
            "legal.rights.withdraw": "Right to Withdraw Consent: Withdraw your consent to the processing of personal data at any time without affecting the lawfulness of processing prior to withdrawal;",
            "legal.rights.nondiscrimination": "Right to Non-Discrimination (US/California): We will not discriminate against you for exercising any of your privacy rights.",
            "legal.rights.exercise": "To exercise any of these rights, please contact the Website Administration using the contact details below. If you are located in the EEA, you also have the right to lodge a complaint with your local data protection supervisory authority.",
            "legal.changes.title": "Changes to the Privacy Policy",
            "legal.changes.p1": "The Website Administration has the right to make changes to this Privacy Policy to reflect updates to our practices or legal requirements.",
            "legal.changes.p2": "The current version of the Policy is always available on the Website. We encourage users to review this page periodically.",
            "legal.materials.title": "Use of User Materials",
            "legal.materials.p1": "Users may provide text materials, images, or other files through forms on the Website or during cooperation.",
            "legal.materials.p2": "By providing any content, the user agrees to the possibility of its use (in whole or in part) in the portfolio, on the Website, on social media, and in other materials for the purpose of demonstrating work results and promoting services.",
            "legal.materials.p3": "At the same time, the user’s personal data is not disclosed without their separate consent.",
            "legal.materials.p4": "With the user’s additional consent, their name may be mentioned or a tag may be made on social media.",
            "legal.materials.p5": "The user has the right to request the cessation of the use of the provided content at any time.",
            "legal.contact.title": "Contact Information",
            "legal.contact.text": "For all questions related to this Privacy Policy or to exercise your data protection rights, you can contact us at the following email address:",

            "legal.tos.toc": "Terms of Service sections",
            "legal.tos.title": "Terms of Service",
            "legal.tos.intro.p1": "These Terms of Service (hereinafter referred to as the “Terms”) define the conditions under which the Website Administrator (hereinafter referred to as the “Designer”) provides web design, UI/UX, and related services, and the conditions for using the design work created by the Designer.",
            "legal.tos.intro.p2": "By placing an order or using the Website, you (hereinafter referred to as the “Client”) confirm your agreement with these Terms.",
            "legal.tos.general.title": "General Provisions",
            "legal.tos.general.p1": "These Terms apply to all orders for the Designer’s services, including website and mobile app design, UI/UX and product design, redesign, graphic design, and prototyping.",
            "legal.tos.general.p2": "An order is considered accepted when the Client confirms the scope of work and the price in writing (by email, messenger, or order form) or makes the prepayment.",
            "legal.tos.general.p3": "If the Designer and the Client sign a separate agreement, its terms take priority over these Terms in case of any conflict.",
            "legal.tos.services.title": "Services and Orders",
            "legal.tos.services.p1": "The scope of work, deliverables, and deadlines are agreed before the work starts and are recorded in a brief, an estimate, or an agreement.",
            "legal.tos.services.p2": "Anything not included in the agreed scope (additional pages, screens, features, formats, or services) is considered additional work and is estimated and paid for separately.",
            "legal.tos.services.p3": "The Designer chooses the creative approach, design methods, and tools, taking the Client’s brief and goals into account.",
            "legal.tos.payment.title": "Prices and Payment",
            "legal.tos.payment.p1": "The price is agreed individually for each project and depends on its scope and complexity.",
            "legal.tos.payment.p2": "Work starts after the scope and the price are agreed and the prepayment is received, if a prepayment is provided for. Large projects may be paid in stages.",
            "legal.tos.payment.p3": "The final files and the right to use the result are handed over only after full payment.",
            "legal.tos.payment.p4": "If a payment is delayed, the Designer may suspend work, and the deadlines are postponed by the period of the delay.",
            "legal.tos.timelines.title": "Deadlines and Revisions",
            "legal.tos.timelines.p1": "Deadlines depend on the Client providing materials, feedback, and approvals on time. If the Client delays them, the deadlines are postponed accordingly.",
            "legal.tos.timelines.p2": "The number of revision rounds is agreed in advance. Revisions within the agreed scope and rounds are free of charge.",
            "legal.tos.timelines.p3": "Changes to approved stages, a change of concept, or revisions beyond the agreed rounds are treated as additional work and paid separately.",
            "legal.tos.copyright.title": "Copyright and Authorship",
            "legal.tos.copyright.p1": "All design work created by the Designer — mockups, prototypes, UI kits, design systems, illustrations, graphics, source files, and drafts — is the Designer’s intellectual property and is protected by the Law of Ukraine “On Copyright and Related Rights” and international copyright law.",
            "legal.tos.copyright.p2": "The Designer is and always remains the author of the work. Authorship cannot be transferred, and the Designer’s right to be named as the author is preserved.",
            "legal.tos.copyright.p3": "Source files (such as Figma files) and unused drafts remain with the Designer, unless the parties agree otherwise in writing.",
            "legal.tos.copyright.p4": "The Designer keeps the right to reuse general ideas, methods, know-how, and non-unique elements that are not specific to the Client’s brand.",
            "legal.tos.license.title": "Right to Use the Result",
            "legal.tos.license.p1": "After full payment, the Client receives the right to use the final approved result for the agreed purpose — the Client’s own project, product, or business.",
            "legal.tos.license.p2": "This right does not include the transfer of authorship, the right to resell the work or let other parties use it, or its use in other projects, unless agreed otherwise in writing.",
            "legal.tos.license.p3": "Transfer of exclusive property rights to the work or of the source files is possible only under a separate written agreement and for an additional fee.",
            "legal.tos.license.p4": "Until full payment is received, drafts, previews, and any other intermediate results may not be used, published, passed on to third parties, or developed further.",
            "legal.tos.portfolio.title": "Right to Display Work in the Portfolio",
            "legal.tos.portfolio.p1": "The Designer has the right to show the completed project in the portfolio, including screenshots, mockups, prototypes, and the design process — on this Website, on social media, on professional platforms (such as Behance, LinkedIn, and Instagram), in presentations, competitions, and promotional materials.",
            "legal.tos.portfolio.p2": "The Designer may mention the Client’s name and the project’s name in the case study, and no additional consent or fee is required for this.",
            "legal.tos.portfolio.p3": "The Designer will not disclose confidential information — such as unreleased products, internal data, personal data, or trade secrets — and will hide or replace it in the portfolio materials.",
            "legal.tos.portfolio.p4": "By placing an order, the Client agrees to this use of the work.",
            "legal.tos.nda.title": "Restriction of Publication (NDA)",
            "legal.tos.nda.p1": "Showcasing completed projects is one of the main ways the Designer finds new clients. A ban on publishing a project therefore means a loss of potential clients and income for the Designer.",
            "legal.tos.nda.p2": "If the Client wants to prohibit or restrict showing the project (including by signing an NDA), this must be requested before the work starts and agreed in writing.",
            "legal.tos.nda.p3": "In this case, the Client pays the Designer a monetary compensation in the amount agreed in advance for each project. The amount depends on the scope of the project and on the duration of the restriction (permanent, or temporary — for example, until the public launch).",
            "legal.tos.nda.p4": "The compensation is included in the estimate or agreement and is paid together with the prepayment or the first stage, unless agreed otherwise.",
            "legal.tos.nda.p5": "If the Client requests the restriction after the work has started or been completed, the Designer may accept or decline the request. If the Designer agrees, the compensation is also paid, in an amount agreed separately.",
            "legal.tos.nda.p6": "Without a written agreement on the restriction and payment of the agreed compensation, the Designer’s right to display the project in the portfolio remains in force.",
            "legal.tos.materials.title": "Client Materials and Third-Party Content",
            "legal.tos.materials.p1": "The Client guarantees that they own the rights to, or have permission to use, all the materials they provide — logos, texts, photos, fonts, and other content.",
            "legal.tos.materials.p2": "The Client is responsible for any third-party claims related to the materials provided by the Client.",
            "legal.tos.materials.p3": "Licenses for paid third-party resources (fonts, stock images, icons, plugins) are purchased by the Client, unless their cost is included in the estimate. The Designer informs the Client about such needs in advance.",
            "legal.tos.acceptance.title": "Delivery and Acceptance of Work",
            "legal.tos.acceptance.p1": "The result is delivered in the agreed format — for example, via a link to a Figma file, exported images, or a PDF.",
            "legal.tos.acceptance.p2": "The work is considered accepted if the Client does not send substantiated comments within 5 business days after delivery.",
            "legal.tos.acceptance.p3": "After acceptance and full payment, further changes are made as new work.",
            "legal.tos.cancellation.title": "Cancellation and Refunds",
            "legal.tos.cancellation.p1": "The Client may cancel the order at any time by notifying the Designer in writing.",
            "legal.tos.cancellation.p2": "In this case, the Client pays for the work already completed. The prepayment covers the completed work and the time reserved for the project, and is refunded only for the part that exceeds their cost.",
            "legal.tos.cancellation.p3": "The Designer may suspend or terminate cooperation if the Client does not pay or respond for more than 14 days, or if the Client’s behavior makes cooperation impossible.",
            "legal.tos.cancellation.p4": "After cancellation, the Client does not receive the right to use unfinished or unpaid work.",
            "legal.tos.liability.title": "Liability",
            "legal.tos.liability.p1": "The Designer is responsible for the quality of the work in accordance with the agreed brief and the approved mockups.",
            "legal.tos.liability.p2": "The Designer does not guarantee specific business results of the design (sales, conversion, traffic, rankings), as they depend on many factors outside the Designer’s control.",
            "legal.tos.liability.p3": "The Designer is not responsible for changes made to the result by the Client or third parties, for the implementation of the design by other developers, or for the legality of the content provided by the Client.",
            "legal.tos.liability.p4": "The Designer’s total liability is limited to the amount the Client paid for the specific order.",
            "legal.tos.liability.p5": "Neither party is liable for failure to perform obligations caused by force majeure, including martial law, military actions, power or internet outages, and other circumstances beyond their control.",
            "legal.tos.disputes.title": "Disputes and Governing Law",
            "legal.tos.disputes.p1": "The parties will first try to resolve any disputes through negotiations. A written claim receives a response within 14 days.",
            "legal.tos.disputes.p2": "If an agreement is not reached, the dispute is resolved in accordance with the applicable law of Ukraine, without prejudice to the Client’s mandatory consumer protection rights under the law of their country of residence.",
            "legal.tos.changes.title": "Changes to the Terms",
            "legal.tos.changes.p1": "The Designer has the right to change these Terms. The current version is always available on the Website.",
            "legal.tos.changes.p2": "Changes do not apply to orders that have already been agreed, unless the Client agrees otherwise.",
            "legal.tos.contact.title": "Contact Information",
            "legal.tos.contact.text": "For all questions related to these Terms, orders, or the use of the work, you can contact us at the following email address:",

            "legal.dis.toc": "Disclaimer sections",
            "legal.dis.title": "Disclaimer",
            "legal.dis.intro": "The information on this Website is provided for general informational purposes only. By using the Website, you agree to this Disclaimer.",
            "legal.dis.general.title": "General Information",
            "legal.dis.general.p1": "The Website presents the services, projects, and portfolio of the Designer. The materials are provided “as is” and do not constitute a public offer or a binding commitment to provide services on the described terms.",
            "legal.dis.general.p2": "The Designer makes reasonable efforts to keep the information accurate and up to date, but does not guarantee that it is always complete, current, or free of errors.",
            "legal.dis.portfolio.title": "Portfolio and Project Descriptions",
            "legal.dis.portfolio.p1": "Projects in the portfolio are shown to demonstrate skills and approaches. The results, timelines, and prices of past projects do not guarantee the same results for new projects.",
            "legal.dis.portfolio.p2": "Some projects are student, volunteer, or concept works and may not reflect real products or companies. Such projects are marked accordingly in the portfolio.",
            "legal.dis.portfolio.p3": "Names, logos, and trademarks of third parties shown in the portfolio belong to their respective owners. Their appearance does not imply endorsement or partnership, unless stated otherwise.",
            "legal.dis.results.title": "No Guarantee of Results",
            "legal.dis.results.p1": "Design is only one of many factors that influence the success of a product. The Designer does not guarantee specific business results, including sales, conversion, traffic, search rankings, or user growth.",
            "legal.dis.results.p2": "Any examples of improved metrics are illustrative and depend on the client’s business, market, and the way the design is implemented.",
            "legal.dis.advice.title": "No Professional Advice",
            "legal.dis.advice.p1": "The content of the Website, including the Privacy Policy and the Terms of Service, is provided for information and is not legal, financial, or other professional advice. For such matters, please consult a qualified specialist.",
            "legal.dis.links.title": "External Links",
            "legal.dis.links.p1": "The Website may contain links to third-party websites and services, such as social networks and professional platforms. The Designer is not responsible for their content, availability, or privacy practices.",
            "legal.dis.availability.title": "Website Availability",
            "legal.dis.availability.p1": "The Website is provided on an “as available” basis. The Designer does not guarantee uninterrupted or error-free operation and may change, suspend, or remove any part of the Website at any time without notice.",
            "legal.dis.availability.p2": "The Designer is not responsible for temporary unavailability caused by hosting providers, power or internet outages, martial law circumstances, or other reasons beyond the Designer’s control.",
            "legal.dis.liability.title": "Limitation of Liability",
            "legal.dis.liability.p1": "To the fullest extent permitted by law, the Designer is not liable for any direct or indirect losses resulting from the use of the Website or from reliance on its content.",
            "legal.dis.liability.p2": "Nothing in this Disclaimer limits liability that cannot be limited under applicable law, or the mandatory consumer rights of the user. Relations with clients are governed by the Terms of Service.",
            "legal.dis.changes.title": "Changes to the Disclaimer",
            "legal.dis.changes.p1": "The Designer has the right to update this Disclaimer at any time. The current version is always available on the Website.",
            "legal.dis.contact.title": "Contact Information",
            "legal.dis.contact.text": "For all questions related to this Disclaimer, you can contact us at the following email address:",

            "legal.dmca.toc": "Copyright / DMCA Policy sections",
            "legal.dmca.title": "Copyright / DMCA Policy",
            "legal.dmca.intro.p1": "This Policy protects Website content and explains how to report alleged infringement.",
            "legal.dmca.intro.p2": "Using the Website means you agree to this Policy.",
            "legal.dmca.ownership.title": "Ownership of Website Content",
            "legal.dmca.ownership.p1": "Website content is protected by copyright and belongs to the Designer unless stated otherwise.",
            "legal.dmca.ownership.p2": "Third-party materials remain the property of their respective owners.",
            "legal.dmca.use.title": "Permitted and Prohibited Use",
            "legal.dmca.use.p1": "You may view and link to the Website; short excerpts may be shared with clear credit.",
            "legal.dmca.use.p2": "Do not copy, alter, distribute, sell, misrepresent, commercially reuse, or train models on content without written permission.",
            "legal.dmca.clients.title": "Design Work Created for Clients",
            "legal.dmca.clients.p1": "Client design rights follow the Terms of Service and client agreement; the Designer retains authorship and portfolio rights.",
            "legal.dmca.report.title": "Reporting Copyright Infringement",
            "legal.dmca.report.intro": "To report alleged infringement, email a written notice with:",
            "legal.dmca.report.i1": "Your signature and authority to act for the copyright owner;",
            "legal.dmca.report.i2": "Identification of the copyrighted work;",
            "legal.dmca.report.i3": "The location or URL of the allegedly infringing material;",
            "legal.dmca.report.i4": "Your full name and contact details;",
            "legal.dmca.report.i5": "A good-faith statement that the use is unauthorized;",
            "legal.dmca.report.i6": "A statement under penalty of perjury confirming the notice is accurate and you are authorized.",
            "legal.dmca.response.title": "How We Respond",
            "legal.dmca.response.p1": "We review complete notices, may restrict disputed content, and usually reply within 14 days.",
            "legal.dmca.response.p2": "Incomplete or unfounded notices may be rejected; knowingly false notices may incur legal liability.",
            "legal.dmca.counter.title": "Counter-Notice",
            "legal.dmca.counter.intro": "To dispute a removal, send a written counter-notice with:",
            "legal.dmca.counter.i1": "Your signature, name, and contact details;",
            "legal.dmca.counter.i2": "Identification of the removed content and its former location;",
            "legal.dmca.counter.i3": "A statement under penalty of perjury that removal was mistaken;",
            "legal.dmca.counter.i4": "Consent to resolve the dispute under the Terms of Service.",
            "legal.dmca.counter.p1": "We forward valid counter-notices and may restore content in 10–14 business days unless legal action begins.",
            "legal.dmca.repeat.title": "Repeat Infringers",
            "legal.dmca.repeat.p1": "Repeated infringement may result in restricted access or termination of cooperation.",
            "legal.dmca.changes.title": "Changes to the Policy",
            "legal.dmca.changes.p1": "We may update this Policy; the current version is available on the Website.",
            "legal.dmca.contact.title": "Contact Information",
            "legal.dmca.contact.text": "Email copyright notices and counter-notices below with subject “Copyright / DMCA”:",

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
            "portfolio.caseFilters": "Filter cases by tags",
            "portfolio.tag.shipped": "Shipped (+AI)",
            "portfolio.tag.redesign": "Redesign",
            "portfolio.tag.interactive": "Interactive",
            "portfolio.tag.motion": "Motion",
            "portfolio.sort.label": "Sort projects",
            "portfolio.sort.relevant": "Relevant",
            "portfolio.sort.newOld": "New to Old",
            "portfolio.sort.oldNew": "Old to New",
            "portfolio.takeALook": "Take a Look",
            "portfolio.card.tags": "Project tags",
            "case.back": "Go Back",
            "case.shipped": "Shipped Website",
            "case.note": "*The website isn't currently available, it means it's still in progress.",
            "case.look": "You can take a look on project there",
            "case.urban.p1": "is a real estate platform offering rentals and sales across all property types, from city apartments to private houses. For this concept project, my goal was to design a clean, high-converting landing page that simplifies property search and drives user inquiries.",
            "case.urban.styleguide": "UI Styleguide",
            "case.urban.p2": "I started the project with a UX analysis of the real estate market to identify solutions that best drive user action. Combining these insights with modern design trends, I built a clear visual hierarchy that keeps key information front and center.",
            "case.urban.p3": "For the visual concept, I chose brutalism—its monumentality and clean geometry naturally resonate with architecture. This emphasized the properties' scale and gave the interface a bold, modern character.",
            "case.urban.p4": "The project achieved high reach on LinkedIn and Pinterest, proving that combining clear UX with brutalism sparks strong audience interest.",
            "case.olena.title": "Olena Petrochenko",
            "case.olena.p1": "is a real personal website for a Senior UI/UX designer, where you can view current projects and book the services offered.",
            "case.olena.p2": "I designed responsive desktop and mobile versions of the website, preserving clear content hierarchy and seamless navigation across all screen sizes.",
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

            "exp1.title": "Freelance - UI/UX designer (May 2026 - Present)",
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
            "design.desc": "Привіт! Я Ангеліна, UI/UX-дизайнерка, яка не просто створює інтерфейси — я оживляю їх кодом, створюючи цифрові продукти від ідеї до запуску.",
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

            "settings.title": "Налаштування",
            "settings.cookies": "Кукі",
            "settings.font": "Доступний шрифт",
            "settings.theme": "Світла / темна тема",

            "about.open": "Відкрита до роботи",
            "about.available": "Доступна: пн–пт (10:00 – 18:00)",
            "about.p1": "Привіт! Я Ангеліна, UI/UX та Product-дизайнерка, яка перетворює ідеї на зручні та прибуткові цифрові продукти. Створюю інтуїтивні вебсайти та застосунки для iOS і Android, поєднуючи сучасну естетику з бездоганною зручністю, здобутою під наставництвом Senior-дизайнера.",
            "about.p2": "Окрім цифрових інтерфейсів, я створюю впливовий графічний дизайн: брендинг, друковану продукцію, медіаматеріали та авторські ілюстрації. Ступінь із графічного дизайну та 9 років художньої школи дали мені гостре відчуття кольору, композиції та деталей у кожному проєкті. Рівень англійської B1–B2 дозволяє вільно працювати з міжнародними клієнтами та глобальними командами.",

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
            "order.mustRead": "*Обов’язково до прочитання!",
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
            "order.contact.slack": "Slack",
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
            "faq.q4": "Чи підписуємо ми договір?",
            "faq.a1": "Орієнтовний термін виконання — приблизно від 1 до 3–4 місяців, залежно від типу та обсягу вашого проєкту. Дедлайни обговорюються індивідуально.",
            "faq.a2": "Для старту проєкту, будь ласка, підготуйте візуальні референси та чітке уявлення про ваші цілі, щоб ми ефективно використали час. Залежно від завдання мені також можуть знадобитися медіафайли (фото/відео), готові тексти та документи. Усі деталі обговорюються індивідуально.",
            "faq.a3": "Якщо ваш проєкт потребує індивідуальної програмної розробки, я можу познайомити вас із перевіреною командою розробників. Вони реалізують проєкт за додаткову плату, а я забезпечу злагоджену передачу дизайну.",
            "faq.a4": "Так. Після затвердження ескізу (вайрфрейму) я надішлю вам договір для електронного підпису обома сторонами, у якому прописані наші взаємні зобов’язання як замовника та виконавця.",

            "cal.title": "Публічний календар",
            "cal.note.lead": "*Важлива примітка: навіть якщо мій календар виглядає повністю заповненим, сміливо пишіть мені напряму.",
            "cal.note.rest": "Якщо у вас невелике завдання (наприклад, логотип або кілька рекламних креативів), я можу взяти його в роботу й виконати в стислі терміни поза основною чергою.",
            "cal.prev": "Попередній місяць",
            "cal.next": "Наступний місяць",
            "cal.form": "Заповнити форму",
            "cal.legend.design": "Інтенсивність червоного показує рівень завантаженості: що яскравіший колір, то більше завдань.",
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
            "legal.intro.before": "Ця Політика конфіденційності визначає порядок збору, використання, зберігання та захисту персональних даних користувачів вебсайту",
            "legal.intro.after": "(надалі — «Вебсайт»).",
            "legal.intro.agreement": "Користуючись Вебсайтом, ви підтверджуєте згоду з умовами цієї Політики конфіденційності.",
            "legal.general.title": "Загальні положення",
            "legal.general.p1": "Адміністрація Вебсайту поважає право користувачів на приватність і захист персональних даних.",
            "legal.general.p2": "Персональні дані обробляються відповідно до Закону України «Про захист персональних даних», Загального регламенту про захист даних (GDPR — Регламент ЄС 2016/679) для користувачів у Європейській економічній зоні (ЄЕЗ), а також застосовного законодавства США про приватність, зокрема Закону Каліфорнії про приватність споживачів (CCPA/CPRA), де він застосовується.",
            "legal.general.p3": "Ця Політика поширюється на всю інформацію про користувача, яку Вебсайт може отримати під час його використання.",
            "legal.data.title": "Які персональні дані ми збираємо",
            "legal.data.intro": "Ми можемо збирати такі дані:",
            "legal.data.name": "Ім’я та прізвище;",
            "legal.data.phone": "Номер телефону;",
            "legal.data.email": "Адреса електронної пошти;",
            "legal.data.other": "Інші дані, які користувач добровільно надає через форми зворотного зв’язку, реєстрації або замовлення послуг.",
            "legal.data.technical": "Також автоматично можуть збиратися технічні дані:",
            "legal.data.ip": "IP-адреса;",
            "legal.data.browser": "Тип браузера та пристрою;",
            "legal.data.visits": "Дані про відвідування сторінок Вебсайту (аналітика та журнали взаємодії).",
            "legal.purpose.title": "Мета збору персональних даних",
            "legal.purpose.intro": "Персональні дані використовуються з такими цілями:",
            "legal.purpose.services": "Надання дизайнерських та інформаційних послуг (правова підстава: виконання договору);",
            "legal.purpose.communication": "Комунікація з користувачем, зокрема консультації та відповіді на запити (правова підстава: законний інтерес або виконання договору);",
            "legal.purpose.orders": "Обробка та виконання замовлень (правова підстава: виконання договору);",
            "legal.purpose.marketing": "Надсилання інформаційних і маркетингових матеріалів (правова підстава: явна згода користувача);",
            "legal.purpose.improvement": "Покращення роботи Вебсайту та якості послуг (правова підстава: законний інтерес);",
            "legal.purpose.compliance": "Дотримання застосовних вимог законодавства (правова підстава: юридичний обов’язок).",
            "legal.retention.title": "Зберігання даних",
            "legal.retention.text": "Ми зберігаємо ваші персональні дані лише стільки, скільки потрібно для досягнення цілей, з якими їх було зібрано, зокрема для виконання вимог законодавства, бухгалтерського обліку або звітності.",
            "legal.protection.title": "Захист персональних даних",
            "legal.protection.p1": "Адміністрація Вебсайту вживає всіх необхідних технічних та організаційних заходів, щоб захистити персональні дані від несанкціонованого доступу, втрати, знищення або розголошення.",
            "legal.protection.p2": "Доступ до персональних даних мають лише уповноважені особи.",
            "legal.transfer.title": "Передача персональних даних третім особам",
            "legal.transfer.intro": "Ми не продаємо ваші персональні дані. Персональні дані користувачів не передаються третім особам, крім таких випадків:",
            "legal.transfer.consent": "За явною згодою користувача;",
            "legal.transfer.providers": "Коли це необхідно для надання послуг, наприклад платіжним системам, хостинг-провайдерам, аналітичним інструментам і сервісам email-маркетингу;",
            "legal.transfer.law": "У випадках, передбачених застосовним законодавством.",
            "legal.transfer.international": "Оскільки ми працюємо на міжнародному рівні, ваші дані можуть передаватися та оброблятися в країнах за межами країни вашого проживання (зокрема в Україні, ЄС або США). Під час передавання даних з ЄЕЗ ми забезпечуємо належні гарантії захисту (наприклад, стандартні договірні положення).",
            "legal.cookies.title": "Використання файлів cookie",
            "legal.cookies.intro": "Вебсайт використовує файли cookie для:",
            "legal.cookies.operation": "Належної роботи Вебсайту (обов’язкові файли cookie);",
            "legal.cookies.analytics": "Аналітики та покращення взаємодії з користувачами;",
            "legal.cookies.marketing": "Маркетингових цілей.",
            "legal.cookies.eea": "Для користувачів у ЄЕЗ необов’язкові файли cookie (наприклад, для аналітики та маркетингу) використовуються лише після отримання вашої явної згоди через банер cookie. Ви також можете змінити налаштування cookie у своєму браузері або відмовитися від їх використання будь-коли.",
            "legal.rights.title": "Права користувачів (зокрема GDPR і права на приватність у США)",
            "legal.rights.intro": "Залежно від вашого місцезнаходження, ви маєте такі права щодо своїх персональних даних:",
            "legal.rights.access": "Право на доступ: запитувати інформацію про персональні дані, які ми зберігаємо, та їх копію;",
            "legal.rights.rectification": "Право на виправлення: вимагати змінити або виправити неточні персональні дані;",
            "legal.rights.erasure": "Право на видалення («право бути забутим»): за певних умов вимагати видалення своїх персональних даних;",
            "legal.rights.restrict": "Право обмежити обробку або заперечити проти неї: заперечувати проти обробки ваших даних для прямого маркетингу або на підставі законного інтересу;",
            "legal.rights.portability": "Право на перенесення даних: вимагати передати ваші дані іншій організації або безпосередньо вам;",
            "legal.rights.withdraw": "Право відкликати згоду: будь-коли відкликати згоду на обробку персональних даних, не впливаючи на законність обробки до її відкликання;",
            "legal.rights.nondiscrimination": "Право на недискримінацію (США/Каліфорнія): ми не дискримінуватимемо вас за реалізацію будь-якого з ваших прав на приватність.",
            "legal.rights.exercise": "Щоб скористатися будь-яким із цих прав, зв’яжіться з Адміністрацією Вебсайту за наведеними нижче контактними даними. Якщо ви перебуваєте в ЄЕЗ, ви також маєте право подати скаргу до місцевого наглядового органу із захисту даних.",
            "legal.changes.title": "Зміни до Політики конфіденційності",
            "legal.changes.p1": "Адміністрація Вебсайту має право змінювати цю Політику конфіденційності, щоб відобразити оновлення наших практик або вимог законодавства.",
            "legal.changes.p2": "Актуальна версія Політики завжди доступна на Вебсайті. Ми рекомендуємо користувачам періодично переглядати цю сторінку.",
            "legal.materials.title": "Використання матеріалів користувачів",
            "legal.materials.p1": "Користувачі можуть надавати текстові матеріали, зображення або інші файли через форми на Вебсайті або під час співпраці.",
            "legal.materials.p2": "Надаючи будь-який контент, користувач погоджується на можливість його використання (повністю або частково) у портфоліо, на Вебсайті, у соціальних мережах та інших матеріалах з метою демонстрації результатів роботи й просування послуг.",
            "legal.materials.p3": "Водночас персональні дані користувача не розголошуються без його окремої згоди.",
            "legal.materials.p4": "За додатковою згодою користувача в соціальних мережах може бути згадане його ім’я або додане позначення.",
            "legal.materials.p5": "Користувач має право будь-коли вимагати припинити використання наданого контенту.",
            "legal.contact.title": "Контактна інформація",
            "legal.contact.text": "З усіх питань щодо цієї Політики конфіденційності або реалізації ваших прав на захист даних ви можете звернутися до нас за такою адресою електронної пошти:",

            "legal.tos.toc": "Розділи Умов використання",
            "legal.tos.title": "Умови використання",
            "legal.tos.intro.p1": "Ці Умови використання (надалі — «Умови») визначають порядок, на якому Адміністратор Вебсайту (надалі — «Дизайнер») надає послуги веб-дизайну, UI/UX та пов’язані послуги, а також умови використання дизайн-робіт, створених Дизайнером.",
            "legal.tos.intro.p2": "Розміщуючи замовлення або користуючись Вебсайтом, ви (надалі — «Замовник») підтверджуєте згоду з цими Умовами.",
            "legal.tos.general.title": "Загальні положення",
            "legal.tos.general.p1": "Ці Умови поширюються на всі замовлення послуг Дизайнера, зокрема дизайн сайтів і мобільних застосунків, UI/UX та продуктовий дизайн, редизайн, графічний дизайн і прототипування.",
            "legal.tos.general.p2": "Замовлення вважається прийнятим, коли Замовник письмово (електронною поштою, у месенджері або через форму замовлення) підтверджує обсяг робіт і ціну або вносить передоплату.",
            "legal.tos.general.p3": "Якщо Дизайнер і Замовник підписали окремий договір, його умови мають пріоритет над цими Умовами у разі будь-яких суперечностей.",
            "legal.tos.services.title": "Послуги та замовлення",
            "legal.tos.services.p1": "Обсяг робіт, результати та строки узгоджуються до початку роботи й фіксуються в брифі, кошторисі або договорі.",
            "legal.tos.services.p2": "Усе, що не входить в узгоджений обсяг (додаткові сторінки, екрани, функції, формати чи послуги), вважається додатковою роботою та оцінюється й оплачується окремо.",
            "legal.tos.services.p3": "Креативний підхід, методи дизайну та інструменти обирає Дизайнер, враховуючи бриф і цілі Замовника.",
            "legal.tos.payment.title": "Ціни та оплата",
            "legal.tos.payment.p1": "Ціна узгоджується індивідуально для кожного проєкту й залежить від його обсягу та складності.",
            "legal.tos.payment.p2": "Робота починається після узгодження обсягу та ціни й отримання передоплати, якщо вона передбачена. Великі проєкти можуть оплачуватися поетапно.",
            "legal.tos.payment.p3": "Фінальні файли та право використання результату передаються лише після повної оплати.",
            "legal.tos.payment.p4": "У разі затримки оплати Дизайнер може призупинити роботу, а строки зсуваються на період затримки.",
            "legal.tos.timelines.title": "Строки та правки",
            "legal.tos.timelines.p1": "Строки залежать від того, чи вчасно Замовник надає матеріали, відгуки та погодження. Якщо Замовник їх затримує, строки відповідно зсуваються.",
            "legal.tos.timelines.p2": "Кількість раундів правок узгоджується заздалегідь. Правки в межах узгодженого обсягу та раундів безкоштовні.",
            "legal.tos.timelines.p3": "Зміни в уже затверджених етапах, зміна концепції або правки понад узгоджені раунди вважаються додатковою роботою та оплачуються окремо.",
            "legal.tos.copyright.title": "Авторське право та авторство",
            "legal.tos.copyright.p1": "Усі дизайн-роботи, створені Дизайнером, — макети, прототипи, UI-кіти, дизайн-системи, ілюстрації, графіка, вихідні файли та чернетки — є інтелектуальною власністю Дизайнера й охороняються Законом України «Про авторське право і суміжні права» та міжнародним авторським правом.",
            "legal.tos.copyright.p2": "Дизайнер є і завжди залишається автором роботи. Авторство не передається, а право Дизайнера бути названим автором зберігається.",
            "legal.tos.copyright.p3": "Вихідні файли (наприклад, файли Figma) та невикористані чернетки залишаються у Дизайнера, якщо сторони письмово не домовилися інакше.",
            "legal.tos.copyright.p4": "Дизайнер зберігає право повторно використовувати загальні ідеї, методи, напрацювання та неунікальні елементи, не пов’язані з брендом Замовника.",
            "legal.tos.license.title": "Право використання результату",
            "legal.tos.license.p1": "Після повної оплати Замовник отримує право використовувати фінальний затверджений результат за узгодженим призначенням — для власного проєкту, продукту чи бізнесу.",
            "legal.tos.license.p2": "Це право не включає передачу авторства, право перепродавати роботу чи дозволяти іншим особам її використовувати, а також використання в інших проєктах, якщо письмово не домовлено інакше.",
            "legal.tos.license.p3": "Передача виключних майнових прав на роботу або вихідних файлів можлива лише за окремою письмовою угодою та за додаткову плату.",
            "legal.tos.license.p4": "До повної оплати чернетки, прев’ю та будь-які проміжні результати не можна використовувати, публікувати, передавати третім особам чи доопрацьовувати.",
            "legal.tos.portfolio.title": "Право показувати роботи в портфоліо",
            "legal.tos.portfolio.p1": "Дизайнер має право показувати завершений проєкт у портфоліо, зокрема скриншоти, макети, прототипи та процес роботи, — на цьому Вебсайті, у соціальних мережах, на професійних платформах (як-от Behance, LinkedIn та Instagram), у презентаціях, на конкурсах і в рекламних матеріалах.",
            "legal.tos.portfolio.p2": "Дизайнер може вказувати ім’я Замовника та назву проєкту в кейсі, і для цього не потрібні додаткова згода чи оплата.",
            "legal.tos.portfolio.p3": "Дизайнер не розголошує конфіденційну інформацію — як-от невипущені продукти, внутрішні дані, персональні дані чи комерційні таємниці — і приховує або замінює її в матеріалах портфоліо.",
            "legal.tos.portfolio.p4": "Розміщуючи замовлення, Замовник погоджується на таке використання роботи.",
            "legal.tos.nda.title": "Обмеження публікації (NDA)",
            "legal.tos.nda.p1": "Показ завершених проєктів — один з основних способів, яким Дизайнер знаходить нових клієнтів. Тому заборона публікувати проєкт означає для Дизайнера втрату потенційних клієнтів і доходу.",
            "legal.tos.nda.p2": "Якщо Замовник хоче заборонити або обмежити показ проєкту (зокрема шляхом підписання NDA), про це потрібно повідомити до початку роботи й письмово узгодити.",
            "legal.tos.nda.p3": "У такому разі Замовник сплачує Дизайнеру грошову компенсацію в розмірі, попередньо узгодженому для кожного проєкту. Розмір залежить від обсягу проєкту та тривалості обмеження (постійне чи тимчасове — наприклад, до публічного запуску).",
            "legal.tos.nda.p4": "Компенсація включається в кошторис або договір і сплачується разом із передоплатою чи першим етапом, якщо не домовлено інакше.",
            "legal.tos.nda.p5": "Якщо Замовник просить про обмеження, коли робота вже почалася або завершена, Дизайнер може прийняти або відхилити запит. Якщо Дизайнер погоджується, компенсація теж сплачується в окремо узгодженому розмірі.",
            "legal.tos.nda.p6": "Без письмової домовленості про обмеження та сплати узгодженої компенсації право Дизайнера показувати проєкт у портфоліо зберігається.",
            "legal.tos.materials.title": "Матеріали Замовника та контент третіх осіб",
            "legal.tos.materials.p1": "Замовник гарантує, що має права на всі матеріали, які надає, — логотипи, тексти, фото, шрифти та інший контент, — або дозвіл на їх використання.",
            "legal.tos.materials.p2": "Замовник відповідає за будь-які претензії третіх осіб щодо матеріалів, наданих Замовником.",
            "legal.tos.materials.p3": "Ліцензії на платні сторонні ресурси (шрифти, стокові зображення, іконки, плагіни) купує Замовник, якщо їхня вартість не включена в кошторис. Дизайнер заздалегідь повідомляє Замовника про таку потребу.",
            "legal.tos.acceptance.title": "Передача та прийняття роботи",
            "legal.tos.acceptance.p1": "Результат передається в узгодженому форматі — наприклад, за посиланням на файл Figma, у вигляді експортованих зображень або PDF.",
            "legal.tos.acceptance.p2": "Робота вважається прийнятою, якщо Замовник не надіслав обґрунтованих зауважень протягом 5 робочих днів після передачі.",
            "legal.tos.acceptance.p3": "Після прийняття та повної оплати подальші зміни виконуються як нова робота.",
            "legal.tos.cancellation.title": "Скасування та повернення коштів",
            "legal.tos.cancellation.p1": "Замовник може в будь-який час скасувати замовлення, письмово повідомивши про це Дизайнера.",
            "legal.tos.cancellation.p2": "У такому разі Замовник оплачує вже виконану роботу. Передоплата покриває виконану роботу та час, зарезервований під проєкт, і повертається лише в частині, що перевищує їхню вартість.",
            "legal.tos.cancellation.p3": "Дизайнер може призупинити або припинити співпрацю, якщо Замовник не платить чи не відповідає понад 14 днів або якщо поведінка Замовника робить співпрацю неможливою.",
            "legal.tos.cancellation.p4": "Після скасування Замовник не отримує права використовувати незавершені чи неоплачені роботи.",
            "legal.tos.liability.title": "Відповідальність",
            "legal.tos.liability.p1": "Дизайнер відповідає за якість роботи відповідно до узгодженого брифу та затверджених макетів.",
            "legal.tos.liability.p2": "Дизайнер не гарантує конкретних бізнес-результатів дизайну (продажів, конверсії, трафіку, позицій у пошуку), оскільки вони залежать від багатьох чинників поза контролем Дизайнера.",
            "legal.tos.liability.p3": "Дизайнер не відповідає за зміни, внесені в результат Замовником чи третіми особами, за реалізацію дизайну іншими розробниками та за законність контенту, наданого Замовником.",
            "legal.tos.liability.p4": "Загальна відповідальність Дизайнера обмежується сумою, яку Замовник сплатив за конкретне замовлення.",
            "legal.tos.liability.p5": "Жодна зі сторін не несе відповідальності за невиконання зобов’язань, спричинене форс-мажорними обставинами, зокрема воєнним станом, бойовими діями, відключеннями електроенергії чи інтернету та іншими обставинами поза їхнім контролем.",
            "legal.tos.disputes.title": "Спори та застосовне право",
            "legal.tos.disputes.p1": "Сторони спочатку намагаються врегулювати будь-які спори шляхом переговорів. На письмову претензію надається відповідь протягом 14 днів.",
            "legal.tos.disputes.p2": "Якщо домовитися не вдалося, спір вирішується відповідно до застосовного законодавства України, без обмеження обов’язкових прав Замовника як споживача за законодавством його країни проживання.",
            "legal.tos.changes.title": "Зміни до Умов",
            "legal.tos.changes.p1": "Дизайнер має право змінювати ці Умови. Актуальна версія завжди доступна на Вебсайті.",
            "legal.tos.changes.p2": "Зміни не поширюються на вже узгоджені замовлення, якщо Замовник не погодиться інакше.",
            "legal.tos.contact.title": "Контактна інформація",
            "legal.tos.contact.text": "З усіх питань щодо цих Умов, замовлень або використання роботи ви можете звернутися до нас за такою адресою електронної пошти:",

            "legal.dis.toc": "Розділи Застереження",
            "legal.dis.title": "Застереження",
            "legal.dis.intro": "Інформація на цьому Вебсайті надається виключно в загальних інформаційних цілях. Користуючись Вебсайтом, ви погоджуєтеся з цим Застереженням.",
            "legal.dis.general.title": "Загальна інформація",
            "legal.dis.general.p1": "Вебсайт представляє послуги, проєкти та портфоліо Дизайнера. Матеріали надаються «як є» і не є публічною офертою чи обов’язковою пропозицією надати послуги на описаних умовах.",
            "legal.dis.general.p2": "Дизайнер докладає розумних зусиль, щоб інформація була точною й актуальною, але не гарантує, що вона завжди повна, актуальна чи не містить помилок.",
            "legal.dis.portfolio.title": "Портфоліо та описи проєктів",
            "legal.dis.portfolio.p1": "Проєкти в портфоліо показують, щоб продемонструвати навички та підходи. Результати, строки й ціни минулих проєктів не гарантують таких самих результатів для нових.",
            "legal.dis.portfolio.p2": "Деякі проєкти є навчальними, волонтерськими або концептуальними роботами й можуть не відображати реальні продукти чи компанії. У портфоліо такі проєкти позначено відповідно.",
            "legal.dis.portfolio.p3": "Назви, логотипи та торгові марки третіх осіб, показані в портфоліо, належать їхнім власникам. Їх показ не означає підтримки чи партнерства, якщо не зазначено інакше.",
            "legal.dis.results.title": "Відсутність гарантій результату",
            "legal.dis.results.p1": "Дизайн — лише один із багатьох чинників, що впливають на успіх продукту. Дизайнер не гарантує конкретних бізнес-результатів, зокрема продажів, конверсії, трафіку, позицій у пошуку чи зростання кількості користувачів.",
            "legal.dis.results.p2": "Будь-які приклади покращених показників мають ілюстративний характер і залежать від бізнесу клієнта, ринку та того, як реалізовано дизайн.",
            "legal.dis.advice.title": "Не є професійною порадою",
            "legal.dis.advice.p1": "Вміст Вебсайту, зокрема Політика конфіденційності й Умови використання, надається для інформації й не є юридичною, фінансовою чи іншою професійною порадою. З таких питань зверніться до кваліфікованого фахівця.",
            "legal.dis.links.title": "Зовнішні посилання",
            "legal.dis.links.p1": "Вебсайт може містити посилання на сторонні сайти й сервіси, як-от соціальні мережі та професійні платформи. Дизайнер не відповідає за їхній вміст, доступність чи практики приватності.",
            "legal.dis.availability.title": "Доступність Вебсайту",
            "legal.dis.availability.p1": "Вебсайт надається за принципом «як є в наявності». Дизайнер не гарантує його безперебійної чи безпомилкової роботи та може змінити, призупинити або видалити будь-яку частину Вебсайту будь-коли без попередження.",
            "legal.dis.availability.p2": "Дизайнер не відповідає за тимчасову недоступність, спричинену хостинг-провайдерами, відключеннями електроенергії чи інтернету, обставинами воєнного стану або іншими причинами поза контролем Дизайнера.",
            "legal.dis.liability.title": "Обмеження відповідальності",
            "legal.dis.liability.p1": "У межах, дозволених законом, Дизайнер не несе відповідальності за будь-які прямі чи непрямі збитки, що виникли внаслідок використання Вебсайту або покладання на його вміст.",
            "legal.dis.liability.p2": "Ніщо в цьому Застереженні не обмежує відповідальності, яку неможливо обмежити за застосовним законодавством, а також обов’язкових прав користувача як споживача. Відносини із замовниками регулюються Умовами використання.",
            "legal.dis.changes.title": "Зміни до Застереження",
            "legal.dis.changes.p1": "Дизайнер має право оновлювати це Застереження будь-коли. Актуальна версія завжди доступна на Вебсайті.",
            "legal.dis.contact.title": "Контактна інформація",
            "legal.dis.contact.text": "З усіх питань щодо цього Застереження ви можете звернутися до нас за такою адресою електронної пошти:",

            "legal.dmca.toc": "Розділи Політики авторського права / DMCA",
            "legal.dmca.title": "Авторське право / Політика DMCA",
            "legal.dmca.intro.p1": "Ця Політика захищає вміст Вебсайту й пояснює, як повідомити про ймовірне порушення авторських прав.",
            "legal.dmca.intro.p2": "Використовуючи Вебсайт, ви приймаєте цю Політику.",
            "legal.dmca.ownership.title": "Права на вміст Вебсайту",
            "legal.dmca.ownership.p1": "Вміст Вебсайту захищений авторським правом і належить Дизайнеру, якщо не зазначено інше.",
            "legal.dmca.ownership.p2": "Матеріали третіх осіб залишаються власністю їхніх відповідних власників.",
            "legal.dmca.use.title": "Дозволене та заборонене використання",
            "legal.dmca.use.p1": "Ви можете переглядати Вебсайт і ділитися посиланнями; короткі уривки можна поширювати з чітким зазначенням авторства.",
            "legal.dmca.use.p2": "Без письмового дозволу не копіюйте, не змінюйте, не продавайте й не використовуйте вміст комерційно чи для навчання моделей.",
            "legal.dmca.clients.title": "Дизайн-роботи, створені для клієнтів",
            "legal.dmca.clients.p1": "Права на дизайн для клієнта визначають Умови використання й договір; авторство та право показу в портфоліо залишаються за Дизайнером.",
            "legal.dmca.report.title": "Повідомлення про порушення авторських прав",
            "legal.dmca.report.intro": "Щоб повідомити про ймовірне порушення авторських прав, надішліть лист із такою інформацією:",
            "legal.dmca.report.i1": "Ваш підпис і підтвердження повноважень діяти від імені власника авторського права;",
            "legal.dmca.report.i2": "Назва захищеного авторським правом твору;",
            "legal.dmca.report.i3": "Місце розташування або URL матеріалу, що ймовірно порушує право;",
            "legal.dmca.report.i4": "Ваше повне ім’я та контактні дані;",
            "legal.dmca.report.i5": "Добросовісна заява, що використання не дозволене;",
            "legal.dmca.report.i6": "Заява під страхом відповідальності за неправдиві свідчення про точність даних і ваші повноваження.",
            "legal.dmca.response.title": "Як ми реагуємо",
            "legal.dmca.response.p1": "Ми розглядаємо повні повідомлення, можемо обмежити доступ до спірного вмісту й зазвичай відповідаємо за 14 днів.",
            "legal.dmca.response.p2": "Неповні чи необґрунтовані повідомлення можуть бути відхилені; за свідомо неправдиві можливе юридичне покарання.",
            "legal.dmca.counter.title": "Зустрічне повідомлення",
            "legal.dmca.counter.intro": "Щоб оскаржити видалення, надішліть письмове зустрічне повідомлення з такими даними:",
            "legal.dmca.counter.i1": "Ваш підпис, ім’я та контактні дані;",
            "legal.dmca.counter.i2": "Опис видаленого вмісту та його попереднє розташування;",
            "legal.dmca.counter.i3": "Заява під страхом відповідальності за неправдиві свідчення про помилкове видалення;",
            "legal.dmca.counter.i4": "Згода на вирішення спору відповідно до Умов використання.",
            "legal.dmca.counter.p1": "Ми передаємо належні зустрічні повідомлення відправнику й можемо відновити вміст за 10–14 робочих днів, якщо не розпочато судовий процес.",
            "legal.dmca.repeat.title": "Повторні порушники",
            "legal.dmca.repeat.p1": "Повторні порушення можуть призвести до обмеження доступу чи припинення співпраці.",
            "legal.dmca.changes.title": "Зміни до Політики",
            "legal.dmca.changes.p1": "Ми можемо оновлювати Політику; актуальна версія доступна на Вебсайті.",
            "legal.dmca.contact.title": "Контактна інформація",
            "legal.dmca.contact.text": "Надсилайте повідомлення про порушення та зустрічні повідомлення на пошту нижче з темою «Copyright / DMCA»:",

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
            "portfolio.caseFilters": "Фільтрувати кейси за тегами",
            "portfolio.tag.shipped": "Shipped (+AI)",
            "portfolio.tag.redesign": "Редизайн",
            "portfolio.tag.interactive": "Інтерактив",
            "portfolio.tag.motion": "Моушн",
            "portfolio.sort.label": "Сортувати проєкти",
            "portfolio.sort.relevant": "За релевантністю",
            "portfolio.sort.newOld": "Від нових до старих",
            "portfolio.sort.oldNew": "Від старих до нових",
            "portfolio.takeALook": "Переглянути",
            "portfolio.card.tags": "Теги проєкту",
            "case.back": "Назад",
            "case.shipped": "Запущений сайт",
            "case.note": "*Якщо сайт зараз недоступний, це означає, що він ще в роботі.",
            "case.look": "Переглянути проєкт можна тут",
            "case.urban.p1": "— це платформа нерухомості з орендою та продажем усіх типів житла, від міських квартир до приватних будинків. У цьому концепт-проєкті моєю метою було спроєктувати чистий лендинг із високою конверсією, який спрощує пошук житла та спонукає залишати заявки.",
            "case.urban.styleguide": "UI стайлгайд",
            "case.urban.p2": "Я почала проєкт з UX-аналізу ринку нерухомості, щоб визначити рішення, які найкраще спонукають користувача до дії. Поєднавши ці висновки із сучасними трендами дизайну, я побудувала чітку візуальну ієрархію, де ключова інформація завжди на першому плані.",
            "case.urban.p3": "Для візуальної концепції я обрала бруталізм: його монументальність і чиста геометрія природно перегукуються з архітектурою. Це підкреслило масштаб об’єктів і надало інтерфейсу сміливого сучасного характеру.",
            "case.urban.p4": "Проєкт отримав високі охоплення в LinkedIn і Pinterest, довівши, що поєднання зрозумілого UX із бруталізмом викликає жвавий інтерес аудиторії.",
            "case.olena.title": "Олена Петроченко",
            "case.olena.p1": "— це справжній персональний сайт Senior UI/UX дизайнерки, де можна переглянути актуальні проєкти та замовити послуги.",
            "case.olena.p2": "Я спроєктувала адаптивні десктопну та мобільну версії сайту, зберігши чітку ієрархію контенту та зручну навігацію на всіх розмірах екранів.",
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

            "exp1.title": "Фріланс — UI/UX дизайнерка (травень 2026 — дотепер)",
            "exp1.a.name": "Garden Prostir",
            "exp1.a.text": "— мобільний вебсайт «під ключ» для івент-агенції, що спрощує пошук послуг і збільшує кількість записів на консультацію.",
            "exp1.b.name": "GD Cashmere",
            "exp1.b.text": "— редизайн десктопної та мобільної версій для преміального бренду одягу: підсилена естетика бренду, простіші навігація каталогом і оформлення замовлення.",
            "exp2.title": "Junior UI/UX — асистування Senior UI/UX дизайнеру (січень 2026 — квітень 2026)",
            "exp2.a.name": "Olena Petrochenko",
            "exp2.a.text": "— спроєктовано висококонверсійний вебсайт і мобільну версію для побудови особистого бренду наставниці.",
            "exp3.title": "Фріланс — Digital 2D ілюстраторка / Concept Art (грудень 2023 — січень 2025)",
            "exp3.a": "Створення дизайнів персонажів для комерційного використання (на продаж на платформах VGen і DeviantArt) та авторських ілюстрацій на замовлення для особистого використання клієнтів.",

            "edu1.title": "Фаховий коледж «Universum» Київського столичного університету імені Бориса Грінченка (2023–2027)",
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
