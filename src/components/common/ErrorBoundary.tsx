import React from 'react';
import { RefreshCw } from 'lucide-react';
import { BRAND_IMAGES } from '../../data/brandAssets';

interface ErrorBoundaryProps {
  children: React.ReactNode;
}

interface ErrorBoundaryState {
  hasError: boolean;
}

export class ErrorBoundary extends React.Component<ErrorBoundaryProps, ErrorBoundaryState> {
  constructor(props: ErrorBoundaryProps) {
    super(props);
    this.state = { hasError: false };
  }

  static getDerivedStateFromError(): ErrorBoundaryState {
    return { hasError: true };
  }

  handleRecover = () => {
    this.setState({ hasError: false });
    window.location.reload();
  };

  render() {
    if (!this.state.hasError) {
      return this.props.children;
    }

    return (
      <div className="min-h-screen flex items-center justify-center bg-[#F7FAFF] px-4 py-12">
        <div className="w-full max-w-md rounded-3xl border border-slate-200 bg-white p-7 sm:p-8 text-center shadow-sm">
          <div className="mx-auto h-20 w-20 overflow-hidden rounded-2xl border border-amber-200 bg-amber-50">
            <img
              src={BRAND_IMAGES.appIcon}
              alt="Tigo the Tiger mascot"
              className="h-full w-full object-cover"
            />
          </div>
          <h1 className="mt-5 font-display text-2xl font-extrabold text-slate-900">
            Oops! Tigo Tripped on a Puzzle Piece
          </h1>
          <p className="mt-2 text-sm text-slate-600 leading-relaxed">
            Don’t worry—all your stars, drawings, and 365-day progress are safely saved on this device. Tap below to jump right back in.
          </p>
          <button
            type="button"
            onClick={this.handleRecover}
            className="mt-6 inline-flex min-h-[46px] items-center justify-center gap-2 rounded-xl bg-blue-600 px-6 py-2.5 text-sm font-bold text-white hover:bg-blue-700 transition-colors"
          >
            <RefreshCw className="h-4 w-4" />
            Return to Adventure
          </button>
        </div>
      </div>
    );
  }
}
