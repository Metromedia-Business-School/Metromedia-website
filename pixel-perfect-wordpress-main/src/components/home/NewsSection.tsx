import { motion } from "framer-motion";
import { Link } from "react-router-dom";
import { Button } from "@/components/ui/button";
import event1 from "@/assets/images/event-1.webp";
import event2 from "@/assets/images/event-2.webp";

const news = [
  {
    image: event1,
    title: "EFFECTIVE WRITTEN COMMUNICATION",
    description:
      "A webinar training on effective written communication skills.",
    date: "May 2 2026",
  },
  {
    image: event1,
    title: "EFFECTIVE WRITTEN COMMUNICATION",
    description:
      "A webinar training on effective written communication skills.",
    date: "May 2 2026",
  },
  {
    image: event2,
    title: "HANDLING CUSTOMERS PROFESSIONALLY",
    description:
      "A webinar training on handling customers professionally.",
    date: "May 2 2026",
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.1,
    },
  },
};

const cardVariants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5 },
  },
};

export const NewsSection = () => {
  return (
    <section className="py-20 bg-muted">
      <div className="container">
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <span className="section-badge">News and Updates</span>
          <h2 className="section-heading mt-4">
            Metromedia Business School Latest News and Updates
          </h2>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid md:grid-cols-3 gap-8"
        >
          {news.map((item, index) => (
            <motion.div
              key={index}
              variants={cardVariants}
              whileHover={{ y: -5, transition: { duration: 0.2 } }}
              className="bg-card rounded-sm overflow-hidden shadow-soft border border-border transition-shadow hover:shadow-card"
            >
              <div className="aspect-[4/5] overflow-hidden">
                <motion.img
                  whileHover={{ scale: 1.05 }}
                  transition={{ duration: 0.3 }}
                  src={item.image}
                  alt={item.title}
                  className="w-full h-full object-cover"
                  loading="lazy"
                  width="400"
                  height="500"
                />
              </div>
              <div className="p-6">
                <h3 className="font-heading font-semibold text-lg mb-2 line-clamp-2">
                  {item.title}
                </h3>

                <p className="text-sm text-muted-foreground mb-4">
                  {item.description}
                </p>
                <p className="text-xs text-muted-foreground">{item.date}</p>
              </div>
            </motion.div>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.3 }}
          className="text-center mt-8"
        >
          <Link to="/news" aria-label="Read all latest news and updates">
            <Button variant="outline">
              Read all news
            </Button>
          </Link>

        </motion.div>
      </div>
    </section>
  );
};
