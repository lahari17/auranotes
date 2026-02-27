import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { useEditor, EditorContent } from '@tiptap/react';
import StarterKit from '@tiptap/starter-kit';
import { Save, ArrowLeft, Tag as TagIcon, Trash2, Pin, Bell, CheckCircle2 } from 'lucide-react';
import { debounce } from 'lodash';
import api from '../api';

const MenuBar = ({ editor }) => {
    if (!editor) return null;

    return (
        <div className="flex flex-wrap items-center gap-2 p-2 bg-slate-50 dark:bg-slate-800/80 border-b border-slate-200 dark:border-slate-700/80 backdrop-blur-md sticky top-0 z-10 rounded-t-xl mb-4">
            <button
                onClick={() => editor.chain().focus().toggleBold().run()}
                disabled={!editor.can().chain().focus().toggleBold().run()}
                className={`px-2 py-1 rounded-md font-bold ${editor.isActive('bold') ? 'bg-slate-200 dark:bg-slate-700' : 'hover:bg-slate-100 dark:hover:bg-slate-700/50'}`}
            >
                B
            </button>
            <button
                onClick={() => editor.chain().focus().toggleItalic().run()}
                disabled={!editor.can().chain().focus().toggleItalic().run()}
                className={`px-2 py-1 rounded-md italic ${editor.isActive('italic') ? 'bg-slate-200 dark:bg-slate-700' : 'hover:bg-slate-100 dark:hover:bg-slate-700/50'}`}
            >
                I
            </button>
            <button
                onClick={() => editor.chain().focus().toggleStrike().run()}
                disabled={!editor.can().chain().focus().toggleStrike().run()}
                className={`px-2 py-1 rounded-md line-through ${editor.isActive('strike') ? 'bg-slate-200 dark:bg-slate-700' : 'hover:bg-slate-100 dark:hover:bg-slate-700/50'}`}
            >
                S
            </button>
            <div className="w-px h-4 bg-slate-300 dark:bg-slate-600 mx-1"></div>
            <button
                onClick={() => editor.chain().focus().toggleHeading({ level: 1 }).run()}
                className={`px-2 py-1 rounded-md font-bold text-sm ${editor.isActive('heading', { level: 1 }) ? 'bg-slate-200 dark:bg-slate-700' : 'hover:bg-slate-100 dark:hover:bg-slate-700/50'}`}
            >
                H1
            </button>
            <button
                onClick={() => editor.chain().focus().toggleHeading({ level: 2 }).run()}
                className={`px-2 py-1 rounded-md font-bold text-sm ${editor.isActive('heading', { level: 2 }) ? 'bg-slate-200 dark:bg-slate-700' : 'hover:bg-slate-100 dark:hover:bg-slate-700/50'}`}
            >
                H2
            </button>
            <button
                onClick={() => editor.chain().focus().toggleBulletList().run()}
                className={`px-2 py-1 rounded-md text-sm ${editor.isActive('bulletList') ? 'bg-slate-200 dark:bg-slate-700' : 'hover:bg-slate-100 dark:hover:bg-slate-700/50'}`}
            >
                • List
            </button>
            <button
                onClick={() => editor.chain().focus().toggleCodeBlock().run()}
                className={`px-2 py-1 rounded-md font-mono text-sm ${editor.isActive('codeBlock') ? 'bg-slate-200 dark:bg-slate-700' : 'hover:bg-slate-100 dark:hover:bg-slate-700/50'}`}
            >
                Code
            </button>
        </div>
    );
};

