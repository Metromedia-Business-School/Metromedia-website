import { motion } from "framer-motion";
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from "@/components/ui/accordion";

const faqs = [
  {
    question: "Who can apply to Metromedia Business School?",
    answer:
      "Senior executives, mid-level managers, young professionals, entrepreneurs, and family-owned businesses can all apply to our programmes.",
  },
  {
    question: "Do I need a degree to apply?",
    answer:
      "A recognised bachelor's degree is preferred for most programmes. Professional certificates and substantial work experience may be accepted for executive and short courses, subject to admissions review.",
  },
  {
    question: "What documents do I need to submit?",
    answer:
      "You'll need to submit your educational certificates, CV/resume, a passport photograph, and valid identification. Specific programmes may have additional requirements.",
  },
  {
    question: "Is there an interview?",
    answer:
      "Some programmes may require an interview as part of the admissions process. You'll be notified if an interview is required for your chosen programme.",
  },
  {
    question: "Can I apply if I'm still working?",
    answer:
      "Yes! Our programmes are designed for working professionals. We offer flexible scheduling including evening and weekend options.",
  },
  {
    question: "When should I apply?",
    answer:
      "We recommend applying early as spaces are limited. Check our website for current cohort dates and application deadlines.",
  },
];

export const FAQSection = () => {
  return (
    <section className="py-20 bg-background">
      <div className="container max-w-3xl">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <span className="section-badge">FAQs</span>
          <h2 className="section-heading mt-4">
            Metromedia Business School Questions and Answers
          </h2>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.5, delay: 0.1 }}
        >
          <Accordion type="single" collapsible className="w-full">
            {faqs.map((faq, index) => (
              <AccordionItem key={index} value={`item-${index}`} className="border-b border-border">
                <AccordionTrigger className="text-left font-medium hover:text-primary py-4">
                  {faq.question}
                </AccordionTrigger>
                <AccordionContent className="text-muted-foreground pb-4">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </motion.div>
      </div>
    </section>
  );
};
