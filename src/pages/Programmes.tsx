import { Layout } from "@/components/layout/Layout";
import { SEO } from "@/components/SEO";
import { FAQSection } from "@/components/home/FAQSection";
import { NewsSection } from "@/components/home/NewsSection";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useBannerSettings } from "@/hooks/useBannerSettings";
import { useRemoteProgrammes } from "@/hooks/useProgrammes";
import { PLACEHOLDER_PERSON_IMAGE } from "@/services/images.service";
import { CheckCircle, Clock, MapPin, Award, Users, BookOpen, Briefcase, TrendingUp, Star, GraduationCap } from "lucide-react";
import { getCloudinaryUrl, IMAGES } from "@/lib/cloudinary";


const admissionProcess = [
  {
    step: "01",
    title: "Explore Programmes",
    description: "Review our programmes and select the one that matches your goals. You can find comprehensive details including outcomes, curriculum and faculty insights on each programme page.",
    bg: "#FDEFD9",
  },
  {
    step: "02",
    title: "Complete Online Application",
    description: "Submit your application through our secure portal. You will be asked to upload supporting documents including academic records, CV, and professional certifications.",
    bg: "#D9E7FD",
  },
  {
    step: "03",
    title: "Admissions Review",
    description: "Our admissions committee evaluates all applications holistically based on academic foundation, professional experience and alignment with programme outcomes.",
    bg: "#CCFFD8",
  },
  {
    step: "04",
    title: "Interview",
    description: "Shortlisted candidates may be invited to a selection interview, either in person or virtually. The interview is an opportunity to discuss your goals, strengths, and readiness for the programme.",
    bg: "#FDEFD9",
  },
  {
    step: "05",
    title: "Final Notification",
    description: "You will receive formal notification of your admission decision via email. If accepted, you will receive instructions for enrollment and fee submission to secure your place.",
    bg: "#E9E6FF",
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
    image: getCloudinaryUrl(IMAGES.STYLISH_OFFICE),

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
    image: getCloudinaryUrl(IMAGES.STYLISH_OFFICE),

    imageRight: false,
    essentials: [
      { icon: Clock, label: "Duration", description: "Modular short course" },
      { icon: MapPin, label: "Delivery", description: "Classroom, hybrid, or weekend format" },
      { icon: Award, label: "Certification", description: "Metromedia Business School Certificate of Completion" },
      { icon: Users, label: "Ideal For", description: "Middle managers, unit heads, supervisors, and entrepreneurs transitioning from operational roles to leadership positions." },
    ],
  },
  {
    bg: "#D9E7FD",
    cardBg: "#FFFFFF",
    title: "Business Skills Programme (BSP)",
    subtitle: "For young professionals and small business owners",
    body: "The Business Skills Programme builds a strong foundation in essential business disciplines including management, marketing, finance, and personal effectiveness. It is designed to prepare participants for career growth, business start up, or early stage enterprise management.",
    image: getCloudinaryUrl(IMAGES.STYLISH_OFFICE),

    imageRight: true,
    essentials: [
      { icon: Clock, label: "Duration", description: "Short term foundational programme" },
      { icon: MapPin, label: "Delivery", description: "In person or blended learning" },
      { icon: Award, label: "Certification", description: "Metromedia Business School Certificate of Completion" },
      { icon: Users, label: "Ideal For", description: "Early career professionals, aspiring managers, freelancers, and small business owners seeking structure and clarity in business operations." },
    ],
  },
  {
    bg: "#F6D9FD",
    cardBg: "#FFFFFF",
    title: "Executive and Corporate Training",
    subtitle: "Customized Training Programmes",
    body: "Metromedia Business School partners with organisations to design customised learning solutions aligned with specific business goals, industry challenges, and workforce needs. These programmes are tailored in content, duration, and delivery format to address leadership development, performance improvement, governance, finance, risk, sales, and organisational effectiveness.",
    image: getCloudinaryUrl(IMAGES.STYLISH_OFFICE),

    imageRight: false,
    essentials: [
      { icon: Clock, label: "Duration", description: "Short term training" },
      { icon: MapPin, label: "Delivery", description: "On site, off site, or in hybrid formats" },
      { icon: Award, label: "Certification", description: "Metromedia Business School Certificate of Completion" },
      { icon: Users, label: "Ideal For", description: "Private sector organisations, public institutions, family owned businesses, and professional bodies." },
    ],
  },
  {
    bg: "#FDD9DE",
    cardBg: "#FFFFFF",
    title: "Executive Masterclasses",
    subtitle: "Fast track insights for senior leaders",
    body: "Our Executive Masterclasses are intensive, high impact sessions designed for senior executives, business owners, and emerging leaders seeking practical strategies and actionable solutions. Each masterclass focuses on a critical business topic\u2014leadership, strategy, innovation, finance, or governance\u2014and is led by industry experts and faculty with proven executive experience.",
    image: getCloudinaryUrl(IMAGES.STYLISH_OFFICE),

    imageRight: true,
    essentials: [
      { icon: Clock, label: "Duration", description: "1\u20133 days" },
      { icon: MapPin, label: "Delivery", description: "In person or hybrid" },
      { icon: Award, label: "Certification", description: "Metromedia Business School Certificate of Participation" },
      { icon: Users, label: "Ideal For", description: "Leaders to make confident, data driven decisions, drive organisational performance, and respond effectively to today\u2019s dynamic business challenges." },
    ],
  },
  {
    bg: "#FDEFD9",
    cardBg: "#FFFFFF",
    title: "Premium Webinars",
    subtitle: "Learn anytime, anywhere",
    body: "Our webinars provide flexible, accessible learning for professionals at all career stages. Each session is designed to deliver insights, practical tools, and thought leadership in management, entrepreneurship, marketing, finance, and leadership development.",
    image: getCloudinaryUrl(IMAGES.STYLISH_OFFICE),

    imageRight: false,
    essentials: [
      { icon: Clock, label: "Duration", description: "60\u201390 minutes" },
      { icon: MapPin, label: "Delivery", description: "Online, live with interactive Q&A" },
      { icon: Award, label: "Certification", description: "Metromedia Business School Certificate of Participation" },
      { icon: Users, label: "Ideal For", description: "Busy executives, managers, and business owners seeking quick, actionable knowledge to implement immediately in their organisations or careers." },
    ],
  },
];
// ─────────────────────────────────────────────────────────────────────────────

