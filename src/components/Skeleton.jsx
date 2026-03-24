/**
 * Reusable skeleton loader block.
 * Usage: <Skeleton className="h-6 w-40 rounded" />
 */
export const Skeleton = ({ className = "" }) => (
    <div className={`animate-pulse bg-zinc-200 dark:bg-zinc-800 ${className}`} />
);

export const StatsSkeleton = () => (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 my-9">
        {Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="border border-zinc-200 dark:border-zinc-800 rounded-md p-6 py-4 space-y-3">
                <Skeleton className="h-4 w-28 rounded" />
                <Skeleton className="h-8 w-16 rounded" />
                <Skeleton className="h-3 w-24 rounded" />
            </div>
        ))}
    </div>
);

export const TaskRowSkeleton = () => (
    <tr className="border-t border-zinc-200 dark:border-zinc-800">
        {Array.from({ length: 7 }).map((_, i) => (
            <td key={i} className="px-4 py-3">
                <Skeleton className="h-4 rounded w-full" />
            </td>
        ))}
    </tr>
);

export const CardSkeleton = () => (
    <div className="border border-zinc-200 dark:border-zinc-800 rounded-lg p-5 space-y-3">
        <Skeleton className="h-5 w-3/4 rounded" />
        <Skeleton className="h-4 w-full rounded" />
        <Skeleton className="h-4 w-2/3 rounded" />
        <div className="flex gap-2 mt-2">
            <Skeleton className="h-5 w-16 rounded-full" />
            <Skeleton className="h-5 w-16 rounded-full" />
        </div>
    </div>
);
