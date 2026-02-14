import { Layout } from "@/components/layout/Layout";
import { FAQSection } from "@/components/home/FAQSection";
import { NewsSection } from "@/components/home/NewsSection";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { Button } from "@/components/ui/button";
import { CheckCircle, Clock, MapPin, DollarSign } from "lucide-react";
// Using placeholder for missing team image
import team1 from "@/assets/images/about-image.jpg";
import aboutMMBSImage from "@/assets/images/aboutmmbs-image.jpg";

const programmes = [
  {
    title: "Management Development Programme (MDP)",
    subtitle: "Executive Leadership Focus",
    description:
      "The Management Development Programme is designed for senior executives and leaders who want to sharpen their strategic thinking, refine leadership skills, and drive organisational growth. Participants engage in advanced learning on strategy, decision-making, and leadership excellence.",
    duration: "12 Weeks",
    delivery: "Hybrid",
    fee: "₦450,000",
    bgColor: "bg-primary/10",
    borderColor: "border-l-primary",
  },
  {
    title: "Management Skills Programme (MSP)",
    subtitle: "Professional Development Focus",
    description:
      "The Management Skills Programme builds capability for mid-level professionals who manage teams or functions. It focuses on business development, entrepreneurial thinking and accountability. Participants develop practical skills to drive results in their roles.",
    duration: "10 Weeks",
    delivery: "Hybrid",
    fee: "₦350,000",
    bgColor: "bg-secondary/10",
    borderColor: "border-l-secondary",
  },
  {
    title: "Business Skills Programme (BSP)",
    subtitle: "Foundational Business Skills",
    description:
      "The Business Skills Programme is designed for young professionals and small business owners building foundational skills in management, marketing and finance. It provides practical knowledge to help participants contribute meaningfully in business settings.",
    duration: "8 Weeks",
    delivery: "Hybrid",
    fee: "₦250,000",
    bgColor: "bg-accent",
    borderColor: "border-l-primary",
  },
  {
    title: "Associateship and Corporate Training",
    subtitle: "Customised Learning Solutions",
    description:
      "Our Associateship and Corporate programmes are tailored for organisations seeking bespoke training solutions. We work closely with corporate clients to design and deliver programmes that address specific organisational needs and development goals.",
    duration: "Custom",
    delivery: "In-person/Virtual",
    fee: "Contact Us",
    bgColor: "bg-muted",
    borderColor: "border-l-secondary",
  },
];

const whoCanApply = [
  "Senior executives, Mid-level managers, young professionals, entrepreneurs, and family-owned businesses can all apply.",
];

const admissionProcess = [
  {
    step: 1,
    title: "Explore Programs",
    description: "Review our programme offerings and identify the one that best fits your professional goals and development needs.",
  },
  {
    step: 2,
    title: "Complete Online Application",
    description: "Fill out our online application form with your personal, educational, and professional details.",
  },
  {
    step: 3,
    title: "Submit Documents",
    description: "Upload required documents including your CV, educational certificates, and identification.",
  },
  {
    step: 4,
    title: "Admissions Review",
    description: "Our admissions team reviews your application and may schedule an interview for select programmes.",
  },
  {
    step: 5,
    title: "Acceptance & Enrollment",
    description: "Upon acceptance, complete your payment and enrollment to secure your place in the programme.",
  },
];

