import { Layout } from "@/components/layout/Layout";
import { FAQSection } from "@/components/home/FAQSection";
import { NewsSection } from "@/components/home/NewsSection";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { CheckCircle, Clock, MapPin, Award, Users, BookOpen, Briefcase, TrendingUp, Star, GraduationCap } from "lucide-react";
import aboutMMBSImage from "@/assets/images/aboutmmbs-image.webp";
import businessmanImage from "@/assets/images/stylish-businessman-office.jpg";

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

// ─── Programme data ───────────────────────────────────────────────────────────
const programmes = [
  {
    bg: "#FFF9D5",
    cardBg: "#FFFFFF",
    title: "Management Development Programme (MDP)",
    subtitle: "For senior executives, directors, and business leaders",
    body: <span className="font-medium">The Management Development Programme is designed for experienced leaders responsible for strategy, growth, and organisational performance. It focuses on advanced management thinking, leadership effectiveness, innovation, governance, and strategic decision making in dynamic business environments.</span>,
    image: businessmanImage,
    imageRight: true,
    essentials: [
      { icon: Clock, label: "Duration", description: "Short term executive format" },
      { icon: MapPin, label: "Delivery", description: "In person, hybrid, or executive sessions" },
      { icon: Award, label: "Certification", description: "Metromedia Business School Certificate of Completion" },
      { icon: Users, label: "Ideal For", description: "CEOs, senior managers, founders, and family business leaders preparing for scale, succession, or board level responsibilities." },
    ],
  },
  {
    bg: "#CCFFD8",
    cardBg: "#FFFFFF",
    title: "Management Skills Programme (MSP)",
    subtitle: "For middle level managers and growth focused entrepreneurs",
    body: "The Management Skills Programme equips participants with practical tools to manage people, processes, and performance effectively. It sharpens functional management capabilities while strengthening entrepreneurial thinking and sustainability focused decision making.",
    image: businessmanImage,
    imageRight: false,
    essentials: [
      { icon: Clock, label: "Duration", description: "Short to medium term format" },
      { icon: MapPin, label: "Delivery", description: "In person, hybrid, or virtual sessions" },
      { icon: Award, label: "Certification", description: "Metromedia Business School Certificate of Completion" },
      { icon: Users, label: "Ideal For", description: "Team leads, department heads, and rising managers ready to step into senior roles." },
    ],
  },
  {
    bg: "#D9E7FD",
    cardBg: "#FFFFFF",
    title: "Entrepreneurship Development Programme (EDP)",
    subtitle: "For entrepreneurs and business owners",
    body: "The Entrepreneurship Development Programme is built for business owners and aspiring entrepreneurs who want to build, scale, and sustain successful ventures. It covers business planning, financial management, marketing, and growth strategy.",
    image: businessmanImage,
    imageRight: true,
    essentials: [
      { icon: Clock, label: "Duration", description: "Flexible modular format" },
      { icon: MapPin, label: "Delivery", description: "In person and hybrid sessions" },
      { icon: Award, label: "Certification", description: "Metromedia Business School Certificate of Completion" },
      { icon: Users, label: "Ideal For", description: "Startup founders, SME owners, and aspiring entrepreneurs looking to grow their businesses." },
    ],
  },
  {
    bg: "#F6D9FD",
    cardBg: "#FFFFFF",
    title: "Corporate Training Programme (CTP)",
    subtitle: "Tailored training for organisations and teams",
    body: "The Corporate Training Programme delivers customised, organisation-wide training solutions designed to close skill gaps, improve team performance, and align workforce capabilities with business strategy and growth objectives.",
    image: businessmanImage,
    imageRight: false,
    essentials: [
      { icon: Clock, label: "Duration", description: "Customised to organisation needs" },
      { icon: MapPin, label: "Delivery", description: "On-site, hybrid, or virtual" },
      { icon: Award, label: "Certification", description: "Metromedia Business School Certificate of Completion" },
      { icon: Users, label: "Ideal For", description: "HR teams, L&D departments, and organisations investing in workforce development." },
    ],
  },
  {
    bg: "#FDD9DE",
    cardBg: "#FFFFFF",
    title: "Professional Development Programme (PDP)",
    subtitle: "For emerging professionals and young graduates",
    body: "The Professional Development Programme is designed for early-career professionals who want to build a strong foundation in business, communication, leadership, and workplace effectiveness to accelerate their career growth.",
    image: businessmanImage,
    imageRight: true,
    essentials: [
      { icon: Clock, label: "Duration", description: "Short term intensive format" },
      { icon: MapPin, label: "Delivery", description: "In person and hybrid sessions" },
      { icon: Award, label: "Certification", description: "Metromedia Business School Certificate of Completion" },
      { icon: Users, label: "Ideal For", description: "Fresh graduates, young professionals, and career changers building their business competence." },
    ],
  },
  {
    bg: "#FDEFD9",
    cardBg: "#FFFFFF",
    title: "Executive Leadership Programme (ELP)",
    subtitle: "For C-suite executives and board members",
    body: "The Executive Leadership Programme is an intensive, high-impact programme for top-level executives and board members. It focuses on strategic leadership, governance, board effectiveness, and navigating complex organisational and market challenges.",
    image: businessmanImage,
    imageRight: false,
    essentials: [
      { icon: Clock, label: "Duration", description: "Intensive executive format" },
      { icon: MapPin, label: "Delivery", description: "Exclusive in-person and retreat sessions" },
      { icon: Award, label: "Certification", description: "Metromedia Business School Certificate of Completion" },
      { icon: Users, label: "Ideal For", description: "C-suite executives, board directors, and senior government officials driving institutional transformation." },
    ],
  },
];
// ─────────────────────────────────────────────────────────────────────────────

