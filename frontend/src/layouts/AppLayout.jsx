import React, { useState, useEffect } from 'react';
import { NavLink, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Book, Hash, LogOut, Menu, PlusCircle, Search, Settings, Sun, Moon, CheckCircle2 } from 'lucide-react';
import api from '../api';

export default function AppLayout() {
    const { user, logout } = useAuth();
    const [notebooks, setNotebooks] = useState([]);
    const [tags, setTags] = useState([]);
    const [shortcuts, setShortcuts] = useState([]);
    const [isSidebarOpen, setSidebarOpen] = useState(true);
    const [theme, setTheme] = useState('light');
    const navigate = useNavigate();

    useEffect(() => {
        // Check saved theme
        if (localStorage.theme === 'dark' || (!('theme' in localStorage) && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
            setTheme('dark');
            document.documentElement.classList.add('dark');
        } else {
            setTheme('light');
            document.documentElement.classList.remove('dark');
        }

        // Fetch user data
        const fetchData = async () => {
            try {
                const [nbRes, tagsRes, scRes] = await Promise.all([
                    api.get('/notebooks'),
                    api.get('/tags'),
                    api.get('/shortcuts')
                ]);
                setNotebooks(nbRes.data);
                setTags(tagsRes.data);
                setShortcuts(scRes.data);
            } catch (e) {
                console.error("Failed to load navigation data", e);
            }
        };
        fetchData();
    }, []);

    const toggleTheme = () => {
        if (theme === 'light') {
            document.documentElement.classList.add('dark');
            localStorage.theme = 'dark';
            setTheme('dark');
        } else {
            document.documentElement.classList.remove('dark');
            localStorage.theme = 'light';
            setTheme('light');
        }
    };

    const handleLogout = async () => {
        await logout();
        navigate('/login');
    };

    const createNotebook = async () => {
        const name = window.prompt("Enter notebook name:");
        if (!name?.trim()) return;
        try {
            const res = await api.post('/notebooks', { notebook: { name: name.trim() } });
            setNotebooks([...notebooks, res.data]);
        } catch (e) {
            alert("Failed to create notebook.");
        }
    };

    return (
        <div className="flex h-screen overflow-hidden bg-slate-50 dark:bg-slate-900 transition-colors">

            {/* Sidebar */}
            <aside
                className={`fixed inset-y-0 left-0 z-50 w-72 bg-white/80 dark:bg-slate-800/80 backdrop-blur-xl border-r border-slate-200 dark:border-slate-700/50 transform transition-transform duration-300 ease-in-out md:static md:translate-x-0 ${isSidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}
            >
                <div className="h-full flex flex-col pt-6 pb-4 px-4 overflow-y-auto hide-scrollbar">

                    {/* Header */}
                    <div className="flex items-center justify-between mb-8 px-2">
                        <h1 className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-indigo-500 to-purple-500 flex items-center gap-2">
                            <span className="h-8 w-8 rounded-lg bg-indigo-100 flex items-center justify-center text-indigo-600">✨</span>
                            AuraNotes
                        </h1>
                        <button onClick={toggleTheme} className="p-2 text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-lg transition-colors">
                            {theme === 'light' ? <Moon size={20} /> : <Sun size={20} />}
                        </button>
                    </div>

                    {/* Quick Links */}
                    <div className="space-y-1 mb-8">
                        <NavLink to="/" end className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors ${isActive ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 font-medium' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700/50'}`}>
                            <Book size={18} /> All Notes
                        </NavLink>
                        <NavLink to="/search" className={({ isActive }) => `flex items-center gap-3 px-3 py-2.5 rounded-xl transition-colors ${isActive ? 'bg-indigo-50 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 font-medium' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700/50'}`}>
                            <Search size={18} /> Search
                        </NavLink>
                    </div>

                    {/* Shortcuts */}
                    {shortcuts.length > 0 && (
                        <div className="mb-8">
                            <div className="flex items-center justify-between px-3 mb-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                                <span>Shortcuts</span>
                            </div>
                            <div className="space-y-0.5">
                                {shortcuts.map(sc => (
                                    <NavLink key={sc.id} to={`/notes/${sc.note_id}`} className={({ isActive }) => `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${isActive ? 'bg-amber-50 text-amber-700 dark:bg-amber-900/30 dark:text-amber-300' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700/50'}`}>
                                        <Hash size={16} className="text-amber-500 opacity-80" /> <span className="truncate">{sc.note.title}</span>
                                    </NavLink>
                                ))}
                            </div>
                        </div>
                    )}

                    {/* Notebooks */}
                    <div className="mb-8">
                        <div className="flex items-center justify-between px-3 mb-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                            <span>Notebooks</span>
                            <button onClick={createNotebook} className="hover:text-indigo-500 transition-colors"><PlusCircle size={16} /></button>
                        </div>
                        <div className="space-y-0.5">
                            {notebooks.map(nb => (
                                <NavLink key={nb.id} to={`/notebooks/${nb.id}`} className={({ isActive }) => `flex items-center gap-3 px-3 py-2 rounded-lg text-sm transition-colors ${isActive ? 'bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-300' : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-700/50'}`}>
                                    <Book size={16} className="opacity-70" /> {nb.name}
                                </NavLink>
                            ))}
                        </div>
                    </div>

                    {/* Tags */}
                    <div className="mb-auto">
                        <div className="flex items-center justify-between px-3 mb-2 text-xs font-semibold text-slate-400 uppercase tracking-wider">
                            <span>Tags</span>
                        </div>
                        <div className="flex flex-wrap gap-2 px-3">
                            {tags.map(tag => (
                                <NavLink key={tag.id} to={`/tags/${tag.id}`} className={({ isActive }) => `flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium transition-colors border ${isActive ? 'bg-purple-100 border-purple-200 text-purple-700 dark:bg-purple-900/40 dark:border-purple-800 dark:text-purple-300' : 'bg-slate-100 border-slate-200 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:border-slate-700 dark:text-slate-400'}`}>
                                    <Hash size={12} className="opacity-70" /> {tag.name}
                                </NavLink>
                            ))}
                        </div>
                    </div>

                    {/* User Section */}
                    <div className="mt-8 pt-4 border-t border-slate-200 dark:border-slate-700/50">
                        <div className="flex items-center gap-3 px-3 py-2 rounded-xl mb-2 hover:bg-slate-100 dark:hover:bg-slate-700/50 transition-colors cursor-pointer">
                            <div className="h-8 w-8 rounded-full bg-gradient-to-tr from-indigo-500 to-purple-500 flex items-center justify-center text-white font-bold text-sm shadow-md">
                                {user?.email?.[0].toUpperCase()}
                            </div>
                            <div className="flex-1 min-w-0">
                                <p className="text-sm font-medium text-slate-900 dark:text-slate-200 truncate">{user?.email}</p>
                                <p className="text-xs text-slate-500 dark:text-slate-400 truncate">Free Plan</p>
                            </div>
                        </div>
                        <button onClick={handleLogout} className="flex w-full items-center gap-3 px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors">
                            <LogOut size={16} /> Logout
                        </button>
                    </div>
                </div>
            </aside>

            {/* Main Content Area */}
            <main className="flex-1 flex flex-col min-w-0 bg-slate-50 dark:bg-slate-900/50 relative">
                {/* Mobile Header */}
                <div className="md:hidden flex items-center justify-between p-4 border-b border-slate-200 dark:border-slate-700 bg-white/80 dark:bg-slate-800/80 backdrop-blur-md">
                    <span className="font-bold text-lg text-indigo-600 flex gap-2 items-center">✨ AuraNotes</span>
                    <button onClick={() => setSidebarOpen(!isSidebarOpen)} className="p-2 text-slate-600 rounded-lg">
                        <Menu size={24} />
                    </button>
                </div>

                {/* Dynamic Canvas */}
                <div className="flex-1 overflow-auto relative z-0">
                    <Outlet />
                </div>
            </main>

        </div>
    );
}
