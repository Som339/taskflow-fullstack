import { format } from "date-fns";
import { Plus, Save } from "lucide-react";
import { useEffect, useState } from "react";
import AddProjectMember from "./AddProjectMember";
import { useDispatch } from "react-redux";
import { updateProject } from "../features/workspaceSlice";
import { api } from "../lib/api";
import toast from "react-hot-toast";

export default function ProjectSettings({ project }) {
    const dispatch = useDispatch();

    const [formData, setFormData] = useState({
        name: "",
        description: "",
        status: "PLANNING",
        priority: "MEDIUM",
        start_date: "",
        end_date: "",
        progress: 0,
    });

    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState({});

    // BUG FIX: was pre-filled with hardcoded strings ("New Website Launch" etc.)
    useEffect(() => {
        if (project) {
            setFormData({
                name: project.name || "",
                description: project.description || "",
                status: project.status || "PLANNING",
                priority: project.priority || "MEDIUM",
                // BUG FIX: format() would throw if start_date is null/undefined
                start_date: project.start_date
                    ? format(new Date(project.start_date), "yyyy-MM-dd")
                    : "",
                end_date: project.end_date
                    ? format(new Date(project.end_date), "yyyy-MM-dd")
                    : "",
                progress: project.progress ?? 0,
            });
        }
    }, [project]);

    const validate = () => {
        const errs = {};
        if (!formData.name.trim()) errs.name = "Project name is required.";
        if (formData.end_date && formData.start_date && formData.end_date < formData.start_date) {
            errs.end_date = "End date must be after start date.";
        }
        return errs;
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        const errs = validate();
        if (Object.keys(errs).length) { setErrors(errs); return; }

        setIsSubmitting(true);
        const toastId = toast.loading("Saving changes...");
        try {
            const { project: updated } = await api.updateProject(project.id, {
                name: formData.name,
                description: formData.description,
                status: formData.status,
                priority: formData.priority,
                start_date: formData.start_date || null,
                end_date: formData.end_date || null,
            });
            dispatch(updateProject(updated));
            toast.success("Changes saved!", { id: toastId });
        } catch (error) {
            toast.error(error?.message || "Failed to save", { id: toastId });
        } finally {
            setIsSubmitting(false);
        }
    };

    const inputClasses =
        "w-full px-3 py-2 rounded mt-2 border text-sm dark:bg-zinc-900 border-zinc-300 dark:border-zinc-700 text-zinc-900 dark:text-zinc-300 focus:outline-none focus:ring-1 focus:ring-blue-500";
    const cardClasses =
        "rounded-lg border p-6 bg-white dark:bg-gradient-to-br dark:from-zinc-800/70 dark:to-zinc-900/50 border-zinc-300 dark:border-zinc-800";
    const labelClasses = "text-sm text-zinc-600 dark:text-zinc-400";

    return (
        <div className="grid lg:grid-cols-2 gap-8">
            {/* Project Details */}
            <div className={cardClasses}>
                <h2 className="text-lg font-medium text-zinc-900 dark:text-zinc-300 mb-4">Project Details</h2>
                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                    <div>
                        <label className={labelClasses}>
                            Project Name <span className="text-red-500">*</span>
                        </label>
                        <input
                            value={formData.name}
                            onChange={(e) => { setFormData({ ...formData, name: e.target.value }); setErrors((p) => ({ ...p, name: "" })); }}
                            className={inputClasses}
                        />
                        {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
                    </div>

                    <div>
                        <label className={labelClasses}>Description</label>
                        <textarea
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            className={inputClasses + " h-24 resize-none"}
                        />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className={labelClasses}>Status</label>
                            <select
                                value={formData.status}
                                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                className={inputClasses}
                            >
                                <option value="PLANNING">Planning</option>
                                <option value="ACTIVE">Active</option>
                                <option value="ON_HOLD">On Hold</option>
                                <option value="COMPLETED">Completed</option>
                                <option value="CANCELLED">Cancelled</option>
                            </select>
                        </div>
                        <div>
                            <label className={labelClasses}>Priority</label>
                            <select
                                value={formData.priority}
                                onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                                className={inputClasses}
                            >
                                <option value="LOW">Low</option>
                                <option value="MEDIUM">Medium</option>
                                <option value="HIGH">High</option>
                            </select>
                        </div>
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className={labelClasses}>Start Date</label>
                            {/* BUG FIX: was converting to Date object then passing to value — breaks input */}
                            <input
                                type="date"
                                value={formData.start_date}
                                onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                                className={inputClasses}
                            />
                        </div>
                        <div>
                            <label className={labelClasses}>End Date</label>
                            <input
                                type="date"
                                value={formData.end_date}
                                min={formData.start_date || undefined}
                                onChange={(e) => { setFormData({ ...formData, end_date: e.target.value }); setErrors((p) => ({ ...p, end_date: "" })); }}
                                className={inputClasses}
                            />
                            {errors.end_date && <p className="text-xs text-red-500 mt-1">{errors.end_date}</p>}
                        </div>
                    </div>

                    <div>
                        <label className={labelClasses}>Progress: {formData.progress}%</label>
                        <input
                            type="range"
                            min="0"
                            max="100"
                            step="5"
                            value={formData.progress}
                            onChange={(e) => setFormData({ ...formData, progress: Number(e.target.value) })}
                            className="w-full mt-2 accent-blue-500 dark:accent-blue-400"
                        />
                        <div className="w-full bg-zinc-200 dark:bg-zinc-700 rounded-full h-1.5 mt-1">
                            <div
                                className="h-1.5 rounded-full bg-blue-500 transition-all"
                                style={{ width: `${formData.progress}%` }}
                            />
                        </div>
                    </div>

                    <button
                        type="submit"
                        disabled={isSubmitting}
                        className="ml-auto flex items-center text-sm justify-center gap-2 bg-gradient-to-br from-blue-500 to-blue-600 text-white px-4 py-2 rounded disabled:opacity-50 hover:opacity-90 transition"
                    >
                        <Save className="size-4" /> {isSubmitting ? "Saving…" : "Save Changes"}
                    </button>
                </form>
            </div>

            {/* Team Members */}
            <div className="space-y-6">
                <div className={cardClasses}>
                    <div className="flex items-center justify-between mb-4">
                        <h2 className="text-lg font-medium text-zinc-900 dark:text-zinc-300">
                            Team Members{" "}
                            <span className="text-sm text-zinc-500 dark:text-zinc-400">
                                ({project?.members?.length || 0})
                            </span>
                        </h2>
                        <button
                            type="button"
                            onClick={() => setIsDialogOpen(true)}
                            aria-label="Add member"
                            className="p-2 rounded-lg border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
                        >
                            <Plus className="size-4 text-zinc-900 dark:text-zinc-300" />
                        </button>
                        <AddProjectMember isDialogOpen={isDialogOpen} setIsDialogOpen={setIsDialogOpen} />
                    </div>

                    {project?.members?.length > 0 ? (
                        <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
                            {project.members.map((member, index) => (
                                <div
                                    key={index}
                                    className="flex items-center gap-3 px-3 py-2 rounded dark:bg-zinc-800/60"
                                >
                                    {member.user?.image && (
                                        <img src={member.user.image} alt={member.user.name} className="size-7 rounded-full" />
                                    )}
                                    <div className="flex-1 min-w-0">
                                        <p className="text-sm text-zinc-900 dark:text-zinc-200 truncate">
                                            {member.user?.name || "Unknown"}
                                        </p>
                                        <p className="text-xs text-zinc-500 dark:text-zinc-400 truncate">
                                            {member.user?.email}
                                        </p>
                                    </div>
                                    {project.team_lead === member.user?.id && (
                                        <span className="text-xs px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-400">
                                            Lead
                                        </span>
                                    )}
                                </div>
                            ))}
                        </div>
                    ) : (
                        <p className="text-sm text-zinc-500 dark:text-zinc-400 text-center py-4">
                            No members yet. Add some!
                        </p>
                    )}
                </div>
            </div>
        </div>
    );
}
