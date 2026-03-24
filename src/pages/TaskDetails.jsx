import { format } from "date-fns";
import toast from "react-hot-toast";
import { useDispatch, useSelector } from "react-redux";
import { useEffect, useMemo, useState, useRef } from "react";
import { useNavigate, useParams } from "react-router-dom";
import { CalendarIcon, MessageCircle, PenIcon, ArrowLeftIcon } from "lucide-react";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { addCommentToTask } from "../features/workspaceSlice";
import { useAuth } from "../context/AuthContext";
import { api } from "../lib/api";

const TaskDetails = () => {
    const { projectId, taskId } = useParams();
    const navigate = useNavigate();
    const dispatch = useDispatch();

    const { user } = useAuth();

    const [newComment, setNewComment] = useState("");
    const [loading, setLoading] = useState(true);
    const commentsEndRef = useRef(null);

    const { currentWorkspace } = useSelector((state) => state.workspace);

    const project = useMemo(
        () => currentWorkspace?.projects.find((currentProject) => currentProject.id === projectId) || null,
        [currentWorkspace, projectId]
    );
    const task = useMemo(
        () => project?.tasks.find((currentTask) => currentTask.id === taskId) || null,
        [project, taskId]
    );
    const comments = task?.comments || [];

    useDocumentTitle(task ? task.title : "Task Details");

    useEffect(() => {
        setLoading(false);
    }, [projectId, taskId, currentWorkspace]);

    const handleAddComment = async () => {
        if (!newComment.trim() || !projectId || !taskId) return;
        const toastId = toast.loading("Adding comment...");
        try {
            const { comment } = await api.addComment(taskId, { body: newComment.trim() });
            dispatch(
                addCommentToTask({
                    projectId,
                    taskId,
                    comment: {
                        ...comment,
                        content: comment.body,
                    },
                })
            );
            setNewComment("");
            toast.success("Comment added.", { id: toastId });
        } catch (error) {
            toast.error(error?.message || "Failed to add comment", { id: toastId });
        }
    };

    const handleKeyDown = (event) => {
        if ((event.ctrlKey || event.metaKey) && event.key === "Enter") {
            handleAddComment();
        }
    };

    useEffect(() => {
        commentsEndRef.current?.scrollIntoView({ behavior: "smooth" });
    }, [comments]);

    const statusColors = {
        TODO: "bg-zinc-200 text-zinc-800 dark:bg-zinc-700 dark:text-zinc-200",
        IN_PROGRESS: "bg-amber-200 text-amber-800 dark:bg-amber-600 dark:text-amber-100",
        DONE: "bg-emerald-200 text-emerald-800 dark:bg-emerald-600 dark:text-emerald-100",
    };

    const priorityColors = {
        LOW: "bg-zinc-100 text-zinc-600 dark:bg-zinc-800 dark:text-zinc-400",
        MEDIUM: "bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-400",
        HIGH: "bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-400",
    };

    if (loading) {
        return (
            <div className="flex flex-col items-center justify-center h-64 text-zinc-500 dark:text-zinc-400">
                <div className="size-8 border-2 border-blue-500 border-t-transparent rounded-full animate-spin mb-3" />
                <p className="text-sm">Loading task details…</p>
            </div>
        );
    }

    if (!task) {
        return (
            <div className="flex flex-col items-center justify-center h-64 text-center">
                <p className="text-zinc-500 dark:text-zinc-400 mb-4">Task not found.</p>
                <button
                    onClick={() => navigate(-1)}
                    className="flex items-center gap-2 px-4 py-2 rounded bg-zinc-200 dark:bg-zinc-800 text-zinc-900 dark:text-white text-sm hover:opacity-80 transition"
                >
                    <ArrowLeftIcon className="size-4" /> Go back
                </button>
            </div>
        );
    }

    return (
        <div className="flex flex-col-reverse lg:flex-row gap-6 sm:p-4 text-gray-900 dark:text-zinc-100 max-w-6xl mx-auto">
            <div className="w-full lg:w-2/3">
                <div className="p-5 rounded-md border border-gray-300 dark:border-zinc-800 flex flex-col lg:h-[80vh]">
                    <h2 className="text-base font-semibold flex items-center gap-2 mb-4 text-gray-900 dark:text-white">
                        <MessageCircle className="size-5" />
                        Task Discussion
                        <span className="text-zinc-500 dark:text-zinc-400 font-normal text-sm">({comments.length})</span>
                    </h2>

                    <div className="flex-1 overflow-y-auto no-scrollbar mb-4">
                        {comments.length === 0 ? (
                            <div className="flex flex-col items-center justify-center h-32 text-zinc-500 dark:text-zinc-500 text-sm">
                                <MessageCircle className="size-8 mb-2 opacity-40" />
                                No comments yet. Be the first!
                            </div>
                        ) : (
                            <div className="flex flex-col gap-3 mr-1">
                                {comments.map((comment) => {
                                    const isOwn = comment.user.id === user.id;
                                    return (
                                        <div
                                            key={comment.id}
                                            className={`max-w-4/5 dark:bg-gradient-to-br dark:from-zinc-800 dark:to-zinc-900 border border-gray-200 dark:border-zinc-700 p-3 rounded-lg ${isOwn ? "ml-auto" : "mr-auto"}`}
                                        >
                                            <div className="flex items-center gap-2 mb-1 text-xs text-gray-500 dark:text-zinc-400">
                                                <div className="size-5 rounded-full bg-blue-600 text-white text-[10px] flex items-center justify-center">{comment.user.name?.slice(0,1)}</div>
                                                <span className="font-medium text-gray-900 dark:text-white">{comment.user.name}</span>
                                                <span>•</span>
                                                <span>{format(new Date(comment.createdAt), "dd MMM, HH:mm")}</span>
                                            </div>
                                            <p className="text-sm text-gray-900 dark:text-zinc-200">{comment.content || comment.body}</p>
                                        </div>
                                    );
                                })}
                                <div ref={commentsEndRef} />
                            </div>
                        )}
                    </div>

                    <div className="flex flex-col sm:flex-row items-start sm:items-end gap-3">
                        <div className="w-full relative">
                            <textarea
                                value={newComment}
                                onChange={(event) => setNewComment(event.target.value)}
                                onKeyDown={handleKeyDown}
                                placeholder="Write a comment… (Ctrl+Enter to send)"
                                className="w-full dark:bg-zinc-800 border border-gray-300 dark:border-zinc-700 rounded-md p-2 text-sm text-gray-900 dark:text-zinc-200 resize-none focus:outline-none focus:ring-1 focus:ring-blue-600"
                                rows={3}
                            />
                        </div>
                        <button
                            onClick={handleAddComment}
                            disabled={!newComment.trim()}
                            className="bg-gradient-to-l from-blue-500 to-blue-600 transition-colors text-white text-sm px-5 py-2 rounded disabled:opacity-50"
                        >
                            Post
                        </button>
                    </div>
                </div>
            </div>

            <div className="w-full lg:w-1/2 flex flex-col gap-4">
                <button
                    onClick={() => navigate(-1)}
                    className="flex items-center gap-2 text-sm text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition w-fit"
                >
                    <ArrowLeftIcon className="size-4" /> Back
                </button>

                <div className="p-5 rounded-md bg-white dark:bg-zinc-900 border border-gray-300 dark:border-zinc-800">
                    <h1 className="text-lg font-medium text-gray-900 dark:text-zinc-100 mb-2">{task.title}</h1>
                    <div className="flex flex-wrap gap-2 mb-3">
                        <span className={`px-2 py-0.5 rounded text-xs ${statusColors[task.status] || "bg-zinc-200"}`}>
                            {task.status.replace("_", " ")}
                        </span>
                        <span className={`px-2 py-0.5 rounded text-xs ${priorityColors[task.priority] || "bg-zinc-200"}`}>
                            {task.priority}
                        </span>
                        <span className="px-2 py-0.5 rounded bg-blue-100 dark:bg-blue-900/40 text-blue-800 dark:text-blue-300 text-xs">
                            {task.type}
                        </span>
                    </div>

                    {task.description && (
                        <p className="text-sm text-gray-600 dark:text-zinc-400 leading-relaxed mb-4">{task.description}</p>
                    )}

                    <hr className="border-zinc-200 dark:border-zinc-700 my-3" />

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-sm text-gray-700 dark:text-zinc-300">
                        <div className="flex items-center gap-2">
                            {task.assignee?.image && <img src={task.assignee.image} className="size-5 rounded-full" alt="" />}
                            <span>{task.assignee?.name || "Unassigned"}</span>
                        </div>
                        {task.due_date && (
                            <div className="flex items-center gap-2">
                                <CalendarIcon className="size-4 text-gray-500 dark:text-zinc-500" />
                                <span>Due {format(new Date(task.due_date), "dd MMM yyyy")}</span>
                            </div>
                        )}
                    </div>
                </div>

                {project && (
                    <div className="p-4 rounded-md bg-white dark:bg-zinc-900 border border-gray-300 dark:border-zinc-800">
                        <p className="text-base font-medium mb-3 text-zinc-900 dark:text-white">Project Details</p>
                        <h2 className="text-gray-900 dark:text-zinc-100 flex items-center gap-2 text-sm">
                            <PenIcon className="size-4 text-zinc-500" /> {project.name}
                        </h2>
                        {project.start_date && (
                            <p className="text-xs mt-2 text-zinc-500 dark:text-zinc-400">
                                Started {format(new Date(project.start_date), "dd MMM yyyy")}
                            </p>
                        )}
                        <div className="flex flex-wrap gap-3 text-xs text-gray-500 dark:text-zinc-400 mt-3">
                            <span>Status: <strong className="text-zinc-700 dark:text-zinc-300">{project.status}</strong></span>
                            <span>Priority: <strong className="text-zinc-700 dark:text-zinc-300">{project.priority}</strong></span>
                            <span>Progress: <strong className="text-zinc-700 dark:text-zinc-300">{project.progress}%</strong></span>
                        </div>
                    </div>
                )}
            </div>
        </div>
    );
};

export default TaskDetails;
