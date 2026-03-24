import { BellIcon, MenuIcon, MoonIcon, SearchIcon, SunIcon, LogOutIcon } from 'lucide-react';
import { useDispatch, useSelector } from 'react-redux';
import { toggleTheme } from '../features/themeSlice';
import { useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

const Navbar = ({ isSidebarOpen, setIsSidebarOpen }) => {
  const theme = useSelector((state) => state.theme.theme);
  const currentWorkspace = useSelector((state) => state.workspace.currentWorkspace);
  const [query, setQuery] = useState('');
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q || !currentWorkspace) return [];
    const projects = currentWorkspace.projects
      .filter((project) => project.name.toLowerCase().includes(q))
      .map((project) => ({ type: 'project', id: project.id, label: project.name, sub: 'Project' }));
    const tasks = currentWorkspace.projects.flatMap((project) =>
      project.tasks
        .filter((task) => task.title.toLowerCase().includes(q))
        .map((task) => ({ type: 'task', id: task.id, projectId: project.id, label: task.title, sub: project.name })),
    );
    return [...projects, ...tasks].slice(0, 6);
  }, [query, currentWorkspace]);

  const handleResultClick = (result) => {
    setQuery('');
    if (result.type === 'project') navigate(`/projects/${result.id}`);
    if (result.type === 'task') navigate(`/projects/${result.projectId}/tasks/${result.id}`);
  };

  const initials = (user?.name || 'U').split(' ').map((part) => part[0]).slice(0, 2).join('').toUpperCase();

  return (
    <div className="sticky top-0 z-10 bg-white/90 dark:bg-zinc-950/90 backdrop-blur border-b border-gray-200 dark:border-zinc-800 px-4 sm:px-6 py-4">
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-4 min-w-0 flex-1">
          <button onClick={() => setIsSidebarOpen(!isSidebarOpen)} className="sm:hidden text-gray-500 dark:text-zinc-400">
            <MenuIcon className="size-5" />
          </button>

          <div className="relative hidden md:block w-full max-w-lg">
            <SearchIcon className="absolute left-3 top-1/2 -translate-y-1/2 size-4 text-gray-400" />
            <input
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="w-full h-11 pl-10 pr-4 border border-gray-300 dark:border-zinc-700 bg-white dark:bg-zinc-900 rounded-xl text-sm text-gray-800 dark:text-white placeholder:text-gray-400 focus:outline-none focus:ring-1 focus:ring-blue-500 transition"
              placeholder="Search projects, tasks..."
            />
            {query && (
              <div className="absolute top-full mt-1 left-0 w-full bg-white dark:bg-zinc-900 border border-gray-200 dark:border-zinc-700 rounded-lg shadow-lg z-50 overflow-hidden">
                {results.length > 0 ? results.map((r) => (
                  <button key={`${r.type}-${r.id}`} onClick={() => handleResultClick(r)} className="w-full text-left px-4 py-2.5 hover:bg-gray-100 dark:hover:bg-zinc-800 transition flex items-center gap-3">
                    <span className={`text-xs px-1.5 py-0.5 rounded font-medium ${r.type === 'project' ? 'bg-blue-100 text-blue-700' : 'bg-green-100 text-green-700'}`}>{r.type}</span>
                    <div className="min-w-0"><p className="text-sm text-gray-900 dark:text-white truncate">{r.label}</p><p className="text-xs text-gray-500 dark:text-zinc-400">{r.sub}</p></div>
                  </button>
                )) : <div className="px-4 py-3 text-sm text-gray-500 dark:text-zinc-400">No results for &quot;{query}&quot;</div>}
              </div>
            )}
          </div>
        </div>

        <div className="flex items-center gap-2 ml-4">
          <button aria-label="Notifications" className="size-8 flex items-center justify-center rounded-lg text-gray-500 dark:text-zinc-400 hover:bg-gray-100 dark:hover:bg-zinc-800 transition">
            <BellIcon className="size-4" />
          </button>
          <button onClick={() => dispatch(toggleTheme())} aria-label="Toggle theme" className="size-8 flex items-center justify-center bg-white dark:bg-zinc-800 shadow rounded-lg transition hover:scale-105 active:scale-95">
            {theme === 'light' ? <MoonIcon className="size-4 text-gray-800" /> : <SunIcon className="size-4 text-yellow-400" />}
          </button>
          <div className="hidden sm:flex items-center gap-2 rounded-xl border border-gray-200 dark:border-zinc-800 px-2 py-1.5">
            <div className="size-8 rounded-full bg-blue-600 text-white flex items-center justify-center text-xs font-semibold">{initials}</div>
            <div className="min-w-0 max-w-32">
              <p className="text-sm font-medium truncate text-gray-900 dark:text-white">{user?.name}</p>
              <p className="text-xs text-gray-500 dark:text-zinc-400 truncate">{user?.email}</p>
            </div>
            <button onClick={logout} className="text-gray-500 hover:text-red-500" aria-label="Log out"><LogOutIcon className="size-4" /></button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default Navbar;
