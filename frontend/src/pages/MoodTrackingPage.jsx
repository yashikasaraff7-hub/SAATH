import React, { useEffect, useState } from 'react';
import {
  Plus,
  Pencil,
  Trash2,
  SmilePlus,
  Tag,
  BarChart3,
  AlertCircle,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  Cell,
} from 'recharts';
import { moodService } from '../services/moodService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import { MOOD_OPTIONS, SUGGESTED_EMOTION_TAGS, getMoodMeta } from '../utils/moodConfig';
import { formatDateTime } from '../utils/formatters';
import { Modal } from '../components/common/Modal';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';

export const MoodTrackingPage = () => {
  const [moods, setMoods] = useState([]);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterMood, setFilterMood] = useState('All');

  // Form state (create or edit)
  const [selectedMood, setSelectedMood] = useState('Calm');
  const [moodIntensity, setMoodIntensity] = useState(6);
  const [notes, setNotes] = useState('');
  const [tags, setTags] = useState([]);
  const [customTag, setCustomTag] = useState('');
  const [submitting, setSubmitting] = useState(false);

  // Edit modal
  const [editingEntry, setEditingEntry] = useState(null);
  const [editForm, setEditForm] = useState({ mood: 'Calm', moodIntensity: 5, notes: '', tags: [] });
  const [editTagInput, setEditTagInput] = useState('');
  const [savingEdit, setSavingEdit] = useState(false);

  const { showToast } = useToast();

  const loadData = async () => {
    setLoading(true);
    setError('');
    try {
      const [listRes, analyticsRes] = await Promise.all([
        moodService.getMoods(filterMood !== 'All' ? { mood: filterMood } : {}),
        moodService.getAnalytics(),
      ]);
      setMoods(listRes.moods);
      setAnalytics(analyticsRes.analytics);
    } catch (err) {
      setError(extractErrorMessage(err, 'Failed to load mood tracking data.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [filterMood]);

  const toggleTag = (tagValue, currentTags, setter) => {
    const clean = tagValue.trim().toLowerCase();
    if (!clean) return;
    if (currentTags.includes(clean)) {
      setter(currentTags.filter((t) => t !== clean));
    } else if (currentTags.length < 10) {
      setter([...currentTags, clean]);
    }
  };

  const handleAddCustomTag = (e, inputVal, setInputVal, currentTags, setter) => {
    e.preventDefault();
    const clean = inputVal.trim().toLowerCase();
    if (!clean) return;
    if (!currentTags.includes(clean) && currentTags.length < 10) {
      setter([...currentTags, clean]);
    }
    setInputVal('');
  };

  const handleSaveMood = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      await moodService.createMood({
        mood: selectedMood,
        moodIntensity,
        notes,
        tags,
      });
      showToast(`Mood check-in (${selectedMood}) saved.`, 'success');
      setNotes('');
      setTags([]);
      setMoodIntensity(6);
      await loadData();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const openEditModal = (entry) => {
    setEditingEntry(entry);
    setEditForm({
      mood: entry.mood,
      moodIntensity: entry.moodIntensity || 5,
      notes: entry.notes || '',
      tags: entry.tags || [],
    });
    setEditTagInput('');
  };

  const handleUpdateMood = async (e) => {
    e.preventDefault();
    if (!editingEntry) return;
    setSavingEdit(true);
    try {
      await moodService.updateMood(editingEntry._id, editForm);
      showToast('Mood entry updated.', 'success');
      setEditingEntry(null);
      await loadData();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setSavingEdit(false);
    }
  };

  const handleDeleteMood = async (id) => {
    if (!window.confirm('Delete this mood entry?')) return;
    try {
      await moodService.deleteMood(id);
      showToast('Mood entry deleted.', 'info');
      await loadData();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#14213D]">
            Mood Tracker
          </h1>
          <p className="text-sm text-[#14213D]/65 mt-0.5">
            Check in gently with how you feel and discover your emotional patterns.
          </p>
        </div>
      </div>

      {/* Check-In Form + Analytics Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* New Check-In Card */}
        <form onSubmit={handleSaveMood} className="lg:col-span-7 saath-card p-6 space-y-5">
          <div className="flex items-center justify-between">
            <h2 className="font-serif text-xl font-semibold text-[#14213D]">
              How are you feeling right now?
            </h2>
            <span className="text-xs font-medium text-[#14213D]/55">Step 1 of 1</span>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
            {MOOD_OPTIONS.map((item) => {
              const Icon = item.icon;
              const isSelected = selectedMood === item.value;
              return (
                <button
                  type="button"
                  key={item.value}
                  onClick={() => setSelectedMood(item.value)}
                  className={`flex flex-col items-center justify-center gap-2 rounded-2xl p-3.5 border transition-all ${
                    isSelected
                      ? `${item.activeBg} ${item.border} ring-2 ring-[#14213D]/25 scale-[1.02] font-semibold`
                      : 'bg-[#F8F5EF]/60 border-[#14213D]/8 hover:bg-[#F8F5EF]'
                  }`}
                >
                  <Icon className="w-5 h-5 text-[#14213D]" />
                  <span className="text-xs text-[#14213D]">{item.label}</span>
                </button>
              );
            })}
          </div>

          {/* Intensity */}
          <div className="space-y-2">
            <div className="flex items-center justify-between text-xs font-semibold text-[#14213D]">
              <span>Emotional Intensity</span>
              <span className="px-2.5 py-0.5 rounded-full bg-[#E8E4F8] text-[#14213D]">
                {moodIntensity} / 10
              </span>
            </div>
            <input
              type="range"
              min="1"
              max="10"
              value={moodIntensity}
              onChange={(e) => setMoodIntensity(Number(e.target.value))}
              className="w-full accent-[#14213D] cursor-pointer"
            />
            <div className="flex justify-between text-[11px] text-[#14213D]/50">
              <span>Gentle / Mild</span>
              <span>Moderate</span>
              <span>Very Strong</span>
            </div>
          </div>

          {/* Emotion Tags */}
          <div className="space-y-2.5">
            <label className="block text-xs font-semibold text-[#14213D]">
              Emotion &amp; Context Tags (optional)
            </label>
            <div className="flex flex-wrap gap-1.5">
              {SUGGESTED_EMOTION_TAGS.map((tag) => {
                const active = tags.includes(tag);
                return (
                  <button
                    type="button"
                    key={tag}
                    onClick={() => toggleTag(tag, tags, setTags)}
                    className={`px-3 py-1 rounded-full text-xs font-medium transition-colors border ${
                      active
                        ? 'bg-[#14213D] text-white border-[#14213D]'
                        : 'bg-[#F8F5EF] text-[#14213D]/75 border-[#14213D]/10 hover:bg-[#E8E4F8]/60'
                    }`}
                  >
                    #{tag}
                  </button>
                );
              })}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                className="saath-input text-xs py-2"
                placeholder="Add custom tag (e.g. morning walk, exam)"
                value={customTag}
                onChange={(e) => setCustomTag(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter') {
                    handleAddCustomTag(e, customTag, setCustomTag, tags, setTags);
                  }
                }}
              />
              <button
                type="button"
                onClick={(e) => handleAddCustomTag(e, customTag, setCustomTag, tags, setTags)}
                className="saath-btn-secondary text-xs px-3 py-2 shrink-0"
              >
                <Plus className="w-3.5 h-3.5" /> Add
              </button>
            </div>
          </div>

          {/* Notes */}
          <div>
            <label className="block text-xs font-semibold text-[#14213D] mb-1.5">
              Optional Note
            </label>
            <textarea
              rows={3}
              className="saath-input resize-none"
              placeholder="What happened today or what is shaping this feeling?"
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              maxLength={1000}
            />
          </div>

          <button type="submit" disabled={submitting} className="saath-btn-primary w-full py-3">
            {submitting ? 'Saving check-in...' : 'Save Mood Check-In'}
          </button>
        </form>

        {/* Mood Analytics */}
        <div className="lg:col-span-5 saath-card p-6 flex flex-col justify-between space-y-5">
          <div>
            <div className="flex items-center justify-between mb-1">
              <h2 className="font-serif text-xl font-semibold text-[#14213D]">Mood Analytics</h2>
              <BarChart3 className="w-5 h-5 text-[#5AA9AD]" />
            </div>
            <p className="text-xs text-[#14213D]/60">
              Frequency across your {analytics?.totalMoods || 0} logged check-ins
            </p>
          </div>

          {analytics?.moodDistribution?.length > 0 ? (
            <div className="h-60 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart
                  data={analytics.moodDistribution}
                  layout="vertical"
                  margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
                >
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(20,33,61,0.06)" horizontal={false} />
                  <XAxis type="number" allowDecimals={false} tick={{ fontSize: 11, fill: '#64748b' }} />
                  <YAxis
                    type="category"
                    dataKey="mood"
                    width={72}
                    tick={{ fontSize: 12, fill: '#14213D', fontWeight: 500 }}
                    axisLine={false}
                    tickLine={false}
                  />
                  <Tooltip
                    formatter={(val, _name, item) => [
                      `${val} check-ins (${item.payload.percentage}%)`,
                      item.payload.mood,
                    ]}
                    contentStyle={{ borderRadius: '12px', fontSize: '12px' }}
                  />
                  <Bar dataKey="count" radius={[0, 8, 8, 0]} barSize={20}>
                    {analytics.moodDistribution.map((entry) => (
                      <Cell key={entry.mood} fill={getMoodMeta(entry.mood).hex} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-56 rounded-2xl bg-[#F8F5EF] flex flex-col items-center justify-center text-center p-5">
              <p className="text-sm font-medium text-[#14213D]/70">
                Log your first mood to unlock distribution charts.
              </p>
            </div>
          )}

          {analytics?.topTags?.length > 0 && (
            <div className="pt-3 border-t border-[#14213D]/8">
              <p className="text-xs font-semibold text-[#14213D]/70 mb-2 flex items-center gap-1.5">
                <Tag className="w-3.5 h-3.5" /> Most Frequent Tags
              </p>
              <div className="flex flex-wrap gap-1.5">
                {analytics.topTags.map((t) => (
                  <span
                    key={t.tag}
                    className="px-2.5 py-1 rounded-full bg-[#E8E4F8]/70 text-xs font-medium text-[#14213D]"
                  >
                    #{t.tag} ({t.count})
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mood History */}
      <section className="space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <h2 className="font-serif text-xl font-semibold text-[#14213D]">Past Mood Entries</h2>
          <div className="flex items-center gap-2 overflow-x-auto pb-1">
            {['All', ...MOOD_OPTIONS.map((m) => m.value)].map((m) => (
              <button
                key={m}
                onClick={() => setFilterMood(m)}
                className={`px-3 py-1.5 rounded-full text-xs font-semibold whitespace-nowrap transition-colors ${
                  filterMood === m
                    ? 'bg-[#14213D] text-white'
                    : 'bg-white border border-[#14213D]/10 text-[#14213D]/70 hover:bg-[#E8E4F8]/50'
                }`}
              >
                {m}
              </button>
            ))}
          </div>
        </div>

        {loading ? (
          <LoadingSpinner label="Loading mood history..." />
        ) : error ? (
          <div className="saath-card p-5 text-sm text-red-700 bg-red-50 flex items-center gap-2">
            <AlertCircle className="w-4 h-4" />
            <span>{error}</span>
          </div>
        ) : moods.length === 0 ? (
          <EmptyState
            icon={SmilePlus}
            title="No mood entries found"
            description={
              filterMood === 'All'
                ? 'Start by logging how you feel today using the check-in card above.'
                : `No entries logged with the "${filterMood}" mood yet.`
            }
          />
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {moods.map((entry) => {
              const meta = getMoodMeta(entry.mood);
              const Icon = meta.icon;
              return (
                <div key={entry._id} className="saath-card p-5 flex flex-col justify-between gap-3">
                  <div className="flex items-start justify-between gap-3">
                    <div className="flex items-center gap-3">
                      <div className={`w-11 h-11 rounded-2xl ${meta.bg} flex items-center justify-center`}>
                        <Icon className="w-5 h-5 text-[#14213D]" />
                      </div>
                      <div>
                        <div className="flex items-center gap-2">
                          <h3 className="font-serif text-lg font-semibold text-[#14213D]">
                            {entry.mood}
                          </h3>
                          <span className="text-[11px] font-semibold px-2 py-0.5 rounded-full bg-[#F8F5EF] text-[#14213D]/75">
                            {entry.moodIntensity}/10
                          </span>
                        </div>
                        <p className="text-xs text-[#14213D]/55">{formatDateTime(entry.date)}</p>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        onClick={() => openEditModal(entry)}
                        className="p-2 rounded-xl text-[#14213D]/55 hover:text-[#14213D] hover:bg-[#F8F5EF] transition-colors"
                        aria-label="Edit mood entry"
                      >
                        <Pencil className="w-4 h-4" />
                      </button>
                      <button
                        onClick={() => handleDeleteMood(entry._id)}
                        className="p-2 rounded-xl text-[#14213D]/55 hover:text-red-600 hover:bg-red-50 transition-colors"
                        aria-label="Delete mood entry"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>

                  {entry.notes && (
                    <p className="text-sm text-[#14213D]/80 leading-relaxed bg-[#F8F5EF]/60 rounded-xl p-3">
                      {entry.notes}
                    </p>
                  )}

                  {entry.tags?.length > 0 && (
                    <div className="flex flex-wrap gap-1.5">
                      {entry.tags.map((tag) => (
                        <span
                          key={tag}
                          className="text-[11px] font-medium px-2.5 py-0.5 rounded-full bg-[#E8E4F8]/65 text-[#14213D]"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        )}
      </section>

      {/* Edit Modal */}
      <Modal
        isOpen={Boolean(editingEntry)}
        onClose={() => setEditingEntry(null)}
        title="Edit Mood Entry"
        subtitle={editingEntry ? formatDateTime(editingEntry.date) : ''}
      >
        <form onSubmit={handleUpdateMood} className="space-y-4">
          <div className="grid grid-cols-4 gap-2">
            {MOOD_OPTIONS.map((item) => {
              const Icon = item.icon;
              const active = editForm.mood === item.value;
              return (
                <button
                  type="button"
                  key={item.value}
                  onClick={() => setEditForm({ ...editForm, mood: item.value })}
                  className={`flex flex-col items-center gap-1.5 rounded-xl p-2.5 border text-xs ${
                    active
                      ? `${item.activeBg} ${item.border} font-semibold`
                      : 'bg-[#F8F5EF]/60 border-[#14213D]/10'
                  }`}
                >
                  <Icon className="w-4 h-4 text-[#14213D]" />
                  <span>{item.label}</span>
                </button>
              );
            })}
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold mb-1">
              <span>Intensity</span>
              <span>{editForm.moodIntensity} / 10</span>
            </div>
            <input
              type="range"
              min="1"
              max="10"
              value={editForm.moodIntensity}
              onChange={(e) => setEditForm({ ...editForm, moodIntensity: Number(e.target.value) })}
              className="w-full accent-[#14213D]"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5">Tags</label>
            <div className="flex flex-wrap gap-1.5 mb-2">
              {editForm.tags.map((t) => (
                <button
                  type="button"
                  key={t}
                  onClick={() =>
                    setEditForm({ ...editForm, tags: editForm.tags.filter((x) => x !== t) })
                  }
                  className="px-2.5 py-1 rounded-full bg-[#14213D] text-white text-xs"
                >
                  #{t} &times;
                </button>
              ))}
            </div>
            <div className="flex gap-2">
              <input
                type="text"
                className="saath-input text-xs py-2"
                placeholder="Add tag..."
                value={editTagInput}
                onChange={(e) => setEditTagInput(e.target.value)}
              />
              <button
                type="button"
                onClick={(e) =>
                  handleAddCustomTag(e, editTagInput, setEditTagInput, editForm.tags, (newTags) =>
                    setEditForm({ ...editForm, tags: newTags })
                  )
                }
                className="saath-btn-secondary text-xs px-3 py-2"
              >
                Add
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5">Notes</label>
            <textarea
              rows={3}
              className="saath-input resize-none"
              value={editForm.notes}
              onChange={(e) => setEditForm({ ...editForm, notes: e.target.value })}
            />
          </div>

          <div className="flex justify-end gap-2 pt-2">
            <button
              type="button"
              onClick={() => setEditingEntry(null)}
              className="saath-btn-secondary"
            >
              Cancel
            </button>
            <button type="submit" disabled={savingEdit} className="saath-btn-primary">
              {savingEdit ? 'Saving...' : 'Save Changes'}
            </button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
