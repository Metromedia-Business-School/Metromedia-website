import { motion } from "framer-motion";
import { Quote, Twitter, Linkedin, Facebook } from "lucide-react";
import team1 from "@/assets/images/team-1.jpg";
import team2 from "@/assets/images/team-2.jpg";
import team3 from "@/assets/images/team-3.jpg";

const testimonials = [
  {
    quote:
      "Metromedia Business School is very practical. I moved from ideas to action fast, and the results showed within weeks. What I learned went straight into my work. If you want training that actually delivers, this works.",
    name: "Moses Olaitan",
    role: "Sales Manager",
    image: team1,
  },
  {
    quote:
      "The sessions were clear and straight to the point. I gained confidence and a better way of approaching my work almost immediately. Metromedia is for people who want growth, not just another certificate.",
    name: "Funmi Olaleye",
    role: "Society of Chartered Accountants of Nigeria",
    image: team2,
  },
  {
    quote:
      "The programme changed how we approach strategy and communication at Estaport Schools. We have seen real improvements in how things run. Metromedia delivers training you can apply and see results from quickly.",
    name: "Adenike Olatunde",
    role: "Estaport Schools, Lagos",
    image: team3,
  },
];

const containerVariants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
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

export const TestimonialsSection = () => {
  return (
    <section className="py-20 bg-muted overflow-hidden">
      <div className="container">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.5 }}
          className="mb-12"
        >
          <span className="section-badge">Success Highlights</span>
          <h2 className="section-heading mt-4">Real learning. Real Impact.</h2>
          <p className="text-muted-foreground mt-4 max-w-3xl">
            Our programmes have helped professionals improve performance, advance
            careers, and drive measurable growth within their organisations. From
            emerging leaders to senior executives, our learners leave better
            equipped to lead, innovate, and deliver results.
          </p>
        </motion.div>

        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid md:grid-cols-3 gap-8"
        >
          {testimonials.map((testimonial, index) => (
            <motion.div
              key={index}
              variants={cardVariants}
              whileHover={{ y: -5, transition: { duration: 0.2 } }}
              className="bg-card p-6 rounded-sm shadow-soft border border-border transition-shadow hover:shadow-card"
            >
              <Quote className="h-8 w-8 text-primary/30 mb-4" />
              <p className="text-sm text-muted-foreground mb-6 leading-relaxed">
                {testimonial.quote}
              </p>
              <div className="flex items-center gap-4">
                <img
                  src={testimonial.image}
                  alt={testimonial.name}
                  className="w-12 h-12 rounded-full object-cover"
                />
                <div>
                  <h5 className="font-semibold text-sm">{testimonial.name}</h5>
                  <p className="text-xs text-muted-foreground">
                    {testimonial.role}
                  </p>
                </div>
              </div>
              <div className="flex gap-2 mt-4">
                <motion.a 
                  href="#" 
                  whileHover={{ scale: 1.2 }}
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  <Twitter className="h-4 w-4" />
                </motion.a>
                <motion.a 
                  href="#" 
                  whileHover={{ scale: 1.2 }}
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  <Linkedin className="h-4 w-4" />
                </motion.a>
                <motion.a 
                  href="#" 
                  whileHover={{ scale: 1.2 }}
                  className="text-muted-foreground hover:text-primary transition-colors"
                >
                  <Facebook className="h-4 w-4" />
                </motion.a>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};
