import { Component, type ErrorInfo, type ReactNode } from "react";
import { RefreshCw, ArrowLeft } from "lucide-react";
import logoImg from "@/assets/images/logo.webp";

interface Props {
  children: ReactNode;
  fallback?: ReactNode;
}

interface State {
  hasError: boolean;
  error: Error | null;
}

const CHUNK_RELOAD_KEY = "mmbs_chunk_reload_at";

export class ErrorBoundary extends Component<Props, State> {
  constructor(props: Props) {
    super(props);
    this.state = { hasError: false, error: null };
  }

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, error };
  }

  componentDidCatch(error: Error, errorInfo: ErrorInfo) {
    console.error("ErrorBoundary caught:", error, errorInfo);

    const msg = error?.message || "";
    const isChunkMismatch =
      msg.includes("Failed to fetch dynamically imported module") ||
      msg.includes("Importing a module script failed") ||
      msg.includes("Loading chunk");

    if (isChunkMismatch) {
      try {
        const lastReload = Number(sessionStorage.getItem(CHUNK_RELOAD_KEY) || "0");
        if (Date.now() - lastReload > 10_000) {
          sessionStorage.setItem(CHUNK_RELOAD_KEY, String(Date.now()));
          window.location.reload();
        }
      } catch {
        // Ignore sessionStorage restrictions
      }
    }
  }

  render() {
    if (this.state.hasError) {
      return (
        this.props.fallback || (
          <div className="min-h-screen flex items-center justify-center bg-muted px-4 py-12">
            <div className="w-full max-w-lg rounded-xl border border-border bg-card p-8 md:p-10 text-center shadow-soft space-y-6">
              <img
                src={logoImg}
                alt="Metromedia Business School"
                className="mx-auto h-12 w-auto object-contain"
              />
              <div className="space-y-2">
                <span className="section-badge">Page Recovery</span>
                <h1 className="font-heading text-2xl md:text-3xl font-bold text-foreground pt-2">
                  We couldn&apos;t load this page cleanly
                </h1>
                <p className="text-sm text-muted-foreground leading-relaxed">
                  A recent update or connection interruption prevented part of the page from loading. Refresh to fetch the latest version.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <button
                  type="button"
                  onClick={() => window.location.reload()}
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-sm bg-primary px-6 py-2.5 text-sm font-medium text-primary-foreground hover:opacity-90 transition-opacity"
                >
                  <RefreshCw size={15} />
                  <span>Refresh Page</span>
                </button>
                <a
                  href="/"
                  className="inline-flex w-full sm:w-auto items-center justify-center gap-2 rounded-sm border border-border bg-background px-6 py-2.5 text-sm font-medium text-foreground hover:bg-muted transition-colors"
                >
                  <ArrowLeft size={15} />
                  <span>Return Home</span>
                </a>
              </div>
            </div>
          </div>
        )
      );
    }

    return this.props.children;
  }
}
