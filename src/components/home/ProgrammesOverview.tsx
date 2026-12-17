import { motion } from "framer-motion";
import { GraduationCap, Briefcase, Users, Lightbulb } from "lucide-react";
import { Button } from "@/components/ui/button";
import { useBannerSettings } from "@/hooks/useBannerSettings";

const programmes = [
  {
    icon: GraduationCap,
    title: "Management Development Program (MDP)",
    description:
      "For senior executives and leaders, focusing on strategic management, leadership and decision-making.",
  },
  {
    icon: Briefcase,
    title: "Management Skills Program (MSP)",
    description:
      "For mid-level managers and professionals, improving business development, entrepreneurship, and accountability.",
  },
  {
    icon: Users,
    title: "Business Skills Program (BSP)",
    description:
      "For young professionals and small business owners building foundational skills in management, marketing, and finance.",
  },
  {
    icon: Lightbulb,
    title: "Customised Training",
    description:
      "Tailored programmes designed for your company or industry needs.",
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

const itemVariants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5 },
  },
};

export const ProgrammesOverview = () => {
  const { apply_url } = useBannerSettings();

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
          <span className="section-badge mb-4">Overview of our programs</span>
          <h2 className="section-heading mt-4">
            We offer targeted learning solutions
            <span className="block mt-2">
              for every stage of professional growth
            </span>
          </h2>
          <p className="text-muted-foreground mt-4 max-w-2xl mx-auto">
            Each programme blends practical learning, expert guidance, and
            industry relevance to equip professionals and organisations for
            measurable impact.
          </p>
        </motion.div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-100px" }}
          className="grid md:grid-cols-2 gap-6"
        >
          {programmes.map((programme, index) => (
            <motion.div
              key={index}
              variants={itemVariants}
              whileHover={{ y: -5, transition: { duration: 0.2 } }}
              className="bg-card p-6 rounded-sm shadow-soft border border-border transition-shadow hover:shadow-card"
            >
              <div className="w-12 h-12 rounded-sm bg-accent flex items-center justify-center mb-4">
                <programme.icon className="h-6 w-6 text-primary" />
              </div>
              <h3 className="font-heading text-lg font-semibold mb-2">
                {programme.title}
              </h3>
              <p className="text-sm text-muted-foreground">
                {programme.description}
              </p>
            </motion.div>
          ))}
        </motion.div>

        <motion.div
          initial={{ opacity: 0, y: 20 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="text-center mt-8"
        >
          <Button asChild className="btn-secondary">
            <a href={apply_url} target="_blank" rel="noreferrer">
              Apply Now
            </a>
          </Button>
        </motion.div>
      </div>
    </section>
  );
};
