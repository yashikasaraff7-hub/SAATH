import React, { useEffect, useState } from 'react';
import {
  Heart,
  HandHeart,
  Sparkles,
  Wind,
  ShieldCheck,
  Send,
  Trash2,
  Flag,
  Users,
  AlertCircle,
} from 'lucide-react';
import { communityService } from '../services/communityService';
import { extractErrorMessage } from '../services/api';
import { useToast } from '../context/ToastContext';
import { formatRelativeTime } from '../utils/formatters';
import { LoadingSpinner } from '../components/common/LoadingSpinner';
import { EmptyState } from '../components/common/EmptyState';

const CATEGORIES = ['Positive Experience', 'Wellbeing Tip', 'Encouragement', 'Daily Win'];

const REACTIONS = [
  { key: 'heart', label: 'Warmth', icon: Heart },
  { key: 'support', label: 'Support', icon: HandHeart },
  { key: 'calm', label: 'Calm', icon: Wind },
  { key: 'celebrate', label: 'Celebrate', icon: Sparkles },
];

export const CommunityPage = () => {
  const [posts, setPosts] = useState([]);
  const [myAlias, setMyAlias] = useState('');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [filterCategory, setFilterCategory] = useState('All');

  const [content, setContent] = useState('');
  const [category, setCategory] = useState('Encouragement');
  const [submitting, setSubmitting] = useState(false);

  const { showToast } = useToast();

  const fetchPosts = async () => {
    setLoading(true);
    setError('');
    try {
      const data = await communityService.getPosts(
        filterCategory !== 'All' ? { category: filterCategory } : {}
      );
      setPosts(data.posts);
      setMyAlias(data.myAlias || '');
    } catch (err) {
      setError(extractErrorMessage(err, 'Unable to load community posts.'));
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [filterCategory]);

  const handleCreatePost = async (e) => {
    e.preventDefault();
    if (content.trim().length < 10) {
      showToast('Please write at least 10 characters.', 'error');
      return;
    }

    setSubmitting(true);
    try {
      const data = await communityService.createPost({ content: content.trim(), category });
      setPosts((prev) => [data.post, ...prev]);
      setContent('');
      showToast('Shared safely with the SAATH community.', 'success');
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const handleReact = async (postId, reactionType) => {
    try {
      const data = await communityService.reactToPost(postId, reactionType);
      setPosts((prev) => prev.map((p) => (p._id === postId ? data.post : p)));
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  const handleReport = async (postId) => {
    if (!window.confirm('Flag this post for moderation review?')) return;
    try {
      const data = await communityService.reportPost(postId);
      showToast(data.message, 'info');
      await fetchPosts();
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  const handleDelete = async (postId) => {
    if (!window.confirm('Delete your community post?')) return;
    try {
      await communityService.deletePost(postId);
      setPosts((prev) => prev.filter((p) => p._id !== postId));
      showToast('Post deleted.', 'info');
    } catch (err) {
      showToast(extractErrorMessage(err), 'error');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="font-serif text-2xl sm:text-3xl font-semibold text-[#14213D]">
            Supportive Community
          </h1>
          <p className="text-sm text-[#14213D]/65 mt-0.5">
            Share encouragement, small wins, and wellbeing tips — always anonymously.
          </p>
        </div>

        {myAlias && (
          <div className="inline-flex items-center gap-2 rounded-2xl bg-[#CDE8D5]/60 border border-[#5FA777]/25 px-4 py-2 text-xs font-semibold text-[#14213D] self-start">
            <ShieldCheck className="w-4 h-4 text-[#5FA777]" />
            <span>Posting privately as: {myAlias}</span>
          </div>
        )}
      </div>

      {/* Privacy Notice & Create Post */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        <form onSubmit={handleCreatePost} className="lg:col-span-5 saath-card p-6 space-y-4 h-fit">
          <div>
            <h2 className="font-serif text-xl font-semibold text-[#14213D]">
              Share Something Uplifting
            </h2>
            <p className="text-xs text-[#14213D]/60 mt-0.5">
              Personal details (emails, phone numbers, links) are automatically blocked to protect
              everyone&apos;s privacy.
            </p>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#14213D] mb-1.5">Category</label>
            <select
              className="saath-input"
              value={category}
              onChange={(e) => setCategory(e.target.value)}
            >
              {CATEGORIES.map((c) => (
                <option key={c} value={c}>
                  {c}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-[#14213D] mb-1.5">Message</label>
            <textarea
              rows={4}
              className="saath-input resize-none"
              placeholder="Share a kind reminder, a habit that helped you, or a small win today..."
              value={content}
              onChange={(e) => setContent(e.target.value)}
              maxLength={1000}
              required
            />
            <div className="flex justify-between text-[11px] text-[#14213D]/50 mt-1">
              <span>Minimum 10 characters</span>
              <span>{content.length} / 1000</span>
            </div>
          </div>

          <button type="submit" disabled={submitting} className="saath-btn-primary w-full">
            <Send className="w-4 h-4" />
            {submitting ? 'Sharing...' : 'Post Anonymously'}
          </button>
        </form>

        {/* Posts Feed */}
        <div className="lg:col-span-7 space-y-4">
          <div className="flex flex-wrap gap-2">
            {['All', ...CATEGORIES].map((cat) => (
              <button
                key={cat}
                onClick={() => setFilterCategory(cat)}
                className={`px-3.5 py-1.5 rounded-full text-xs font-semibold transition-colors ${
                  filterCategory === cat
                    ? 'bg-[#14213D] text-white'
                    : 'bg-white border border-[#14213D]/10 text-[#14213D]/75 hover:bg-[#E8E4F8]/50'
                }`}
              >
                {cat}
              </button>
            ))}
          </div>

          {loading ? (
            <LoadingSpinner label="Loading community board..." />
          ) : error ? (
            <div className="saath-card p-5 bg-red-50 border-red-200 text-red-700 text-sm flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              <span>{error}</span>
            </div>
          ) : posts.length === 0 ? (
            <EmptyState
              icon={Users}
              title="No posts in this space yet"
              description="Be the first to share a gentle tip or word of encouragement with the community."
            />
          ) : (
            <div className="space-y-4">
              {posts.map((post) => (
                <article key={post._id} className="saath-card p-5 space-y-4">
                  <div className="flex items-start justify-between gap-3">
                    <div>
                      <div className="flex items-center gap-2 flex-wrap">
                        <span className="text-sm font-semibold text-[#14213D]">
                          {post.authorAlias}
                        </span>
                        <span className="px-2.5 py-0.5 rounded-full bg-[#E8E4F8]/80 text-[11px] font-semibold text-[#14213D]">
                          {post.category}
                        </span>
                      </div>
                      <p className="text-[11px] text-[#14213D]/50 mt-0.5">
                        {formatRelativeTime(post.createdAt)}
                      </p>
                    </div>

                    <div className="flex items-center gap-1">
                      {post.isMine ? (
                        <button
                          onClick={() => handleDelete(post._id)}
                          className="p-1.5 rounded-lg text-[#14213D]/50 hover:text-red-600 hover:bg-red-50"
                          title="Delete post"
                          aria-label="Delete post"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      ) : (
                        <button
                          onClick={() => handleReport(post._id)}
                          className="p-1.5 rounded-lg text-[#14213D]/45 hover:text-amber-700 hover:bg-amber-50"
                          title="Report post"
                          aria-label="Report post"
                        >
                          <Flag className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </div>

                  <p className="text-sm text-[#14213D]/85 leading-relaxed whitespace-pre-line">
                    {post.content}
                  </p>

                  <div className="flex flex-wrap gap-2 pt-2 border-t border-[#14213D]/8">
                    {REACTIONS.map(({ key, label, icon: Icon }) => {
                      const active = post.userReactions?.[key];
                      const count = post.reactions?.[key] || 0;
                      return (
                        <button
                          key={key}
                          onClick={() => handleReact(post._id, key)}
                          className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1.5 text-xs font-medium transition-colors border ${
                            active
                              ? 'bg-[#14213D] text-white border-[#14213D]'
                              : 'bg-[#F8F5EF] text-[#14213D]/75 border-[#14213D]/10 hover:bg-[#E8E4F8]/55'
                          }`}
                        >
                          <Icon className="w-3.5 h-3.5" />
                          <span>{label}</span>
                          {count > 0 && <span className="font-semibold">({count})</span>}
                        </button>
                      );
                    })}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
