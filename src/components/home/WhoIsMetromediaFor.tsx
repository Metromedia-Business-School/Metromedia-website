import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { getCloudinaryUrl, IMAGES } from "@/lib/cloudinary";


export const WhoIsMetromediaFor = () => {
  return (
    <section className="py-20 bg-background overflow-hidden">
      <div className="container">
        <div className="grid lg:grid-cols-2 gap-12 items-center">
          {/* Content */}
          <motion.div
            initial={{ opacity: 0, x: -30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, ease: "easeOut" }}
          >
            <span className="section-badge mb-4">Who is Metromedia For</span>
            <p className="text-muted-foreground leading-relaxed mb-6 text-justify">
              Metromedia Business School is for professionals and organisations
              ready to close skill gaps and create real impact. Senior
              executives, mid-level managers, young professionals,
              entrepreneurs, and family-owned businesses all benefit from our
              tailored programmes and expert faculty, gaining the skills,
              insights, and strategies to lead, innovate, and succeed.
            </p>
            <Button variant="outline" onClick={() => window.location.href = '/about'}>
              Learn More
            </Button>
          </motion.div>

          {/* Image */}
          <motion.div 
            initial={{ opacity: 0, x: 30 }}
            whileInView={{ opacity: 1, x: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="relative"
          >
            <img
              src={getCloudinaryUrl(IMAGES.ABOUT_MAIN)}

              alt="Business professionals in training"
              className="rounded-sm shadow-card w-full"
              loading="lazy"
              width="600"
              height="400"
            />
            {/* Decorative elements */}
            <motion.div 
              initial={{ scale: 0 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.3 }}
              className="absolute -bottom-4 -left-4 w-24 h-24 bg-primary/20 rounded-sm -z-10" 
            />
            <motion.div 
              initial={{ scale: 0 }}
              whileInView={{ scale: 1 }}
              viewport={{ once: true }}
              transition={{ duration: 0.4, delay: 0.4 }}
              className="absolute -top-4 -right-4 w-32 h-32 bg-secondary/10 rounded-sm -z-10" 
            />
          </motion.div>
        </div>
      </div>
    </section>
  );
};
