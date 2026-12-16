import { Helmet } from "react-helmet-async";

const organizationSchema = {
    "@context": "https://schema.org",
    "@type": "EducationalOrganization",
    name: "Metromedia Business School",
    alternateName: "MMBS",
    url: "https://mmbs.com.ng",
    logo: "https://res.cloudinary.com/dxvcefhgg/image/upload/f_auto,q_auto/mmbs/logo",

    description:
        "Metromedia Business School offers executive training and professional development programmes in Lagos, Nigeria.",
    address: {
        "@type": "PostalAddress",
        streetAddress:
            "2nd Floor, Right Wing, Emmanuel Plaza, 23b Fatai Atere Way, Matori, Mushin",
        addressLocality: "Lagos",
        addressCountry: "NG",
    },
    contactPoint: {
        "@type": "ContactPoint",
        telephone: "+234-802-301-8907",
        email: "metromediabusinessschool24@gmail.com",
        contactType: "admissions",
    },
    sameAs: [
        "https://facebook.com/metromediabusinessschool",
        "https://instagram.com/metromediabusinessschool",
        "https://linkedin.com/company/metromedia-business-school",
    ],
};

export const JsonLd = () => (
    <Helmet>
        <script type="application/ld+json">
            {JSON.stringify(organizationSchema)}
        </script>
    </Helmet>
);

export const ArticleJsonLd = ({
    title,
    description,
    datePublished,
    image,
    url,
}: {
    title: string;
    description: string;
    datePublished: string;
    image: string;
    url: string;
}) => {
    const schema = {
        "@context": "https://schema.org",
        "@type": "Article",
        headline: title,
        description,
        datePublished,
        image: image.startsWith("http") ? image : `https://mmbs.com.ng${image}`,
        url: `https://mmbs.com.ng${url}`,
        author: {
            "@type": "Organization",
            name: "Metromedia Business School",
        },
        publisher: {
            "@type": "Organization",
            name: "Metromedia Business School",
            logo: { "@type": "ImageObject", url: "https://res.cloudinary.com/dxvcefhgg/image/upload/f_auto,q_auto/mmbs/logo" },

        },
    };

    return (
        <Helmet>
            <script type="application/ld+json">{JSON.stringify(schema)}</script>
        </Helmet>
    );
};
