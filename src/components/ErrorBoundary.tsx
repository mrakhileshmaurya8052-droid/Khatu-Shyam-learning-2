import { Component, type ErrorInfo, type ReactNode } from 'react';

interface ErrorBoundaryProps {
  children: ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<ErrorBoundaryProps, ErrorBoundaryState> {
  state: ErrorBoundaryState = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): ErrorBoundaryState {
    return {
      hasError: true,
      message: error?.message || 'Unexpected error occurred.',
    };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('App error boundary caught:', error, info);
  }

  handleReset = () => {
    try {
      window.localStorage.clear();
    } catch {
      // ignore storage errors in restricted previews
    }
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-screen flex items-center justify-center p-6 bg-[#f8f3f2] text-[#141923]">
        <div className="w-full max-w-sm bg-white border border-[#ecdedc] rounded-[28px] p-7 text-center shadow-xl">
          <h1 className="text-[20px] font-bold">Khatu Shyam learning</h1>
          <p className="mt-2 text-[14px] text-[#5c6574]">
            Something went wrong while opening the app. Tap below to reload cleanly.
          </p>
          {this.state.message && (
            <p className="mt-3 text-[12px] text-red-600 bg-red-50 border border-red-200 rounded-xl px-3 py-2 break-words">
              {this.state.message}
            </p>
          )}
          <button
            type="button"
            onClick={this.handleReset}
            className="mt-5 w-full min-h-[46px] rounded-2xl bg-[#111827] text-white font-bold text-[14px] cursor-pointer"
          >
            Reload App
          </button>
        </div>
      </div>
    );
  }
}
