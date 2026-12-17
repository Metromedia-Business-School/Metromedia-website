import { motion } from "framer-motion";
import { Button } from "@/components/ui/button";
import { useBannerSettings } from "@/hooks/useBannerSettings";
import { getCloudinaryUrl, IMAGES } from "@/lib/cloudinary";

import { useState } from "react";

export const HeroSection = () => {
  const [heroButtonHover, setHeroButtonHover] = useState(false);
  const { apply_url } = useBannerSettings();

  return (
    <section className="relative min-h-[600px] lg:min-h-[700px] flex items-center overflow-hidden">
      {/* Optimized Background Image for LCP */}
      <div className="absolute inset-0 z-0">
        <img 
          src={getCloudinaryUrl(IMAGES.HERO_BG)} 
          alt="Metromedia Business School Hero" 
          className="w-full h-full object-cover"
          fetchPriority="high"
          decoding="async"
          width="1920"
          height="1080"
        />
        {/* Optional overlay to ensure text readability if the image is bright */}
        <div className="absolute inset-0 bg-black/20" />
      </div>

      {/* Content */}
      <div className="container relative z-10">
        <div className="max-w-2xl">
          <motion.h1 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, ease: "easeOut" }}
            className="font-heading text-4xl md:text-5xl lg:text-6xl font-bold text-white leading-tight mb-6"
          >
            Capacity Building
            <span className="block text-primary">for Business Growth</span>
          </motion.h1>
          <motion.p 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.1, ease: "easeOut" }}
            className="text-lg text-white/90 mb-8 max-w-lg"
          >
            Become a better business leader by closing skill gaps, growing your
            talents, and leading for real business impact.
          </motion.p>
          <motion.div 
            initial={{ opacity: 0, y: 30 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.6, delay: 0.2, ease: "easeOut" }}
            className="flex flex-col sm:flex-row gap-4"
          >
            <Button asChild className="btn-primary">
              <a href={apply_url} target="_blank" rel="noreferrer">
                Get Started
              </a>
            </Button>
            <Button
              style={{
                backgroundColor: heroButtonHover ? "white" : "#1B073B",
                color: heroButtonHover ? "#1B073B" : "white"
              }}
              className="font-medium px-6 py-3 rounded-sm transition-all duration-300"
              onClick={() => window.location.href = '/programmes'}
              onMouseEnter={() => setHeroButtonHover(true)}
              onMouseLeave={() => setHeroButtonHover(false)}
            >
              Explore Our Programmes
            </Button>
          </motion.div>
        </div>
      </div>
    </section>
  );
};
