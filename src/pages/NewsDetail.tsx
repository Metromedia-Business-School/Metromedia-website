import { useEffect, useState } from "react";
import { useParams, Link, Navigate } from "react-router-dom";
import { trackNewsView } from "@/services/analytics.service";
import { getNewsArticleBySlug } from "@/services/news.service";
import { Layout } from "@/components/layout/Layout";
import { SEO } from "@/components/SEO";
import { ArticleJsonLd } from "@/components/JsonLd";
import { Button } from "@/components/ui/button";
import { Calendar, ChevronRight } from "lucide-react";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { FAQSection } from "@/components/home/FAQSection";
import {
    getArticleBySlug,
    type ContentBlock,
    type NewsArticle,
} from "@/data/newsData";
import {
    mapRemoteArticle,
    useNewsArticlesWithStatus,
} from "@/hooks/useNewsArticles";

const NewsDetail = () => {
    const { slug } = useParams<{ slug: string }>();
    const { articles: allArticles, loading } = useNewsArticlesWithStatus();
    const [directArticle, setDirectArticle] = useState<NewsArticle | null>(null);
    const [directLoading, setDirectLoading] = useState(false);

    const matchedArticle = slug
      ? allArticles.find((a) => a.slug === slug) ?? getArticleBySlug(slug)
      : undefined;

    useEffect(() => {
        setDirectArticle(null);
        if (!slug || matchedArticle) return;
        let active = true;
        setDirectLoading(true);
        getNewsArticleBySlug(slug)
          .then((record) => {
            if (!active) return;
            setDirectArticle(record ? mapRemoteArticle(record) : null);
          })
          .catch(() => {
            if (active) setDirectArticle(null);
          })
          .finally(() => {
            if (active) setDirectLoading(false);
          });
        return () => {
          active = false;
        };
    }, [slug, matchedArticle]);

    const article = matchedArticle ?? directArticle ?? undefined;

    useEffect(() => {
        if (article?.slug && !loading && !directLoading) {
            trackNewsView(article.slug);
        }
    }, [article?.slug, loading, directLoading]);

    if (!article && (loading || directLoading)) {
        return (
            <Layout>
                <section className="py-20 bg-background">
                    <div className="container max-w-4xl space-y-6">
                        <div className="h-6 w-48 rounded bg-muted animate-pulse" />
                        <div className="h-10 w-3/4 mx-auto rounded bg-muted animate-pulse" />
                        <div className="aspect-[16/9] w-full rounded-xl bg-muted animate-pulse" />
                        <div className="space-y-3">
                            <div className="h-4 w-full rounded bg-muted animate-pulse" />
                            <div className="h-4 w-5/6 rounded bg-muted animate-pulse" />
                        </div>
                    </div>
                </section>
            </Layout>
        );
    }

    if (!article) return <Navigate to="/news" replace />;

    const related = allArticles.filter((a) => a.slug !== article.slug).slice(0, 3);
    const seoDescription =
      article.description || article.body?.[0]?.text?.slice(0, 155) || article.title;

    return (
        <Layout>
            <SEO
                title={article.title}
                description={seoDescription}
                path={`/news/${article.slug}`}
                image={article.heroImage}
                type="article"
                publishedTime={article.date}
            />
            <ArticleJsonLd
                title={article.title}
                description={seoDescription}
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
                        <div className="flex flex-wrap items-center justify-center gap-3 text-muted-foreground text-sm">
                            <span className="inline-flex items-center gap-1.5">
                                <Calendar className="h-4 w-4" />
                                <span>{article.date}</span>
                            </span>
                            {article.authorName && (
                                <span>· Posted by {article.authorName}</span>
                            )}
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
                            if (block.type === "html" && block.html) {
                                return (
                                    <div
                                        key={i}
                                        className="text-muted-foreground leading-relaxed text-base md:text-lg space-y-4 [&_h2]:font-heading [&_h2]:text-xl [&_h2]:font-bold [&_h2]:text-foreground [&_a]:text-primary [&_a]:underline [&_ul]:list-disc [&_ul]:pl-5 [&_ol]:list-decimal [&_ol]:pl-5"
                                        dangerouslySetInnerHTML={{ __html: block.html }}
                                    />
                                );
                            }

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

                        {article.insideImages && article.insideImages.length > 0 && (
                            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                                {article.insideImages.map((src, idx) => (
                                    <div key={idx} className="rounded-xl overflow-hidden">
                                        <img
                                            src={src}
                                            alt={`${article.title} ${idx + 1}`}
                                            className="w-full h-auto object-cover"
                                            loading="lazy"
                                        />
                                    </div>
                                ))}
                            </div>
                        )}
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
                                            src={item.thumbnailImage || item.heroImage}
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
