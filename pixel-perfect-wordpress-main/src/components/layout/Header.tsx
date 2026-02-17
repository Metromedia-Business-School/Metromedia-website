import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import logo from "@/assets/images/logo.webp";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "About MMBS", href: "/about" },
  { name: "Programmes", href: "/programmes" },
  { name: "News", href: "/news" },
  { name: "Contact Us", href: "/contact" },
];

export const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
  const [headerButtonHover, setHeaderButtonHover] = useState(false);
  const [mobileButtonHover, setMobileButtonHover] = useState(false);
  const location = useLocation();

  const isActive = (href: string) => location.pathname === href;

  return (
    <>
      {/* Announcement Bar */}
      <div className="bg-primary text-secondary py-2 text-center text-sm">
        <div className="container">
          <span className="font-medium">
            Admissions For January 2026 Cohort Is Ongoing. Apply Now!
          </span>
        </div>
      </div>

      {/* Main Header */}
      <header className="sticky top-0 z-50 bg-white border-b border-border">
        <div className="container">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <Link to="/" className="flex items-center">
              <img
                src={logo}
                alt="Metromedia Business School"
                className="h-12 sm:h-14 md:h-16 lg:h-20 w-auto object-contain"
                style={{ backgroundColor: "transparent" }}
                width="200"
                height="80"
                fetchPriority="high"
              />
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-8">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.href}
                  className={`text-sm font-medium transition-colors md:hover:text-primary ${
                    isActive(link.href)
                      ? "text-primary"
                      : "text-foreground"
                  }`}
                >
                  {link.name}
                </Link>
              ))}
            </nav>

            {/* CTA Button */}
            <div className="hidden lg:block">
              <Button
                style={{
                  backgroundColor: headerButtonHover ? "#DDCF70" : "#1B073B",
                  color: headerButtonHover ? "#1B073B" : "white"
                }}
                className="font-medium px-6 py-2 rounded-sm transition-all duration-300"
                onMouseEnter={() => setHeaderButtonHover(true)}
                onMouseLeave={() => setHeaderButtonHover(false)}
              >
                Get Started
              </Button>
            </div>

            {/* Mobile Menu Button */}
            <button
              className="lg:hidden p-2"
              onClick={() => setIsMenuOpen(!isMenuOpen)}
              aria-label="Toggle menu"
            >
              {isMenuOpen ? (
                <X className="h-6 w-6" />
              ) : (
                <Menu className="h-6 w-6" />
              )}
            </button>
          </div>

          {/* Mobile Navigation */}
          {isMenuOpen && (
            <div className="lg:hidden py-4 border-t border-border animate-slide-up">
              <nav className="flex flex-col gap-2">
                {navLinks.map((link) => (
                  <Link
                    key={link.name}
                    to={link.href}
                    onClick={() => setIsMenuOpen(false)}
                    className={`py-3 px-4 rounded-md text-sm font-medium transition-colors ${
                      isActive(link.href)
                        ? "bg-accent text-primary"
                        : "hover:bg-muted"
                    }`}
                  >
                    {link.name}
                  </Link>
                ))}
                <Button
                  style={{
                    backgroundColor: mobileButtonHover ? "#DDCF70" : "#1B073B",
                    color: mobileButtonHover ? "#1B073B" : "white"
                  }}
                  className="w-full mt-4 font-medium px-6 py-2 rounded-sm transition-all duration-300"
                  onMouseEnter={() => setMobileButtonHover(true)}
                  onMouseLeave={() => setMobileButtonHover(false)}
                >
                  Get Started
                </Button>
              </nav>
            </div>
          )}
        </div>
      </header>
    </>
  );
};
