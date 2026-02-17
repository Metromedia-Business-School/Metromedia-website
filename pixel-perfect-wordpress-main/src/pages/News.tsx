import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { FAQSection } from "@/components/home/FAQSection";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import event1 from "@/assets/images/event-1.webp";
import event2 from "@/assets/images/event-2.webp";

const newsItems = [
  {
    image: event1,
    title: "EFFECTIVE WRITTEN COMMUNICATION",
    description: "A webinar training on effective written communication skills.",
    date: "May 2 2026",
    category: "Webinar",
  },
  {
    image: event1,
    title: "EFFECTIVE WRITTEN COMMUNICATION",
    description: "A webinar training on effective written communication skills.",
    date: "May 2 2026",
    category: "Training",
  },
  {
    image: event2,
    title: "HANDLING CUSTOMERS PROFESSIONALLY",
    description: "A webinar training on handling customers professionally.",
    date: "May 2 2026",
    category: "Webinar",
  },
  {
    image: event1,
    title: "EFFECTIVE WRITTEN COMMUNICATION",
    description: "A webinar training on effective written communication skills.",
    date: "May 2 2026",
    category: "Training",
  },
  {
    image: event1,
    title: "EFFECTIVE WRITTEN COMMUNICATION",
    description: "A webinar training on effective written communication skills.",
    date: "May 2 2026",
    category: "Workshop",
  },
  {
    image: event2,
    title: "HANDLING CUSTOMERS PROFESSIONALLY",
    description: "A webinar training on handling customers professionally.",
    date: "May 2 2026",
    category: "Seminar",
  },
];

const News = () => {
  return (
    <Layout>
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
            {newsItems.map((item, index) => (
              <article
                key={index}
                className="bg-card rounded-lg overflow-hidden shadow-soft card-hover border border-border group"
              >
                <div className="relative aspect-[4/5] overflow-hidden">
                  <img
                    src={item.image}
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
            ))}
          </div>

          <div className="text-center mt-12">
            <Button variant="outline" className="border-primary text-primary md:hover:bg-primary md:hover:text-primary-foreground transition-all duration-300">
              Load More
            </Button>
          </div>
        </div>
      </section>

      <TestimonialsSection />
      <FAQSection />
    </Layout>
  );
};

export default News;
