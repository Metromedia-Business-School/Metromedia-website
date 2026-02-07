import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Menu, X, ChevronDown } from "lucide-react";
import { Button } from "@/components/ui/button";
import logo from "@/assets/images/logo.png";

const navLinks = [
  { name: "Home", href: "/" },
  { name: "About MMBS", href: "/about" },
  { name: "Programmes", href: "/programmes" },
  { name: "News", href: "/news" },
  { name: "Contact Us", href: "/contact" },
];

export const Header = () => {
  const [isMenuOpen, setIsMenuOpen] = useState(false);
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
      <header className="sticky top-0 z-50 bg-background/95 backdrop-blur-sm border-b border-border">
        <div className="container">
          <div className="flex items-center justify-between h-20">
            {/* Logo */}
            <Link to="/" className="flex items-center gap-3">
              <img
                src={logo}
                alt="Metromedia Business School"
                className="h-14 w-14 object-contain"
              />
              <div className="hidden sm:block">
                <div className="text-xs text-muted-foreground uppercase tracking-wider">
                  Metromedia
                </div>
                <div className="font-heading text-lg font-bold text-foreground leading-tight">
                  Business School
                </div>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <nav className="hidden lg:flex items-center gap-8">
              {navLinks.map((link) => (
                <Link
                  key={link.name}
                  to={link.href}
                  className={`text-sm font-medium transition-colors hover:text-primary ${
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
              <Button className="btn-primary">Get Started</Button>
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
                <Button className="btn-primary mt-4">Get Started</Button>
              </nav>
            </div>
          )}
        </div>
      </header>
    </>
  );
};
