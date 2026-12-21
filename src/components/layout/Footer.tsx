import { Link } from "react-router-dom";
import { Phone, Mail, MapPin, Facebook, Twitter, Instagram, Linkedin } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getCloudinaryUrl, IMAGES } from "@/lib/cloudinary";

import { useState } from "react";

export const Footer = () => {
  const [showMap, setShowMap] = useState(false);
  const [footerButtonHover, setFooterButtonHover] = useState(false);
  const [designerClicked, setDesignerClicked] = useState(false);
  const [footerSocialClicked, setFooterSocialClicked] = useState<string | null>(null);
  const [newsletterEmail, setNewsletterEmail] = useState("");
  const [newsletterStatus, setNewsletterStatus] = useState<"idle" | "subscribing" | "success">("idle");
  return (
    <>
      {/* CTA Section */}
      <section
        className="relative py-20 bg-cover bg-center"
        style={{ backgroundImage: `url(${getCloudinaryUrl(IMAGES.CTA_BG)})` }}

      >
        <div className="container relative z-10 text-center">
          <h2 className="font-heading text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-4">
            Capacity Building
            <span className="block text-white">
              for Business Growth
            </span>
          </h2>
          <div className="flex flex-col sm:flex-row gap-4 justify-center mt-8">
            {/* TODO: link to Google Form URL when provided */}
            <Button className="btn-primary" onClick={() => { /* window.open('GOOGLE_FORM_URL', '_blank') */ }}>Get Started</Button>
            <Button
              style={{
                backgroundColor: footerButtonHover ? "white" : "#1B073B",
                color: footerButtonHover ? "#1B073B" : "white"
              }}
              className="font-medium px-6 py-3 rounded-sm transition-all duration-300"
              onClick={() => window.location.href = '/programmes'}
              onMouseEnter={() => setFooterButtonHover(true)}
              onMouseLeave={() => setFooterButtonHover(false)}
            >
              Explore Our Programmes
            </Button>
          </div>
        </div>
      </section>

      {/* Main Footer */}
      <footer className="bg-background border-t border-border py-16">
        <div className="container">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-10">
            {/* Logo & Description */}
            <div>
              <Link to="/" className="flex items-center mb-4">
                <img
                  src={getCloudinaryUrl(IMAGES.LOGO)}

                  alt="Metromedia Business School"
                  className="h-10 sm:h-12 md:h-14 lg:h-20 w-auto object-contain"
                  loading="lazy"
                  width="200"
                  height="80"
                />
              </Link>
              <p className="text-sm text-muted-foreground leading-relaxed">
                Become a better business leader by closing skill gaps, growing
                your talents, and leading for real business impact.
              </p>
              <div className="flex gap-3 mt-6">
                <button
                  onClick={() => setFooterSocialClicked(footerSocialClicked === "facebook" ? null : "facebook")}
                  aria-label="Facebook"
                  className={`w-10 h-10 rounded-full bg-muted flex items-center justify-center md:hover:bg-primary md:hover:text-primary-foreground transition-colors ${footerSocialClicked === "facebook" ? "bg-primary text-primary-foreground" : ""
                    }`}
                >
                  <Facebook className="h-4 w-4" />
                </button>

                <button
                  onClick={() => setFooterSocialClicked(footerSocialClicked === "twitter" ? null : "twitter")}
                  aria-label="Twitter"
                  className={`w-10 h-10 rounded-full bg-muted flex items-center justify-center md:hover:bg-primary md:hover:text-primary-foreground transition-colors ${footerSocialClicked === "twitter" ? "bg-primary text-primary-foreground" : ""
                    }`}
                >
                  <Twitter className="h-4 w-4" />
                </button>

                <button
                  onClick={() => setFooterSocialClicked(footerSocialClicked === "instagram" ? null : "instagram")}
                  aria-label="Instagram"
                  className={`w-10 h-10 rounded-full bg-muted flex items-center justify-center md:hover:bg-primary md:hover:text-primary-foreground transition-colors ${footerSocialClicked === "instagram" ? "bg-primary text-primary-foreground" : ""
                    }`}
                >
                  <Instagram className="h-4 w-4" />
                </button>

                <button
                  onClick={() => setFooterSocialClicked(footerSocialClicked === "linkedin" ? null : "linkedin")}
                  aria-label="LinkedIn"
                  className={`w-10 h-10 rounded-full bg-muted flex items-center justify-center md:hover:bg-primary md:hover:text-primary-foreground transition-colors ${footerSocialClicked === "linkedin" ? "bg-primary text-primary-foreground" : ""
                    }`}
                >
                  <Linkedin className="h-4 w-4" />
                </button>

              </div>
            </div>

            {/* Company Links */}
            <div>
              <h3 className="font-heading font-semibold text-lg mb-4">
                Company
              </h3>

              <ul className="space-y-3">
                {[
                  { label: "Home", path: "/" },
                  { label: "About MMBS", path: "/about" },
                  { label: "Programmes", path: "/programmes" },
                  { label: "News", path: "/news" },
                  { label: "Contact Us", path: "/contact" }
                ].map((item) => (
                  <li key={item.label}>
                    <Link
                      to={item.path}
                      className="text-sm text-muted-foreground md:hover:text-primary transition-colors"
                    >
                      {item.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>

            {/* Contact Info */}
            <div>
              <h3 className="font-heading font-semibold text-lg mb-4">
                Contact
              </h3>

              <ul className="space-y-3">
                <li className="flex items-start gap-3">
                  <Phone className="h-4 w-4 text-foreground mt-1" />
                  <div className="text-sm text-foreground">
                    <p>08023018907</p>
                    <p>08034302582</p>
                  </div>
                </li>
                <li className="flex items-start gap-3">
                  <Mail className="h-5 w-5 text-foreground mt-0.5 flex-shrink-0" />
                  <span className="text-sm text-foreground block">
                    <a href="mailto:info@mmbs.com.ng" className="hover:text-primary transition-colors block">
                      info@mmbs.com.ng
                    </a>
                  </span>
                </li>
                <li
                  className="flex items-start gap-3 relative group cursor-pointer"
                  onMouseEnter={() => setShowMap(true)}
                  onMouseLeave={() => setShowMap(false)}
                >
                  <a
                    href="https://maps.google.com/?q=2nd+Floor+Emmanuel+Plaza+23b+Fatai+Atere+Way+Matori+Mushin+Lagos+Nigeria"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-start gap-3 w-full"
                  >
                    <MapPin className="h-5 w-5 text-foreground mt-0.5 flex-shrink-0" />
                    <span className="text-sm text-foreground">
                      2nd Floor, Right Wing, Emmanuel Plaza, 23b Fatai Atere Way,
                      Matori, Mushin, Lagos, Nigeria.
                    </span>
                  </a>

                  {/* Map Popup */}
                  {showMap && (
                    <div className="absolute bottom-full left-0 mb-2 z-50 bg-white rounded-lg shadow-lg border border-border overflow-hidden w-80">
                      <iframe
                        src="https://www.google.com/maps/embed?pb=!1m18!1m12!1m3!1d3963.7516933146443!2d3.3935289!3d6.6307891!2m3!1f0!2f0!3f0!3m2!1i1024!2i768!4f13.1!3m3!1m2!1s0x103b9d9e8e8e8e8d%3A0x8e8e8e8e8e8e8e8e!2sMetromedia%20Business%20School!5e0!3m2!1sen!2sng!4v1234567890"
                        width="100%"
                        height="250"
                        style={{ border: 0 }}
                        allowFullScreen
                        loading="lazy"
                        referrerPolicy="no-referrer-when-downgrade"
                        title="Metromedia Business School Location"
                      />
                    </div>
                  )}
                </li>
              </ul>
            </div>

            {/* Newsletter */}
            <div>
              <h3 className="font-heading font-semibold text-lg mb-4">
                Stay up to date on our latest news
              </h3>

              <p className="text-sm text-muted-foreground mb-4">
                Register for our newsletter and enjoy a discount on our
                programmes.
              </p>
              {newsletterStatus === "success" ? (
                <div className="flex items-center gap-2 p-3 rounded-lg bg-green-50 border border-green-200 text-green-800">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 shrink-0" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 11.08V12a10 10 0 1 1-5.93-9.14" /><polyline points="22 4 12 14.01 9 11.01" /></svg>
                  <p className="text-sm font-medium">Thank you for subscribing! We'll keep you updated.</p>
                </div>
              ) : (
                <div className="flex gap-2">
                  <Input
                    type="email"
                    placeholder="Email address"
                    className="bg-muted"
                    value={newsletterEmail}
                    onChange={(e) => setNewsletterEmail(e.target.value)}
                  />
                  {/* TODO: wire to Google Sheet URL when provided */}
                  <Button
                    className="btn-primary shrink-0"
                    disabled={newsletterStatus === "subscribing"}
                    onClick={() => {
                      if (newsletterEmail.trim() && newsletterEmail.includes("@")) {
                        setNewsletterStatus("subscribing");
                        setTimeout(() => {
                          setNewsletterStatus("success");
                          setNewsletterEmail("");
                          setTimeout(() => setNewsletterStatus("idle"), 5000);
                        }, 1500);
                      }
                    }}
                  >
                    {newsletterStatus === "subscribing" ? (
                      <span className="flex items-center gap-2">
                        <svg className="h-4 w-4 animate-spin" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24"><circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" /><path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" /></svg>
                        Subscribing…
                      </span>
                    ) : (
                      "Subscribe"
                    )}
                  </Button>
                </div>
              )}
            </div>
          </div>

          {/* Bottom Bar */}
          <div className="mt-12 pt-8 border-t border-border flex flex-col md:flex-row justify-between items-center gap-4">
            <div className="flex gap-6 text-sm text-muted-foreground">
              <Link to="/about" className="md:hover:text-foreground transition-colors">
                Legal Notice
              </Link>
              <Link to="/about" className="md:hover:text-foreground transition-colors">
                Terms of Use
              </Link>
              <Link to="/about" className="md:hover:text-foreground transition-colors">
                Privacy
              </Link>
            </div>
            <p className="text-sm text-muted-foreground text-center md:text-left">
              Copyright © 2025. All Right Reserved{" "}
              <Link to="/" className="text-muted-foreground md:hover:underline transition-colors">
                Metromedia Business School
              </Link>
            </p>
            <a
              href="https://heritage-portfolio-zeta.vercel.app/"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => setDesignerClicked(!designerClicked)}
              className={`text-sm transition-all duration-300 md:hover:text-primary md:hover:underline ${designerClicked ? "text-primary underline" : "text-muted-foreground"
                }`}
            >
              Designed and Built by Heritage Isaac
            </a>
          </div>
        </div>
      </footer>
    </>
  );
};
