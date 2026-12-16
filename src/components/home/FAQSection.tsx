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
      "Our programmes are designed for business leaders, senior and middle managers, entrepreneurs, professionals looking to advance their careers, and owners of small and medium enterprises.",
  },
  {
    question: "Do I need a degree to apply?",
    answer:
      "A recognised bachelor's degree is preferred for most programmes. Professional certificates and substantial work experience may be accepted for executive and short courses, subject to admissions review.",
  },
  {
    question: "What documents do I need to submit?",
    answer:
      "Applicants typically provide academic transcripts, a current CV, professional certificates, and any relevant testimonials or references. Specific programmes may have additional requirements.",
  },
  {
    question: "Is there an interview?",
    answer:
      "Yes, shortlisted applicants may be invited to an interview so we can better understand your goals and fit with the programme.",
  },
  {
    question: "Can I apply if I'm still working?",
    answer:
      "Yes; our programmes are structured to accommodate working professionals with flexible schedules including weekend, hybrid, or evening sessions where applicable.",
  },
  {
    question: "When should I apply?",
    answer:
      "We recommend you start your application at least 4 to 6 weeks before the intake you wish to join to allow time for document preparation and interview scheduling.",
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
