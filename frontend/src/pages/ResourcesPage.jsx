import React, { useEffect, useState } from 'react';
import {
  Search,
  Bookmark,
  Clock,
  Library,
  AlertCircle,
  BookOpen,
} from 'lucide-react';
import { resourceService } from '../services/resourceService';
import { extractErrorMessage } from '../services/api';
import { useDebounce } from '../hooks/useDebounce';
import { useToast } from '../context/ToastContext';
import { Modal } from '../components/common/Modal';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';

const CATEGORIES = [
  'All',
  'Stress Management',
  'Anxiety Support',
  'Sleep',
  'Mindfulness',
  'Emotional Health',
  'Self-Care',
];

const CATEGORY_COLORS = {
  'Stress Management': 'bg-[#FAD7BA]/60',
  'Anxiety Support': 'bg-[#E8E4F8]',
  Sleep: 'bg-[#D9E8F5]',
  Mindfulness: 'bg-[#A8DADC]/55',
  'Emotional Health': 'bg-[#CDE8D5]/70',
  'Self-Care': 'bg-[#F1ECE1]',
};

export const ResourcesPage = () => {
  const [resources, setResources] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [category, setCategory] = useState('All');
  const [search, setSearch] = useState('');
  const [onlyBookmarked, setOnlyBookmarked] = useState(false);
  const [activeResource, setActiveResource] = useState(null);

  const debouncedSearch = useDebounce(search, 300);
  const { showToast } = useToast();

  const fetchResources = async () => {
    setLoading(true);
    setError('');
    try {
      const params = {};
      if (category !== 'All') params.category = category;
      if (debouncedSearch.trim()) params.search = debouncedSearch.trim();
      if (onlyBookmarked) params.bookmarked = 'true';

      const data = await resourceService.getResources(params);
      setResources(data.resources);
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to load wellbeing resources.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchResources();
  }, [category, debouncedSearch, onlyBookmarked]);

  const handleToggleBookmark = async (resourceId, e) => {
    e?.stopPropagation();
    try {
      const res = await resourceService.toggleBookmark(resourceId);
      setResources((prev) =>
        prev.map((r) => (r._id === resourceId ? { ...r, isBookmarked: res.bookmarked } : r))
      );
      if (activeResource?._id === resourceId) {
        setActiveResource((prev) => ({ ...prev, isBookmarked: res.bookmarked }));
      }
      showToast(res.message, 'info');
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#14213D]">
            Wellbeing Resource Library
          </h1>
          <p className="text-sm text-[#14213D]/65 mt-0.5">
            Evidence-informed guides for calmer days, better rest, and emotional resilience.
          </p>
        </div>

        <button
          onClick={() => setOnlyBookmarked((b) => !b)}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-semibold border transition-colors self-start ${
            onlyBookmarked
              ? 'bg-[#14213D] text-white border-[#14213D]'
              : 'bg-white text-[#14213D] border-[#14213D]/15 hover:bg-[#F8F5EF]'
          }`}
        >
          <Bookmark className={`w-4 h-4 ${onlyBookmarked ? 'fill-current' : ''}`} />
          Bookmarked Only
        </button>
      </div>

      {/* Search & Category Filters */}
      <div className="space-y-3">
        <div className="relative max-w-md">
          <Search className="w-4 h-4 text-[#14213D]/40 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            className="saath-input pl-10 bg-white"
            placeholder="Search guides, topics, or tags..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {CATEGORIES.map((cat) => (
            <button
              key={cat}
              onClick={() => setCategory(cat)}
              className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                category === cat
                  ? 'bg-[#14213D] text-white'
                  : 'bg-white border border-[#14213D]/10 text-[#14213D]/75 hover:bg-[#E8E4F8]/50'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Content */}
      {loading ? (
        <LoadingSpinner label="Loading wellbeing library..." />
      ) : error ? (
        <div className="saath-card p-5 bg-red-50 border-red-200 text-red-700 text-sm flex items-center gap-2">
          <AlertCircle className="w-4 h-4" />
          <span>{error}</span>
        </div>
      ) : resources.length === 0 ? (
        <EmptyState
          icon={Library}
          title="No matching resources found"
          description="Try selecting a different category or clearing your search."
          action={
            <button
              onClick={() => {
                setCategory('All');
                setSearch('');
                setOnlyBookmarked(false);
              }}
              className="saath-btn-secondary text-xs"
            >
              Reset Filters
            </button>
          }
        />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {resources.map((item) => (
            <article
              key={item._id}
              onClick={() => setActiveResource(item)}
              className="saath-card-hover p-6 flex flex-col justify-between gap-4 cursor-pointer"
            >
              <div className="space-y-3">
                <div className="flex items-center justify-between gap-2">
                  <span
                    className={`px-3 py-1 rounded-full text-[11px] font-semibold text-[#14213D] ${
                      CATEGORY_COLORS[item.category] || 'bg-[#F8F5EF]'
                    }`}
                  >
                    {item.category}
                  </span>
                  <button
                    onClick={(e) => handleToggleBookmark(item._id, e)}
                    className="p-2 rounded-xl hover:bg-[#F8F5EF] text-[#14213D]/70 transition-colors"
                    aria-label={item.isBookmarked ? 'Remove bookmark' : 'Bookmark resource'}
                  >
                    <Bookmark
                      className={`w-4 h-4 ${
                        item.isBookmarked ? 'fill-[#14213D] text-[#14213D]' : ''
                      }`}
                    />
                  </button>
                </div>

                <h3 className="font-serif text-lg font-semibold text-[#14213D] leading-snug">
                  {item.title}
                </h3>
                <p className="text-sm text-[#14213D]/68 leading-relaxed line-clamp-3">
                  {item.description}
                </p>
              </div>

              <div className="pt-3 border-t border-[#14213D]/8 flex items-center justify-between text-xs text-[#14213D]/60">
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5" /> {item.readTime}
                </span>
                <span className="inline-flex items-center gap-1 font-semibold text-[#14213D]">
                  <BookOpen className="w-3.5 h-3.5" /> Read Guide
                </span>
              </div>
            </article>
          ))}
        </div>
      )}

      {/* Reader Modal */}
      <Modal
        isOpen={Boolean(activeResource)}
        onClose={() => setActiveResource(null)}
        title={activeResource?.title || ''}
        subtitle={
          activeResource ? `${activeResource.category} • ${activeResource.readTime}` : ''
        }
        maxWidth="max-w-2xl"
      >
        {activeResource && (
          <div className="space-y-5">
            <div className="flex items-center justify-between gap-3">
              <div className="flex flex-wrap gap-1.5">
                {(activeResource.tags || []).map((t) => (
                  <span
                    key={t}
                    className="px-2.5 py-1 rounded-full bg-[#F8F5EF] text-xs font-medium text-[#14213D]/75"
                  >
                    #{t}
                  </span>
                ))}
              </div>
              <button
                onClick={(e) => handleToggleBookmark(activeResource._id, e)}
                className="saath-btn-secondary text-xs py-2 px-3 shrink-0"
              >
                <Bookmark
                  className={`w-3.5 h-3.5 ${
                    activeResource.isBookmarked ? 'fill-[#14213D] text-[#14213D]' : ''
                  }`}
                />
                {activeResource.isBookmarked ? 'Bookmarked' : 'Bookmark'}
              </button>
            </div>

            <div className="rounded-2xl bg-[#F8F5EF]/70 p-5 sm:p-6 space-y-3 text-sm text-[#14213D]/85 leading-relaxed whitespace-pre-line">
              {activeResource.content}
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
};
