import { Component } from "react";
import { AlertTriangle } from "lucide-react";
import { buttonVariants } from "@/components/ui/Button";

// Without this, an uncaught render error anywhere in the tree unmounts the
// whole app and the user sees a blank page with no way back. This catches
// it at the root and offers a reload instead.
export class ErrorBoundary extends Component {
  state = { hasError: false };

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error("Unhandled error in component tree:", error, info);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-background px-6 text-center">
        <span className="flex size-12 items-center justify-center rounded-full bg-danger-wash">
          <AlertTriangle className="size-6 text-danger" aria-hidden="true" />
        </span>
        <h1 className="text-xl font-semibold text-foreground">Something went wrong</h1>
        <p className="max-w-sm text-sm text-muted-foreground">
          The page hit an unexpected error. Reloading usually fixes it — if it keeps happening,
          let us know what you were doing.
        </p>
        <a href="/" className={buttonVariants({ className: "mt-2" })}>
          Reload DataViz
        </a>
      </div>
    );
  }
}
