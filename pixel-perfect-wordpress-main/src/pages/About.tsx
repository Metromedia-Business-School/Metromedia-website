import { Layout } from "@/components/layout/Layout";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { FAQSection } from "@/components/home/FAQSection";
import { NewsSection } from "@/components/home/NewsSection";
import team1 from "@/assets/images/team-1.jpg";
import team2 from "@/assets/images/team-2.jpg";
import team4 from "@/assets/images/team-4.jpg";
import team5 from "@/assets/images/team-5.jpg";
import aboutMMBSImage from "@/assets/images/aboutmmbs-image.jpg";
import { Target, Eye } from "lucide-react";
import { motion } from "framer-motion";

const leadershipTeam = [
  {
    name: "Mr. Chris A. Adeniyi, FNIM, FCTI, FCA",
    role: "Head of School",
    description: "Chris Adeniyi is the visionary behind Metromedia Business School and a distinguished accountant and tax expert. As Managing Partner of Adeniyi Christopher & Co., he brings decades of experience in accounting, taxation, and strategic leadership, guiding business owners and executives toward sound financial decisions.",
    image: team2,
  },
  {
    name: "Mr. Ademola Adeniyi B.sc ACIPM",
    role: "Director of Programmes",
    description: "An experienced professional in curriculum design and delivery, Mr. Adeniyi ensures that all programmes are practical, relevant, and aligned with current industry needs.",
    image: team1,
  },
  {
    name: "Mrs. Banke Odelusi",
    role: "Head of Marketing",
    description: "A results driven marketing specialist with a strong record in client engagement and brand growth, leading the school's market positioning and outreach.",
    image: team4,
  },
  {
    name: "Mr. Kehinde Olayinka Adebayo",
    role: "Head of Finance and Accounts",
    description: "A finance expert with proven experience in budget management and resource optimisation, ensuring financial sustainability and operational efficiency.",
    image: team5,
  },
];

const About = () => {
  return (
    <Layout>
      {/* About MMBS Section with Background */}
      <section 
        className="py-20 bg-cover bg-center relative"
        style={{ backgroundImage: `url(${aboutMMBSImage})` }}
      >
        <div className="absolute inset-0 bg-black/40"></div>
        <div className="container relative z-10">
          <div className="max-w-3xl">
            <h1 className="section-heading text-white mb-8">About MMBS</h1>
            <p className="text-white leading-relaxed mb-4 text-justify">
              Metromedia Business School is the learning and development arm of Metromedia 
              Management Services Limited. Founded on over a decade of consulting experience, 
              Metromedia Management Services began operations in 2010 and transitioned into a 
              limited liability company in 2024, establishing the business school to deepen its 
              impact on workforce development.
            </p>
            <p className="text-white leading-relaxed text-justify">
              We focus on developing people and filling practical leaders by combining
              modern management thinking with practical, industry-relevant training.
              Our programmes are designed to help professionals and organisations
              bridge skill gaps while remaining competitive and prepared for growth in a changing market.
            </p>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-16 bg-background">
        <div className="container">
          <div className="grid md:grid-cols-2 gap-12">
            <div className="p-8 rounded-lg" style={{ backgroundColor: "#FFFDF1" }}>
              <div className="flex items-center gap-4 mb-4">
                <div className="w-8 h-8 rounded border-2 border-primary flex items-center justify-center flex-shrink-0">
                  <Target className="h-5 w-5 text-primary" />
                </div>
                <h3 className="font-heading font-semibold text-foreground">Our Mission</h3>
              </div>
              <p className="text-foreground mt-4 text-justify">
                To deliver dynamic, innovative and industry
                relevant programmes and training, that equips
                professionals to thrive through excellence and
                integrity in today's demanding and competitive
                business environment.
              </p>
            </div>
            <div className="p-8 rounded-lg" style={{ backgroundColor: "#EEF3FE" }}>
              <div className="flex items-center gap-4 mb-4">
                <div className="w-8 h-8 rounded border-2 border-primary flex items-center justify-center flex-shrink-0">
                  <Eye className="h-5 w-5 text-primary" />
                </div>
                <h3 className="font-heading font-semibold text-foreground">Our Vision</h3>
              </div>
              <p className="text-foreground mt-4 text-justify">
                To be a leading force in developing self-aware,
                talented, and impactful leaders who drive
                innovation and impact—for themselves, their
                organisations, and the economy.
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* Core Values */}
      <section className="py-20 bg-muted">
        <div className="container max-w-full px-6 lg:px-12">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5 }}
            className="text-center mb-16"
          >
            <span className="section-badge">Our Core Values</span>
            <h2 className="section-heading text-foreground mt-4">Our Core Values</h2>
          </motion.div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            {[
              { title: "Integrity", desc: "We uphold the highest standards of ethics, transparency, and accountability." },
              { title: "Innovation", desc: "We encourage creativity, adaptability, and forward-thinking in learning and research." },
              { title: "Excellence", desc: "We pursue outstanding performance in education, professional development, and outcomes." },
            ].map((value, index) => (
              <div key={index} className="text-center p-6">
                <h4 className="font-heading font-semibold text-base text-foreground mb-2">
                  {value.title}
                </h4>
                <p className="text-xs text-muted-foreground">{value.desc}</p>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:mx-auto md:w-2/3">
            {[
              { title: "Diversity", desc: "We embrace inclusivity, diverse perspectives, and cultural richness." },
              { title: "Collaboration", desc: "We promote teamwork and partnerships across industries, disciplines, and borders." },
            ].map((value, index) => (
              <div key={index} className="text-center p-6">
                <h4 className="font-heading font-semibold text-base text-foreground mb-2">
                  {value.title}
                </h4>
                <p className="text-xs text-muted-foreground">{value.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Leadership and Faculty Member Profiles */}
      <section className="py-20 bg-background">
        <div className="container max-w-full px-6 lg:px-12">
          <motion.div 
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5 }}
            className="text-center mb-16"
          >
            <span className="section-badge">Leadership and Faculty Member Profiles</span>
            <h2 className="section-heading mt-4">Meet Our Leadership Team</h2>
          </motion.div>
          <div className="mb-16">
            <p className="text-muted-foreground text-justify leading-relaxed">
              Our leadership team brings together seasoned professionals with deep expertise across 
              academia, industry, and entrepreneurship. United by a strong commitment to excellence in 
              training and development, they provide the strategic direction that ensures a world class 
              learning experience for every participant. Together, the leadership team fosters a supportive 
              and inclusive learning environment, working closely with faculty and industry partners to 
              deliver programmes that are engaging, relevant, and built for real world business success.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {leadershipTeam.map((member, index) => (
              <div key={index}>
                <div className="w-full aspect-square mb-4 rounded-sm overflow-hidden shadow-card">
                  <img
                    src={member.image}
                    alt={member.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <h4 className="font-semibold text-sm mb-1 text-left">{member.name}</h4>
                <p className="text-xs font-medium text-foreground mb-2 text-left">{member.role}</p>
                <p className="text-xs text-muted-foreground text-justify">{member.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <TestimonialsSection />
      <FAQSection />
      <NewsSection />
    </Layout>
  );
};

export default About;
