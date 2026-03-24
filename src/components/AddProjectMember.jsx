import { useState, useEffect } from "react";
import { Mail, UserPlus } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { useParams } from "react-router-dom";
import toast from "react-hot-toast";
import { replaceProject } from "../features/workspaceSlice";
import { api } from "../lib/api";

const AddProjectMember = ({ isDialogOpen, setIsDialogOpen }) => {
    const { projectId } = useParams();
    const dispatch = useDispatch();

    const currentWorkspace = useSelector((state) => state.workspace?.currentWorkspace || null);
    const project = currentWorkspace?.projects.find((p) => p.id === projectId);
    const projectMemberEmails = project?.members?.map((m) => m.user.email) || [];

    const [email, setEmail] = useState("");
    const [isAdding, setIsAdding] = useState(false);

    useEffect(() => {
        if (isDialogOpen) setEmail("");
    }, [isDialogOpen]);

    // Close on ESC
    useEffect(() => {
        if (!isDialogOpen) return;
        const handler = (e) => { if (e.key === "Escape") setIsDialogOpen(false); };
        document.addEventListener("keydown", handler);
        return () => document.removeEventListener("keydown", handler);
    }, [isDialogOpen, setIsDialogOpen]);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!email) return;

        setIsAdding(true);
        const toastId = toast.loading("Adding member...");
        try {
            const selectedMember = availableMembers.find((member) => member.user.email === email);
            if (!selectedMember) throw new Error("Member not found");

            const { project } = await api.addProjectMember(projectId, { userId: selectedMember.user.id });
            dispatch(replaceProject(project));
            toast.success(`${email} added to project!`, { id: toastId });
            setIsDialogOpen(false);
        } catch (error) {
            toast.error(error?.message || "Failed to add member", { id: toastId });
        } finally {
            setIsAdding(false);
        }
    };

    // Non-project workspace members available to add
    const availableMembers = currentWorkspace?.members?.filter(
        (m) => !projectMemberEmails.includes(m.user.email)
    ) || [];

    if (!isDialogOpen) return null;

    return (
        <div
            className="fixed inset-0 bg-black/20 dark:bg-black/50 backdrop-blur flex items-center justify-center z-50"
            onClick={(e) => { if (e.target === e.currentTarget) setIsDialogOpen(false); }}
        >
            <div className="bg-white dark:bg-zinc-950 border border-zinc-300 dark:border-zinc-800 rounded-xl p-6 w-full max-w-md text-zinc-900 dark:text-zinc-200">
                <div className="mb-4">
                    <h2 className="text-xl font-bold flex items-center gap-2">
                        <UserPlus className="size-5" /> Add Member to Project
                    </h2>
                    {project && (
                        <p className="text-sm text-zinc-600 dark:text-zinc-400 mt-1">
                            Adding to:{" "}
                            <span className="text-blue-600 dark:text-blue-400">{project.name}</span>
                        </p>
                    )}
                </div>

                <form onSubmit={handleSubmit} className="space-y-4">
                    <div>
                        <label htmlFor="member-select" className="text-sm font-medium text-zinc-900 dark:text-zinc-200 flex items-center gap-2 mb-1">
                            <Mail className="size-4 text-zinc-500" /> Select Member
                        </label>
                        {availableMembers.length === 0 ? (
                            <p className="text-sm text-zinc-500 dark:text-zinc-400 py-2">
                                All workspace members are already in this project.
                            </p>
                        ) : (
                            <select
                                id="member-select"
                                value={email}
                                onChange={(e) => setEmail(e.target.value)}
                                className="mt-1 w-full rounded border border-zinc-300 dark:border-zinc-700 dark:bg-zinc-900 text-zinc-900 dark:text-zinc-200 text-sm py-2 px-3 focus:outline-none focus:border-blue-500"
                                required
                            >
                                <option value="">Choose a member…</option>
                                {availableMembers.map((member) => (
                                    <option key={member.user.id} value={member.user.email}>
                                        {member.user.name} ({member.user.email})
                                    </option>
                                ))}
                            </select>
                        )}
                    </div>

                    <div className="flex justify-end gap-3 pt-2">
                        <button
                            type="button"
                            onClick={() => setIsDialogOpen(false)}
                            className="px-5 py-2 text-sm rounded border border-zinc-300 dark:border-zinc-700 hover:bg-zinc-100 dark:hover:bg-zinc-800 transition"
                        >
                            Cancel
                        </button>
                        <button
                            type="submit"
                            disabled={isAdding || !email || availableMembers.length === 0}
                            className="px-5 py-2 text-sm rounded bg-gradient-to-br from-blue-500 to-blue-600 hover:opacity-90 text-white disabled:opacity-50 transition"
                        >
                            {isAdding ? "Adding…" : "Add Member"}
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};

export default AddProjectMember;
