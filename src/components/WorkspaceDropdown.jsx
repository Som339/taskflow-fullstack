import { useState, useRef, useEffect } from "react";
import { ChevronDown, Check, Plus } from "lucide-react";
import { useDispatch, useSelector } from "react-redux";
import { setCurrentWorkspace, upsertWorkspace } from "../features/workspaceSlice";
import { api } from "../lib/api";
import { useNavigate } from "react-router-dom";
import toast from "react-hot-toast";

function WorkspaceDropdown() {
    const { workspaces, currentWorkspace } = useSelector((state) => state.workspace);
    const [isOpen, setIsOpen] = useState(false);
    const dropdownRef = useRef(null);

    const dispatch = useDispatch();
    const navigate = useNavigate();

    const onSelectWorkspace = (id) => {
        dispatch(setCurrentWorkspace(id));
        setIsOpen(false);
        navigate("/");
    };

    const handleCreateWorkspace = async () => {
        try {
            const { workspace } = await api.createWorkspace({
                name: `Workspace ${workspaces.length + 1}`,
                description: "Created from TaskFlow dashboard",
            });
            dispatch(upsertWorkspace(workspace));
            toast.success("Workspace created");
            setIsOpen(false);
            navigate("/");
        } catch (error) {
            toast.error(error.message || "Failed to create workspace");
        }
    };

    useEffect(() => {
        function handleClickOutside(event) {
            if (dropdownRef.current && !dropdownRef.current.contains(event.target)) {
                setIsOpen(false);
            }
        }
        document.addEventListener("mousedown", handleClickOutside);
        return () => document.removeEventListener("mousedown", handleClickOutside);
    }, []);

    useEffect(() => {
        if (!isOpen) return;
        const handler = (e) => { if (e.key === "Escape") setIsOpen(false); };
        document.addEventListener("keydown", handler);
        return () => document.removeEventListener("keydown", handler);
    }, [isOpen]);

    return (
        <div className="relative m-4" ref={dropdownRef}>
            <button onClick={() => setIsOpen((prev) => !prev)} aria-haspopup="listbox" aria-expanded={isOpen} className="w-full flex items-center justify-between p-3 h-auto text-left rounded hover:bg-gray-100 dark:hover:bg-zinc-800 transition">
                <div className="flex items-center gap-3 min-w-0">
                    <div className="w-8 h-8 rounded shadow flex-shrink-0 bg-blue-600 text-white flex items-center justify-center text-xs font-semibold">
                        {(currentWorkspace?.name || "W").slice(0,1).toUpperCase()}
                    </div>
                    <div className="min-w-0">
                        <p className="font-semibold text-gray-800 dark:text-white text-sm truncate">{currentWorkspace?.name || "Select Workspace"}</p>
                        <p className="text-xs text-gray-500 dark:text-zinc-400">{workspaces.length} workspace{workspaces.length !== 1 ? "s" : ""}</p>
                    </div>
                </div>
                <ChevronDown className={`w-4 h-4 text-gray-500 dark:text-zinc-400 flex-shrink-0 transition-transform ${isOpen ? "rotate-180" : ""}`} />
            </button>

            {isOpen && (
                <div role="listbox" className="absolute z-50 w-64 bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 rounded shadow-lg top-full left-0 mt-1">
                    <div className="p-2">
                        <p className="text-xs text-gray-500 dark:text-zinc-400 uppercase tracking-wider mb-2 px-2">Workspaces</p>
                        {workspaces.map((ws) => (
                            <div key={ws.id} role="option" aria-selected={currentWorkspace?.id === ws.id} onClick={() => onSelectWorkspace(ws.id)} className="flex items-center gap-3 p-2 cursor-pointer rounded hover:bg-gray-100 dark:hover:bg-zinc-800 transition">
                                <div className="w-6 h-6 rounded bg-blue-600 text-white flex items-center justify-center text-[10px] font-semibold">{ws.name.slice(0,1).toUpperCase()}</div>
                                <div className="flex-1 min-w-0">
                                    <p className="text-sm font-medium text-gray-800 dark:text-white truncate">{ws.name}</p>
                                    <p className="text-xs text-gray-500 dark:text-zinc-400">{ws.members?.length || 0} members</p>
                                </div>
                                {currentWorkspace?.id === ws.id && <Check className="w-4 h-4 text-blue-600 dark:text-blue-400 flex-shrink-0" />}
                            </div>
                        ))}
                    </div>
                    <hr className="border-gray-200 dark:border-zinc-700" />
                    <div className="p-2">
                        <button onClick={handleCreateWorkspace} className="flex items-center text-xs gap-2 my-1 w-full px-2 py-1.5 rounded text-blue-600 dark:text-blue-400 hover:bg-blue-50 dark:hover:bg-blue-900/20 transition">
                            <Plus className="w-4 h-4" /> Create Workspace
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
}

export default WorkspaceDropdown;
