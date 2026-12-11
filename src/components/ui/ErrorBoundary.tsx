import { Component, type ErrorInfo, type ReactNode } from 'react';
import { Button } from './Button';

interface Props {
  children: ReactNode;
}

interface State {
  hasError: boolean;
}

export class ErrorBoundary extends Component<Props, State> {
  state: State = { hasError: false };

  static getDerivedStateFromError(): State {
    return { hasError: true };
  }

  componentDidCatch(error: Error, info: ErrorInfo) {
    console.error('Demo ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen flex flex-col items-center justify-center p-6 text-center space-y-4">
          <h1 className="font-display text-2xl font-black uppercase">Something went wrong</h1>
          <p className="text-sm text-[#525252]">
            A local demo rendering error occurred. Reload to continue.
          </p>
          <Button onClick={() => window.location.reload()}>Reload Demo</Button>
        </div>
      );
    }
    return this.props.children;
  }
}
