import { Helmet } from "react-helmet-async";

interface SEOProps {
    title?: string;
    description?: string;
    path?: string;
    image?: string;
    type?: "website" | "article";
    publishedTime?: string;
}

const SITE = {
    name: "Metromedia Business School",
    url: "https://mmbs.com.ng",
    defaultTitle: "Metromedia Business School | Best Business School in Lagos",
    defaultDescription:
        "Metromedia Business School offers executive training and professional development programmes in Lagos. Learn from industry experts and transform your career.",
    defaultImage: "/social-preview.webp",
};

export const SEO = ({
    title,
    description = SITE.defaultDescription,
    path = "/",
    image = SITE.defaultImage,
    type = "website",
    publishedTime,
}: SEOProps) => {
    const fullTitle = title ? `${title} | ${SITE.name}` : SITE.defaultTitle;
    const url = `${SITE.url}${path}`;
    const imageUrl = image.startsWith("http") ? image : `${SITE.url}${image}`;

    return (
        <Helmet>
            <title>{fullTitle}</title>
            <meta name="description" content={description} />
            <link rel="canonical" href={url} />

            {/* Open Graph */}
            <meta property="og:title" content={fullTitle} />
            <meta property="og:description" content={description} />
            <meta property="og:url" content={url} />
            <meta property="og:image" content={imageUrl} />
            <meta property="og:image:width" content="1200" />
            <meta property="og:image:height" content="630" />
            <meta property="og:type" content={type} />
            <meta property="og:site_name" content={SITE.name} />
            {publishedTime && (
                <meta property="article:published_time" content={publishedTime} />
            )}

            {/* Twitter */}
            <meta name="twitter:card" content="summary_large_image" />
            <meta name="twitter:title" content={fullTitle} />
            <meta name="twitter:description" content={description} />
            <meta name="twitter:image" content={imageUrl} />
        </Helmet>
    );
};
