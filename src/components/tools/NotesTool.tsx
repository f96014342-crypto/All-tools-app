import React, { useState, useMemo } from 'react';
import { Plus, Trash2, Pin, Search, Download, Copy, Check, StickyNote } from 'lucide-react';
import { useLocalStorage } from '../../hooks/useLocalStorage';

interface NoteItem {
  id: string;
  title: string;
  body: string;
  pinned: boolean;
  updatedAt: number;
}

export const NotesTool: React.FC = () => {
  const [notes, setNotes] = useLocalStorage<NoteItem[]>('alltools_notes_v1', [
    {
      id: 'welcome-note',
      title: 'Quick Offline Note',
      body: 'All notes created here are stored privately in your browser LocalStorage. Nothing is ever uploaded to any server.',
      pinned: true,
      updatedAt: Date.now(),
    },
  ]);

  const [selectedId, setSelectedId] = useState<string | null>(() => notes[0]?.id ?? null);
  const [search, setSearch] = useState('');
  const [copied, setCopied] = useState(false);

  const activeNote = useMemo(
    () => notes.find((n) => n.id === selectedId) ?? notes[0] ?? null,
    [notes, selectedId]
  );

  const filteredNotes = useMemo(() => {
    const q = search.trim().toLowerCase();
    return [...notes]
      .filter(
        (n) =>
          !q ||
          n.title.toLowerCase().includes(q) ||
          n.body.toLowerCase().includes(q)
      )
      .sort((a, b) => {
        if (a.pinned !== b.pinned) return a.pinned ? -1 : 1;
        return b.updatedAt - a.updatedAt;
      });
  }, [notes, search]);

  const createNote = () => {
    const newNote: NoteItem = {
      id: `note-${Date.now()}`,
      title: 'Untitled Note',
      body: '',
      pinned: false,
      updatedAt: Date.now(),
    };
    setNotes((prev) => [newNote, ...prev]);
    setSelectedId(newNote.id);
  };

  const updateActiveNote = (patch: Partial<NoteItem>) => {
    if (!activeNote) return;
    setNotes((prev) =>
      prev.map((n) =>
        n.id === activeNote.id ? { ...n, ...patch, updatedAt: Date.now() } : n
      )
    );
  };

  const deleteNote = (id: string) => {
    setNotes((prev) => {
      const remaining = prev.filter((n) => n.id !== id);
      if (selectedId === id) {
        setSelectedId(remaining[0]?.id ?? null);
      }
      return remaining;
    });
  };

  const exportNote = () => {
    if (!activeNote) return;
    const blob = new Blob([`${activeNote.title}\n\n${activeNote.body}`], {
      type: 'text/plain;charset=utf-8',
    });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${(activeNote.title || 'note').replace(/[^a-z0-9-_]+/gi, '_')}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const copyNote = async () => {
    if (!activeNote) return;
    await navigator.clipboard.writeText(`${activeNote.title}\n\n${activeNote.body}`);
    setCopied(true);
    window.setTimeout(() => setCopied(false), 1500);
  };

  const wordCount = activeNote?.body.trim()
    ? activeNote.body.trim().split(/\s+/).length
    : 0;

  return (
    <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 animate-panel-enter">
      {/* Sidebar List */}
      <div className="lg:col-span-4 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-4 flex flex-col gap-3 max-h-[600px]">
        <div className="flex items-center gap-2">
          <div className="relative flex-1">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              type="search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Filter notes..."
              className="w-full min-h-[44px] pl-9 pr-3 rounded-xl border border-slate-200 dark:border-slate-700 bg-slate-50 dark:bg-slate-950 text-sm text-slate-900 dark:text-slate-100"
            />
          </div>
          <button
            type="button"
            onClick={createNote}
            aria-label="Create new note"
            className="min-h-[44px] min-w-[44px] px-3 rounded-xl bg-teal-600 hover:bg-teal-700 text-white flex items-center justify-center gap-1.5 text-sm font-semibold shrink-0 cursor-pointer"
          >
            <Plus className="w-4 h-4" />
            <span className="hidden sm:inline">New</span>
          </button>
        </div>

        <div className="space-y-2 overflow-y-auto flex-1 pr-0.5">
          {filteredNotes.length === 0 ? (
            <div className="py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              No matching notes
            </div>
          ) : (
            filteredNotes.map((note) => {
              const isSelected = activeNote?.id === note.id;
              return (
                <div
                  key={note.id}
                  onClick={() => setSelectedId(note.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') setSelectedId(note.id);
                  }}
                  className={`p-3.5 rounded-2xl border transition-all cursor-pointer ${
                    isSelected
                      ? 'bg-teal-50/60 dark:bg-teal-950/30 border-teal-500/60'
                      : 'bg-slate-50/70 dark:bg-slate-950/60 border-slate-200/70 dark:border-slate-800 hover:border-slate-300 dark:hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-start justify-between gap-2">
                    <h3 className="text-sm font-semibold text-slate-900 dark:text-slate-100 truncate">
                      {note.title || 'Untitled Note'}
                    </h3>
                    {note.pinned && (
                      <Pin className="w-3.5 h-3.5 text-teal-600 dark:text-teal-400 shrink-0 mt-0.5" />
                    )}
                  </div>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400 line-clamp-2">
                    {note.body || 'Empty note'}
                  </p>
                  <div className="mt-2 text-[11px] text-slate-400">
                    {new Date(note.updatedAt).toLocaleDateString()}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </div>

      {/* Editor Area */}
      <div className="lg:col-span-8 rounded-3xl bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 p-5 flex flex-col min-h-[420px]">
        {activeNote ? (
          <>
            <div className="flex flex-wrap items-center justify-between gap-2 pb-4 border-b border-slate-100 dark:border-slate-800">
              <input
                type="text"
                value={activeNote.title}
                onChange={(e) => updateActiveNote({ title: e.target.value })}
                placeholder="Note title"
                className="flex-1 min-w-[180px] text-lg font-bold bg-transparent text-slate-900 dark:text-slate-100 focus:outline-none"
              />
              <div className="flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => updateActiveNote({ pinned: !activeNote.pinned })}
                  aria-label={activeNote.pinned ? 'Unpin note' : 'Pin note'}
                  className={`min-h-[44px] min-w-[44px] rounded-xl flex items-center justify-center transition-colors cursor-pointer ${
                    activeNote.pinned
                      ? 'bg-teal-50 dark:bg-teal-950/60 text-teal-600 dark:text-teal-400'
                      : 'text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800'
                  }`}
                >
                  <Pin className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={copyNote}
                  aria-label="Copy note"
                  className="min-h-[44px] min-w-[44px] rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center cursor-pointer"
                >
                  {copied ? <Check className="w-4 h-4 text-teal-600" /> : <Copy className="w-4 h-4" />}
                </button>
                <button
                  type="button"
                  onClick={exportNote}
                  aria-label="Export note as text file"
                  className="min-h-[44px] min-w-[44px] rounded-xl text-slate-500 hover:bg-slate-100 dark:hover:bg-slate-800 flex items-center justify-center cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                </button>
                <button
                  type="button"
                  onClick={() => deleteNote(activeNote.id)}
                  aria-label="Delete note"
                  className="min-h-[44px] min-w-[44px] rounded-xl text-rose-600 dark:text-rose-400 hover:bg-rose-50 dark:hover:bg-rose-950/50 flex items-center justify-center cursor-pointer"
                >
                  <Trash2 className="w-4 h-4" />
                </button>
              </div>
            </div>

            <textarea
              value={activeNote.body}
              onChange={(e) => updateActiveNote({ body: e.target.value })}
              placeholder="Write your note here... Everything saves automatically on your device."
              className="mt-4 flex-1 w-full min-h-[280px] resize-none bg-transparent text-sm sm:text-base text-slate-800 dark:text-slate-200 leading-relaxed focus:outline-none"
            />

            <div className="pt-3 mt-3 border-t border-slate-100 dark:border-slate-800 flex items-center justify-between text-xs text-slate-500 dark:text-slate-400 tabular-nums">
              <span>
                {wordCount} {wordCount === 1 ? 'word' : 'words'} · {activeNote.body.length} characters
              </span>
              <span>Saved locally</span>
            </div>
          </>
        ) : (
          <div className="flex-1 flex flex-col items-center justify-center text-center py-12">
            <StickyNote className="w-10 h-10 text-slate-400 opacity-50 mb-3" />
            <p className="text-base font-semibold text-slate-900 dark:text-slate-100">
              No note selected
            </p>
            <button
              type="button"
              onClick={createNote}
              className="mt-4 min-h-[44px] px-4 py-2 rounded-xl bg-teal-600 text-white text-sm font-semibold cursor-pointer"
            >
              Create your first note
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
