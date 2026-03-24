import { Link } from "react-router-dom";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

const NotFound = () => {
    useDocumentTitle("404 – Page Not Found");

    return (
        <div className="flex flex-col items-center justify-center min-h-screen bg-white dark:bg-zinc-950 text-zinc-900 dark:text-white px-6">
            <p className="text-8xl font-bold text-blue-500 mb-4">404</p>
            <h1 className="text-2xl font-semibold mb-2">Page not found</h1>
            <p className="text-zinc-500 dark:text-zinc-400 mb-8 text-center max-w-sm">
                The page you are looking for doesn't exist or has been moved.
            </p>
            <Link
                to="/"
                className="px-6 py-2 rounded bg-gradient-to-br from-blue-500 to-blue-600 text-white hover:opacity-90 transition text-sm"
            >
                Back to Dashboard
            </Link>
        </div>
    );
};

export default NotFound;
