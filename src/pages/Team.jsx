import { useEffect, useState } from "react";
import { UsersIcon, Search, UserPlus, Shield, Activity } from "lucide-react";
import InviteMemberDialog from "../components/InviteMemberDialog";
import { useSelector } from "react-redux";
import { useDocumentTitle } from "../hooks/useDocumentTitle";
import { useDebounce } from "../hooks/useDebounce";
import { Skeleton } from "../components/Skeleton";

const Team = () => {
    useDocumentTitle("Team");

    const [searchTerm, setSearchTerm] = useState("");
    const [isDialogOpen, setIsDialogOpen] = useState(false);
    const [users, setUsers] = useState([]);
    const [tasks, setTasks] = useState([]);
    const [loading, setLoading] = useState(true);

    const currentWorkspace = useSelector((state) => state?.workspace?.currentWorkspace || null);
    const projects = currentWorkspace?.projects || [];

    const debouncedSearch = useDebounce(searchTerm, 200);

    const filteredUsers = users.filter(
        (u) =>
            u?.user?.name?.toLowerCase().includes(debouncedSearch.toLowerCase()) ||
            u?.user?.email?.toLowerCase().includes(debouncedSearch.toLowerCase())
    );

    useEffect(() => {
        setLoading(true);
        setUsers(currentWorkspace?.members || []);
        setTasks(
            currentWorkspace?.projects?.flatMap((p) => p.tasks) || []
        );
        setLoading(false);
    }, [currentWorkspace]);

    const roleColors = {
        ADMIN: "bg-purple-100 dark:bg-purple-500/20 text-purple-600 dark:text-purple-400",
        MEMBER: "bg-gray-200 dark:bg-zinc-700 text-gray-700 dark:text-zinc-300",
    };

    const statCards = [
        {
            label: "Total Members",
            value: users.length,
            icon: UsersIcon,
            iconBg: "bg-blue-100 dark:bg-blue-500/10",
            iconColor: "text-blue-500 dark:text-blue-200",
        },
        {
            label: "Active Projects",
            value: projects.filter((p) => p.status !== "CANCELLED" && p.status !== "COMPLETED").length,
            icon: Activity,
            iconBg: "bg-emerald-100 dark:bg-emerald-500/10",
            iconColor: "text-emerald-500 dark:text-emerald-200",
        },
        {
            label: "Total Tasks",
            value: tasks.length,
            icon: Shield,
            iconBg: "bg-purple-100 dark:bg-purple-500/10",
            iconColor: "text-purple-500 dark:text-purple-200",
        },
    ];

    return (
        <div className="space-y-6 max-w-6xl mx-auto">
            {/* Header */}
            <div className="flex flex-col lg:flex-row justify-between items-start lg:items-center gap-6">
                <div>
                    <h1 className="text-xl sm:text-2xl font-semibold text-gray-900 dark:text-white mb-1">Team</h1>
                    <p className="text-gray-500 dark:text-zinc-400 text-sm">
                        Manage team members and their contributions
                    </p>
                </div>
                <button
                    onClick={() => setIsDialogOpen(true)}
                    className="flex items-center px-5 py-2 rounded text-sm bg-gradient-to-br from-blue-500 to-blue-600 hover:opacity-90 text-white transition"
                >
                    <UserPlus className="w-4 h-4 mr-2" /> Invite Member
                </button>
                <InviteMemberDialog isDialogOpen={isDialogOpen} setIsDialogOpen={setIsDialogOpen} />
            </div>

            {/* Stats */}
            <div className="flex flex-wrap gap-4">
                {statCards.map(({ label, value, icon: Icon, iconBg, iconColor }) => (
                    <div
                        key={label}
                        className="max-sm:w-full dark:bg-gradient-to-br dark:from-zinc-800/70 dark:to-zinc-900/50 border border-gray-300 dark:border-zinc-800 rounded-lg p-6"
                    >
                        <div className="flex items-center justify-between gap-16">
                            <div>
                                <p className="text-sm text-gray-500 dark:text-zinc-400">{label}</p>
                                {loading
                                    ? <Skeleton className="h-7 w-10 rounded mt-1" />
                                    : <p className="text-xl font-bold text-gray-900 dark:text-white">{value}</p>
                                }
                            </div>
                            <div className={`p-3 rounded-xl ${iconBg}`}>
                                <Icon className={`size-4 ${iconColor}`} />
                            </div>
                        </div>
                    </div>
                ))}
            </div>

            {/* Search */}
            <div className="relative max-w-md">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-gray-400 dark:text-zinc-400 size-3.5" />
                <input
                    placeholder="Search team members…"
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    aria-label="Search team members"
                    className="pl-9 w-full text-sm rounded-md border border-gray-300 dark:border-zinc-800 bg-white dark:bg-zinc-900 text-gray-900 dark:text-white placeholder-gray-400 dark:placeholder-zinc-400 py-2 focus:outline-none focus:border-blue-500"
                />
            </div>

            {/* Members Table */}
            <div className="max-w-4xl w-full">
                {filteredUsers.length === 0 ? (
                    <div className="text-center py-16">
                        <div className="w-20 h-20 mx-auto mb-5 bg-gray-200 dark:bg-zinc-800 rounded-full flex items-center justify-center">
                            <UsersIcon className="w-10 h-10 text-gray-400 dark:text-zinc-500" />
                        </div>
                        <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                            {users.length === 0 ? "No team members yet" : "No members match your search"}
                        </h3>
                        <p className="text-gray-500 dark:text-zinc-400 text-sm">
                            {users.length === 0
                                ? "Invite team members to start collaborating"
                                : "Try adjusting your search term"}
                        </p>
                    </div>
                ) : (
                    <>
                        {/* Desktop Table */}
                        <div className="hidden sm:block overflow-x-auto rounded-md border border-gray-200 dark:border-zinc-800">
                            <table className="min-w-full divide-y divide-gray-200 dark:divide-zinc-800">
                                <thead className="bg-gray-50 dark:bg-zinc-900/50">
                                    <tr>
                                        {["Member", "Email", "Role", "Tasks Assigned"].map((h) => (
                                            <th key={h} className="px-6 py-2.5 text-left text-sm font-medium text-zinc-700 dark:text-zinc-300">
                                                {h}
                                            </th>
                                        ))}
                                    </tr>
                                </thead>
                                <tbody className="divide-y divide-gray-200 dark:divide-zinc-800">
                                    {filteredUsers.map((u) => {
                                        const assignedCount = tasks.filter((t) => t.assigneeId === u.user?.id).length;
                                        return (
                                            <tr key={u.id} className="hover:bg-gray-50 dark:hover:bg-zinc-800/50 transition-colors">
                                                <td className="px-6 py-3 whitespace-nowrap">
                                                    <div className="flex items-center gap-3">
                                                        <img
                                                            src={u.user?.image}
                                                            alt={u.user?.name}
                                                            className="size-7 rounded-full bg-gray-200 dark:bg-zinc-800"
                                                        />
                                                        <span className="text-sm text-zinc-800 dark:text-white truncate">
                                                            {u.user?.name || "Unknown"}
                                                        </span>
                                                    </div>
                                                </td>
                                                <td className="px-6 py-3 text-sm text-gray-500 dark:text-zinc-400">
                                                    {u.user?.email}
                                                </td>
                                                <td className="px-6 py-3 whitespace-nowrap">
                                                    <span className={`px-2 py-1 text-xs rounded-md ${roleColors[u.role] || roleColors.MEMBER}`}>
                                                        {u.role || "Member"}
                                                    </span>
                                                </td>
                                                <td className="px-6 py-3 text-sm text-zinc-700 dark:text-zinc-300">
                                                    {assignedCount}
                                                </td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </div>

                        {/* Mobile Cards */}
                        <div className="sm:hidden space-y-3">
                            {filteredUsers.map((u) => {
                                const assignedCount = tasks.filter((t) => t.assigneeId === u.user?.id).length;
                                return (
                                    <div key={u.id} className="p-4 border border-gray-200 dark:border-zinc-800 rounded-md bg-white dark:bg-zinc-900">
                                        <div className="flex items-center gap-3 mb-3">
                                            <img src={u.user?.image} alt={u.user?.name} className="size-9 rounded-full bg-gray-200 dark:bg-zinc-800" />
                                            <div>
                                                <p className="font-medium text-gray-900 dark:text-white">{u.user?.name || "Unknown"}</p>
                                                <p className="text-sm text-gray-500 dark:text-zinc-400">{u.user?.email}</p>
                                            </div>
                                        </div>
                                        <div className="flex items-center justify-between">
                                            <span className={`px-2 py-1 text-xs rounded-md ${roleColors[u.role] || roleColors.MEMBER}`}>
                                                {u.role || "Member"}
                                            </span>
                                            <span className="text-xs text-zinc-500 dark:text-zinc-400">
                                                {assignedCount} task{assignedCount !== 1 ? "s" : ""} assigned
                                            </span>
                                        </div>
                                    </div>
                                );
                            })}
                        </div>
                    </>
                )}
            </div>
        </div>
    );
};

export default Team;
