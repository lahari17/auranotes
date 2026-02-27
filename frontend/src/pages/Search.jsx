import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import api from '../api';
import { Search as SearchIcon, Clock, Tag as TagIcon } from 'lucide-react';

export default function Search() {
    const [query, setQuery] = useState('');
    const [notes, setNotes] = useState([]);
    const [loading, setLoading] = useState(false);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchSearchResults = async () => {
            if (!query.trim()) {
                setNotes([]);
                return;
            }

            setLoading(true);
            try {
                const res = await api.get(`/notes?q=${encodeURIComponent(query)}`);
                setNotes(res.data);
            } catch (e) {
                console.error("Search failed", e);
            } finally {
                setLoading(false);
            }
        };

        const timeoutId = setTimeout(() => {
            fetchSearchResults();
        }, 300); // debounce search by 300ms

        return () => clearTimeout(timeoutId);
    }, [query]);

    return (
        <div className="h-full flex flex-col p-6 max-w-6xl mx-auto">
            <div className="mb-8">
                <h1 className="text-3xl font-bold text-slate-900 dark:text-white mb-4">Search Notes</h1>
                <div className="relative max-w-2xl">
                    <SearchIcon className="absolute left-4 top-1/2 transform -translate-y-1/2 text-slate-400" size={20} />
                    <input
                        type="text"
                        value={query}
                        onChange={(e) => setQuery(e.target.value)}
                        placeholder="Search by title or content..."
                        className="w-full pl-12 pr-4 py-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm transition-all"
                        autoFocus
                    />
                </div>
            </div>

            {loading ? (
                <div className="flex-1 flex items-center justify-center text-slate-400">Searching...</div>
            ) : query.trim() === '' ? (
                <div className="flex-1 flex items-center justify-center text-slate-400">
                    Start typing to search your notes.
                </div>
            ) : notes.length === 0 ? (
                <div className="flex-1 flex items-center justify-center text-slate-500">
                    No notes found matching "{query}".
                </div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-max">
                    {notes.map(note => (
                        <div
                            key={note.id}
                            onClick={() => navigate(`/notes/${note.id}`)}
                            className="bg-white dark:bg-slate-800 p-5 rounded-2xl border border-slate-200 dark:border-slate-700 shadow-sm hover:shadow-md hover:border-indigo-300 dark:hover:border-indigo-500/50 cursor-pointer transition-all group flex flex-col h-64"
                        >
                            <h3 className="font-semibold text-lg text-slate-900 dark:text-slate-100 mb-2 line-clamp-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                                {note.title}
                            </h3>

                            <div
                                className="text-sm text-slate-500 dark:text-slate-400 line-clamp-4 flex-1 mb-4 ProseMirror-preview"
                                dangerouslySetInnerHTML={{ __html: note.content || '<p class="italic opacity-50">Empty note...</p>' }}
                            />

                            <div className="mt-auto pt-4 border-t border-slate-100 dark:border-slate-700/50 flex items-center justify-between text-xs text-slate-400">
                                <span className="flex items-center gap-1.5"><Clock size={14} /> {new Date(note.updated_at).toLocaleDateString()}</span>
                                {note.tags?.length > 0 && <span className="flex items-center gap-1 bg-slate-100 dark:bg-slate-700 px-2 py-1 rounded-md text-slate-600 dark:text-slate-300"><TagIcon size={12} /> {note.tags.length}</span>}
                            </div>
                        </div>
                    ))}
                </div>
            )}
        </div>
    );
}
