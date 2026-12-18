import { Layout } from "@/components/layout/Layout";
import { SEO } from "@/components/SEO";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { FAQSection } from "@/components/home/FAQSection";
import { NewsSection } from "@/components/home/NewsSection";
// Using placeholder for missing team images to ensure build success
import { getCloudinaryUrl, IMAGES } from "@/lib/cloudinary";
import { useSchoolPeople } from "@/hooks/useSchoolPeople";
import { PLACEHOLDER_PERSON_IMAGE } from "@/services/images.service";

import { Target, Eye } from "lucide-react";
import { motion } from "framer-motion";

const leadershipTeam = [
  {
    name: "Mr. Chris A. Adeniyi, FNIM, FCTI, FCA",
    role: "Head of School",
    description: "Chris Adeniyi is the visionary behind Metromedia Business School and a distinguished accountant and tax expert. As Managing Partner of Adeniyi Christopher & Co., he brings decades of experience in accounting, taxation, and strategic leadership, guiding business owners and executives toward sound financial decisions.",
    image: getCloudinaryUrl(IMAGES.TEAM.CHRIS),

  },
  {
    name: "Mr. Ademola O. Adeniyi, B.Sc., ACIPM",
    role: "Director of Programmes",
    description: "Acting Director General. Graduate of Industrial Relations and Personnel management. An experienced Human Resource professional with a demonstrated history of working in the financial service industry. HR generalist skills, including but not limited to the areas of employee relations, compensation, training and development, staffing and workforce planning also skilled in financial analysis, Operations Management, Leadership, Strategic Planning, Change Management, Performance Management, Project management, and Product Management.",
    image: getCloudinaryUrl(IMAGES.TEAM.ADEMOLA),

  },
  {
    name: "Mrs. Banke Odelusi",
    role: "Head of Marketing",
    description: "A results driven marketing specialist with a strong record in client engagement and brand growth, leading the school's market positioning and outreach.",
    image: getCloudinaryUrl(IMAGES.STYLISH_OFFICE),

  },
  {
    name: "Mr. Kehinde Olayinka Adebayo",
    role: "Head of Finance and Accounts",
    description: "A finance expert with proven experience in budget management and resource optimisation, ensuring financial sustainability and operational efficiency.",
    image: getCloudinaryUrl(IMAGES.TEAM.KEHINDE_ADEBAYO),

  },
];

