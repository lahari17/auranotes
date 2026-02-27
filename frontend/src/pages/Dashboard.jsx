import React, { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import api from '../api';
import { FileText, Plus, Clock, Tag as TagIcon } from 'lucide-react';

export default function Dashboard() {
    const [notes, setNotes] = useState([]);
    const [loading, setLoading] = useState(true);
    const { notebookId, tagId } = useParams();
    const navigate = useNavigate();

    useEffect(() => {
        const fetchNotes = async () => {
            setLoading(true);
            try {
                let url = '/notes';
                if (notebookId) url += `?notebook_id=${notebookId}`;
                if (tagId) url += `?tag_id=${tagId}`;

                const res = await api.get(url);
                setNotes(res.data);
            } catch (e) {
                console.error("Failed to fetch notes", e);
            } finally {
                setLoading(false);
            }
        };
        fetchNotes();
    }, [notebookId, tagId]);

    const handleCreateNote = async () => {
        if (!notebookId) {
            alert("Please select a notebook from the sidebar first to create a note inside it.");
            return;
        }

        try {
            const payload = {
                title: 'Untitled Note',
                content: '',
                notebook_id: notebookId
            };

            const res = await api.post('/notes', { note: payload });
            navigate(`/notes/${res.data.id}`);
        } catch (e) {
            alert("Failed to create note. Please ensure you have at least one notebook.");
        }
    };

    return (
        <div className="h-full flex flex-col p-6 max-w-6xl mx-auto">
            <div className="flex justify-between items-center mb-8">
                <div>
                    <h1 className="text-3xl font-bold text-slate-900 dark:text-white">
                        {notebookId ? 'Notebook Notes' : tagId ? 'Tag Results' : 'All Notes'}
                    </h1>
                    <p className="text-slate-500 mt-1 dark:text-slate-400">
                        {notes.length} {notes.length === 1 ? 'note' : 'notes'} found
                    </p>
                </div>
                <button
                    onClick={handleCreateNote}
                    disabled={!notebookId}
                    className={`flex items-center gap-2 px-4 py-2 ${notebookId ? 'bg-indigo-600 hover:bg-indigo-700' : 'bg-slate-300 dark:bg-slate-700 cursor-not-allowed'} text-white rounded-xl font-medium transition-colors shadow-sm`}
                >
                    <Plus size={18} /> New Note
                </button>
            </div>

            {loading ? (
                <div className="flex-1 flex items-center justify-center text-slate-400">Loading notes...</div>
            ) : notes.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-8 bg-white/50 dark:bg-slate-800/30 rounded-3xl border border-slate-200 border-dashed dark:border-slate-700">
                    <div className="h-20 w-20 bg-indigo-50 dark:bg-indigo-900/20 text-indigo-400 rounded-full flex items-center justify-center mb-4">
                        <FileText size={32} />
                    </div>
                    <h3 className="text-lg font-semibold text-slate-800 dark:text-slate-200">No notes yet</h3>
                    <p className="text-slate-500 dark:text-slate-400 mt-2 mb-6 max-w-sm">
                        {notebookId
                            ? "Capture your thoughts, create to-do lists, and organize everything in one place."
                            : "Select a notebook or create a new notebook to start taking notes."}
                    </p>
                    {notebookId && (
                        <button onClick={handleCreateNote} className="px-5 py-2.5 bg-indigo-50 text-indigo-600 dark:bg-indigo-900/30 dark:text-indigo-400 font-medium rounded-xl hover:bg-indigo-100 dark:hover:bg-indigo-900/50 transition-colors">
                            Create your first note
                        </button>
                    )}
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