const Programmes = () => {
  return (
    <Layout>
      {/* Hero */}
      <section 
        className="py-20 bg-cover bg-center relative"
        style={{ backgroundImage: `url(${aboutMMBSImage})` }}
      >
        <div className="absolute inset-0 bg-black/40"></div>
        <div className="container relative z-10">
          <div className="max-w-3xl">
            <h1 className="section-heading text-white mb-8">Programmes Overview</h1>
            <p className="text-white leading-relaxed text-justify">
              Metromedia Business School offers practical, industry led programmes designed to 
              develop capable leaders at every stage of their professional journey. Our programmes 
              combine strategic insight, real world case studies, and faculty with deep industry 
              experience, ensuring learning translates directly into performance at work, in 
              business, and in leadership roles.
            </p>
          </div>
        </div>
      </section>

      {/* Choose Your Path */}
      <section className="py-16 bg-background">
        <div className="container">
          {/* Stem Section - Before Heading */}
          <div className="flex flex-wrap items-end gap-60 mb-12 max-w-5xl">
            <div className="max-w-2xl">
              <p className="text-xl font-medium text-foreground leading-10 text-justify" style={{ fontSize: '30px', lineHeight: '40px' }}>
                Our programmes deliver clarity, competence, and confidence 
                for senior executives, managers, entrepreneurs, and emerging 
                professionals navigating today's complex business environment.
              </p>
            </div>
            <Button
              style={{
                backgroundColor: "#1B073B",
                color: "white"
              }}
              className="font-medium px-6 py-2 rounded-sm transition-all duration-300 mb-2 hover:bg-yellow-400 hover:text-yellow-900"
              onMouseEnter={(e) => {
                e.currentTarget.style.backgroundColor = "#DDCF70";
                e.currentTarget.style.color = "#1B073B";
              }}
              onMouseLeave={(e) => {
                e.currentTarget.style.backgroundColor = "#1B073B";
                e.currentTarget.style.color = "white";
              }}
            >
              Explore
            </Button>
          </div>

          <div className="text-center mb-12">
            <span className="section-badge">Our Programs</span>
            <h2 className="section-heading mt-4">
              Choose Your Path to Leadership Excellence
            </h2>
          </div>

          <div className="space-y-8">
            {programmes.map((programme, index) => (
              <div
                key={index}
                className={`${programme.bgColor} ${programme.borderColor} border-l-4 rounded-lg p-8`}
              >
                <div className="grid lg:grid-cols-3 gap-8 items-start">
                  <div className="lg:col-span-2">
                    <h3 className="font-heading text-xl font-semibold mb-1">
                      {programme.title}
                    </h3>
                    <p className="text-sm text-primary font-medium mb-4">
                      {programme.subtitle}
                    </p>
                    <p className="text-muted-foreground">{programme.description}</p>
                    
                    <div className="flex flex-wrap gap-4 mt-6">
                      <div className="flex items-center gap-2 text-sm">
                        <Clock className="h-4 w-4 text-primary" />
                        <span>{programme.duration}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <MapPin className="h-4 w-4 text-primary" />
                        <span>{programme.delivery}</span>
                      </div>
                      <div className="flex items-center gap-2 text-sm">
                        <DollarSign className="h-4 w-4 text-primary" />
                        <span>{programme.fee}</span>
                      </div>
                    </div>
                  </div>
                  <div className="flex justify-end">
                    <img
                      src={team1}
                      alt="Programme instructor"
                      className="w-32 h-32 rounded-lg object-cover"
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>

          <div className="text-center mt-12">
            <Button className="btn-primary">Download Programme Brochure</Button>
          </div>
        </div>
      </section>

      {/* Who Can Apply */}
      <section className="py-16 bg-secondary text-secondary-foreground">
        <div className="container">
          <div className="text-center mb-8">
            <span className="inline-block px-4 py-1.5 bg-primary text-primary-foreground text-sm font-medium rounded-full">
              Who can apply
            </span>
          </div>
          <p className="text-center text-lg">
            Senior executives, Mid-level managers, young professionals, entrepreneurs,
            and family-owned businesses can all apply.
          </p>
          
          <div className="grid md:grid-cols-2 gap-8 mt-12">
            <div className="bg-white/10 rounded-lg p-6">
              <h4 className="font-heading font-semibold mb-4">Entry Requirements</h4>
              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <span className="text-sm">A Metromedia Business School admission form (all applicants will be required to fill an online application form that will be processed).</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <span className="text-sm">A recognized bachelor's degree or Higher National Diploma (HND) from an accredited institution.</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <span className="text-sm">A minimum of 2 years of relevant work experience (for MDP and MSP programmes).</span>
                </li>
              </ul>
            </div>
            <div className="bg-white/10 rounded-lg p-6">
              <h4 className="font-heading font-semibold mb-4">Required Documents</h4>
              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <span className="text-sm">Copies of educational certificates and professional qualifications.</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <span className="text-sm">Current CV/Resume highlighting work experience and achievements.</span>
                </li>
                <li className="flex items-start gap-3">
                  <CheckCircle className="h-5 w-5 text-primary shrink-0 mt-0.5" />
                  <span className="text-sm">Valid identification (National ID, International Passport, or Driver's License).</span>
                </li>
              </ul>
            </div>
          </div>
        </div>
      </section>

      {/* Admission Process */}
      <section className="py-16 bg-muted">
        <div className="container">
          <div className="text-center mb-12">
            <span className="section-badge">Admission Process</span>
            <h2 className="section-heading mt-4">
              Your Journey to Excellence in 5 Simple Steps
            </h2>
          </div>

          <div className="relative">
            <div className="absolute left-1/2 transform -translate-x-1/2 h-full w-0.5 bg-border hidden md:block" />
            <div className="space-y-8">
              {admissionProcess.map((item, index) => (
                <div
                  key={index}
                  className={`flex items-center gap-8 ${
                    index % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"
                  }`}
                >
                  <div className="flex-1 hidden md:block" />
                  <div className="w-12 h-12 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold shrink-0 relative z-10">
                    {item.step}
                  </div>
                  <div className="flex-1 bg-card p-6 rounded-lg shadow-soft border border-border">
                    <h4 className="font-heading font-semibold mb-2">{item.title}</h4>
                    <p className="text-sm text-muted-foreground">{item.description}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </section>

      <TestimonialsSection />
      <FAQSection />
      <NewsSection />
    </Layout>
  );
};

export default Programmes;
