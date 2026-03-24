import { useEffect, useState } from "react";
import { ArrowRight, Clock, AlertTriangle, User } from "lucide-react";
import { useSelector } from "react-redux";
import { Link } from "react-router-dom";
import { format } from "date-fns";

// Hardcoded demo user
const MY_USER_ID = "user_1";

export default function TasksSummary() {
    const { currentWorkspace } = useSelector((state) => state.workspace);
    const [tasks, setTasks] = useState([]);

    useEffect(() => {
        if (!currentWorkspace) return;
        // Include projectId in every task so we can navigate to task details
        setTasks(
            currentWorkspace.projects.flatMap((p) =>
                p.tasks.map((t) => ({ ...t, _projectId: p.id }))
            )
        );
    }, [currentWorkspace]);

    const now = new Date();
    // BUG FIX: was comparing t.assigneeId === user.id but user.id was "user_1"
    // and tasks use assigneeId — this is now consistent
    const myTasks       = tasks.filter((t) => t.assigneeId === MY_USER_ID);
    const overdueTasks  = tasks.filter((t) => t.due_date && new Date(t.due_date) < now && t.status !== "DONE");
    const inProgress    = tasks.filter((t) => t.status === "IN_PROGRESS");

    const summaryCards = [
        {
            title: "My Tasks",
            count: myTasks.length,
            icon: User,
            color: "bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-400",
            items: myTasks.slice(0, 3),
        },
        {
            title: "Overdue",
            count: overdueTasks.length,
            icon: AlertTriangle,
            color: "bg-red-100 text-red-800 dark:bg-red-950 dark:text-red-400",
            items: overdueTasks.slice(0, 3),
        },
        {
            title: "In Progress",
            count: inProgress.length,
            icon: Clock,
            color: "bg-blue-100 text-blue-800 dark:bg-blue-950 dark:text-blue-400",
            items: inProgress.slice(0, 3),
        },
    ];

    return (
        <div className="space-y-6">
            {summaryCards.map((card) => (
                <div
                    key={card.title}
                    className="bg-white dark:bg-zinc-950 dark:bg-gradient-to-br dark:from-zinc-800/70 dark:to-zinc-900/50 border border-zinc-200 dark:border-zinc-800 rounded-lg overflow-hidden"
                >
                    <div className="border-b border-zinc-200 dark:border-zinc-800 p-4 pb-3">
                        <div className="flex items-center gap-3">
                            <div className="p-2 bg-zinc-50 dark:bg-zinc-800 rounded-lg">
                                <card.icon className="w-4 h-4 text-gray-500 dark:text-zinc-400" />
                            </div>
                            <div className="flex items-center justify-between flex-1">
                                <h3 className="text-sm font-medium text-gray-800 dark:text-white">{card.title}</h3>
                                <span className={`px-2 py-1 rounded text-xs font-semibold ${card.color}`}>
                                    {card.count}
                                </span>
                            </div>
                        </div>
                    </div>

                    <div className="p-4">
                        {card.items.length === 0 ? (
                            <p className="text-sm text-gray-500 dark:text-zinc-400 text-center py-4">
                                No {card.title.toLowerCase()}
                            </p>
                        ) : (
                            <div className="space-y-2">
                                {card.items.map((task) => (
                                    <Link
                                        key={task.id}
                                        to={`/projects/${task._projectId}/tasks/${task.id}`}
                                        className="block p-3 rounded-lg bg-zinc-50 dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition-colors"
                                    >
                                        <h4 className="text-sm font-medium text-gray-800 dark:text-white truncate">
                                            {task.title}
                                        </h4>
                                        <p className="text-xs text-gray-600 dark:text-zinc-400 capitalize mt-1 flex items-center justify-between">
                                            <span>{task.type} · {task.priority} priority</span>
                                            {task.due_date && (
                                                <span className="text-zinc-400 dark:text-zinc-500">
                                                    {format(new Date(task.due_date), "MMM d")}
                                                </span>
                                            )}
                                        </p>
                                    </Link>
                                ))}
                                {card.count > 3 && (
                                    <button className="flex items-center justify-center w-full text-sm text-gray-500 dark:text-zinc-400 hover:text-gray-800 dark:hover:text-white mt-1 py-1">
                                        View {card.count - 3} more <ArrowRight className="w-3 h-3 ml-1" />
                                    </button>
                                )}
                            </div>
                        )}
                    </div>
                </div>
            ))}
        </div>
    );
}
