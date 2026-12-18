import { getCloudinaryUrl, IMAGES } from "@/lib/cloudinary";


export interface ContentBlock {
    type: "paragraph" | "image-pair" | "html";
    /** For paragraph blocks */
    text?: string;
    /** For rich HTML blocks */
    html?: string;
    /** For image-pair blocks */
    images?: { src: string; alt: string }[];
}

export interface NewsArticle {
    slug: string;
    title: string;
    date: string;
    category: string;
    description: string;
    heroImage: string;
    thumbnailImage?: string;
    insideImages?: string[];
    authorName?: string;
    views?: number;
    body: ContentBlock[];
    relatedSlugs: string[];
}

export const newsArticles: NewsArticle[] = [
    {
        slug: "effective-written-communication",
        title: "Effective Written Communication",
        date: "May 2, 2025",
        category: "Webinar",
        description:
            "A webinar training on effective written communication skills.",
        heroImage: getCloudinaryUrl(IMAGES.EVENTS.EVENT_1),
        body: [
            {
                type: "paragraph",
                text: "Good writing is more than grammar — it is the ability to convey ideas with clarity, structure, and purpose. In today's fast-paced business environment, professionals are expected to communicate effectively across emails, reports, proposals, and digital platforms. Yet many organisations still struggle with poorly written communication that leads to misunderstandings, wasted time, and missed opportunities.",
            },
            {
                type: "paragraph",
                text: "This webinar explored the foundations of effective written communication in the workplace. Participants learned practical techniques for structuring their writing, using plain language, and adapting tone for different audiences and purposes. The session also covered common pitfalls such as ambiguity, excessive jargon, and lack of focus — and how to avoid them. Whether drafting a quick email or preparing a board-level report, the principles shared in this session are designed to help professionals write with confidence, precision, and impact.",
            },
            {
                type: "image-pair",
                images: [
                    { src: getCloudinaryUrl(IMAGES.EVENTS.EVENT_1), alt: "Webinar session on written communication" },
                    { src: getCloudinaryUrl(IMAGES.EVENTS.EVENT_2), alt: "Participants engaging in writing exercises" },
                ],
            },
            {
                type: "paragraph",
                text: "Key takeaways included strategies for organising content logically, techniques for writing concise and action-oriented messages, and frameworks for reviewing and editing work before sending. The facilitator emphasised that writing is a skill that improves with practice and intentionality, and encouraged participants to apply the CLEAR framework — Concise, Logical, Engaging, Accurate, and Relevant — to all professional writing going forward.",
            },
        ],
        relatedSlugs: [
            "effective-written-communication-2",
            "handling-customers-professionally",
        ],
    },
    {
        slug: "effective-written-communication-2",
        title: "Effective Written Communication",
        date: "May 2, 2025",
        category: "Training",
        description:
            "A webinar training on effective written communication skills.",
        heroImage: getCloudinaryUrl(IMAGES.EVENTS.EVENT_1),
        body: [
            {
                type: "paragraph",
                text: "Building on the success of our first session, this follow-up training dived deeper into the practical application of effective written communication in organisational settings. The session focused on real-world scenarios including writing clear meeting agendas, composing persuasive internal proposals, and crafting professional emails that drive action.",
            },
            {
                type: "paragraph",
                text: "Participants engaged in hands-on exercises designed to sharpen their ability to identify and eliminate common writing weaknesses. The session also introduced tools and templates for standardising written communication within teams, helping organisations maintain consistency in tone, format, and quality across all written outputs.",
            },
            {
                type: "image-pair",
                images: [
                    { src: getCloudinaryUrl(IMAGES.EVENTS.EVENT_1), alt: "Training session on communication skills" },
                    { src: getCloudinaryUrl(IMAGES.EVENTS.EVENT_2), alt: "Group discussion during the training" },
                ],
            },
            {
                type: "paragraph",
                text: "By the end of this training, participants had developed a personal action plan for improving their writing habits, including daily practices for self-editing and peer review. The facilitator closed by reminding attendees that effective writing is not about perfection — it is about clarity, purpose, and respect for the reader's time.",
            },
        ],
        relatedSlugs: [
            "effective-written-communication",
            "handling-customers-professionally",
        ],
    },
    {
        slug: "handling-customers-professionally",
        title: "Handling Customers Professionally",
        date: "May 2, 2025",
        category: "Webinar",
        description:
            "A webinar training on handling customers professionally.",
        heroImage: getCloudinaryUrl(IMAGES.EVENTS.EVENT_2),
        body: [
            {
                type: "paragraph",
                text: "Customer service is one of the most visible indicators of an organisation's values and professionalism. How a business handles its customers — especially during challenging interactions — can determine whether it builds loyalty or loses trust. This webinar addressed the practical skills required to engage with customers confidently, calmly, and professionally in any business context.",
            },
            {
                type: "paragraph",
                text: "The session covered key topics including active listening, managing expectations, handling complaints without escalation, and turning negative experiences into positive outcomes. Participants were introduced to the SERVICE model — a step-by-step approach to customer interactions that prioritises empathy, responsiveness, and resolution. Through case studies and role-play exercises, attendees practised responding to common customer scenarios with professionalism and composure.",
            },
            {
                type: "image-pair",
                images: [
                    { src: getCloudinaryUrl(IMAGES.EVENTS.EVENT_2), alt: "Customer service training session" },
                    { src: getCloudinaryUrl(IMAGES.EVENTS.EVENT_1), alt: "Role-play exercise during the webinar" },
                ],
            },
            {
                type: "paragraph",
                text: "The webinar concluded with a discussion on building a customer-centric culture within teams and organisations. Participants left with actionable strategies for improving their personal communication style, de-escalation techniques for high-pressure situations, and a renewed understanding of how professional customer handling directly contributes to business growth and brand reputation.",
            },
        ],
        relatedSlugs: [
            "effective-written-communication",
            "effective-written-communication-2",
        ],
    },
    {
        slug: "leadership-in-uncertain-times",
        title: "Leadership in Uncertain Times",
        date: "April 15, 2025",
        category: "Workshop",
        description:
            "An interactive workshop exploring adaptive leadership strategies for volatile business environments.",
        heroImage: getCloudinaryUrl(IMAGES.EVENTS.EVENT_1),
        body: [
            {
                type: "paragraph",
                text: "In an era defined by rapid change, economic uncertainty, and evolving workforce expectations, the role of leaders has never been more demanding — or more important. This workshop brought together mid-level and senior managers to explore what it means to lead effectively when the rules keep changing and the path forward is unclear.",
            },
            {
                type: "paragraph",
                text: "Participants examined case studies from organisations that successfully navigated periods of disruption, identifying the leadership behaviours and decision-making frameworks that enabled them to adapt, innovate, and maintain stakeholder confidence. The session also addressed the emotional and psychological dimensions of leadership during uncertainty, including managing personal stress, supporting team resilience, and communicating with transparency.",
            },
            {
                type: "image-pair",
                images: [
                    { src: getCloudinaryUrl(IMAGES.EVENTS.EVENT_1), alt: "Workshop on adaptive leadership" },
                    { src: getCloudinaryUrl(IMAGES.EVENTS.EVENT_2), alt: "Participants in breakout discussions" },
                ],
            },
            {
                type: "paragraph",
                text: "Key outcomes from the workshop included a practical toolkit for scenario planning, stakeholder communication templates, and a self-assessment for identifying personal leadership strengths and blind spots under pressure. Attendees agreed that uncertainty is not a barrier to leadership — it is the context in which great leadership is most needed.",
            },
        ],
        relatedSlugs: [
            "effective-written-communication",
            "handling-customers-professionally",
        ],
    },
    {
        slug: "digital-marketing-essentials",
        title: "Digital Marketing Essentials",
        date: "March 20, 2025",
        category: "Training",
        description:
            "A comprehensive training on digital marketing strategies for business growth and brand visibility.",
        heroImage: getCloudinaryUrl(IMAGES.EVENTS.EVENT_1),
        body: [
            {
                type: "paragraph",
                text: "Digital marketing is no longer optional — it is a core business function. Whether you are a startup founder, a marketing manager, or a business owner looking to grow your brand online, understanding the fundamentals of digital marketing is essential for staying competitive in today's marketplace.",
            },
            {
                type: "paragraph",
                text: "This training covered the essential pillars of digital marketing including social media strategy, content marketing, search engine optimisation (SEO), email marketing, and paid advertising. Participants learned how to develop a cohesive digital marketing plan, set measurable goals, and use analytics to track performance and optimise campaigns over time.",
            },
            {
                type: "image-pair",
                images: [
                    { src: getCloudinaryUrl(IMAGES.EVENTS.EVENT_2), alt: "Digital marketing training session" },
                    { src: getCloudinaryUrl(IMAGES.EVENTS.EVENT_1), alt: "Participants learning about SEO strategies" },
                ],
            },
            {
                type: "paragraph",
                text: "The session concluded with a hands-on exercise where participants created a 30-day digital marketing action plan tailored to their own businesses or organisations. The facilitator emphasised that effective digital marketing is not about being everywhere — it is about being strategic, consistent, and authentic in the channels that matter most to your audience.",
            },
        ],
        relatedSlugs: [
            "handling-customers-professionally",
            "leadership-in-uncertain-times",
        ],
    },
    {
        slug: "financial-management-for-entrepreneurs",
        title: "Financial Management for Entrepreneurs",
        date: "February 10, 2025",
        category: "Seminar",
        description:
            "A seminar on financial literacy and management practices for entrepreneurs and small business owners.",
        heroImage: getCloudinaryUrl(IMAGES.EVENTS.EVENT_2),
        body: [
            {
                type: "paragraph",
                text: "Many entrepreneurs start businesses driven by passion, ideas, and market opportunity — but too often, financial management becomes an afterthought. This seminar was designed to bridge the gap between business ambition and financial discipline, helping entrepreneurs build the skills they need to manage money, make informed decisions, and sustain long-term growth.",
            },
            {
                type: "paragraph",
                text: "The session covered fundamental topics including budgeting, cash flow management, pricing strategy, financial record-keeping, and understanding financial statements. Participants also explored common financial pitfalls that small businesses face — from underpricing products to mixing personal and business finances — and learned practical strategies for avoiding them.",
            },
            {
                type: "image-pair",
                images: [
                    { src: getCloudinaryUrl(IMAGES.EVENTS.EVENT_1), alt: "Financial management seminar" },
                    { src: getCloudinaryUrl(IMAGES.EVENTS.EVENT_2), alt: "Entrepreneurs discussing financial strategies" },
                ],
            },
            {
                type: "paragraph",
                text: "By the end of the seminar, participants had a clearer understanding of how to read and interpret their business financials, how to create simple but effective budgets, and how to use financial data to guide strategic decisions. The facilitator closed with a powerful reminder: profitability is not luck — it is the result of intentional financial management.",
            },
        ],
        relatedSlugs: [
            "digital-marketing-essentials",
            "leadership-in-uncertain-times",
        ],
    },
];

/** Look up a single article by its URL slug */
export function getArticleBySlug(slug: string): NewsArticle | undefined {
    return newsArticles.find((a) => a.slug === slug);
}

/** Get related articles for a given slug (falls back to latest if no matches) */
export function getRelatedArticles(
    currentSlug: string,
    limit = 3
): NewsArticle[] {
    const current = getArticleBySlug(currentSlug);
    if (!current) return newsArticles.slice(0, limit);

    const related = current.relatedSlugs
        .map((s) => getArticleBySlug(s))
        .filter((a): a is NewsArticle => !!a);

    // Fill remaining slots with other articles
    if (related.length < limit) {
        const remaining = newsArticles.filter(
            (a) => a.slug !== currentSlug && !current.relatedSlugs.includes(a.slug)
        );
        related.push(...remaining.slice(0, limit - related.length));
    }

    return related.slice(0, limit);
}
