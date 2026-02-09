import { motion } from "framer-motion";
import { Award, GraduationCap, Star } from "lucide-react";

const features = [
  {
    icon: Award,
    title: "Credibility",
    description:
      "Industry-recognized certifications backed by experienced practitioners and proven methodologies.",
  },
  {
    icon: GraduationCap,
    title: "Outcomes",
    description:
      "Practical skills and strategies you can apply immediately to drive measurable business results.",
  },
  {
    icon: Star,
    title: "Recognition",
    description:
      "Join a network of successful alumni and gain credentials that enhance your professional standing.",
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

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5 },
  },
};

export const WhyMetromedia = () => {
  return (
    <section className="py-20 bg-background">
      <div className="container">
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, margin: "-100px" }}
          transition={{ duration: 0.5 }}
          className="text-center mb-12"
        >
          <span className="section-badge mb-4">Why Metromedia</span>
          <p className="text-muted-foreground mt-4 max-w-3xl mx-auto text-justify">
            Metromedia Business School delivers industry-driven learning designed
            to close your real skill gaps. Backed by years of consulting
            experience, expert faculty, and practical programmes, we focus on
            outcomes that strengthen professionals and organisations. Participants
            gain relevant skills, recognised certifications, and the confidence to
            lead in today's business environment.
          </p>
          <p className="text-muted-foreground mt-4 max-w-3xl mx-auto text-justify">
            Learn from industry experts. Our faculty includes 20+ experienced
            trainers, consultants, and business leaders, supported by 10+ industry
            partners and guest practitioners. Each brings real-world insight,
            practical expertise, and current industry knowledge into every
            programme.
          </p>
        </motion.div>

        <motion.div 
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid md:grid-cols-3 gap-8 mt-12"
        >
          {features.map((feature, index) => (
            <motion.div 
              key={index} 
              variants={itemVariants}
              className="text-center"
            >
              <motion.div 
                whileHover={{ scale: 1.1, rotate: 5 }}
                transition={{ type: "spring", stiffness: 300 }}
                className="w-16 h-16 rounded-full bg-accent mx-auto flex items-center justify-center mb-4"
              >
                <feature.icon className="h-8 w-8 text-primary" />
              </motion.div>
              <h4 className="font-heading text-lg font-semibold mb-2">
                {feature.title}
              </h4>
              <p className="text-sm text-muted-foreground">
                {feature.description}
              </p>
            </motion.div>
          ))}
        </motion.div>
      </div>
    </section>
  );
};
