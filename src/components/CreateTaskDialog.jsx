import { useState, useEffect } from "react";
import { Calendar as CalendarIcon, XIcon } from "lucide-react";
import { useSelector, useDispatch } from "react-redux";
import { format } from "date-fns";
import { addTask } from "../features/workspaceSlice";
import { api } from "../lib/api";
import toast from "react-hot-toast";

const INITIAL_FORM = {
    title: "",
    description: "",
    type: "TASK",
    status: "TODO",
    priority: "MEDIUM",
    assigneeId: "",
    due_date: "",
};

export default function CreateTaskDialog({ showCreateTask, setShowCreateTask, projectId }) {
    const dispatch = useDispatch();
    const currentWorkspace = useSelector((state) => state.workspace?.currentWorkspace || null);
    const project = currentWorkspace?.projects.find((p) => p.id === projectId);
    const teamMembers = project?.members || [];

    const [isSubmitting, setIsSubmitting] = useState(false);
    const [formData, setFormData] = useState(INITIAL_FORM);
    const [errors, setErrors] = useState({});

    useEffect(() => {
        if (showCreateTask) {
            setFormData(INITIAL_FORM);
            setErrors({});
        }
    }, [showCreateTask]);

    useEffect(() => {
        if (!showCreateTask) return;
        const handler = (e) => { if (e.key === "Escape") setShowCreateTask(false); };
        document.addEventListener("keydown", handler);
        return () => document.removeEventListener("keydown", handler);
    }, [showCreateTask, setShowCreateTask]);

    const validate = () => {
        const errs = {};
        if (!formData.title.trim()) errs.title = "Title is required.";
        return errs;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const errs = validate();
        if (Object.keys(errs).length) { setErrors(errs); return; }

        setIsSubmitting(true);
        const toastId = toast.loading("Creating task...");
        try {
            const { task } = await api.createTask(projectId, {
                title: formData.title.trim(),
                description: formData.description.trim(),
                type: formData.type,
                status: formData.status,
                priority: formData.priority,
                assigneeId: formData.assigneeId || null,
                due_date: formData.due_date || null,
            });
            dispatch(addTask(task));
            toast.success("Task created!", { id: toastId });
            setShowCreateTask(false);
        } catch (error) {
            toast.error(error?.message || "Failed to create task", { id: toastId });
        } finally {
            setIsSubmitting(false);
        }
    };

    const inputClasses =
        "w-full rounded dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 px-3 py-2 text-zinc-900 dark:text-zinc-200 text-sm mt-1 focus:outline-none focus:ring-1 focus:ring-blue-500";

    if (!showCreateTask) return null;

    return (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/20 dark:bg-black/60 backdrop-blur" onClick={(e) => { if (e.target === e.currentTarget) setShowCreateTask(false); }}>
            <div className="bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 rounded-lg shadow-lg w-full max-w-md p-6 text-zinc-900 dark:text-white max-h-[90vh] overflow-y-auto">
                <div className="flex items-center justify-between mb-4">
                    <h2 className="text-xl font-bold">Create New Task</h2>
                    <button onClick={() => setShowCreateTask(false)} aria-label="Close" className="text-zinc-500 hover:text-zinc-900 dark:hover:text-white transition">
                        <XIcon className="size-5" />
                    </button>
                </div>

                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                    <div>
                        <label className="text-sm font-medium">Title <span className="text-red-500">*</span></label>
                        <input value={formData.title} onChange={(e) => { setFormData({ ...formData, title: e.target.value }); setErrors((p) => ({ ...p, title: "" })); }} placeholder="Task title" className={inputClasses} />
                        {errors.title && <p className="text-xs text-red-500 mt-1">{errors.title}</p>}
                    </div>

                    <div>
                        <label className="text-sm font-medium">Description</label>
                        <textarea value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} placeholder="Describe the task" className={inputClasses + " h-20 resize-none"} />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-sm font-medium">Type</label>
                            <select value={formData.type} onChange={(e) => setFormData({ ...formData, type: e.target.value })} className={inputClasses}>
                                <option value="TASK">Task</option><option value="BUG">Bug</option><option value="FEATURE">Feature</option><option value="IMPROVEMENT">Improvement</option><option value="OTHER">Other</option>
                            </select>
                        </div>
                        <div>
                            <label className="text-sm font-medium">Priority</label>
                            <select value={formData.priority} onChange={(e) => setFormData({ ...formData, priority: e.target.value })} className={inputClasses}>
                                <option value="LOW">Low</option><option value="MEDIUM">Medium</option><option value="HIGH">High</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="text-sm font-medium">Assignee</label>
                            <select value={formData.assigneeId} onChange={(e) => setFormData({ ...formData, assigneeId: e.target.value })} className={inputClasses}>
                                <option value="">Unassigned</option>
                                {teamMembers.map((member) => <option key={member.user.id} value={member.user.id}>{member.user.name}</option>)}
                            </select>
                        </div>
                        <div>
                            <label className="text-sm font-medium">Status</label>
                            <select value={formData.status} onChange={(e) => setFormData({ ...formData, status: e.target.value })} className={inputClasses}>
                                <option value="TODO">To Do</option><option value="IN_PROGRESS">In Progress</option><option value="DONE">Done</option>
                            </select>
                        </div>
                    </div>

                    <div>
                        <label className="text-sm font-medium">Due Date</label>
                        <div className="flex items-center gap-2 mt-1">
                            <CalendarIcon className="size-4 text-zinc-500 dark:text-zinc-400 flex-shrink-0" />
                            <input type="date" value={formData.due_date} onChange={(e) => setFormData({ ...formData, due_date: e.target.value })} min={new Date().toISOString().split("T")[0]} className={inputClasses + " mt-0"} />
                        </div>
                        {formData.due_date && <p className="text-xs text-zinc-500 dark:text-zinc-400 mt-1">{format(new Date(formData.due_date + "T00:00:00"), "PPP")}</p>}
                    </div>

                    <div className="flex justify-end gap-2 pt-2">
                        <button type="button" onClick={() => setShowCreateTask(false)} className="px-4 py-2 rounded text-sm border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition">Cancel</button>
                        <button type="submit" disabled={isSubmitting} className="px-4 py-2 rounded text-sm bg-gradient-to-br from-blue-500 to-blue-600 text-white disabled:opacity-50 hover:opacity-90 transition">{isSubmitting ? "Creating…" : "Create Task"}</button>
                    </div>
                </form>
            </div>
        </div>
    );
}
