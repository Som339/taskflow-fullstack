import { useState, useEffect } from "react";
import { XIcon } from "lucide-react";
import { useSelector, useDispatch } from "react-redux";
import { addProject } from "../features/workspaceSlice";
import { api } from "../lib/api";
import toast from "react-hot-toast";

const INITIAL_FORM = {
    name: "",
    description: "",
    status: "PLANNING",
    priority: "MEDIUM",
    start_date: "",
    end_date: "",
    team_members: [],
    team_lead: "",
    progress: 0,
};

const CreateProjectDialog = ({ isDialogOpen, setIsDialogOpen }) => {
    const { currentWorkspace } = useSelector((state) => state.workspace);
    const dispatch = useDispatch();

    const [formData, setFormData] = useState(INITIAL_FORM);
    const [isSubmitting, setIsSubmitting] = useState(false);
    const [errors, setErrors] = useState({});

    // Reset form every time dialog opens
    useEffect(() => {
        if (isDialogOpen) {
            setFormData(INITIAL_FORM);
            setErrors({});
        }
    }, [isDialogOpen]);

    // Close on ESC
    useEffect(() => {
        if (!isDialogOpen) return;
        const handler = (e) => { if (e.key === "Escape") setIsDialogOpen(false); };
        document.addEventListener("keydown", handler);
        return () => document.removeEventListener("keydown", handler);
    }, [isDialogOpen, setIsDialogOpen]);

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
        const toastId = toast.loading("Creating project...");
        try {
            const members = currentWorkspace.members.filter((member) =>
                formData.team_members.includes(member.user.email)
            );
            const selectedLead = members.find((member) => member.user.email === formData.team_lead);

            const { project } = await api.createProject(currentWorkspace.id, {
                name: formData.name.trim(),
                description: formData.description.trim(),
                status: formData.status,
                priority: formData.priority,
                start_date: formData.start_date || null,
                end_date: formData.end_date || null,
                team_lead: selectedLead?.user.id || null,
                team_member_ids: members.map((member) => member.user.id),
            });

            dispatch(addProject(project));
            toast.success("Project created!", { id: toastId });
            setIsDialogOpen(false);
        } catch (error) {
            toast.error(error?.message || "Failed to create project", { id: toastId });
        } finally {
            setIsSubmitting(false);
        }
    };

    const removeTeamMember = (email) => {
        setFormData((prev) => ({
            ...prev,
            team_members: prev.team_members.filter((m) => m !== email),
            team_lead: prev.team_lead === email ? "" : prev.team_lead,
        }));
    };

    const inputClasses =
        "w-full px-3 py-2 rounded dark:bg-zinc-900 border border-zinc-300 dark:border-zinc-700 mt-1 text-zinc-900 dark:text-zinc-200 text-sm focus:outline-none focus:ring-1 focus:ring-blue-500";

    if (!isDialogOpen) return null;

    return (
        <div
            className="fixed inset-0 bg-black/20 dark:bg-black/60 backdrop-blur flex items-center justify-center text-left z-50"
            onClick={(e) => { if (e.target === e.currentTarget) setIsDialogOpen(false); }}
        >
            <div className="bg-white dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-6 w-full max-w-lg text-zinc-900 dark:text-zinc-200 relative max-h-[90vh] overflow-y-auto">
                <button
                    aria-label="Close dialog"
                    className="absolute top-3 right-3 text-zinc-500 dark:text-zinc-400 hover:text-zinc-700 dark:hover:text-zinc-200 transition"
                    onClick={() => setIsDialogOpen(false)}
                >
                    <XIcon className="size-5" />
                </button>

                <h2 className="text-xl font-medium mb-1">Create New Project</h2>
                {currentWorkspace && (
                    <p className="text-sm text-zinc-600 dark:text-zinc-400 mb-4">
                        In workspace:{" "}
                        <span className="text-blue-600 dark:text-blue-400">{currentWorkspace.name}</span>
                    </p>
                )}

                <form onSubmit={handleSubmit} className="space-y-4" noValidate>
                    {/* Name */}
                    <div>
                        <label className="block text-sm mb-1">
                            Project Name <span className="text-red-500">*</span>
                        </label>
                        <input
                            type="text"
                            value={formData.name}
                            onChange={(e) => { setFormData({ ...formData, name: e.target.value }); setErrors((p) => ({ ...p, name: "" })); }}
                            placeholder="Enter project name"
                            className={inputClasses}
                        />
                        {errors.name && <p className="text-xs text-red-500 mt-1">{errors.name}</p>}
                    </div>

                    {/* Description */}
                    <div>
                        <label className="block text-sm mb-1">Description</label>
                        <textarea
                            value={formData.description}
                            onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                            placeholder="Describe your project"
                            className={inputClasses + " h-20 resize-none"}
                        />
                    </div>

                    {/* Status & Priority */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm mb-1">Status</label>
                            <select
                                value={formData.status}
                                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                                className={inputClasses}
                            >
                                <option value="PLANNING">Planning</option>
                                <option value="ACTIVE">Active</option>
                                <option value="COMPLETED">Completed</option>
                                <option value="ON_HOLD">On Hold</option>
                                <option value="CANCELLED">Cancelled</option>
                            </select>
                        </div>
                        <div>
                            <label className="block text-sm mb-1">Priority</label>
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

                    {/* Dates */}
                    <div className="grid grid-cols-2 gap-4">
                        <div>
                            <label className="block text-sm mb-1">Start Date</label>
                            <input
                                type="date"
                                value={formData.start_date}
                                onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                                className={inputClasses}
                            />
                        </div>
                        <div>
                            <label className="block text-sm mb-1">End Date</label>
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

                    {/* Project Lead */}
                    <div>
                        <label className="block text-sm mb-1">Project Lead</label>
                        <select
                            value={formData.team_lead}
                            onChange={(e) => {
                                const email = e.target.value;
                                setFormData((prev) => ({
                                    ...prev,
                                    team_lead: email,
                                    team_members: email && !prev.team_members.includes(email)
                                        ? [...prev.team_members, email]
                                        : prev.team_members,
                                }));
                            }}
                            className={inputClasses}
                        >
                            <option value="">No lead</option>
                            {currentWorkspace?.members?.map((member) => (
                                <option key={member.user.email} value={member.user.email}>
                                    {member.user.name} ({member.user.email})
                                </option>
                            ))}
                        </select>
                    </div>

                    {/* Team Members */}
                    <div>
                        <label className="block text-sm mb-1">Team Members</label>
                        {/* BUG FIX: was using member.email (undefined) — should be member.user.email */}
                        <select
                            className={inputClasses}
                            value=""
                            onChange={(e) => {
                                const email = e.target.value;
                                if (email && !formData.team_members.includes(email)) {
                                    setFormData((prev) => ({
                                        ...prev,
                                        team_members: [...prev.team_members, email],
                                    }));
                                }
                            }}
                        >
                            <option value="">Add team members…</option>
                            {currentWorkspace?.members
                                ?.filter((m) => !formData.team_members.includes(m.user.email))
                                .map((member) => (
                                    <option key={member.user.email} value={member.user.email}>
                                        {member.user.name} ({member.user.email})
                                    </option>
                                ))}
                        </select>

                        {formData.team_members.length > 0 && (
                            <div className="flex flex-wrap gap-2 mt-2">
                                {formData.team_members.map((email) => (
                                    <div
                                        key={email}
                                        className="flex items-center gap-1 bg-blue-100 dark:bg-blue-500/20 text-blue-700 dark:text-blue-400 px-2 py-1 rounded text-xs"
                                    >
                                        {email}
                                        <button
                                            type="button"
                                            onClick={() => removeTeamMember(email)}
                                            aria-label={`Remove ${email}`}
                                            className="ml-1 hover:text-blue-900 dark:hover:text-blue-200"
                                        >
                                            <XIcon className="w-3 h-3" />
                                        </button>
                                    </div>
                                ))}
                            </div>
                        )}
                    </div>

                    {/* Footer */}
                    <div className="flex justify-end gap-3 pt-2 text-sm">
                        <button
                            type="button"
                            onClick={() => setIsDialogOpen(false)}
                            className="px-4 py-2 rounded border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isSubmitting || !currentWorkspace}
                            className="px-4 py-2 rounded bg-gradient-to-br from-blue-500 to-blue-600 text-white disabled:opacity-50 hover:opacity-90 transition"
                        >
                            {isSubmitting ? "Creating…" : "Create Project"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default CreateProjectDialog;