const facultyMembers = [
  {
    name: "Adefisayo Awogbade, M.Phil, FCTI, FCA",
    description: "A former Registrar and Chief Executive of the Chartered Institute of Taxation of Nigeria, Dr. Awogbade is a highly respected accountant and tax expert. He brings deep regulatory, governance, and tax management insight, helping business leaders and organisations navigate compliance, strategy, and sustainable financial growth.",
    image: getCloudinaryUrl(IMAGES.TEAM.ADEFISAYO),
  },
  {
    name: "Rev. Tunde Ojo",
    description: "Rev. Ojo is a seasoned branding and communication consultant, entrepreneur, and leadership coach with over 30 years of experience. As Founder and CEO of Touchstone Limited, he has advised organisations across finance, FMCG, and the nonprofit sector, helping leaders build strong brands, influence behaviour, and drive long term impact.",
    image: getCloudinaryUrl(IMAGES.STYLISH_OFFICE),
  },
  {
    name: "Mr. Tunde Lawanson",
    description: "Tunde Lawanson is Head of Marketing and Corporate Communications at First HoldCo Plc, with nearly three decades of experience spanning media, banking, insurance, and integrated marketing communications. He brings practical expertise in brand management, reputation strategy, and executive communication for organisations operating in complex markets.",
    image: getCloudinaryUrl(IMAGES.STYLISH_OFFICE),
  },
  {
    name: "Mrs. Edith Udeagu",
    description: "An IT and management consultant, Mrs. Udeagu is a former Executive Secretary of the Nigeria Internet Registration Association and a retired Central Bank of Nigeria professional. With strong expertise in IT security and digital governance, she equips leaders and business owners to manage technology risks and digital transformation effectively.",
    image: getCloudinaryUrl(IMAGES.STYLISH_OFFICE),
  },
  {
    name: "Mr. Adekunle Joseph Omodunni, ACA",
    description: "Adekunle Omodunni is a Chartered Accountant and educator with a first class degree in Accounting. Passionate about teaching, he focuses on building strong financial foundations for students, entrepreneurs, and young professionals, helping them understand accounting beyond theory and apply it confidently in business decision making.",
    image: getCloudinaryUrl(IMAGES.STYLISH_OFFICE),
  },
  {
    name: "Dr. Taiwo Sonubi, FCA",
    description: "Dr. Sonubi is a highly experienced professional accountant with over 30 years of leadership experience across multiple management levels. He brings real world insight into financial control, governance, and strategic decision making for executives and growing organisations.",
    image: getCloudinaryUrl(IMAGES.STYLISH_OFFICE),
  },
  {
    name: "Mrs. Ifeoma Patience Adeniyi, FCIPM",
    description: "A leading professional in human resource management, corporate governance, and compliance, Mrs. Adeniyi serves as Vice President HR and Chief Compliance Officer at SMADAC Securities Limited. Her expertise supports organisations and family owned businesses in building strong people systems, ethical leadership, and effective governance structures.",
    image: getCloudinaryUrl(IMAGES.STYLISH_OFFICE),
  },
  {
    name: "Mr. Steve Olayinka",
    description: "Steve Olayinka is a seasoned management professional with over 20 years of leadership experience across Nigeria's service and manufacturing sectors. A former General Manager at Seven Up Bottling Company Plc, he facilitates practical learning in leadership, sales, change management, and organisational effectiveness for executives and entrepreneurs.",
    image: getCloudinaryUrl(IMAGES.STYLISH_OFFICE),
  },
  {
    name: "Mrs. Edith Eziukwu Udeagu",
    description: "Mrs. Udeagu is a respected ICT leader with close to 30 years of experience in national financial and digital systems. A former Acting Deputy Director at the Central Bank of Nigeria, she brings board level insight into technology governance, cybersecurity, and digital strategy for senior leaders navigating today's tech driven economy.",
    image: getCloudinaryUrl(IMAGES.STYLISH_OFFICE),
  },
  {
    name: "Mr. Abiodun Adewusi, FCA",
    description: "Abiodun Adewusi is a finance and operations executive with nearly three decades of cross sector experience spanning banking, telecoms, oil and gas, manufacturing, and public sector consulting. He is known for strategic financial management, business turnaround, and revenue optimisation for organisations and government institutions.",
    image: getCloudinaryUrl(IMAGES.STYLISH_OFFICE),
  },
  {
    name: "Dr. Adedoyin Talabi, FNCS, FITD, Ph.D",
    description: "Dr. Talabi is a cybersecurity scholar and management consultant specialising in risk management, digital identity, and data protection. With strong academic and industry experience, he helps organisations and leaders strengthen cybersecurity governance and manage technology related risks in an increasingly digital business environment.",
    image: getCloudinaryUrl(IMAGES.TEAM.ADEDOYIN),
  },
  {
    name: "Mr. 'Wumi Adeniyi, FCIB",
    description: "Adewumi Adeniyi is a seasoned banker and compliance expert with over 30 years of experience in banking operations, risk management, and anti money laundering. His practical leadership experience supports organisations in strengthening controls, governance, and operational discipline.",
    image: getCloudinaryUrl(IMAGES.STYLISH_OFFICE),
  },
  {
    name: "Rev. Myke A. Ola, Ph.D, FCA",
    description: "Rev. Myke Ola is a former Assistant General Manager at FirstBank of Nigeria with deep experience across core banking functions. As a chartered accountant and consultant, he advises businesses, SMEs, and family owned enterprises on financial discipline, risk management, restructuring, and sustainable growth.",
    image: getCloudinaryUrl(IMAGES.STYLISH_OFFICE),
  },
  {
    name: "Hon. Dr. Kehinde Sogunle, FCA",
    description: "Dr. Anthony Kehinde Sogunle is a seasoned management consultant and transformational leader with over three decades of experience across public governance, enterprise development, and financial consulting. Currently Chief Solutions Architect at LEAD Resources Nigeria, he designs solutions that drive institutional growth, digital transformation, and community impact. He began his career with Deloitte and Touché and Ernst & Young, later serving the Ogun State Government as Director General, Bureau of Management and Budget, and Honourable Commissioner for Finance, where he led major fiscal reforms. Widely respected for his integrity and strategic foresight, he continues advancing Nigeria's development through advisory, innovation consulting.",
    image: getCloudinaryUrl(IMAGES.TEAM.KEHINDE_SOGUNLE),
  },
  {
    name: "Gbolahan Bilewu, D.G.",
    description: "Lorem ipsum dolor sit amet, consectetur adipiscing elit. Sed do eiusmod tempor incididunt ut labore et dolore magna aliqua. Ut enim ad minim veniam, quis nostrud exercitation ullamco laboris nisi ut aliquip ex ea commodo consequat.",
    image: getCloudinaryUrl(IMAGES.STYLISH_OFFICE),
  },
];


