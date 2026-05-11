import { Component } from 'react';
import { RefreshCw } from 'lucide-react';

export class ErrorBoundary extends Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError() {
    return { hasError: true };
  }

  componentDidCatch(error, info) {
    console.error('[ErrorBoundary] Uncaught error:', error, info.componentStack);
  }

  render() {
    if (!this.state.hasError) return this.props.children;

    if (this.props.fallback) return this.props.fallback;

    return (
      <div className="flex min-h-screen items-center justify-center bg-canvas p-6">
        <div className="w-full max-w-md text-center">
          {/* Inline SVG illustration */}
          <svg
            viewBox="0 0 200 160"
            fill="none"
            xmlns="http://www.w3.org/2000/svg"
            className="mx-auto mb-8 h-40 w-auto"
            aria-hidden="true"
          >
            <rect x="40" y="40" width="120" height="80" rx="12" fill="#EBE8E2" />
            <rect x="55" y="58" width="90" height="8" rx="4" fill="#C8C4BC" />
            <rect x="55" y="74" width="60" height="8" rx="4" fill="#C8C4BC" />
            <circle cx="155" cy="45" r="20" fill="#E8956E" />
            <text x="149" y="51" fontSize="18" fontWeight="bold" fill="white">!</text>
          </svg>

          <h1 className="font-display text-2xl font-semibold tracking-tight text-ink">
            Something went wrong
          </h1>
          <p className="mx-auto mt-3 max-w-sm text-sm text-ink-muted">
            An unexpected error occurred. Your work is safe — try reloading the page.
          </p>

          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-6 inline-flex items-center gap-2 rounded-xl bg-accent px-5 py-2.5 text-sm font-medium text-white hover:bg-accent/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-accent focus-visible:ring-offset-2 transition-colors"
          >
            <RefreshCw className="h-4 w-4" />
            Reload page
          </button>
        </div>
      </div>
    );
  }
}