// Reusable Apply Now button — dark purple (secondary) matching home page
const ApplyButton = () => (
  <Button asChild variant="secondary" className="self-start">
    <a href="/contact">Apply Now</a>
  </Button>
);

const Programmes = () => {
  return (
    <Layout>
      {/* Hero */}
      <section
        className="py-20 bg-cover bg-center relative"
        style={{ backgroundImage: `url(${aboutMMBSImage})` }}
      >
        <div className="absolute inset-0 bg-black/40" />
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

      {/* Intro paragraph */}
      <section className="pt-16 pb-4 bg-background">
        <div className="container">
          <p className="text-foreground leading-relaxed text-justify">
            Whether you are a senior executive, middle manager, entrepreneur, or emerging
            professional, our programmes are structured to deliver clarity, competence, and
            confidence in today's complex business environment.
          </p>
        </div>
      </section>

      {/* Our Programmes – Header */}
      <section className="pt-12 pb-6 bg-background">
        <div className="container text-center max-w-3xl mx-auto">
          <span className="section-badge">Our Programmes</span>
          <h2 className="section-heading mt-4">
            Choose Your Path to Leadership Excellence
          </h2>
        </div>
      </section>

      {/* Programme Cards – 6 alternating, gradient backdrop */}
      <section
        style={{
          background: "linear-gradient(to bottom, #ffffff 0%, #FFFDEE 100%)",
        }}
        className="pb-8"
      >
        {programmes.map((prog, idx) => (
          <div key={idx} className="pb-8">
            <div className="container">
              <div
                className="rounded-xl p-6 md:p-10 lg:p-12"
                style={{ background: prog.bg }}
              >
                <div
                  className={`grid grid-cols-1 lg:grid-cols-2 gap-8 xl:gap-10 ${!prog.imageRight ? "lg:[&>*:first-child]:order-2 lg:[&>*:last-child]:order-1" : ""
                    }`}
                >
                  {/* Left / Text Column */}
                  <div className="flex flex-col gap-6">
                    {/* Header */}
                    <div className="flex flex-col gap-2">
                      <h2 className="font-heading font-bold text-xl md:text-2xl text-foreground leading-snug">
                        {prog.title}
                      </h2>
                      <p className="text-base md:text-lg text-foreground font-normal">
                        {prog.subtitle}
                      </p>
                    </div>

                    {/* Body */}
                    <p className="text-sm md:text-base text-muted-foreground leading-relaxed text-justify">
                      {prog.body}
                    </p>

                    {/* Essentials Card */}
                    <Card className="border-0 shadow-none rounded-xl flex-1" style={{ background: prog.cardBg }}>
                      <CardContent className="p-6 md:p-8 flex flex-col gap-5">
                        <h3 className="font-heading font-semibold text-base md:text-lg text-foreground">
                          Programme Essentials
                        </h3>
                        <div className="flex flex-col gap-5">
                          {prog.essentials.map(({ icon: Icon, label, description }) => (
                            <div key={label} className="flex flex-row gap-4 items-start">
                              <div
                                className="shrink-0 flex items-center justify-center rounded-full"
                                style={{
                                  width: "44px",
                                  height: "44px",
                                  background: "#E9E6FF",
                                  border: "1px solid #20083C",
                                }}
                              >
                                <Icon size={20} color="#20083C" />
                              </div>
                              <div className="flex flex-col gap-1">
                                <h4 className="font-heading font-semibold text-sm md:text-base text-foreground leading-snug">
                                  {label}
                                </h4>
                                <p className="text-xs md:text-sm text-muted-foreground leading-relaxed">
                                  {description}
                                </p>
                              </div>
                            </div>
                          ))}
                        </div>
                      </CardContent>
                    </Card>

                    {/* Apply Now */}
                    <ApplyButton />
                  </div>

                  {/* Right / Image Column */}
                  <div className="rounded-xl overflow-hidden border border-secondary min-h-[300px] max-h-[480px] lg:max-h-none">
                    <img
                      src={prog.image}
                      alt={prog.title}
                      className="w-full h-full object-cover"
                      loading="lazy"
                      decoding="async"
                      width="600"
                      height="450"
                    />

                  </div>
                </div>
              </div>
            </div>
          </div>
        ))}
      </section>

      {/* Fees & Enrolment */}
      <section className="py-16 bg-background">
        <div className="container">
          <div className="text-center mb-10">
            <span className="section-badge">Fees and Enrolment</span>
          </div>
          <div className="flex flex-col items-center gap-8">
            <p className="text-muted-foreground text-center leading-relaxed max-w-2xl text-base md:text-lg">
              Programme fees vary based on programme type, duration, and delivery format.
              Detailed fee information is available upon request.
            </p>

            <div className="flex flex-col sm:flex-row gap-6 items-center">
              <Button asChild className="btn-primary">
                <a href="/contact">Request Fees</a>
              </Button>
              <Button asChild variant="secondary">
                <a href="/contact">Speak to Admissions Team</a>
              </Button>
            </div>
          </div>
        </div>
      </section>

      {/* Why Metromedia / Who Can Apply */}
      <section className="py-16" style={{ background: "#20083C" }}>
        <div className="container">
          {/* Top: button + heading + body */}
          <div className="flex flex-col gap-8 mb-12">
            <Button asChild className="btn-secondary self-start">
              <a href="/contact">Enrol Now</a>
            </Button>
            <div className="flex flex-col gap-5">
              <h2 className="section-heading text-white">Who can apply</h2>
              <p className="text-white leading-relaxed text-justify text-lg md:text-xl font-medium">
                Senior executives, mid-level managers, young professionals, entrepreneurs, and family-owned businesses.
                Executives and workers across all industries seeking to sharpen their leadership and business skills.
              </p>
            </div>
          </div>

          {/* Two cards */}
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 xl:gap-16 items-start">

            {/* Left — white card: Mission / Entry Requirements */}
            <div className="rounded-xl p-8 flex flex-col gap-8" style={{ background: "#FFFFFF" }}>
              {/* Heading + body */}
              <div className="flex flex-col gap-6">
                <h3 className="font-heading font-bold text-2xl text-foreground">Entry Requirements</h3>
                <p className="text-muted-foreground leading-relaxed text-justify text-base md:text-lg font-medium">
                  All applicants must meet the following minimum requirements to be considered for admission into any Metromedia Business School programme.
                </p>
              </div>

              {/* Icon list */}
              <div className="flex flex-col gap-5">
                {[
                  { icon: GraduationCap, text: "A Metromedia Business School admission form — all applicants are required to fill an online application form that will be processed by the admissions team." },
                  { icon: Award, text: "A recognised bachelor's degree or Higher National Diploma (HND) from an accredited institution." },
                  { icon: Briefcase, text: "A minimum of 2 years of relevant work experience (for MDP and MSP programmes)." },
                  { icon: BookOpen, text: "Copies of educational certificates and professional qualifications." },
                  { icon: CheckCircle, text: "Valid identification — National ID, International Passport, or Driver's Licence." },
                ].map(({ icon: Icon, text }, i) => (
                  <div key={i} className="flex flex-row gap-4 items-start">
                    <div
                      className="shrink-0 flex items-center justify-center rounded-full"
                      style={{ width: 48, height: 48, background: "#E9E6FF", border: "1px solid #20083C" }}
                    >
                      <Icon size={20} color="#20083C" />
                    </div>
                    <p className="text-sm md:text-base text-muted-foreground leading-relaxed">{text}</p>
                  </div>
                ))}
              </div>

              {/* Dark quote card */}
              <div className="rounded-lg p-5 flex items-center" style={{ background: "#20083C" }}>
                <p className="text-white text-sm md:text-base leading-relaxed text-justify font-medium">
                  "Our admissions process is designed to identify motivated professionals who are ready to invest in their growth and make a meaningful impact in their organisations and communities."
                </p>
              </div>
            </div>

            {/* Right — cream card: Vision / Stats */}
            <div className="rounded-xl p-8 flex flex-col gap-8" style={{ background: "#FFF9D5" }}>
              {/* Heading + body */}
              <div className="flex flex-col gap-6">
                <h3 className="font-heading font-bold text-2xl text-foreground">Why Metromedia</h3>
                <p className="text-muted-foreground leading-relaxed text-justify text-base md:text-lg font-medium">
                  Metromedia Business School is built on a commitment to practical, industry-relevant education that transforms professionals into confident, capable leaders.
                </p>
              </div>

              {/* Stat cards */}
              <div className="flex flex-col gap-4">
                {[
                  { label: "Years of Excellence", value: "5+", bg: "#FDEFD9" },
                  { label: "Programmes Offered", value: "6+", bg: "#D9E7FD" },
                  { label: "Alumni Network", value: "500+", bg: "#CCFFD8" },
                ].map(({ label, value, bg }) => (
                  <div key={label} className="rounded-lg p-6 flex flex-row items-center justify-between bg-white">
                    <div className="flex flex-col gap-1">
                      <h4 className="font-heading font-bold text-lg text-foreground">{label}</h4>
                      <p className="text-muted-foreground text-base font-medium">Growing</p>
                    </div>
                    <div
                      className="flex items-center justify-center rounded-full shrink-0"
                      style={{ width: 80, height: 80, background: bg }}
                    >
                      <span className="font-heading font-medium text-2xl" style={{ color: "#20083C" }}>{value}</span>
                    </div>
                  </div>
                ))}

                {/* Note card */}
                <div className="rounded-lg p-5 bg-white">
                  <p className="text-muted-foreground text-sm md:text-base leading-relaxed text-justify font-medium">
                    Our curriculum is developed in partnership with industry leaders and experienced faculty, ensuring every programme delivers real-world value and measurable career impact.
                  </p>
                </div>
              </div>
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
                  className={`flex items-center gap-8 ${index % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"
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