// Reusable Apply Now button — dark purple (secondary) matching home page
const ApplyButton = () => {
  const { apply_url } = useBannerSettings();
  return (
    <Button asChild variant="secondary" className="self-start">
      <a href={apply_url} target="_blank" rel="noreferrer">
        Apply Now
      </a>
    </Button>
  );
};

const Programmes = () => {
  const { request_fees_url, admissions_url } = useBannerSettings();
  const remoteProgrammes = useRemoteProgrammes();

  const displayProgrammes =
    remoteProgrammes.length > 0
      ? remoteProgrammes.map((rp, idx) => {
          const base = programmes[idx % programmes.length];
          return {
            bg: base.bg,
            cardBg: base.cardBg,
            title: rp.title || base.title,
            subtitle: rp.subtitle || base.subtitle,
            body: rp.description || base.body,
            image:
              rp.image_url && !rp.image_url.startsWith("blob:")
                ? rp.image_url
                : PLACEHOLDER_PERSON_IMAGE,
            imageRight: idx % 2 === 0,
            essentials: [
              { icon: Clock, label: "Duration", description: rp.duration || base.essentials[0].description },
              { icon: MapPin, label: "Delivery", description: rp.delivery || base.essentials[1].description },
              { icon: Award, label: "Certification", description: rp.certification || base.essentials[2].description },
              { icon: Users, label: "Ideal For", description: rp.ideal_for || base.essentials[3].description },
            ],
          };
        })
      : programmes;
  return (
    <Layout>
      <SEO
        title="Programmes"
        description="Explore Metromedia Business School's programmes: Management Development, Business Skills, Executive Masterclasses, and more. Choose your path to leadership excellence."
        path="/programmes"
      />
      {/* Hero */}
      <section
        className="py-20 bg-cover bg-center relative"
        style={{ backgroundImage: `url(${getCloudinaryUrl(IMAGES.ABOUT_MMBS)})` }}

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
        {displayProgrammes.map((prog, idx) => (
          <div key={idx} className="pb-8">
            <div className="container">
              <div
                className="rounded-xl p-6 md:p-10 lg:p-12"
                style={{ background: prog.bg }}
              >
                <div
                  className={`grid grid-cols-1 lg:grid-cols-2 gap-8 xl:gap-10 lg:items-start ${!prog.imageRight ? "lg:[&>*:first-child]:order-2 lg:[&>*:last-child]:order-1" : ""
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
                    <Card className="border-0 shadow-none rounded-xl" style={{ background: prog.cardBg }}>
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
                  <div className="rounded-xl overflow-hidden border border-secondary min-h-[200px] max-h-[320px] lg:max-h-none lg:aspect-[4/5]">
                    <img
                      src={prog.image}
                      alt={prog.title}
                      onError={(e) => {
                        (e.currentTarget as HTMLImageElement).src = PLACEHOLDER_PERSON_IMAGE;
                      }}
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
                <a href={request_fees_url || "/contact"} target="_blank" rel="noreferrer">
                  Request Fees
                </a>
              </Button>
              <Button asChild variant="secondary">
                <a href={admissions_url || "/contact"} target="_blank" rel="noreferrer">
                  Speak to Admissions Team
                </a>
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
              <a href="/contact">Admissions</a>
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
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 xl:gap-16 items-stretch">

            {/* Left — white card: Mission / Entry Requirements */}
            <div className="rounded-xl p-8 flex flex-col gap-8" style={{ background: "#FFFFFF" }}>
              {/* Heading + body */}
              <div className="flex flex-col gap-6">
                <h3 className="font-heading font-bold text-2xl text-foreground">Entry Requirements</h3>
                <p className="text-muted-foreground leading-relaxed text-justify text-base md:text-lg font-medium">
                  At Metromedia Business School we design our admissions criteria to identify capable, motivated leaders who will benefit from and contribute to our learning environment. While specific requirements vary by programme, applicants are generally expected to meet the following standards:
                </p>
              </div>

              {/* Icon list */}
              <div className="flex flex-col gap-5">
                {[
                  { icon: GraduationCap, text: "A recognised bachelor's degree or its equivalent, or substantial professional experience for non degree certificate courses." },
                  { icon: Award, text: "A strong track record of professional achievement, with preference for candidates demonstrating leadership performance and career progression." },
                  { icon: Briefcase, text: "Evidence of relevant work experience, particularly for executive and professional programmes." },
                  { icon: BookOpen, text: "Certified academic transcripts and professional credentials where applicable." },
                  { icon: CheckCircle, text: "A current CV or portfolio highlighting career milestones and leadership impact." },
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

              {/* Dark note card */}
              <div className="rounded-lg p-5 flex items-center" style={{ background: "#20083C" }}>
                <p className="text-white text-sm md:text-base leading-relaxed text-justify font-medium">
                  Applicants without a traditional degree but with significant, verifiable professional experience may be considered on a case by case basis, subject to programme suitability and admissions review.
                </p>
              </div>
            </div>

            {/* Right — cream card: Intake Dates */}
            <div className="rounded-xl p-8 flex flex-col gap-8" style={{ background: "#FFF9D5" }}>
              {/* Heading + body */}
              <div className="flex flex-col gap-6">
                <h3 className="font-heading font-bold text-2xl text-foreground">Intake Dates</h3>
                <p className="text-muted-foreground leading-relaxed text-justify text-base md:text-lg font-medium">
                  To fit professional and business calendars, we offer multiple intakes throughout the year. Prospective candidates are encouraged to apply early to secure places and plan for their professional commitments.
                </p>
              </div>

              {/* Intake cards */}
              <div className="flex flex-col gap-4">
                {[
                  { label: "January Intake", status: "Ongoing", number: 1, bg: "#FDEFD9" },
                  { label: "May Intake", status: "Open Soon", number: 2, bg: "#D9E7FD" },
                  { label: "September Intake", status: "Open Soon", number: 3, bg: "#CCFFD8" },
                ].map(({ label, status, number, bg }) => (
                  <div key={label} className="rounded-lg p-6 flex flex-row items-center justify-between bg-white">
                    <div className="flex flex-col gap-1">
                      <h4 className="font-heading font-bold text-lg text-foreground">{label}</h4>
                      <p className="text-muted-foreground text-base font-medium">{status}</p>
                    </div>
                    <div
                      className="flex items-center justify-center rounded-full shrink-0"
                      style={{ width: 56, height: 56, background: bg }}
                    >
                      <span className="font-heading font-medium text-xl" style={{ color: "#20083C" }}>{number}</span>
                    </div>
                  </div>
                ))}

                {/* Recommendation note */}
                <div className="rounded-lg p-5 bg-white">
                  <p className="text-muted-foreground text-sm md:text-base leading-relaxed text-justify font-medium">
                    We recommend you start your application at least 1 to 2 weeks before the intake you wish to join to allow time for document preparation and interview scheduling.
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

          {/* Desktop timeline */}
          <div className="relative hidden md:block">
            <div className="absolute left-1/2 transform -translate-x-1/2 h-full w-0.5 bg-primary/30" />
            <div className="space-y-8">
              {admissionProcess.map((item, index) => (
                <div
                  key={index}
                  className={`flex items-center gap-8 ${index % 2 === 0 ? "md:flex-row" : "md:flex-row-reverse"
                    }`}
                >
                  <div className="flex-1" />
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center font-bold shrink-0 relative z-10"
                    style={{ background: item.bg, color: "#20083C" }}
                  >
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

          {/* Mobile layout with arrows */}
          <div className="md:hidden space-y-3">
            {admissionProcess.map((item, index) => (
              <div key={index} className="flex gap-4">
                {/* Left column: circle + arrow */}
                <div className="flex flex-col items-center shrink-0">
                  <div
                    className="w-12 h-12 rounded-full flex items-center justify-center font-bold"
                    style={{ background: item.bg, color: "#20083C" }}
                  >
                    {item.step}
                  </div>
                  {index < admissionProcess.length - 1 && (
                    <div className="flex flex-col items-center mt-[16px]">
                      <div className="w-0.5 h-6 bg-primary" />
                      <svg width="10" height="6" viewBox="0 0 10 6" className="text-primary">
                        <path d="M5 6L0 0h10L5 6z" fill="currentColor" />
                      </svg>
                    </div>
                  )}
                </div>
                {/* Right column: card */}
                <div className="flex-1 bg-card p-5 rounded-lg shadow-soft border border-border">
                  <h4 className="font-heading font-semibold mb-2">{item.title}</h4>
                  <p className="text-sm text-muted-foreground">{item.description}</p>
                </div>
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

export default Programmes;