const advisoryBoardMembers = [
  {
    name: "Adefisayo Awogbade, M.Phil, FCTI, FCA",
    image: getCloudinaryUrl(IMAGES.TEAM.ADEFISAYO),

  },
  {
    name: "Mrs. Lucy Nworah",
    image: getCloudinaryUrl(IMAGES.STYLISH_OFFICE),

  },
  {
    name: "Dr. Adedoyin Talabi, FNCS, FITD, Ph.D",
    image: getCloudinaryUrl(IMAGES.TEAM.ADEDOYIN),

  },

  {
    name: "Mr. Ademola O. Adeniyi, B.Sc., ACIPM",
    image: getCloudinaryUrl(IMAGES.TEAM.ADEMOLA),

  },
  {
    name: "Amb Wale Ojo Lanre",
    image: getCloudinaryUrl(IMAGES.STYLISH_OFFICE),

  },
];

const About = () => {
  const leadership = useSchoolPeople("leadership", leadershipTeam);
  const advisory = useSchoolPeople("advisory", advisoryBoardMembers);
  const faculty = useSchoolPeople("faculty", facultyMembers);
  return (
    <Layout>
      <SEO
        title="About Us"
        description="Learn about Metromedia Business School — our mission, vision, leadership team, and commitment to developing impactful business leaders in Lagos, Nigeria."
        path="/about"
      />
      {/* About MMBS Section with Background */}
      <section
        className="py-20 bg-cover bg-center relative"
        style={{ backgroundImage: `url(${getCloudinaryUrl(IMAGES.ABOUT_MMBS)})` }}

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
          </div>
        </div>
      </section>

      {/* About MMBS Intro Section */}
      <section className="pt-16 pb-4 bg-background">
        <div className="container">
          <div>
            <p className="text-foreground leading-relaxed text-justify mb-8">
              We focus on developing present and future business leaders by combining modern management thinking
              with practical, industry-relevant training. Our programmes are designed to help professionals and
              organisations drive growth, innovation, and sustainability, particularly within small and medium-scale
              enterprises.
            </p>
            <p className="text-foreground leading-relaxed text-justify">
              Learning at Metromedia is hands-on and outcomes-driven. Participants benefit from expert faculty,
              real-world case studies, and a collaborative learning environment supported by modern facilities and
              technology. Above all, we are committed to closing the gap between workforce capabilities and evolving
              market demands.
            </p>
          </div>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="pt-4 pb-16 bg-background">
        <div className="container">
          <div className="grid md:grid-cols-2 gap-12">
            <div className="p-8 rounded-lg" style={{ backgroundColor: "#FFFDF1" }}>
              <div className="flex items-center gap-4 mb-4">
                <div className="w-8 h-8 rounded border border-foreground flex items-center justify-center flex-shrink-0">
                  <Target className="h-5 w-5 text-foreground" />
                </div>
                <h2 className="font-heading font-semibold text-foreground">Our Mission</h2>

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
                <div className="w-8 h-8 rounded border border-foreground flex items-center justify-center flex-shrink-0">
                  <Eye className="h-5 w-5 text-foreground" />
                </div>
                <h2 className="font-heading font-semibold text-foreground">Our Vision</h2>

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
      <section className="py-12 bg-muted">
        <div className="container max-w-full px-6 lg:px-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5 }}
            className="text-center mb-8"
          >
            <span className="section-badge">Our Core Values</span>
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

      {/* Advisory Board Members Section */}
      <section className="py-12 bg-background">
        <div className="container max-w-full px-6 lg:px-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5 }}
            className="text-center mb-16"
          >
            <span className="section-badge">Meet Our Advisory Board</span>
            <h2 className="section-heading mt-4">Meet Our Advisory Board Members</h2>
          </motion.div>

          <div
            className={`grid grid-cols-1 gap-6 ${
              advisory.length === 5
                ? "md:grid-cols-3 lg:grid-cols-5"
                : "md:grid-cols-2 lg:grid-cols-4 gap-8"
            }`}
          >
            {advisory.map((member, index) => (
              <div key={index} style={{ transform: "scale(0.99)", transformOrigin: "top center" }}>
                <div className="w-full aspect-square mb-4 rounded-sm overflow-hidden shadow-card" style={{ backgroundColor: "#FFFDF1" }}>
                  <img
                    src={member.image}
                    alt={member.name}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = PLACEHOLDER_PERSON_IMAGE;
                    }}
                    className="w-full h-full object-cover"
                    loading="lazy"
                    width="300"
                    height="300"
                  />
                </div>
                <h3 className="font-semibold text-sm mb-2 text-left">{member.name}</h3>

              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Leadership and Faculty Member Profiles */}
      <section className="py-12 bg-background">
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
            {leadership.map((member, index) => (
              <div key={index}>
                <div className="w-full aspect-square mb-4 rounded-sm overflow-hidden shadow-card">
                  <img
                    src={member.image}
                    alt={member.name}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = PLACEHOLDER_PERSON_IMAGE;
                    }}
                    className="w-full h-full object-cover"
                    loading="lazy"
                    width="300"
                    height="300"
                  />
                </div>
                <h3 className="font-semibold text-sm mb-1 text-left">{member.name}</h3>

                <p className="text-xs font-medium text-foreground mb-2 text-left">{member.role}</p>
                <p className="text-xs text-muted-foreground text-justify">{member.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Faculty Members Section */}
      <section className="py-12 bg-background">
        <div className="container max-w-full px-6 lg:px-12">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.5 }}
            className="text-center mb-16"
          >
            <span className="section-badge">Meet Our Faculty Members</span>
            <h2 className="section-heading mt-4">Meet Our Faculty Members</h2>
          </motion.div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {faculty.map((member, index) => (
              <div key={index}>
                <div className="w-full aspect-square mb-4 rounded-sm overflow-hidden shadow-card" style={{ backgroundColor: "#EEF3FE" }}>
                  <img
                    src={member.image}
                    alt={member.name}
                    onError={(e) => {
                      (e.currentTarget as HTMLImageElement).src = PLACEHOLDER_PERSON_IMAGE;
                    }}
                    className="w-full h-full object-cover"
                    loading="lazy"
                    width="300"
                    height="300"
                  />
                </div>
                <h3 className="font-semibold text-sm mb-2 text-left">{member.name}</h3>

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
