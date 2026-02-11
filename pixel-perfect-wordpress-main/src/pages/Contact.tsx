import { Layout } from "@/components/layout/Layout";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { FAQSection } from "@/components/home/FAQSection";
import { NewsSection } from "@/components/home/NewsSection";
import { TestimonialsSection } from "@/components/home/TestimonialsSection";
import { Phone, Mail, Clock, MapPin, Facebook, Twitter, Instagram, ExternalLink } from "lucide-react";
import { useState } from "react";

const Contact = () => {
  const [socialClicked, setSocialClicked] = useState<string | null>(null);
  const [directionClicked, setDirectionClicked] = useState(false);
  return (
    <Layout>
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
              <form className="space-y-6">
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      First Name
                    </label>
                    <Input placeholder="Enter Full Name" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Last Name
                    </label>
                    <Input placeholder="Enter Last Name" />
                  </div>
                </div>
                <div className="grid md:grid-cols-2 gap-6">
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Email
                    </label>
                    <Input type="email" placeholder="Enter your Email" />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-2">
                      Phone
                    </label>
                    <Input placeholder="Enter Phone Number" />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Subject
                  </label>
                  <Input placeholder="Enter your Subject" />
                </div>
                <div>
                  <label className="block text-sm font-medium mb-2">
                    Message
                  </label>
                  <Textarea
                    placeholder="Enter your Message here..."
                    className="min-h-[150px]"
                  />
                </div>
                <Button className="w-full btn-primary">Send your message</Button>
              </form>
            </div>

            {/* Contact Info */}
            <div className="space-y-6">
              <div className="bg-muted p-6 rounded-lg">
                <h4 className="font-heading font-semibold mb-4">
                  You can email us here:
                </h4>
                <a
                  href="mailto:metromediabusinessschool24@gmail.com"
                  className="text-sm text-muted-foreground md:hover:underline transition-all duration-300"
                >
                  metromediabusinessschool24@gmail.com
                </a>
              </div>

              <div className="bg-muted p-6 rounded-lg">
                <h4 className="font-heading font-semibold mb-4">
                  Give us a call on
                </h4>
                <p className="text-sm text-muted-foreground">08023018907</p>
                <p className="text-sm text-muted-foreground">08034302582</p>
              </div>

              <div className="bg-muted p-6 rounded-lg">
                <h4 className="font-heading font-semibold mb-4">Office Hours</h4>
                <p className="text-sm text-muted-foreground">9:00 am - 6:00 pm</p>
              </div>

              <div className="bg-muted p-6 rounded-lg">
                <h4 className="font-heading font-semibold mb-4">
                  Follow Our Socials
                </h4>
                <div className="flex gap-3">
                  <button
                    onClick={() => setSocialClicked(socialClicked === "facebook" ? null : "facebook")}
                    className={`w-10 h-10 rounded-full bg-background flex items-center justify-center md:hover:bg-primary md:hover:text-primary-foreground transition-colors ${
                      socialClicked === "facebook" ? "bg-primary text-primary-foreground" : ""
                    }`}
                  >
                    <Facebook className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setSocialClicked(socialClicked === "twitter" ? null : "twitter")}
                    className={`w-10 h-10 rounded-full bg-background flex items-center justify-center md:hover:bg-primary md:hover:text-primary-foreground transition-colors ${
                      socialClicked === "twitter" ? "bg-primary text-primary-foreground" : ""
                    }`}
                  >
                    <Twitter className="h-4 w-4" />
                  </button>
                  <button
                    onClick={() => setSocialClicked(socialClicked === "instagram" ? null : "instagram")}
                    className={`w-10 h-10 rounded-full bg-background flex items-center justify-center md:hover:bg-primary md:hover:text-primary-foreground transition-colors ${
                      socialClicked === "instagram" ? "bg-primary text-primary-foreground" : ""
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
            {/* Placeholder for Map - In WordPress, replace with actual Google Maps embed */}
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
            <a href="https://www.google.com/maps/search/2nd+Floor,+Right+Wing,+Emmanuel+Plaza,+23b+Fatai+Atere+Way,+Matori,+Mushin,+Lagos,+Lagos,+Nigeria" target="_blank" rel="noopener noreferrer">
              <button
                onClick={() => setDirectionClicked(!directionClicked)}
                className={`inline-flex items-center gap-2 px-6 py-2 rounded-sm border-2 transition-all duration-300 font-medium ${
                  directionClicked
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
