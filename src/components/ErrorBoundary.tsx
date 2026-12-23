import { Component, type ErrorInfo, type ReactNode } from 'react';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
  message: string;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false, message: '' };

  static getDerivedStateFromError(error: Error): State {
    return { hasError: true, message: error.message || 'Unexpected rendering error' };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('UI ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="mx-auto mt-16 max-w-xl px-4">
          <div className="glass-surface-strong rounded-3xl p-8 text-center">
            <h2 className="font-display text-xl font-bold text-white">Something glitched in the UI</h2>
            <p className="mt-2 text-xs text-slate-300">{this.state.message}</p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="purple-accent-btn mt-5 rounded-2xl px-5 py-2.5 text-xs font-semibold"
            >
              Reload Aetheria AI Pulse
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
