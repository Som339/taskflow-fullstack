import React from "react";
import { AlertTriangle } from "lucide-react";

class ErrorBoundary extends React.Component {
    constructor(props) {
        super(props);
        this.state = { hasError: false };
    }

    static getDerivedStateFromError() {
        return { hasError: true };
    }

    componentDidCatch(error) {
        console.error("Unhandled UI error:", error);
    }

    handleReset = () => {
        this.setState({ hasError: false });
        window.location.assign("/");
    };

    render() {
        if (this.state.hasError) {
            return (
                <div className="min-h-screen flex items-center justify-center bg-white dark:bg-zinc-950 px-6">
                    <div className="max-w-md w-full rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 p-6 text-center shadow-sm">
                        <div className="mx-auto mb-4 flex size-12 items-center justify-center rounded-full bg-red-100 dark:bg-red-900/30">
                            <AlertTriangle className="size-6 text-red-600 dark:text-red-400" />
                        </div>
                        <h1 className="text-xl font-semibold text-zinc-900 dark:text-white mb-2">Something went wrong</h1>
                        <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-5">
                            The app hit an unexpected error. Reload the dashboard to recover safely.
                        </p>
                        <button
                            onClick={this.handleReset}
                            className="inline-flex items-center justify-center rounded-lg bg-blue-600 px-4 py-2 text-sm font-medium text-white hover:bg-blue-700 transition"
                        >
                            Reload app
                        </button>
                    </div>
                </div>
            );
        }

        return this.props.children;
    }
}

export default ErrorBoundary;