export default function NoteEditor() {
    const { id } = useParams();
    const navigate = useNavigate();
    const [note, setNote] = useState(null);
    const [title, setTitle] = useState('');
    const [tagInput, setTagInput] = useState('');
    const [tags, setTags] = useState([]);
    const [isSaving, setIsSaving] = useState(false);
    const [lastSaved, setLastSaved] = useState(null);
    const [shortcut, setShortcut] = useState(null);
    const [reminder, setReminder] = useState(null);
    const [showReminderPicker, setShowReminderPicker] = useState(false);

    // Auto-save logic
    const debouncedSave = useCallback(
        debounce(async (updatedData) => {
            setIsSaving(true);
            try {
                await api.put(`/notes/${id}`, { note: updatedData, tag_names: updatedData.tag_names });
                setLastSaved(new Date());
            } catch (e) {
                console.error("Auto-save failed", e);
            } finally {
                setIsSaving(false);
            }
        }, 1000),
        [id]
    );

    const editor = useEditor({
        extensions: [StarterKit],
        content: '',
        onUpdate: ({ editor }) => {
            debouncedSave({ title, content: editor.getHTML(), tag_names: tags });
        },
        editorProps: {
            attributes: {
                class: 'prose prose-slate dark:prose-invert focus:outline-none max-w-none px-4 pb-12',
            },
        }
    });

    useEffect(() => {
        let isMounted = true;

        const fetchNote = async () => {
            try {
                const res = await api.get(`/notes/${id}`);
                if (!isMounted) return;

                setNote(res.data);
                setTitle(res.data.title);
                setTags(res.data.tags.map(t => t.name));

                // Check if this note is pinned
                const scRes = await api.get('/shortcuts');
                const existingPin = scRes.data.find(sc => sc.note_id === parseInt(id));
                setShortcut(existingPin || null);

                // Check active reminders
                const rmRes = await api.get('/reminders');
                const existingRem = rmRes.data.find(rm => rm.note_id === parseInt(id));
                setReminder(existingRem || null);

                if (editor && editor.isEmpty) {
                    editor.commands.setContent(res.data.content || '');
                }
            } catch (e) {
                console.error('Note fetch failed');
                if (isMounted) navigate('/');
            }
        };
        fetchNote();

        return () => { isMounted = false; };
    }, [id, navigate]); // Removed 'editor' from dependency array to prevent infinite re-renders

    if (!note) return <div className="p-8">Loading editor...</div>;

    const handleTitleChange = (e) => {
        setTitle(e.target.value);
        debouncedSave({ title: e.target.value, content: editor.getHTML(), tag_names: tags });
    };

    const handleAddTag = (e) => {
        if (e.key === 'Enter' && tagInput.trim()) {
            e.preventDefault();
            const newTags = [...new Set([...tags, tagInput.trim()])];
            setTags(newTags);
            setTagInput('');
            debouncedSave({ title, content: editor.getHTML(), tag_names: newTags });
        }
    };

    const handleRemoveTag = (tagToRemove) => {
        const newTags = tags.filter(t => t !== tagToRemove);
        setTags(newTags);
        debouncedSave({ title, content: editor.getHTML(), tag_names: newTags });
    };

    const handleDeleteParams = async () => {
        if (window.confirm('Delete this note permanently?')) {
            await api.delete(`/notes/${id}`);
            navigate('/');
        }
    };

    const toggleShortcut = async () => {
        try {
            if (shortcut) {
                await api.delete(`/shortcuts/${shortcut.id}`);
                setShortcut(null);
            } else {
                const res = await api.post('/shortcuts', { shortcut: { note_id: id } });
                setShortcut(res.data);
            }
        } catch (e) {
            console.error("Failed to toggle shortcut", e);
        }
    };

    const handleSetReminder = async (dateStr) => {
        try {
            if (!dateStr) return;
            // Native datetime-local gives local time, convert to ISO for backend
            const isoTime = new Date(dateStr).toISOString();
            const res = await api.post('/reminders', { reminder: { note_id: id, remind_at: isoTime } });
            setReminder(res.data);
            setShowReminderPicker(false);
        } catch (e) {
            console.error("Failed to set reminder", e);
        }
    };

    const handleClearReminder = async () => {
        try {
            if (reminder) {
                await api.delete(`/reminders/${reminder.id}`);
                setReminder(null);
                setShowReminderPicker(false);
            }
        } catch (e) {
            console.error("Failed to clear reminder", e);
        }
    };

    return (
        <div className="h-full flex flex-col pt-4 px-4 md:px-8 max-w-5xl mx-auto">
            <div className="flex items-center justify-between mb-4 mt-2">
                <button onClick={() => navigate(-1)} className="flex items-center gap-2 text-slate-500 hover:text-slate-800 dark:hover:text-slate-200 transition-colors">
                    <ArrowLeft size={18} /> Back
                </button>
                <div className="flex items-center gap-4">
                    {isSaving ? (
                        <span className="text-xs text-amber-600 dark:text-amber-400 font-medium flex items-center gap-1">Saving...</span>
                    ) : lastSaved ? (
                        <span className="text-xs text-slate-400 flex items-center gap-1"><CheckCircle2 size={12} /> Saved</span>
                    ) : null}

                    <button
                        onClick={toggleShortcut}
                        className={`p-2 rounded-lg transition-colors ${shortcut ? 'text-amber-500 bg-amber-50 dark:bg-amber-900/20' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                        title={shortcut ? "Unpin Note" : "Pin Note to Sidebar"}
                    >
                        <Pin size={18} fill={shortcut ? "currentColor" : "none"} />
                    </button>

                    <div className="relative">
                        <button
                            onClick={() => reminder ? handleClearReminder() : setShowReminderPicker(!showReminderPicker)}
                            className={`p-2 rounded-lg transition-colors flex items-center gap-1 ${reminder ? 'text-emerald-500 bg-emerald-50 dark:bg-emerald-900/20' : 'text-slate-400 hover:text-slate-600 hover:bg-slate-100 dark:hover:bg-slate-800'}`}
                            title={reminder ? `Reminder set for ${new Date(reminder.remind_at).toLocaleString()}` : "Set Reminder"}
                        >
                            <Bell size={18} fill={reminder ? "currentColor" : "none"} />
                        </button>

                        {showReminderPicker && !reminder && (
                            <div className="absolute right-0 top-full mt-2 p-3 bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl shadow-xl z-50 w-64">
                                <label className="block text-sm font-medium text-slate-700 dark:text-slate-300 mb-2">Select Date & Time</label>
                                <input
                                    type="datetime-local"
                                    className="w-full text-sm p-2 bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-700 rounded-lg mb-3 focus:outline-none focus:ring-2 focus:ring-indigo-500"
                                    onChange={(e) => handleSetReminder(e.target.value)}
                                    autoFocus
                                />
                                <button onClick={() => setShowReminderPicker(false)} className="w-full py-1.5 text-xs text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-700 rounded-md transition-colors">Cancel</button>
                            </div>
                        )}
                    </div>

                    <div className="w-px h-6 bg-slate-200 dark:bg-slate-700 mx-1"></div>

                    <button onClick={handleDeleteParams} className="p-2 text-red-500 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors" title="Delete Note">
                        <Trash2 size={18} />
                    </button>
                </div>
            </div>

            <input
                type="text"
                value={title}
                onChange={handleTitleChange}
                className="text-4xl font-bold bg-transparent border-none outline-none mb-6 text-slate-900 dark:text-slate-100 placeholder-slate-300 dark:placeholder-slate-700 transition-all"
                placeholder="Note Title"
            />

            {/* Tags row */}
            <div className="flex flex-wrap items-center gap-2 mb-6 text-sm">
                <TagIcon size={16} className="text-slate-400" />
                {tags.map(tag => (
                    <span key={tag} className="flex items-center gap-1 px-2.5 py-1 bg-slate-100 dark:bg-slate-800 text-slate-700 dark:text-slate-300 rounded-lg">
                        {tag} <button onClick={() => handleRemoveTag(tag)} className="hover:text-red-500 rounded-full">×</button>
                    </span>
                ))}
                <input
                    type="text"
                    value={tagInput}
                    onChange={(e) => setTagInput(e.target.value)}
                    onKeyDown={handleAddTag}
                    className="bg-transparent border-none outline-none text-slate-600 dark:text-slate-400 min-w-32 py-1"
                    placeholder="Add tags (press Enter)..."
                />
            </div>

            {/* Editor Main Canvas */}
            <div className="flex-1 overflow-auto bg-white/50 dark:bg-slate-900/40 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm relative">
                <MenuBar editor={editor} />
                <EditorContent editor={editor} className="min-h-full" />
            </div>
        </div>
    );
}
