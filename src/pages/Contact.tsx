import { Layout } from "@/components/layout/Layout";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FAQSection } from "@/components/home/FAQSection";
import { NewsSection } from "@/components/home/NewsSection";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { Phone, Mail, Clock, MapPin, Facebook, Twitter, Instagram, ExternalLink, CheckCircle, AlertCircle, Loader2 } from "lucide-react";
import { useEffect, useRef, useState } from "react";

const TURNSTILE_SITE_KEY = import.meta.env.VITE_TURNSTILE_SITE_KEY || "";

declare global {
  interface Window {
    turnstile?: {
      render: (
        container: HTMLElement,
        options: {
          sitekey: string;
          callback: (token: string) => void;
          "expired-callback"?: () => void;
        }
      ) => string;
      reset: (widgetId?: string) => void;
    };
  }
}

type FormState = {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  companyWebsite: string;
};

type Status = "idle" | "sending" | "success" | "error";

const Contact = () => {
  const [socialClicked, setSocialClicked] = useState<string | null>(null);
  const [directionClicked, setDirectionClicked] = useState(false);
  const [status, setStatus] = useState<Status>("idle");
  const [errorMsg, setErrorMsg] = useState("");
  const [turnstileToken, setTurnstileToken] = useState("");
  const turnstileRef = useRef<HTMLDivElement | null>(null);
  const widgetIdRef = useRef<string | undefined>(undefined);

  const [form, setForm] = useState<FormState>({
    firstName: "",
    lastName: "",
    email: "",
    phone: "",
    subject: "",
    message: "",
    companyWebsite: "",
  });

  useEffect(() => {
    if (!TURNSTILE_SITE_KEY || !turnstileRef.current) return;
    const renderWidget = () => {
      if (!window.turnstile || !turnstileRef.current || widgetIdRef.current) return;
      widgetIdRef.current = window.turnstile.render(turnstileRef.current, {
        sitekey: TURNSTILE_SITE_KEY,
        callback: (token) => setTurnstileToken(token),
        "expired-callback": () => setTurnstileToken(""),
      });
    };

    if (window.turnstile) {
      renderWidget();
      return;
    }

    const scriptId = "cf-turnstile-script";
    let script = document.getElementById(scriptId) as HTMLScriptElement | null;
    if (!script) {
      script = document.createElement("script");
      script.id = scriptId;
      script.src = "https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit";
      script.async = true;
      script.defer = true;
      document.head.appendChild(script);
    }
    script.addEventListener("load", renderWidget);
    return () => script?.removeEventListener("load", renderWidget);
  }, []);

  const handleChange = (
    e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>
  ) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setStatus("sending");
    setErrorMsg("");

    try {
      const res = await fetch("/api/contact", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          sender_name: `${form.firstName} ${form.lastName}`.trim(),
          email: form.email,
          phone: form.phone,
          subject: form.subject,
          message: form.message,
          companyWebsite: form.companyWebsite,
          turnstileToken,
        }),
      });
      const payload = (await res.json().catch(() => ({}))) as { error?: string };
      if (!res.ok) {
        setErrorMsg(payload.error || "Something went wrong.");
        setStatus("error");
        return;
      }

      setStatus("success");
      setTurnstileToken("");
      if (widgetIdRef.current && window.turnstile) {
        window.turnstile.reset(widgetIdRef.current);
      }
      setForm({
        firstName: "",
        lastName: "",
        email: "",
        phone: "",
        subject: "",
        message: "",
        companyWebsite: "",
      });
    } catch {
      setStatus("error");
    }
  };

  return (
    <Layout>
      <SEO
        title="Contact Us"
        description="Get in touch with Metromedia Business School. Contact our admissions team, request programme fees, or visit our Lagos campus."
        path="/contact"
      />
      {/* Hero */}
      <section className="py-16 bg-muted">
        <div className="container">
          <div className="text-center">
            <span className="section-badge">Contact Us</span>
            <h1 className="section-heading mt-4">We'd love to hear from you!</h1>
            <p className="text-muted-foreground mt-4">
              Feel free to reach out through any of the following methods
            </p>
          </div>
        </div>
      </section>

      {/* Contact Form & Info */}
      <section className="py-16 bg-background">
        <div className="container">
          <div className="grid lg:grid-cols-3 gap-12">

            {/* Form */}
            <div className="lg:col-span-2">
              <form className="space-y-6" onSubmit={handleSubmit}>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium mb-2">First Name</label>
                    <Input
                      name="firstName"
                      placeholder="Enter Full Name"
                      value={form.firstName}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Last Name</label>
                    <Input
                      name="lastName"
                      placeholder="Enter Last Name"
                      value={form.lastName}
                      onChange={handleChange}
                      required
                    />
                  </div>
                </div>

                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium mb-2">Email</label>
                    <Input
                      type="email"
                      name="email"
                      placeholder="Enter your Email"
                      value={form.email}
                      onChange={handleChange}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">Phone</label>
                    <Input
                      name="phone"
                      placeholder="Enter Phone Number"
                      value={form.phone}
                      onChange={handleChange}
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Subject</label>
                  <Input
                    name="subject"
                    placeholder="Enter your Subject"
                    value={form.subject}
                    onChange={handleChange}
                    maxLength={100}
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium mb-2">Message</label>
                  <Textarea
                    name="message"
                    placeholder="Enter your Message here..."
                    className="min-h-[150px]"
                    value={form.message}
                    onChange={handleChange}
                    required
                  />
                </div>

                {/* Honeypot anti-bot field */}
                <input
                  type="text"
                  name="companyWebsite"
                  value={form.companyWebsite}
                  onChange={handleChange}
                  tabIndex={-1}
                  autoComplete="off"
                  className="sr-only"
                  aria-hidden="true"
                />

                {TURNSTILE_SITE_KEY && <div ref={turnstileRef} />}

                {/* Status feedback */}
                {status === "success" && (
                  <div className="flex items-center gap-3 p-4 rounded-lg bg-green-50 border border-green-200 text-green-800">
                    <CheckCircle className="h-5 w-5 shrink-0" />
                    <p className="text-sm font-medium">
                      Message sent successfully! We'll get back to you shortly.
                    </p>
                  </div>
                )}
                {status === "error" && (
                  <div className="flex items-center gap-3 p-4 rounded-lg bg-red-50 border border-red-200 text-red-800">
                    <AlertCircle className="h-5 w-5 shrink-0" />
                    <p className="text-sm font-medium">
                      {errorMsg || "Something went wrong. Please try again or email us directly at "}
                      {!errorMsg && (
                        <>
                          <a href="mailto:info@mmbs.com.ng" className="underline">
                            info@mmbs.com.ng
                          </a>
                          .
                        </>
                      )}
                    </p>
                  </div>
                )}

                <Button
                  type="submit"
                  className="w-full btn-primary"
                  disabled={status === "sending"}
                >
                  {status === "sending" ? (
                    <span className="flex items-center gap-2">
                      <Loader2 className="h-4 w-4 animate-spin" />
                      Sending…
                    </span>
                  ) : (
                    "Send your message"
                  )}
                </Button>
              </form>
            </div>

            {/* Contact Info */}
            <div className="space-y-6">
              <div className="bg-muted p-6 rounded-lg">
                <h2 className="font-heading font-semibold mb-4">You can email us here:</h2>

                <a
                  href="mailto:info@mmbs.com.ng"
                  className="text-sm text-muted-foreground md:hover:underline transition-all duration-300"
                >
                  info@mmbs.com.ng
                </a>
              </div>

              <div className="bg-muted p-6 rounded-lg">
                <h2 className="font-heading font-semibold mb-4">Give us a call on</h2>

                <p className="text-sm text-muted-foreground">08023018907</p>
                <p className="text-sm text-muted-foreground">08034302582</p>
              </div>

              <div className="bg-muted p-6 rounded-lg">
                <h2 className="font-heading font-semibold mb-4">Office Hours</h2>

                <p className="text-sm text-muted-foreground">9:00 am - 6:00 pm</p>
              </div>

              <div className="bg-muted p-6 rounded-lg">
                <h2 className="font-heading font-semibold mb-4">Follow Our Socials</h2>

                <div className="flex gap-3">
                  <button
                    onClick={() => setSocialClicked(socialClicked === "facebook" ? null : "facebook")}
                    aria-label="Facebook"
                    className={`w-10 h-10 rounded-full bg-background flex items-center justify-center md:hover:bg-primary md:hover:text-primary-foreground transition-colors ${socialClicked === "facebook" ? "bg-primary text-primary-foreground" : ""
                      }`}
                  >
                    <Facebook className="h-4 w-4" />
                  </button>

                  <button
                    onClick={() => setSocialClicked(socialClicked === "twitter" ? null : "twitter")}
                    aria-label="Twitter"
                    className={`w-10 h-10 rounded-full bg-background flex items-center justify-center md:hover:bg-primary md:hover:text-primary-foreground transition-colors ${socialClicked === "twitter" ? "bg-primary text-primary-foreground" : ""
                      }`}
                  >
                    <Twitter className="h-4 w-4" />
                  </button>

                  <button
                    onClick={() => setSocialClicked(socialClicked === "instagram" ? null : "instagram")}
                    aria-label="Instagram"
                    className={`w-10 h-10 rounded-full bg-background flex items-center justify-center md:hover:bg-primary md:hover:text-primary-foreground transition-colors ${socialClicked === "instagram" ? "bg-primary text-primary-foreground" : ""
                      }`}
                  >
                    <Instagram className="h-4 w-4" />
                  </button>

                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Map Section */}
      <section className="py-16 bg-muted">
        <div className="container">
          <div className="text-center mb-8">
            <span className="section-badge">Office Location</span>
            <h2 className="section-heading mt-4">
              2nd Floor, Right Wing, Emmanuel Plaza, 23b Fatai Atere Way, Matori,
              Mushin, Lagos, Lagos, Nigeria.
            </h2>
          </div>

          <div className="rounded-lg overflow-hidden shadow-card">
            <div className="aspect-video bg-muted flex items-center justify-center relative">
              <iframe
                src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3963.5902834939073!2d3.3492!3d6.5244!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x0%3A0x0!2zNsKwMzEnMjcuOCJOIDPCsDIwJzU3LjEiRQ!5e0!3m2!1sen!2sng!4v1234567890"
                width="100%"
                height="100%"
                style={{ border: 0, minHeight: "400px" }}
                allowFullScreen
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                title="Office Location Map"
              />
            </div>
          </div>

          <div className="text-center mt-8">
            <a
              href="https://www.google.com/maps/search/2nd+Floor,+Right+Wing,+Emmanuel+Plaza,+23b+Fatai+Atere+Way,+Matori,+Mushin,+Lagos,+Lagos,+Nigeria"
              target="_blank"
              rel="noopener noreferrer"
            >
              <button
                onClick={() => setDirectionClicked(!directionClicked)}
                className={`inline-flex items-center gap-2 px-6 py-2 rounded-sm border-2 transition-all duration-300 font-medium ${directionClicked
                  ? "bg-primary text-primary-foreground border-primary"
                  : "border-primary text-primary md:hover:bg-primary md:hover:text-primary-foreground"
                  }`}
              >
                Get Directions <ExternalLink className="h-4 w-4" />
              </button>
            </a>
          </div>
        </div>
      </section>

      <TestimonialsSection />
      <FAQSection />
      <NewsSection />
    </Layout>
  );
};

export default Contact;
