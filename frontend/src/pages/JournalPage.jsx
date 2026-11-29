import React, { useEffect, useState } from 'react';
import {
  Plus,
  Search,
  BookOpenText,
  Pencil,
  Trash2,
  Lock,
  Calendar,
  AlertCircle,
} from 'lucide-react';
import { journalService } from '../services/journalService';
import { extractErrorMessage } from '../services/api';
import { useDebounce } from '../hooks/useDebounce';
import { useToast } from '../context/ToastContext';
import { MOOD_OPTIONS, getMoodMeta } from '../utils/moodConfig';
import { formatDate, formatDateTime } from '../utils/formatters';
import { Modal } from '../components/common/Modal';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';

const CATEGORIES = [
  'Gratitude',
  'Personal Reflection',
  'Stress',
  'Achievements',
  'Daily Thoughts',
];

const EMPTY_FORM = {
  title: '',
  content: '',
  category: 'Personal Reflection',
  mood: '',
  tags: [],
};

export const JournalPage = () => {
  const [journals, setJournals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('');
  const [dateFilter, setDateFilter] = useState('');
  const debouncedSearch = useDebounce(search, 300);

  const [editorOpen, setEditorOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [tagInput, setTagInput] = useState('');
  const [saving, setSaving] = useState(false);

  const [viewingEntry, setViewingEntry] = useState(null);

  const { showToast } = useToast();

  const fetchJournals = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      if (categoryFilter) params.category = categoryFilter;
      if (dateFilter) params.date = dateFilter;

      const data = await journalService.getJournals(params);
      setJournals(data.journals);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load journal entries.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchJournals();
  }, [debouncedSearch, categoryFilter, dateFilter]);

  const openNewEditor = () => {
    setEditingId(null);
    setForm(EMPTY_FORM);
    setTagInput('');
    setEditorOpen(true);
  };

  const openEditEditor = (entry) => {
    setEditingId(entry._id);
    setForm({
      title: entry.title,
      content: entry.content,
      category: entry.category || 'Daily Thoughts',
      mood: entry.mood || '',
      tags: entry.tags || [],
    });
    setTagInput('');
    setEditorOpen(true);
  };

  const addTag = () => {
    const clean = tagInput.trim().toLowerCase();
    if (!clean) return;
    if (!form.tags.includes(clean) && form.tags.length < 10) {
      setForm({ ...form, tags: [...form.tags, clean] });
    }
    setTagInput('');
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!form.title.trim() || !form.content.trim()) {
      showToast('Please enter both a title and your reflection.', 'error');
      return;
    }

    setSaving(true);
    try {
      if (editingId) {
        await journalService.updateJournal(editingId, form);
        showToast('Journal entry updated.', 'success');
      } else {
        await journalService.createJournal(form);
        showToast('Journal entry saved privately.', 'success');
      }
      setEditorOpen(false);
      await fetchJournals();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Permanently delete this private journal entry?')) return;
    try {
      await journalService.deleteJournal(id);
      showToast('Journal entry deleted.', 'info');
      if (viewingEntry?._id === id) setViewingEntry(null);
      await fetchJournals();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#5FA777] mb-1">
            <Lock className="w-3.5 h-3.5" />
            <span>Private &amp; Visible Only to You</span>
          </div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#14213D]">
            Personal Journal
          </h1>
          <p className="text-sm text-[#14213D]/65 mt-0.5">
            A calm space for honest reflection, gratitude, and clarity.
          </p>
        </div>

        <button onClick={openNewEditor} className="saath-btn-primary shrink-0">
          <Plus className="w-4 h-4" />
          New Journal Entry
        </button>
      </div>

      {/* Filters Bar */}
      <div className="saath-card p-4 flex flex-col md:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-[#14213D]/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            className="saath-input pl-10"
            placeholder="Search by title, reflection, or tags..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <select
          className="saath-input md:w-52"
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
        >
          <option value="">All Categories</option>
          {CATEGORIES.map((cat) => (
            <option key={cat} value={cat}>
              {cat}
            </option>
          ))}
        </select>

        <div className="relative md:w-48">
          <Calendar className="w-4 h-4 text-[#14213D]/40 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
          <input
            type="date"
            className="saath-input pl-10"
            value={dateFilter}
            onChange={(e) => setDateFilter(e.target.value)}
          />
        </div>

        {(search || categoryFilter || dateFilter) && (
          <button
            onClick={() => {
              setSearch('');
              setCategoryFilter('');
              setDateFilter('');
            }}
            className="saath-btn-secondary text-xs px-3"
          >
            Clear
          </button>
        )}
      </div>

      {/* Journal Grid */}
      {loading ? (
        <LoadingSpinner label="Opening your private journal..." />
      ) : error ? (
        <div className="saath-card p-5 bg-red-50 border-red-200 text-red-700 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />
          <span>{error}</span>
        </div>
      ) : journals.length === 0 ? (
        <EmptyState
          icon={BookOpenText}
          title="No journal entries yet"
          description={
            search || categoryFilter || dateFilter
              ? 'Try clearing your search or filters to see past entries.'
              : 'Writing down even a few sentences helps clear mental clutter. Start your first entry today.'
          }
          action={
            <button onClick={openNewEditor} className="saath-btn-primary">
              <Plus className="w-4 h-4" /> Write First Entry
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {journals.map((entry) => {
            const moodMeta = entry.mood ? getMoodMeta(entry.mood) : null;
            return (
              <article
                key={entry._id}
                onClick={() => setViewingEntry(entry)}
                className="saath-card-hover p-5 flex flex-col justify-between gap-4 cursor-pointer"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center justify-between gap-2">
                    <span className="px-2.5 py-1 rounded-full bg-[#E8E4F8] text-[#14213D] text-[11px] font-semibold">
                      {entry.category}
                    </span>
                    <span className="text-[11px] text-[#14213D]/50">
                      {formatDate(entry.createdAt)}
                    </span>
                  </div>

                  <h3 className="font-serif text-lg font-semibold text-[#14213D] line-clamp-2">
                    {entry.title}
                  </h3>

                  <p className="text-sm text-[#14213D]/70 line-clamp-4 leading-relaxed whitespace-pre-line">
                    {entry.content}
                  </p>
                </div>

                <div className="pt-3 border-t border-[#14213D]/8 flex items-center justify-between gap-2">
                  <div className="flex items-center gap-1.5 flex-wrap">
                    {moodMeta && (
                      <span
                        className={`text-[11px] font-semibold px-2.5 py-0.5 rounded-full ${moodMeta.bg} text-[#14213D]`}
                      >
                        {entry.mood}
                      </span>
                    )}
                    {(entry.tags || []).slice(0, 2).map((t) => (
                      <span
                        key={t}
                        className="text-[11px] px-2 py-0.5 rounded-full bg-[#F8F5EF] text-[#14213D]/70"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>

                  <div
                    className="flex items-center gap-1"
                    onClick={(e) => e.stopPropagation()}
                  >
                    <button
                      onClick={() => openEditEditor(entry)}
                      className="p-1.5 rounded-lg text-[#14213D]/55 hover:text-[#14213D] hover:bg-[#F8F5EF]"
                      aria-label="Edit journal"
                    >
                      <Pencil className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(entry._id)}
                      className="p-1.5 rounded-lg text-[#14213D]/55 hover:text-red-600 hover:bg-red-50"
                      aria-label="Delete journal"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      )}

      {/* Create / Edit Modal */}
      <Modal
        isOpen={editorOpen}
        onClose={() => setEditorOpen(false)}
        title={editingId ? 'Edit Journal Entry' : 'New Private Journal Entry'}
        subtitle="Your reflections are private and encrypted to your account."
        maxWidth="max-w-2xl"
      >
        <form onSubmit={handleSave} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-[#14213D] mb-1.5">Title</label>
            <input
              type="text"
              className="saath-input"
              placeholder="Give this reflection a title..."
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              maxLength={150}
              required
            />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="block text-xs font-semibold text-[#14213D] mb-1.5">Category</label>
              <select
                className="saath-input"
                value={form.category}
                onChange={(e) => setForm({ ...form, category: e.target.value })}
              >
                {CATEGORIES.map((c) => (
                  <option key={c} value={c}>
                    {c}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className="block text-xs font-semibold text-[#14213D] mb-1.5">
                Mood Tag (optional)
              </label>
              <select
                className="saath-input"
                value={form.mood}
                onChange={(e) => setForm({ ...form, mood: e.target.value })}
              >
                <option value="">Select mood...</option>
                {MOOD_OPTIONS.map((m) => (
                  <option key={m.value} value={m.value}>
                    {m.label}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#14213D] mb-1.5">
              Your Thoughts
            </label>
            <textarea
              rows={7}
              className="saath-input resize-y leading-relaxed"
              placeholder="Write freely — what's on your mind, what felt heavy, or what brought you gratitude today?"
              value={form.content}
              onChange={(e) => setForm({ ...form, content: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#14213D] mb-1.5">
              Tags (optional)
            </label>
            {form.tags.length > 0 && (
              <div className="flex flex-wrap gap-1.5 mb-2">
                {form.tags.map((t) => (
                  <button
                    type="button"
                    key={t}
                    onClick={() => setForm({ ...form, tags: form.tags.filter((x) => x !== t) })}
                    className="px-2.5 py-1 rounded-full bg-[#14213D] text-white text-xs"
                  >
                    #{t} &times;
                  </button>
                ))}
              </div>
            )}
            <div className="flex gap-2">
              <input
                type="text"
                className="saath-input text-xs py-2"
                placeholder="Add a tag and press Add..."
                value={tagInput}
                onChange={(e) => setTagInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    e.preventDefault();
                    addTag();
                  }
                }}
              />
              <button type="button" onClick={addTag} className="saath-btn-secondary text-xs px-3 py-2">
                Add
              </button>
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditorOpen(false)}
              className="saath-btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" disabled={saving} className="saath-btn-primary">
              {saving ? 'Saving...' : editingId ? 'Update Entry' : 'Save Entry'}
            </button>
          </div>
        </form>
      </Modal>

      {/* Read Entry Modal */}
      <Modal
        isOpen={Boolean(viewingEntry)}
        onClose={() => setViewingEntry(null)}
        title={viewingEntry?.title || ''}
        subtitle={
          viewingEntry
            ? `${viewingEntry.category} • ${formatDateTime(viewingEntry.createdAt)}`
            : ''
        }
        maxWidth="max-w-2xl"
      >
        {viewingEntry && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center gap-2">
              {viewingEntry.mood && (
                <span className="px-3 py-1 rounded-full bg-[#A8DADC]/45 text-xs font-semibold text-[#14213D]">
                  Mood: {viewingEntry.mood}
                </span>
              )}
              {(viewingEntry.tags || []).map((t) => (
                <span
                  key={t}
                  className="px-2.5 py-1 rounded-full bg-[#F8F5EF] text-xs font-medium text-[#14213D]/75"
                >
                  #{t}
                </span>
              ))}
            </div>

            <div className="rounded-2xl bg-[#F8F5EF]/60 p-5 text-sm text-[#14213D]/85 leading-relaxed whitespace-pre-line">
              {viewingEntry.content}
            </div>

            <div className="flex justify-end gap-2">
              <button
                onClick={() => {
                  const target = viewingEntry;
                  setViewingEntry(null);
                  openEditEditor(target);
                }}
                className="saath-btn-secondary text-xs"
              >
                <Pencil className="w-3.5 h-3.5" /> Edit
              </button>
              <button
                onClick={() => handleDelete(viewingEntry._id)}
                className="inline-flex items-center gap-1.5 rounded-xl border border-red-200 bg-red-50 px-4 py-2 text-xs font-semibold text-red-700 hover:bg-red-100"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete
              </button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
