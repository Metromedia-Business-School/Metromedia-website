import { useState } from "react";
import { Layout } from "@/components/layout/Layout";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { FAQSection } from "@/components/home/FAQSection";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { Link } from "react-router-dom";
import { useNewsArticles } from "@/hooks/useNewsArticles";

const PAGE_SIZE = 6;

const News = () => {
  const articles = useNewsArticles();
  const [visibleCount, setVisibleCount] = useState(PAGE_SIZE);
  const visibleArticles = articles.slice(0, visibleCount);
  const hasMore = visibleCount < articles.length;

  return (
    <Layout>
      <SEO
        title="News & Updates"
        description="Stay informed with the latest news, insights, and updates from Metromedia Business School. Read about executive education, leadership, and business trends."
        path="/news"
      />
      {/* Hero */}
      <section className="py-16 bg-muted">
        <div className="container">
          <div className="text-center">
            <span className="section-badge">News and Updates</span>
            <h1 className="section-heading mt-4">
              Metromedia Business School Latest News and Updates
            </h1>
          </div>
        </div>
      </section>

      {/* News Grid */}
      <section className="py-16 bg-background">
        <div className="container">
          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-8">
            {visibleArticles.map((item) => (
              <Link key={item.slug} to={`/news/${item.slug}`} className="block">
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
                    <p className="text-xs text-muted-foreground">{item.date}</p>
                  </div>
                </article>
              </Link>
            ))}
          </div>

          {hasMore && (
            <div className="text-center mt-12">
              <Button
                variant="outline"
                onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                className="border-primary text-primary md:hover:bg-primary md:hover:text-primary-foreground transition-all duration-300"
              >
                Load More
              </Button>
            </div>
          )}
        </div>
      </section>

      <TestimonialsSection />
      <FAQSection />
    </Layout>
  );
};

export default News;
