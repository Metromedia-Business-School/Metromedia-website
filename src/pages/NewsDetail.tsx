import { useParams, Link, Navigate } from "react-router-dom";
import { Layout } from "@/components/layout/Layout";
import { SEO } from "@/components/SEO";
import { ArticleJsonLd } from "@/components/JsonLd";
import { Button } from "@/components/ui/button";
import { Calendar, ChevronRight } from "lucide-react";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { FAQSection } from "@/components/home/FAQSection";
import {
    getArticleBySlug,
    getRelatedArticles,
    type ContentBlock,
} from "@/data/newsData";
import { useNewsArticles } from "@/hooks/useNewsArticles";

const NewsDetail = () => {
    const { slug } = useParams<{ slug: string }>();
    const allArticles = useNewsArticles();
    const article = slug
      ? allArticles.find((a) => a.slug === slug) ?? getArticleBySlug(slug)
      : undefined;

    if (!article) return <Navigate to="/news" replace />;

    const related = allArticles.filter((a) => a.slug !== article.slug).slice(0, 3);

    return (
        <Layout>
            <SEO
                title={article.title}
                description={article.body?.[0]?.text?.slice(0, 155) || article.description || article.title}
                path={`/news/${article.slug}`}
                image={article.heroImage}
                type="article"
                publishedTime={article.date}
            />
            <ArticleJsonLd
                title={article.title}
                description={article.body?.[0]?.text?.slice(0, 155) || article.description || article.title}
                datePublished={article.date}
                image={article.heroImage}
                url={`/news/${article.slug}`}
            />
            {/* Article Header */}
            <section className="pt-16 pb-8 bg-background">
                <div className="container">
                    {/* Breadcrumb */}
                    <nav className="flex items-center gap-1 text-sm text-muted-foreground mb-8">
                        <Link to="/news" className="hover:text-primary transition-colors">News</Link>
                        <ChevronRight className="h-3.5 w-3.5" />
                        <span className="text-foreground font-medium truncate max-w-[200px] md:max-w-none">{article.title}</span>
                    </nav>

                    <div className="text-center">
                        <h1 className="section-heading mb-4">{article.title}</h1>
                        <div className="flex items-center justify-center gap-2 text-muted-foreground text-sm">
                            <Calendar className="h-4 w-4" />
                            <span>{article.date}</span>
                        </div>
                    </div>
                </div>
            </section>

            {/* Hero Image */}
            <section className="pb-8 bg-background">
                <div className="container">
                    <div className="rounded-xl overflow-hidden">
                        <img
                            src={article.heroImage}
                            alt={article.title}
                            className="w-full h-auto object-cover max-h-[500px]"
                            loading="eager"
                        />
                    </div>
                </div>
            </section>

            {/* Article Body */}
            <section className="pb-16 bg-background">
                <div className="container">
                    <div className="flex flex-col gap-8">
                        {article.body.map((block: ContentBlock, i: number) => {
                            if (block.type === "paragraph") {
                                return (
                                    <p
                                        key={i}
                                        className="text-muted-foreground leading-relaxed text-base md:text-lg text-justify"
                                    >
                                        {block.text}
                                    </p>
                                );
                            }

                            if (block.type === "image-pair" && block.images) {
                                return (
                                    <div
                                        key={i}
                                        className="grid grid-cols-1 md:grid-cols-2 gap-4"
                                    >
                                        {block.images.map((img, j) => (
                                            <div
                                                key={j}
                                                className="rounded-xl overflow-hidden"
                                            >
                                                <img
                                                    src={img.src}
                                                    alt={img.alt}
                                                    className="w-full h-auto object-cover"
                                                    loading="lazy"
                                                />
                                            </div>
                                        ))}
                                    </div>
                                );
                            }

                            return null;
                        })}
                    </div>
                </div>
            </section>

            {/* Related News */}
            <section className="py-20 bg-muted">
                <div className="container">
                    <div className="text-center mb-12">
                        <span className="section-badge">More Stories</span>
                        <h2 className="section-heading mt-4">
                            Metromedia Business School Latest News and Updates
                        </h2>
                    </div>

                    <div className="grid md:grid-cols-3 gap-8">
                        {related.map((item) => (
                            <Link
                                key={item.slug}
                                to={`/news/${item.slug}`}
                                className="block"
                            >
                                <article className="bg-card rounded-lg overflow-hidden shadow-soft card-hover border border-border group h-full">
                                    <div className="relative aspect-[4/5] overflow-hidden">
                                        <img
                                            src={item.heroImage}
                                            alt={item.title}
                                            className="w-full h-full object-cover md:group-hover:scale-105 transition-transform duration-300"
                                            loading="lazy"
                                            width="400"
                                            height="500"
                                        />
                                        <span className="absolute top-4 left-4 bg-primary text-primary-foreground text-xs font-medium px-3 py-1 rounded-full">
                                            {item.category}
                                        </span>
                                    </div>
                                    <div className="p-6">
                                        <h3 className="font-heading font-semibold text-lg mb-2 line-clamp-2 md:group-hover:text-primary transition-colors">
                                            {item.title}
                                        </h3>
                                        <p className="text-sm text-muted-foreground mb-4">
                                            {item.description}
                                        </p>
                                        <p className="text-xs text-muted-foreground">
                                            {item.date}
                                        </p>
                                    </div>
                                </article>
                            </Link>
                        ))}
                    </div>

                    <div className="text-center mt-8">
                        <Link to="/news">
                            <Button variant="outline">Read more</Button>
                        </Link>
                    </div>
                </div>
            </section>

            <TestimonialsSection />
            <FAQSection />
        </Layout>
    );
};

export default NewsDetail;
