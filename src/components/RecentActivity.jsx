import { useEffect, useState } from "react";
import { GitCommit, MessageSquare, Clock, Bug, Zap, Square } from "lucide-react";
import { format, formatDistanceToNow } from "date-fns";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";

const typeIcons = {
    BUG:         { icon: Bug,          color: "text-red-500 dark:text-red-400" },
    FEATURE:     { icon: Zap,          color: "text-blue-500 dark:text-blue-400" },
    TASK:        { icon: Square,       color: "text-green-500 dark:text-green-400" },
    IMPROVEMENT: { icon: MessageSquare,color: "text-amber-500 dark:text-amber-400" },
    OTHER:       { icon: GitCommit,    color: "text-purple-500 dark:text-purple-400" },
};

const statusColors = {
    TODO:        "bg-zinc-200 text-zinc-800 dark:bg-zinc-600 dark:text-zinc-200",
    IN_PROGRESS: "bg-amber-200 text-amber-800 dark:bg-amber-500 dark:text-amber-900",
    DONE:        "bg-emerald-200 text-emerald-800 dark:bg-emerald-500 dark:text-emerald-900",
};

const RecentActivity = () => {
    const [tasks, setTasks] = useState([]);
    const { currentWorkspace } = useSelector((state) => state.workspace);

    useEffect(() => {
        if (!currentWorkspace) return;
        // Show most recently updated tasks first
        const all = currentWorkspace.projects.flatMap((p) =>
            p.tasks.map((t) => ({ ...t, _projectId: p.id }))
        );
        all.sort((a, b) => new Date(b.updatedAt) - new Date(a.updatedAt));
        setTasks(all.slice(0, 10));
    }, [currentWorkspace]);

    return (
        <div className="bg-white dark:bg-zinc-950 dark:bg-gradient-to-br dark:from-zinc-800/70 dark:to-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-lg overflow-hidden">
            <div className="border-b border-zinc-200 dark:border-zinc-800 p-4">
                <h2 className="text-base font-medium text-zinc-800 dark:text-zinc-200">Recent Activity</h2>
            </div>

            {tasks.length === 0 ? (
                <div className="p-12 text-center">
                    <div className="w-16 h-16 mx-auto mb-4 bg-zinc-200 dark:bg-zinc-800 rounded-full flex items-center justify-center">
                        <Clock className="w-8 h-8 text-zinc-500" />
                    </div>
                    <p className="text-zinc-600 dark:text-zinc-400">No recent activity</p>
                </div>
            ) : (
                <div className="divide-y divide-zinc-200 dark:divide-zinc-800">
                    {tasks.map((task) => {
                        const TypeIcon = typeIcons[task.type]?.icon || Square;
                        const iconColor = typeIcons[task.type]?.color || "text-gray-500";

                        return (
                            <Link
                                key={task.id}
                                to={`/projects/${task._projectId}/tasks/${task.id}`}
                                className="flex items-start gap-4 p-4 hover:bg-zinc-50 dark:hover:bg-zinc-900/50 transition-colors"
                            >
                                <div className="p-2 bg-zinc-200 dark:bg-zinc-800 rounded-lg flex-shrink-0">
                                    <TypeIcon className={`w-4 h-4 ${iconColor}`} />
                                </div>
                                <div className="flex-1 min-w-0">
                                    <div className="flex items-start justify-between mb-1 gap-2">
                                        <h4 className="text-zinc-800 dark:text-zinc-200 text-sm truncate">{task.title}</h4>
                                        <span className={`flex-shrink-0 px-2 py-0.5 rounded text-xs ${statusColors[task.status] || "bg-zinc-300 text-zinc-700"}`}>
                                            {task.status.replace("_", " ")}
                                        </span>
                                    </div>
                                    <div className="flex items-center gap-3 text-xs text-zinc-500 dark:text-zinc-400">
                                        <span className="capitalize">{task.type.toLowerCase()}</span>
                                        {task.assignee && (
                                            <span className="flex items-center gap-1">
                                                <div className="w-3 h-3 bg-zinc-300 dark:bg-zinc-700 rounded-full flex items-center justify-center text-[8px] text-zinc-800 dark:text-zinc-200">
                                                    {task.assignee.name[0].toUpperCase()}
                                                </div>
                                                {task.assignee.name}
                                            </span>
                                        )}
                                        <span title={format(new Date(task.updatedAt), "PPp")}>
                                            {formatDistanceToNow(new Date(task.updatedAt), { addSuffix: true })}
                                        </span>
                                    </div>
                                </div>
                            </Link>
                        );
                    })}
                </div>
            )}
        </div>
    );
};

export default RecentActivity;
