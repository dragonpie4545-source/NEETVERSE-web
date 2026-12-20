import React from 'react';
import { AlertTriangle, RotateCcw } from 'lucide-react';

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends React.Component<{ children: React.ReactNode }, State> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, message: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      message: error.message || 'An unexpected error occurred while loading NEETVERSE.',
    };
  }

  componentDidCatch(error: Error) {
    console.error('NEETVERSE ErrorBoundary caught:', error);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#f7f8fa] flex items-center justify-center p-6">
          <div className="max-w-md w-full bg-white border border-[#e4e7ec] rounded-xl p-6 text-center">
            <AlertTriangle className="w-8 h-8 text-[#b91c1c] mx-auto mb-3" />
            <h1 className="text-lg font-semibold text-[#101828] mb-2">Something went wrong</h1>
            <p className="text-sm text-[#475467] mb-5 break-words">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-[#0f766e] hover:bg-[#115e59] rounded-lg transition-colors"
            >
              <RotateCcw className="w-4 h-4" />
              Reload workspace
            </button>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
