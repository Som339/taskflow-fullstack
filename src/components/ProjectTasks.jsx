import { format } from "date-fns";
import toast from "react-hot-toast";
import { useDispatch } from "react-redux";
import { useState, useMemo, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { deleteTask, updateTask } from "../features/workspaceSlice";
import { api } from "../lib/api";
import { Bug, CalendarIcon, GitCommit, MessageSquare, Square, Trash, XIcon, Zap } from "lucide-react";
import ConfirmDialog from "./ConfirmDialog";

const typeIcons = {
    BUG: { icon: Bug, color: "text-red-600 dark:text-red-400" },
    FEATURE: { icon: Zap, color: "text-blue-600 dark:text-blue-400" },
    TASK: { icon: Square, color: "text-green-600 dark:text-green-400" },
    IMPROVEMENT: { icon: GitCommit, color: "text-purple-600 dark:text-purple-400" },
    OTHER: { icon: MessageSquare, color: "text-amber-600 dark:text-amber-400" },
};

const priorityTexts = {
    LOW: { background: "bg-red-100 dark:bg-red-950", prioritycolor: "text-red-600 dark:text-red-400" },
    MEDIUM: { background: "bg-blue-100 dark:bg-blue-950", prioritycolor: "text-blue-600 dark:text-blue-400" },
    HIGH: { background: "bg-emerald-100 dark:bg-emerald-950", prioritycolor: "text-emerald-600 dark:text-emerald-400" },
};

const selectClasses = "outline-none px-2 pr-4 py-1 rounded text-sm text-zinc-900 dark:text-zinc-200 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-700 cursor-pointer";

const ProjectTasks = ({ tasks }) => {
    const dispatch = useDispatch();
    const navigate = useNavigate();
    const [selectedTasks, setSelectedTasks] = useState([]);
    const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
    const [filters, setFilters] = useState({ status: "", type: "", priority: "", assignee: "" });

    const assigneeList = useMemo(
        () => Array.from(new Set(tasks.map((t) => t.assignee?.name).filter(Boolean))),
        [tasks]
    );

    const filteredTasks = useMemo(() => {
        return tasks.filter((task) => {
            const { status, type, priority, assignee } = filters;
            return (
                (!status || task.status === status) &&
                (!type || task.type === type) &&
                (!priority || task.priority === priority) &&
                (!assignee || task.assignee?.name === assignee)
            );
        });
    }, [filters, tasks]);

    const handleFilterChange = (e) => {
        const { name, value } = e.target;
        setFilters((prev) => ({ ...prev, [name]: value }));
    };

    const handleStatusChange = useCallback(async (taskId, newStatus) => {
        const toastId = toast.loading("Updating status...");
        try {
            const task = tasks.find((t) => t.id === taskId);
            const { task: updatedTask } = await api.updateTask(taskId, {
                title: task.title,
                description: task.description,
                status: newStatus,
                type: task.type,
                priority: task.priority,
                assigneeId: task.assigneeId,
                due_date: task.due_date,
            });
            dispatch(updateTask(updatedTask));
            toast.success("Status updated", { id: toastId });
        } catch (error) {
            toast.error(error?.message || "Failed to update status", { id: toastId });
        }
    }, [tasks, dispatch]);

    // BUG FIX: replaced window.confirm with ConfirmDialog
    const handleDelete = useCallback(async () => {
        const toastId = toast.loading("Deleting tasks...");
        try {
            await api.deleteTasks(selectedTasks);
            dispatch(deleteTask(selectedTasks));
            setSelectedTasks([]);
            setShowDeleteConfirm(false);
            toast.success("Tasks deleted", { id: toastId });
        } catch (error) {
            toast.error(error?.message || "Failed to delete tasks", { id: toastId });
        }
    }, [selectedTasks, dispatch]);

    const toggleSelectAll = () => {
        setSelectedTasks(selectedTasks.length === tasks.length ? [] : tasks.map((t) => t.id));
    };

    const filterOptions = {
        status: [
            { label: "All Statuses", value: "" },
            { label: "To Do", value: "TODO" },
            { label: "In Progress", value: "IN_PROGRESS" },
            { label: "Done", value: "DONE" },
        ],
        type: [
            { label: "All Types", value: "" },
            { label: "Task", value: "TASK" },
            { label: "Bug", value: "BUG" },
            { label: "Feature", value: "FEATURE" },
            { label: "Improvement", value: "IMPROVEMENT" },
            { label: "Other", value: "OTHER" },
        ],
        priority: [
            { label: "All Priorities", value: "" },
            { label: "Low", value: "LOW" },
            { label: "Medium", value: "MEDIUM" },
            { label: "High", value: "HIGH" },
        ],
        assignee: [
            { label: "All Assignees", value: "" },
            ...assigneeList.map((n) => ({ label: n, value: n })),
        ],
    };

    return (
        <div>
            {/* Filters */}
            <div className="flex flex-wrap gap-4 mb-4">
                {["status", "type", "priority", "assignee"].map((name) => (
                    <select
                        key={name}
                        name={name}
                        onChange={handleFilterChange}
                        value={filters[name]}
                        aria-label={`Filter by ${name}`}
                        className="border border-zinc-300 dark:border-zinc-800 bg-white dark:bg-zinc-900 outline-none px-3 py-1 rounded text-sm text-zinc-900 dark:text-zinc-200"
                    >
                        {filterOptions[name].map((opt, idx) => (
                            <option key={idx} value={opt.value}>{opt.label}</option>
                        ))}
                    </select>
                ))}

                {(filters.status || filters.type || filters.priority || filters.assignee) && (
                    <button
                        type="button"
                        onClick={() => setFilters({ status: "", type: "", priority: "", assignee: "" })}
                        className="px-3 py-1 flex items-center gap-2 rounded bg-gradient-to-br from-purple-400 to-purple-500 text-zinc-100 text-sm"
                    >
                        <XIcon className="size-3" /> Reset
                    </button>
                )}

                {selectedTasks.length > 0 && (
                    <button
                        type="button"
                        onClick={() => setShowDeleteConfirm(true)}
                        className="px-3 py-1 flex items-center gap-2 rounded bg-gradient-to-br from-red-400 to-red-500 text-white text-sm"
                    >
                        <Trash className="size-3" /> Delete ({selectedTasks.length})
                    </button>
                )}
            </div>

            {/* Tasks Table */}
            <div className="overflow-auto rounded-lg lg:border border-zinc-300 dark:border-zinc-800">
                {/* Desktop/Table View */}
                <div className="hidden lg:block overflow-x-auto">
                    <table className="min-w-full text-sm text-left bg-white dark:bg-transparent text-zinc-900 dark:text-zinc-300">
                        <thead className="text-xs uppercase dark:bg-zinc-800/70 text-zinc-500 dark:text-zinc-400">
                            <tr>
                                <th className="pl-2 pr-1">
                                    <input
                                        onChange={toggleSelectAll}
                                        checked={tasks.length > 0 && selectedTasks.length === tasks.length}
                                        type="checkbox"
                                        aria-label="Select all tasks"
                                        className="size-3 accent-blue-500"
                                    />
                                </th>
                                <th className="px-4 pl-0 py-3">Title</th>
                                <th className="px-4 py-3">Type</th>
                                <th className="px-4 py-3">Priority</th>
                                <th className="px-4 py-3">Status</th>
                                <th className="px-4 py-3">Assignee</th>
                                <th className="px-4 py-3">Due Date</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredTasks.length > 0 ? (
                                filteredTasks.map((task) => {
                                    const { icon: Icon, color } = typeIcons[task.type] || {};
                                    const { background, prioritycolor } = priorityTexts[task.priority] || {};
                                    return (
                                        <tr
                                            key={task.id}
                                            onClick={() => navigate(`/projects/${task.projectId}/tasks/${task.id}`)}
                                            className="border-t border-zinc-300 dark:border-zinc-800 hover:bg-zinc-50 dark:hover:bg-zinc-800/50 transition-all cursor-pointer"
                                        >
                                            <td onClick={(e) => e.stopPropagation()} className="pl-2 pr-1">
                                                <input
                                                    type="checkbox"
                                                    className="size-3 accent-blue-500"
                                                    aria-label={`Select task ${task.title}`}
                                                    onChange={() =>
                                                        setSelectedTasks((prev) =>
                                                            prev.includes(task.id)
                                                                ? prev.filter((i) => i !== task.id)
                                                                : [...prev, task.id]
                                                        )
                                                    }
                                                    checked={selectedTasks.includes(task.id)}
                                                />
                                            </td>
                                            <td className="px-4 pl-0 py-2 font-medium">{task.title}</td>
                                            <td className="px-4 py-2">
                                                <div className="flex items-center gap-2">
                                                    {Icon && <Icon className={`size-4 ${color}`} />}
                                                    <span className={`uppercase text-xs ${color}`}>{task.type}</span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-2">
                                                <span className={`text-xs px-2 py-1 rounded ${background} ${prioritycolor}`}>
                                                    {task.priority}
                                                </span>
                                            </td>
                                            <td onClick={(e) => e.stopPropagation()} className="px-4 py-2">
                                                <select
                                                    name="status"
                                                    onChange={(e) => handleStatusChange(task.id, e.target.value)}
                                                    value={task.status}
                                                    className={selectClasses}
                                                >
                                                    <option value="TODO">To Do</option>
                                                    <option value="IN_PROGRESS">In Progress</option>
                                                    <option value="DONE">Done</option>
                                                </select>
                                            </td>
                                            <td className="px-4 py-2">
                                                <div className="flex items-center gap-2">
                                                    {task.assignee?.image && (
                                                        <img src={task.assignee.image} className="size-5 rounded-full" alt="" />
                                                    )}
                                                    <span>{task.assignee?.name || "–"}</span>
                                                </div>
                                            </td>
                                            <td className="px-4 py-2">
                                                <div className="flex items-center gap-1 text-zinc-600 dark:text-zinc-400">
                                                    <CalendarIcon className="size-4" />
                                                    {task.due_date ? format(new Date(task.due_date), "dd MMM") : "–"}
                                                </div>
                                            </td>
                                        </tr>
                                    );
                                })
                            ) : (
                                <tr>
                                    <td colSpan="7" className="text-center text-zinc-500 dark:text-zinc-400 py-10">
                                        No tasks match the selected filters.
                                    </td>
                                </tr>
                            )}
                        </tbody>
                    </table>
                </div>

                {/* Mobile/Card View */}
                <div className="lg:hidden flex flex-col gap-4">
                    {filteredTasks.length > 0 ? (
                        filteredTasks.map((task) => {
                            const { icon: Icon, color } = typeIcons[task.type] || {};
                            const { background, prioritycolor } = priorityTexts[task.priority] || {};
                            return (
                                <div key={task.id} className="dark:bg-gradient-to-br dark:from-zinc-800/70 dark:to-zinc-900/50 border border-zinc-300 dark:border-zinc-800 rounded-lg p-4 flex flex-col gap-2">
                                    <div className="flex items-center justify-between">
                                        <h3 className="text-zinc-900 dark:text-zinc-200 text-sm font-semibold">{task.title}</h3>
                                        <input
                                            type="checkbox"
                                            className="size-4 accent-blue-500"
                                            onChange={() =>
                                                setSelectedTasks((prev) =>
                                                    prev.includes(task.id)
                                                        ? prev.filter((i) => i !== task.id)
                                                        : [...prev, task.id]
                                                )
                                            }
                                            checked={selectedTasks.includes(task.id)}
                                        />
                                    </div>
                                    <div className="flex items-center gap-2 text-xs text-zinc-600 dark:text-zinc-400">
                                        {Icon && <Icon className={`size-4 ${color}`} />}
                                        <span className={`${color} uppercase`}>{task.type}</span>
                                    </div>
                                    <span className={`text-xs px-2 py-1 rounded w-fit ${background} ${prioritycolor}`}>
                                        {task.priority}
                                    </span>
                                    <div>
                                        <label className="text-zinc-600 dark:text-zinc-400 text-xs">Status</label>
                                        <select
                                            name="status"
                                            onChange={(e) => handleStatusChange(task.id, e.target.value)}
                                            value={task.status}
                                            className="w-full mt-1 bg-white dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700 outline-none px-2 py-1 rounded text-sm text-zinc-900 dark:text-zinc-200"
                                        >
                                            <option value="TODO">To Do</option>
                                            <option value="IN_PROGRESS">In Progress</option>
                                            <option value="DONE">Done</option>
                                        </select>
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-zinc-700 dark:text-zinc-300">
                                        {task.assignee?.image && (
                                            <img src={task.assignee.image} className="size-5 rounded-full" alt="" />
                                        )}
                                        {task.assignee?.name || "–"}
                                    </div>
                                    <div className="flex items-center gap-2 text-sm text-zinc-600 dark:text-zinc-400">
                                        <CalendarIcon className="size-4" />
                                        {task.due_date ? format(new Date(task.due_date), "dd MMM") : "–"}
                                    </div>
                                    <button
                                        onClick={() => navigate(`/projects/${task.projectId}/tasks/${task.id}`)}
                                        className="mt-1 text-xs text-blue-500 hover:text-blue-600 text-left"
                                    >
                                        View details →
                                    </button>
                                </div>
                            );
                        })
                    ) : (
                        <p className="text-center text-zinc-500 dark:text-zinc-400 py-4">
                            No tasks match the selected filters.
                        </p>
                    )}
                </div>
            </div>

            {/* BUG FIX: replaced window.confirm with ConfirmDialog */}
            <ConfirmDialog
                isOpen={showDeleteConfirm}
                title="Delete tasks"
                message={`This will permanently delete ${selectedTasks.length} task${selectedTasks.length > 1 ? "s" : ""}. This action cannot be undone.`}
                confirmLabel="Delete"
                danger
                onConfirm={handleDelete}
                onCancel={() => setShowDeleteConfirm(false)}
            />
        </div>
    );
};

export default ProjectTasks;
