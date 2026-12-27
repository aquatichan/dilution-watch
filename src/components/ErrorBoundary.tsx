import { Component, type ErrorInfo, type ReactNode } from "react";
import { Link } from "react-router-dom";

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

/**
 * Catches drawing errors in a view and shows a designed, recoverable error
 * state. It never shows stack traces or internal details.
 */
export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    if (import.meta.env.DEV) {
      console.error("Dilution Watch view error:", error, info.componentStack);
    }
  }

  private handleReload = () => {
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) return this.props.children;
    return (
      <div className="page error-page" role="alert">
        <p className="kicker">Something went wrong</p>
        <h1>This view could not load.</h1>
        <p className="page-lede">
          The page hit an error while drawing. Your review marks are still saved for this browser
          session. Reload the page, or go back to the review queue.
        </p>
        <div className="hero-actions">
          <button type="button" className="btn btn-primary" onClick={this.handleReload}>
            Reload page
          </button>
          <Link
            className="btn btn-outline"
            to="/queue"
            onClick={() => this.setState({ hasError: false })}
          >
            Go to the review queue
          </Link>
        </div>
      </div>
    );
  }
}
