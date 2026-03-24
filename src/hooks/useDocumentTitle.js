import { useEffect } from "react";

/**
 * Sets document.title on mount and restores on unmount.
 * @param {string} title
 */
export function useDocumentTitle(title) {
    useEffect(() => {
        const prev = document.title;
        document.title = title ? `${title} | TaskFlow` : "TaskFlow";
        return () => {
            document.title = prev;
        };
    }, [title]);
}
