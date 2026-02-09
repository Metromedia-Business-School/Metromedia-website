import { Layout } from "@/components/layout/Layout";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { FAQSection } from "@/components/home/FAQSection";
import { NewsSection } from "@/components/home/NewsSection";
import team1 from "@/assets/images/team-1.jpg";
import team2 from "@/assets/images/team-2.jpg";
import team4 from "@/assets/images/team-4.jpg";
import team5 from "@/assets/images/team-5.jpg";
import aboutMMBSImage from "@/assets/images/about-image.jpg";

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
      {/* Hero */}
      <section className="py-16 bg-muted">
        <div className="container">
          <h1 className="section-heading">About MMBS</h1>
          <p className="text-muted-foreground mt-4 max-w-4xl">
            Metromedia Business School is the training and development arm of Metromedia 
            Management Services Limited. Founded on over a decade of consulting experience, 
            Metromedia Management Services began operations in 2010 and transitioned into a 
            limited liability company in 2024, establishing the business school to deepen its 
            impact on workforce development.
          </p>
        </div>
      </section>

      {/* About MMBS Section */}
      <section className="py-20 bg-background relative">
        <div className="w-full">
          <div className="grid lg:grid-cols-2 gap-0 items-stretch">
            <div className="p-12 lg:p-16 flex flex-col justify-center">
              <div className="text-justify">
                <p className="text-muted-foreground leading-relaxed mb-4">
                  Metromedia Business School is the learning and development arm of Metromedia 
                  Management Services Limited. Founded on over a decade of consulting experience, 
                  Metromedia Management Services began operations in 2010 and transitioned into a 
                  limited liability company in 2024, establishing the business school to deepen its 
                  impact on workforce development.
                </p>
                <p className="text-muted-foreground leading-relaxed">
                  We focus on developing people and filling practical leaders by combining
                  modern management thinking with practical, industry-relevant training.
                  Our programmes are designed to help professionals and organisations
                  bridge skill gaps while remaining competitive and prepared for growth in a changing market.
                </p>
              </div>
            </div>
            <div className="h-96 lg:h-auto">
              <img 
                src={aboutMMBSImage} 
                alt="About Metromedia Business School" 
                className="w-full h-full object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-16 bg-muted">
        <div className="container">
          <div className="grid md:grid-cols-2 gap-12">
            <div className="p-8 border border-primary/20 rounded-lg bg-accent/30">
              <span className="section-badge">Our Mission</span>
              <p className="text-muted-foreground mt-4 text-justify">
                To deliver dynamic, innovative and industry
                relevant programmes and training, that equips
                professionals to thrive through excellence and
                integrity in today's demanding and competitive
                business environment.
              </p>
            </div>
            <div className="p-8 border border-primary/20 rounded-lg bg-accent/30">
              <span className="section-badge">Our Vision</span>
              <p className="text-muted-foreground mt-4 text-justify">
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
        <div className="container">
          <div className="max-w-4xl mx-auto text-center mb-16 p-8 border border-primary/20 rounded-lg bg-accent/30">
            <h2 className="section-heading text-foreground">Our Core Values</h2>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 mb-8">
            {[
              { title: "Integrity", desc: "We uphold the highest standards of ethics, transparency, and accountability." },
              { title: "Innovation", desc: "We encourage creativity, adaptability, and forward-thinking in learning and research." },
              { title: "Excellence", desc: "We pursue outstanding performance in education, professional development, and outcomes." },
            ].map((value, index) => (
              <div key={index} className="text-center p-6">
                <h4 className="font-heading font-semibold text-lg text-foreground mb-2">
                  {value.title}
                </h4>
                <p className="text-sm text-muted-foreground">{value.desc}</p>
              </div>
            ))}
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:mx-auto md:w-2/3">
            {[
              { title: "Diversity", desc: "We embrace inclusivity, diverse perspectives, and cultural richness." },
              { title: "Collaboration", desc: "We promote teamwork and partnerships across industries, disciplines, and borders." },
            ].map((value, index) => (
              <div key={index} className="text-center p-6">
                <h4 className="font-heading font-semibold text-lg text-foreground mb-2">
                  {value.title}
                </h4>
                <p className="text-sm text-muted-foreground">{value.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Leadership and Faculty Member Profiles */}
      <section className="py-20 bg-background">
        <div className="container max-w-full px-6 lg:px-12">
          <div className="max-w-4xl mx-auto text-center mb-16 p-8 border border-primary/20 rounded-lg bg-muted">
            <span className="section-badge">Leadership and Faculty Member Profiles</span>
            <p className="text-muted-foreground mt-6 text-justify leading-relaxed">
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
              <div key={index} className="text-center">
                <div className="w-full aspect-square mb-4 rounded-sm overflow-hidden shadow-card">
                  <img
                    src={member.image}
                    alt={member.name}
                    className="w-full h-full object-cover"
                  />
                </div>
                <h4 className="font-semibold text-sm mb-1">{member.name}</h4>
                <p className="text-xs font-medium text-primary mb-2">{member.role}</p>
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
