import { Layout } from "@/components/layout/Layout";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { FAQSection } from "@/components/home/FAQSection";
import { NewsSection } from "@/components/home/NewsSection";
import team1 from "@/assets/images/team-1.jpg";
import team2 from "@/assets/images/team-2.jpg";
import team3 from "@/assets/images/team-3.jpg";
import team4 from "@/assets/images/team-4.jpg";
import team5 from "@/assets/images/team-5.jpg";
import team6 from "@/assets/images/team-6.jpg";
import { Twitter, Linkedin, Facebook } from "lucide-react";

const leadershipTeam = [
  {
    name: "Mrs. Olabimpe Alabi",
    role: "C.E.O, Head",
    image: team2,
  },
  {
    name: "Mr. Olalekan Akinola",
    role: "Program Director",
    image: team1,
  },
];

const facultyMembers = [
  {
    name: "Dr. Adetayo Owopetu, PhD",
    role: "A university lecturer and researcher in contemporary organisational studies.",
    image: team5,
  },
  {
    name: "Rev. Tunde Ojo",
    role: "A professional corporate trainer in management and communication skills.",
    image: team3,
  },
  {
    name: "Mr. Tunde Ladajoye",
    role: "A seasoned management and corporate HR consultant and trainer.",
    image: team1,
  },
  {
    name: "Mrs. Tosin Oduejo",
    role: "A seasoned management and sales consultant and trainer.",
    image: team4,
  },
  {
    name: "Mr. Babatunde Isiaghi",
    role: "A certified management consultant and accountant.",
    image: team5,
  },
  {
    name: "Dr. Taiwo Baruwa, PhD",
    role: "A seasoned management and sales consultant and trainer.",
    image: team3,
  },
  {
    name: "Mrs. Bunmi Patterson",
    role: "A seasoned management and human resources consultant.",
    image: team2,
  },
  {
    name: "Mr. Wura Olujobi",
    role: "A lawyer, certified management consultant and business leader.",
    image: team1,
  },
  {
    name: "Mrs. Ajiri Echika Obiago",
    role: "A seasoned management, marketing and corporate consultant.",
    image: team6,
  },
  {
    name: "Mr. Abiodun Ahmed, FCIB",
    role: "A seasoned banking professional, trainer and executive coach.",
    image: team5,
  },
  {
    name: "Dr. Akintoye Taiwo, FMDS",
    role: "A health professional and management consultant.",
    image: team3,
  },
  {
    name: "Mr. Wumi Adeniyi, FCIB",
    role: "A seasoned banking professional and human resources consultant.",
    image: team1,
  },
  {
    name: "Eng. Fidelis A. Obe, Ph.D., COREM",
    role: "An Engineer, project and industrial consultant.",
    image: team5,
  },
];

