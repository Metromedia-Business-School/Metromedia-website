import { useEffect } from "react";
import { Link, useLocation } from "react-router-dom";
import { ArrowRight, Compass, Home } from "lucide-react";
import { Layout } from "@/components/layout/Layout";
import { SEO } from "@/components/SEO";
import { Button } from "@/components/ui/button";

const NotFound = () => {
  const location = useLocation();

  useEffect(() => {
    console.error("404 Error: User attempted to access non-existent route:", location.pathname);
  }, [location.pathname]);

  return (
    <Layout>
      <SEO
        title="Page Not Found"
        description="The page you are looking for could not be found at Metromedia Business School."
        path={location.pathname}
      />

      <section className="py-20 md:py-28 bg-muted">
        <div className="container">
          <div className="mx-auto max-w-2xl rounded-xl border border-border bg-card p-8 md:p-12 text-center shadow-soft space-y-6">
            <div className="inline-flex items-center gap-2 rounded-full bg-accent px-4 py-1.5 text-xs font-semibold uppercase tracking-wider text-secondary">
              <span>Error 404</span>
            </div>

            <h1 className="font-heading text-3xl md:text-5xl font-bold text-foreground">
              Page Not Found
            </h1>

            <p className="text-base text-muted-foreground leading-relaxed max-w-md mx-auto">
              The page <code className="rounded bg-muted px-1.5 py-0.5 text-xs text-foreground">{location.pathname}</code> could not be found or may have been moved.
            </p>

            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Button asChild className="btn-primary w-full sm:w-auto">
                <Link to="/">
                  <Home className="mr-2 h-4 w-4" />
                  Back to Homepage
                </Link>
              </Button>
              <Button asChild variant="outline" className="w-full sm:w-auto">
                <Link to="/programmes">
                  <Compass className="mr-2 h-4 w-4" />
                  Explore Programmes
                </Link>
              </Button>
            </div>

            <div className="border-t border-border pt-6 flex flex-wrap items-center justify-center gap-6 text-sm text-muted-foreground">
              <Link to="/about" className="inline-flex items-center gap-1 hover:text-foreground transition-colors">
                <span>About MMBS</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link to="/news" className="inline-flex items-center gap-1 hover:text-foreground transition-colors">
                <span>Latest News</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
              <Link to="/contact" className="inline-flex items-center gap-1 hover:text-foreground transition-colors">
                <span>Contact Us</span>
                <ArrowRight className="h-3.5 w-3.5" />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </Layout>
  );
};

export default NotFound;
