import { Component, type ErrorInfo, type ReactNode } from 'react';
import { AlertTriangle, RefreshCw, XCircle } from 'lucide-react';
import { logError } from '../../lib/errorLogger';

interface Props {
    children: ReactNode;
    fallback?: ReactNode;
    label?: string; // e.g. "Tactical Panel", "Phase 3 Content"
    severity?: 'critical' | 'warning' | 'info';
    showRetry?: boolean;
    onRetry?: () => void;
    compact?: boolean; // For inline/small component errors
}

interface State {
    hasError: boolean;
    error?: Error;
    errorId?: string;
}

export class ErrorBoundary extends Component<Props, State> {
    public state: State = {
        hasError: false
    };

    public static getDerivedStateFromError(error: Error): State {
        return { hasError: true, error };
    }

    public componentDidCatch(error: Error, errorInfo: ErrorInfo) {
        // Log to our error tracking system
        const logged = logError(
            this.props.label || 'UnknownComponent',
            error,
            this.props.severity || 'critical',
            { componentStack: errorInfo.componentStack }
        );

        this.setState({ errorId: logged.id });
    }

    private handleRetry = () => {
        this.setState({ hasError: false, error: undefined, errorId: undefined });
        this.props.onRetry?.();
    };

    public render() {
        if (this.state.hasError) {
            // Custom fallback provided
            if (this.props.fallback) return this.props.fallback;

            // Compact error for inline/small components
            if (this.props.compact) {
                return (
                    <div className="p-2 bg-red-500/10 border border-red-500/20 rounded-lg flex items-center gap-2 text-xs text-red-300">
                        <XCircle size={12} className="shrink-0" />
                        <span className="truncate">{this.props.label || 'Component'} failed</span>
                        {this.props.showRetry && (
                            <button
                                onClick={this.handleRetry}
                                className="ml-auto p-1 hover:bg-red-500/20 rounded transition-colors"
                                title="Retry"
                            >
                                <RefreshCw size={10} />
                            </button>
                        )}
                    </div>
                );
            }

            // Standard error display
            return (
                <div className="p-4 bg-red-500/10 border border-red-500/20 rounded-xl flex flex-col gap-3">
                    <div className="flex items-center gap-3">
                        <div className="p-2 bg-red-500/20 rounded-lg">
                            <AlertTriangle size={20} className="text-red-400" />
                        </div>
                        <div className="flex-1 min-w-0">
                            <h3 className="font-semibold text-red-300 text-sm">
                                {this.props.label || 'Component'} Generation Error
                            </h3>
                            <p className="text-xs text-red-400/70 truncate">
                                {this.state.error?.message || 'An unexpected error occurred'}
                            </p>
                        </div>
                    </div>

                    {/* Error details (collapsible in future) */}
                    <div className="text-xs text-red-400/50 font-mono bg-black/20 p-2 rounded-lg overflow-x-auto">
                        ID: {this.state.errorId || 'unknown'}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2">
                        {this.props.showRetry !== false && (
                            <button
                                onClick={this.handleRetry}
                                className="flex-1 py-2 px-3 bg-red-500/20 hover:bg-red-500/30 border border-red-500/30 rounded-lg text-red-300 text-xs font-medium flex items-center justify-center gap-2 transition-colors"
                            >
                                <RefreshCw size={12} />
                                Retry
                            </button>
                        )}
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

/**
 * Higher-order component for wrapping functional components with error boundary
 */
export function withErrorBoundary<P extends object>(
    WrappedComponent: React.ComponentType<P>,
    label: string,
    options?: Partial<Omit<Props, 'children' | 'label'>>
) {
    return function WithErrorBoundaryWrapper(props: P) {
        return (
            <ErrorBoundary label={label} {...options}>
                <WrappedComponent {...props} />
            </ErrorBoundary>
        );
    };
}