const advisoryBoard = [
  {
    name: "Mr. Adebayo Azeagbobor, FCTI",
    role: "Finance Executive",
    image: team1,
  },
  {
    name: "Lucy Nworisah Mrs.",
    role: "Business Consultant",
    image: team4,
  },
  {
    name: "Mr. Adebuya Tabbi-Obi",
    role: "Legal Advisor",
    image: team3,
  },
  {
    name: "Sherifat Aloosi, S.A of the Business School",
    role: "Senior Advisor",
    image: team2,
  },
  {
    name: "Mr. Ademola Akosoju, B.Sc, MIM",
    role: "Management Consultant",
    image: team5,
  },
  {
    name: "Onife Moyo Eje. Larm",
    role: "Industry Partner",
    image: team6,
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
            Metromedia Business School is the training and development arm of
            Metromedia Consulting, a management consulting firm with a 20-year
            track record in capacity building for businesses and professionals.
            The school builds on this foundation, offering structured, high-impact
            programmes for career and organisational growth. Established as a
            distinct entity in 2020, establishing the school itself to bigger
            impact.
          </p>
          <p className="text-muted-foreground mt-4 max-w-4xl">
            We focus on developing people and filling practical leaders by combining
            modern management thinking with practical, industry-relevant training.
            Our programmes are designed to help professionals and organisations
            bridge skill gaps while remaining competitive and prepared for growth in a changing market.
          </p>
          <p className="text-muted-foreground mt-4 max-w-4xl">
            Learning at Metromedia is hands-on and outcomes-driven. Participants
            benefit from expert faculty who bring both academic depth and practical
            business experience. Every programme we deliver is built to create
            measurable change. Above all, we are committed to closing the gap
            between learning and real-world impact.
          </p>
        </div>
      </section>

      {/* Mission & Vision */}
      <section className="py-16 bg-background">
        <div className="container">
          <div className="grid md:grid-cols-2 gap-12">
            <div className="p-8 border border-primary/20 rounded-lg bg-accent/30">
              <span className="section-badge">Our Mission</span>
              <p className="text-muted-foreground mt-4">
                To deliver dynamic, innovative and industry
                relevant programmes and training, that equips
                professionals to thrive through excellence and
                integrity in today's demanding and competitive
                business environment.
              </p>
            </div>
            <div className="p-8 border border-primary/20 rounded-lg bg-accent/30">
              <span className="section-badge">Our Vision</span>
              <p className="text-muted-foreground mt-4">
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
      <section className="py-16 bg-muted">
        <div className="container">
          <div className="text-center mb-12">
            <span className="section-badge">Our Core Values</span>
          </div>
          <div className="grid md:grid-cols-4 gap-8">
            {[
              { title: "Integrity", desc: "We deliver results-driven programmes that produce measurable impact." },
              { title: "Innovation", desc: "We embrace innovative approaches that lead to real change and growth." },
              { title: "Excellence", desc: "We consistently meet and exceed expectations, delivering high-quality outcomes." },
              { title: "Collaboration", desc: "We connect experienced and aspiring professionals for mutual learning and growth." },
            ].map((value, index) => (
              <div key={index} className="text-center p-6">
                <h4 className="font-heading font-semibold text-lg text-primary mb-2">
                  {value.title}
                </h4>
                <p className="text-sm text-muted-foreground">{value.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Leadership Team */}
      <section className="py-16 bg-background">
        <div className="container">
          <div className="text-center mb-12">
            <span className="section-badge">Leadership and Faculty Member Team</span>
            <p className="text-muted-foreground mt-4 max-w-3xl mx-auto">
              Our leadership team brings together seasoned professionals with deep
              expertise across academia, industry and entrepreneurship. United by a
              strong commitment to excellence in learning and development, they
              provide the strategic direction that ensures a world-class learning
              experience for every participant.
            </p>
          </div>

          <div className="flex justify-center gap-8 mb-16">
            {leadershipTeam.map((member, index) => (
              <div key={index} className="text-center">
                <img
                  src={member.image}
                  alt={member.name}
                  className="w-32 h-32 rounded-full object-cover mx-auto mb-4 border-4 border-primary/20"
                />
                <h4 className="font-semibold">{member.name}</h4>
                <p className="text-sm text-muted-foreground">{member.role}</p>
              </div>
            ))}
          </div>

          <p className="text-center text-muted-foreground max-w-4xl mx-auto mb-12">
            Together, this leadership team fosters a supportive and results-driven
            learning environment, working closely with faculty and industry partners
            to deliver programmes that are engaging, relevant, and built for real-world impact.
          </p>

          {/* Faculty Members */}
          <div className="text-center mb-8">
            <h3 className="section-heading">Meet Our Faculty Members</h3>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-6 mb-16">
            {facultyMembers.slice(0, 10).map((member, index) => (
              <div key={index} className="text-center">
                <img
                  src={member.image}
                  alt={member.name}
                  className="w-20 h-20 rounded-full object-cover mx-auto mb-3 border-2 border-border"
                />
                <h5 className="font-semibold text-sm">{member.name}</h5>
                <p className="text-xs text-muted-foreground mt-1">{member.role}</p>
                <div className="flex justify-center gap-2 mt-2">
                  <Twitter className="h-3 w-3 text-muted-foreground" />
                  <Linkedin className="h-3 w-3 text-muted-foreground" />
                  <Facebook className="h-3 w-3 text-muted-foreground" />
                </div>
              </div>
            ))}
          </div>

          {/* Advisory Board */}
          <div className="text-center mb-8">
            <h3 className="section-heading">Meet Our Advisory Board Members</h3>
          </div>
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6">
            {advisoryBoard.map((member, index) => (
              <div key={index} className="text-center">
                <img
                  src={member.image}
                  alt={member.name}
                  className="w-16 h-16 rounded-full object-cover mx-auto mb-3 border-2 border-border"
                />
                <h5 className="font-semibold text-sm">{member.name}</h5>
                <p className="text-xs text-muted-foreground mt-1">{member.role}</p>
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
