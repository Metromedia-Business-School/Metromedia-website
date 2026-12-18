export interface DefaultFaqItem {
  question: string;
  answer: string;
  sort_order: number;
}

export const DEFAULT_FAQS: DefaultFaqItem[] = [
  {
    question: "Who can apply to Metromedia Business School?",
    answer:
      "Our programmes are designed for business leaders, senior and middle managers, entrepreneurs, professionals looking to advance their careers, and owners of small and medium enterprises.",
    sort_order: 1,
  },
  {
    question: "Do I need a degree to apply?",
    answer:
      "A recognised bachelor's degree is preferred for most programmes. Professional certificates and substantial work experience may be accepted for executive and short courses, subject to admissions review.",
    sort_order: 2,
  },
  {
    question: "What documents do I need to submit?",
    answer:
      "Applicants typically provide academic transcripts, a current CV, professional certificates, and any relevant testimonials or references. Specific programmes may have additional requirements.",
    sort_order: 3,
  },
  {
    question: "Is there an interview?",
    answer:
      "Yes, shortlisted applicants may be invited to an interview so we can better understand your goals and fit with the programme.",
    sort_order: 4,
  },
  {
    question: "Can I apply if I'm still working?",
    answer:
      "Yes; our programmes are structured to accommodate working professionals with flexible schedules including weekend, hybrid, or evening sessions where applicable.",
    sort_order: 5,
  },
  {
    question: "When should I apply?",
    answer:
      "We recommend you start your application at least 4 to 6 weeks before the intake you wish to join to allow time for document preparation and interview scheduling.",
    sort_order: 6,
  },
];
