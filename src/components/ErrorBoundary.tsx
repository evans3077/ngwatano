import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';
import { isChunkLoadError } from '../utils/routeResilience';

interface ErrorBoundaryProps {
  children: ReactNode;
  resetKey?: string;
}

interface ErrorBoundaryState {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends Component<
  ErrorBoundaryProps,
  ErrorBoundaryState
> {
  state: ErrorBoundaryState = {
    hasError: false,
    errorMessage: '',
  };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    if (isChunkLoadError(error)) {
      return {
        hasError: true,
        errorMessage:
          'A newer version of Ngwatano was just published. Reload once to fetch the latest page.',
      };
    }
    let readable = 'Something interrupted loading this section.';
    try {
      const parsed = JSON.parse(error.message) as { error?: string };
      if (parsed && typeof parsed.error === 'string' && parsed.error.trim()) {
        readable = parsed.error.trim();
      }
    } catch {
      if (error.message) {
        readable = error.message;
      }
    }
    return {
      hasError: true,
      errorMessage: readable,
    };
  }

  componentDidUpdate(prevProps: ErrorBoundaryProps): void {
    if (this.state.hasError && prevProps.resetKey !== this.props.resetKey) {
      this.setState({ hasError: false, errorMessage: '' });
    }
  }

  componentDidCatch(error: Error, info: ErrorInfo): void {
    console.error('Application ErrorBoundary caught:', error, info);
  }

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-[60vh] bg-[#F8FAFC] flex items-center justify-center px-4 py-12">
        <div className="max-w-md w-full bg-white border border-[#CBD5E1] rounded-lg p-6 sm:p-7 space-y-4">
          <div className="w-10 h-10 rounded-lg bg-[#0D1524] text-[#F7D154] flex items-center justify-center">
            <AlertTriangle className="w-5 h-5" />
          </div>
          <div className="space-y-1.5">
            <h1 className="font-display text-xl font-bold text-[#0B111C]">
              Could Not Load This Page
            </h1>
            <p className="text-sm text-[#1F2735] leading-relaxed">
              {this.state.errorMessage}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <button
              type="button"
              onClick={() => {
                this.setState({ hasError: false, errorMessage: '' });
                window.location.reload();
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 min-h-[44px] rounded-md bg-[#0D1524] text-white text-sm font-bold hover:bg-[#152033] transition-colors"
            >
              <RotateCcw className="w-4 h-4 text-[#F7D154]" />
              <span>Reload Page</span>
            </button>
            <a
              href="/"
              className="inline-flex items-center justify-center px-4 py-2.5 min-h-[44px] rounded-md border border-[#5E697B] text-sm font-semibold text-[#0B111C] hover:bg-[#EEF2F6] transition-colors"
            >
              Go Home
            </a>
          </div>
        </div>
      </div>
    );
  }
}
