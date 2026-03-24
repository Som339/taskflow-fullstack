import { useEffect } from "react";
import { AlertTriangle } from "lucide-react";

/**
 * Accessible confirmation dialog — replaces window.confirm().
 * @param {{ isOpen: boolean, title: string, message: string, onConfirm: ()=>void, onCancel: ()=>void, confirmLabel?: string, danger?: boolean }} props
 */
const ConfirmDialog = ({
    isOpen,
    title = "Are you sure?",
    message,
    onConfirm,
    onCancel,
    confirmLabel = "Confirm",
    danger = false,
}) => {
    // Close on ESC
    useEffect(() => {
        if (!isOpen) return;
        const handler = (e) => { if (e.key === "Escape") onCancel(); };
        document.addEventListener("keydown", handler);
        return () => document.removeEventListener("keydown", handler);
    }, [isOpen, onCancel]);

    if (!isOpen) return null;

    return (
        <div
            role="dialog"
            aria-modal="true"
            aria-labelledby="confirm-title"
            className="fixed inset-0 z-50 flex items-center justify-center bg-black/30 dark:bg-black/60 backdrop-blur"
        >
            <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 w-full max-w-sm shadow-lg">
                <div className="flex items-center gap-3 mb-3">
                    <div className={`p-2 rounded-full ${danger ? "bg-red-100 dark:bg-red-900/30" : "bg-amber-100 dark:bg-amber-900/30"}`}>
                        <AlertTriangle className={`size-5 ${danger ? "text-red-500" : "text-amber-500"}`} />
                    </div>
                    <h2 id="confirm-title" className="text-base font-semibold text-zinc-900 dark:text-white">
                        {title}
                    </h2>
                </div>

                {message && (
                    <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-5 pl-11">
                        {message}
                    </p>
                )}

                <div className="flex justify-end gap-3">
                    <button
                        onClick={onCancel}
                        className="px-4 py-2 text-sm rounded border border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-200 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
                    >
                        Cancel
                    </button>
                    <button
                        onClick={onConfirm}
                        className={`px-4 py-2 text-sm rounded text-white transition ${
                            danger
                                ? "bg-red-500 hover:bg-red-600"
                                : "bg-gradient-to-br from-blue-500 to-blue-600 hover:opacity-90"
                        }`}
                    >
                        {confirmLabel}
                    </button>
                </div>
            </div>
        </div>
    );
};

export default ConfirmDialog;
