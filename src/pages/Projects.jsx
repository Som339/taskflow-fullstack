import { useState, useEffect, useCallback } from "react";
import { useSelector } from "react-redux";
import { Plus, Search, FolderOpen } from "lucide-react";
import ProjectCard from "../components/ProjectCard";
import CreateProjectDialog from "../components/CreateProjectDialog";
import { useDebounce } from "../hooks/useDebounce";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { CardSkeleton } from "../components/Skeleton";

export default function Projects() {
    useDocumentTitle("Projects");

    const projects = useSelector(
        (state) => state?.workspace?.currentWorkspace?.projects || []
    );

    const [filteredProjects, setFilteredProjects] = useState([]);
    const [searchTerm, setSearchTerm] = useState("");
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [isLoading, setIsLoading] = useState(true);
    const [filters, setFilters] = useState({ status: "ALL", priority: "ALL" });
    const [page, setPage] = useState(1);
    const pageSize = 6;

    // Debounce search to avoid filtering on every keystroke
    const debouncedSearch = useDebounce(searchTerm, 250);

    const filterProjects = useCallback(() => {
        let filtered = projects;
        if (debouncedSearch) {
            const q = debouncedSearch.toLowerCase();
            filtered = filtered.filter(
                (p) =>
                    p.name.toLowerCase().includes(q) ||
                    p.description?.toLowerCase().includes(q)
            );
        }
        if (filters.status !== "ALL") {
            filtered = filtered.filter((p) => p.status === filters.status);
        }
        if (filters.priority !== "ALL") {
            filtered = filtered.filter((p) => p.priority === filters.priority);
        }
        setFilteredProjects(filtered);
        setPage(1);
    }, [projects, debouncedSearch, filters]);

    useEffect(() => {
        setIsLoading(false);
        filterProjects();
    }, [filterProjects]);

    // Keyboard shortcut: N to create new project
    useEffect(() => {
        const handler = (e) => {
            if (e.key === "n" && !e.metaKey && !e.ctrlKey && e.target.tagName !== "INPUT" && e.target.tagName !== "TEXTAREA") {
                setIsDialogOpen(true);
            }
        };
        document.addEventListener("keydown", handler);
        const paginatedProjects = filteredProjects.slice((page - 1) * pageSize, page * pageSize);
    const totalPages = Math.max(1, Math.ceil(filteredProjects.length / pageSize));

    return () => document.removeEventListener("keydown", handler);
    }, []);

    const selectClasses = "px-3 py-2 rounded-lg border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-gray-900 dark:text-white text-sm focus:outline-none focus:ring-1 focus:ring-blue-500";

    const paginatedProjects = filteredProjects.slice((page - 1) * pageSize, page * pageSize);
    const totalPages = Math.max(1, Math.ceil(filteredProjects.length / pageSize));

    return (
        <div className="space-y-6 max-w-6xl mx-auto">
            {/* Header */}
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
                <div>
                    <h1 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white mb-1">Projects</h1>
                    <p className="text-gray-500 dark:text-zinc-400 text-sm">Manage and track your projects</p>
                </div>
                <button
                    onClick={() => setIsDialogOpen(true)}
                    aria-label="Create new project (N)"
                    className="flex items-center px-5 py-2 text-sm rounded bg-gradient-to-br from-blue-500 to-blue-600 text-white hover:opacity-90 transition"
                >
                    <Plus className="size-4 mr-2" /> New Project
                </button>
                <CreateProjectDialog isDialogOpen={isDialogOpen} setIsDialogOpen={setIsDialogOpen} />
            </div>

            {/* Search and Filters */}
            <div className="flex flex-col md:flex-row gap-4">
                <div className="relative w-full max-w-sm">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-zinc-400 w-4 h-4" />
                    <input
                        onChange={(e) => setSearchTerm(e.target.value)}
                        value={searchTerm}
                        aria-label="Search projects"
                        className="w-full pl-10 text-sm pr-4 py-2 rounded-lg border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-zinc-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 outline-none"
                        placeholder="Search projects..."
                    />
                </div>
                <select
                    value={filters.status}
                    onChange={(e) => setFilters({ ...filters, status: e.target.value })}
                    aria-label="Filter by status"
                    className={selectClasses}
                >
                    <option value="ALL">All Status</option>
                    <option value="ACTIVE">Active</option>
                    <option value="PLANNING">Planning</option>
                    <option value="COMPLETED">Completed</option>
                    <option value="ON_HOLD">On Hold</option>
                    <option value="CANCELLED">Cancelled</option>
                </select>
                <select
                    value={filters.priority}
                    onChange={(e) => setFilters({ ...filters, priority: e.target.value })}
                    aria-label="Filter by priority"
                    className={selectClasses}
                >
                    <option value="ALL">All Priority</option>
                    <option value="HIGH">High</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="LOW">Low</option>
                </select>
            </div>

            {/* Projects Grid */}
            {isLoading ? (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {Array.from({ length: 6 }).map((_, i) => <CardSkeleton key={i} />)}
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredProjects.length === 0 ? (
                        <div className="col-span-full text-center py-16">
                            <div className="w-24 h-24 mx-auto mb-6 bg-gray-200 dark:bg-zinc-800 rounded-full flex items-center justify-center">
                                <FolderOpen className="w-12 h-12 text-gray-400 dark:text-zinc-500" />
                            </div>
                            <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-1">
                                {searchTerm ? "No matching projects" : "No projects yet"}
                            </h3>
                            <p className="text-gray-500 dark:text-zinc-400 mb-6 text-sm">
                                {searchTerm ? "Try a different search term" : "Create your first project to get started"}
                            </p>
                            {!searchTerm && (
                                <button
                                    onClick={() => setIsDialogOpen(true)}
                                    className="flex items-center gap-1.5 bg-blue-500 hover:bg-blue-600 text-white px-4 py-2 rounded mx-auto text-sm"
                                >
                                    <Plus className="size-4" /> Create Project
                                </button>
                            )}
                        </div>
                    ) : (
                        paginatedProjects.map((project) => (
                            <ProjectCard key={project.id} project={project} />
                        ))
                    )}
                </div>
            )}

            {filteredProjects.length > pageSize && (
                <div className="flex items-center justify-end gap-2">
                    <button disabled={page === 1} onClick={() => setPage((p) => Math.max(1, p - 1))} className="px-3 py-1.5 rounded border border-gray-300 dark:border-zinc-700 text-sm disabled:opacity-50">Previous</button>
                    <span className="text-sm text-gray-500 dark:text-zinc-400">Page {page} of {totalPages}</span>
                    <button disabled={page === totalPages} onClick={() => setPage((p) => Math.min(totalPages, p + 1))} className="px-3 py-1.5 rounded border border-gray-300 dark:border-zinc-700 text-sm disabled:opacity-50">Next</button>
                </div>
            )}
        </div>
    );
}
