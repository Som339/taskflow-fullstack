import { useState, useEffect, useMemo } from "react";
import { useSelector } from "react-redux";
import { useNavigate, useParams, useSearchParams } from "react-router-dom";
import {
    ArrowLeftIcon, PlusIcon, SettingsIcon,
    BarChart3Icon, CalendarIcon, FileStackIcon, ZapIcon,
} from "lucide-react";
import ProjectAnalytics from "../components/ProjectAnalytics";
import ProjectSettings from "../components/ProjectSettings";
import CreateTaskDialog from "../components/CreateTaskDialog";
import ProjectCalendar from "../components/ProjectCalendar";
import ProjectTasks from "../components/ProjectTasks";
import { useDocumentTitle } from "../hooks/useDocumentTitle";

const TABS = [
    { key: "tasks", label: "Tasks", icon: FileStackIcon },
    { key: "calendar", label: "Calendar", icon: CalendarIcon },
    { key: "analytics", label: "Analytics", icon: BarChart3Icon },
    { key: "settings", label: "Settings", icon: SettingsIcon },
];

const statusColors = {
    PLANNING: "bg-zinc-200 text-zinc-900 dark:bg-zinc-600 dark:text-zinc-200",
    ACTIVE: "bg-emerald-200 text-emerald-900 dark:bg-emerald-500 dark:text-emerald-900",
    ON_HOLD: "bg-amber-200 text-amber-900 dark:bg-amber-500 dark:text-amber-900",
    COMPLETED: "bg-blue-200 text-blue-900 dark:bg-blue-500 dark:text-blue-900",
    CANCELLED: "bg-red-200 text-red-900 dark:bg-red-500 dark:text-red-900",
};

export default function ProjectDetail() {
    const { projectId } = useParams();
    const [searchParams, setSearchParams] = useSearchParams();
    const tab = searchParams.get("tab") || "tasks";
    const navigate = useNavigate();
    const projects = useSelector((state) => state?.workspace?.currentWorkspace?.projects || []);

    const [showCreateTask, setShowCreateTask] = useState(false);
    const [activeTab, setActiveTab] = useState(tab);

    const project = useMemo(
        () => projects.find((currentProject) => currentProject.id === projectId) || null,
        [projectId, projects]
    );
    const tasks = project?.tasks || [];

    useDocumentTitle(project ? project.name : "Project");

    useEffect(() => {
        setActiveTab(tab);
    }, [tab]);

    const switchTab = (key) => {
        setActiveTab(key);
        setSearchParams({ tab: key });
    };

    if (!project) {
        return (
            <div className="p-6 text-center text-zinc-900 dark:text-zinc-200">
                <p className="text-3xl md:text-5xl mt-40 mb-10">Project not found</p>
                <button
                    onClick={() => navigate("/projects")}
                    className="px-4 py-2 rounded bg-zinc-200 dark:bg-zinc-700 text-zinc-900 dark:text-white hover:opacity-80 transition"
                >
                    Back to Projects
                </button>
            </div>
        );
    }

    const infoCards = [
        { label: "Total Tasks", value: tasks.length, color: "text-zinc-900 dark:text-white" },
        { label: "Completed", value: tasks.filter((task) => task.status === "DONE").length, color: "text-emerald-700 dark:text-emerald-400" },
        { label: "In Progress", value: tasks.filter((task) => task.status === "IN_PROGRESS").length, color: "text-amber-700 dark:text-amber-400" },
        { label: "Team Members", value: project.members?.length || 0, color: "text-blue-700 dark:text-blue-400" },
    ];

    return (
        <div className="space-y-5 max-w-6xl mx-auto text-zinc-900 dark:text-white">
            <div className="flex max-md:flex-col gap-4 flex-wrap items-start justify-between">
                <div className="flex items-center gap-4">
                    <button
                        onClick={() => navigate("/projects")}
                        aria-label="Back to projects"
                        className="p-1 rounded hover:bg-zinc-200 dark:hover:bg-zinc-700 text-zinc-600 dark:text-zinc-400 transition"
                    >
                        <ArrowLeftIcon className="w-4 h-4" />
                    </button>
                    <div className="flex items-center gap-3 flex-wrap">
                        <h1 className="text-xl font-medium">{project.name}</h1>
                        <span className={`px-2 py-1 rounded text-xs capitalize ${statusColors[project.status]}`}>
                            {project.status.replace("_", " ")}
                        </span>
                    </div>
                </div>
                <button
                    onClick={() => setShowCreateTask(true)}
                    className="flex items-center gap-2 px-5 py-2 text-sm rounded bg-gradient-to-br from-blue-500 to-blue-600 text-white hover:opacity-90 transition"
                >
                    <PlusIcon className="size-4" /> New Task
                </button>
            </div>

            <div className="grid grid-cols-2 sm:flex flex-wrap gap-4">
                {infoCards.map((card) => (
                    <div
                        key={card.label}
                        className="dark:bg-gradient-to-br dark:from-zinc-800/70 dark:to-zinc-900/50 border border-zinc-200 dark:border-zinc-800 flex justify-between sm:min-w-52 p-4 py-2.5 rounded"
                    >
                        <div>
                            <div className="text-sm text-zinc-600 dark:text-zinc-400">{card.label}</div>
                            <div className={`text-2xl font-bold ${card.color}`}>{card.value}</div>
                        </div>
                        <ZapIcon className={`size-4 ${card.color}`} />
                    </div>
                ))}
            </div>

            <div className="space-y-1">
                <div className="flex justify-between text-xs text-zinc-500 dark:text-zinc-400">
                    <span>Progress</span>
                    <span>{project.progress || 0}%</span>
                </div>
                <div className="w-full bg-zinc-200 dark:bg-zinc-800 rounded-full h-1.5">
                    <div
                        className="h-1.5 rounded-full bg-blue-500 transition-all"
                        style={{ width: `${project.progress || 0}%` }}
                    />
                </div>
            </div>

            <div>
                <div className="inline-flex flex-wrap max-sm:grid grid-cols-4 gap-0 border border-zinc-200 dark:border-zinc-800 rounded overflow-hidden">
                    {TABS.map((tabItem) => (
                        <button
                            key={tabItem.key}
                            onClick={() => switchTab(tabItem.key)}
                            aria-selected={activeTab === tabItem.key}
                            className={`flex items-center gap-2 px-4 py-2 text-sm transition-all ${
                                activeTab === tabItem.key
                                    ? "bg-zinc-100 dark:bg-zinc-800/80 text-zinc-900 dark:text-white"
                                    : "hover:bg-zinc-50 dark:hover:bg-zinc-700 text-zinc-600 dark:text-zinc-400"
                            }`}
                        >
                            <tabItem.icon className="size-3.5" />
                            {tabItem.label}
                        </button>
                    ))}
                </div>

                <div className="mt-6">
                    {activeTab === "tasks" && <ProjectTasks tasks={tasks} />}
                    {activeTab === "analytics" && <ProjectAnalytics tasks={tasks} project={project} />}
                    {activeTab === "calendar" && <ProjectCalendar tasks={tasks} />}
                    {activeTab === "settings" && <ProjectSettings project={project} />}
                </div>
            </div>

            {showCreateTask && (
                <CreateTaskDialog
                    showCreateTask={showCreateTask}
                    setShowCreateTask={setShowCreateTask}
                    projectId={projectId}
                />
            )}
        </div>
    );
}
