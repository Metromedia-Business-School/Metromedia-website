import { Component, type ErrorInfo, type ReactNode } from "react";
import { AlertTriangle, RefreshCw } from "lucide-react";

interface SectionErrorBoundaryProps {
  children: ReactNode;
  featureName?: string;
  compact?: boolean;
  className?: string;
}

interface SectionErrorBoundaryState {
  hasError: boolean;
  message: string;
}

/**
 * Isolates runtime errors inside a single dashboard tab, card, or sub-section
 * so sibling modules and navigation remain usable if one feature fails.
 */
export class SectionErrorBoundary extends Component<
  SectionErrorBoundaryProps,
  SectionErrorBoundaryState
> {
  constructor(props: SectionErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false, message: "" };
  }

  static getDerivedStateFromError(error: Error): SectionErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || "Unexpected rendering error.",
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error(`[${this.props.featureName || "AdminSection"}] Error:`, error, info);
  }

  private handleReset = () => {
    this.setState({ hasError: false, message: "" });
  };

  render() {
    if (this.state.hasError) {
      return (
        <div
          className={`flex flex-col items-center justify-center rounded-lg border border-amber-200 bg-amber-50/60 text-center ${
            this.props.compact ? "p-5" : "my-4 p-8"
          } ${this.props.className || ""}`}
        >
          <AlertTriangle size={20} className="mb-2 text-amber-700" />
          <h3 className="text-sm font-semibold text-foreground">
            {this.props.featureName
              ? `${this.props.featureName} could not load`
              : "This section encountered an error"}
          </h3>
          <p className="mt-1 max-w-md text-xs text-muted-foreground">
            Other sections of the dashboard are still working normally.{" "}
            {this.state.message ? `(${this.state.message})` : ""}
          </p>
          <button
            type="button"
            onClick={this.handleReset}
            className="mt-3 inline-flex items-center gap-1.5 rounded-md border bg-background px-3 py-1.5 text-xs font-medium text-foreground hover:bg-muted"
          >
            <RefreshCw size={12} />
            <span>Retry Section</span>
          </button>
        </div>
      );
    }

    return this.props.children;
  }
}
