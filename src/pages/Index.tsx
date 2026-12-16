import { Layout } from "@/components/layout/Layout";
import { SEO } from "@/components/SEO";
import { HeroSection } from "@/components/home/HeroSection";
import { WhoIsMetromediaFor } from "@/components/home/WhoIsMetromediaFor";
import { ProgrammesOverview } from "@/components/home/ProgrammesOverview";
import { WhyMetromedia } from "@/components/home/WhyMetromedia";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { FAQSection } from "@/components/home/FAQSection";
import { NewsSection } from "@/components/home/NewsSection";

const Index = () => {
  return (
    <Layout>
      <SEO path="/" />
      <HeroSection />
      <WhoIsMetromediaFor />
      <ProgrammesOverview />
      <WhyMetromedia />
      <TestimonialsSection />
      <FAQSection />
      <NewsSection />
    </Layout>
  );
};

export default Index;
