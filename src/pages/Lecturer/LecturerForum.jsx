import React, { useState, useEffect } from 'react';
import { 
  QuestionMarkCircleIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  ChatBubbleLeftIcon,
  HandThumbUpIcon,
  HandThumbDownIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  XCircleIcon,
  AcademicCapIcon,
  TagIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '../../contexts/AuthContext';
import { dbQueries } from '../../lib/supabase';
import toast from 'react-hot-toast';

const LecturerForum = () => {
  const { user } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showNewThread, setShowNewThread] = useState(false);
  const [forumPosts, setForumPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isReplying, setIsReplying] = useState({});
  const [replyContent, setReplyContent] = useState({});
  const [expandedThreads, setExpandedThreads] = useState({});

  // Load forum posts on component mount
  useEffect(() => {
    loadForumPosts();
  }, []);

  const loadForumPosts = async () => {
    try {
      setIsLoading(true);
      const posts = await dbQueries.getForumPosts();
      console.log('Loaded forum posts for lecturer:', posts);
      setForumPosts(posts || []);
    } catch (error) {
      console.error('Error loading forum posts:', error);
      toast.error('Failed to load forum posts');
      setForumPosts([]);
    } finally {
      setIsLoading(false);
    }
  };

  const handleQuickReply = async (postId, content) => {
    if (!content.trim() || !user?.id) {
      toast.error('Please enter a reply');
      return;
    }

    try {
      setIsReplying(prev => ({ ...prev, [postId]: true }));
      
      console.log('Creating quick reply:', { postId, content });
      
      const reply = await dbQueries.createForumReply(postId, user.id, content);
      
      const replyWithAuthor = {
        ...reply,
        author: {
          id: user.id,
          full_name: user.full_name || user.email || 'Lecturer',
          avatar_url: user.avatar_url,
          role: user.role
        }
      };

      // Update the forum posts to include the new reply
      setForumPosts(prevPosts => 
        prevPosts.map(post => 
          post.id === postId 
            ? { 
                ...post, 
                replies: [...(post.replies || []), replyWithAuthor],
                replies_count: (post.replies_count || 0) + 1 
              }
            : post
        )
      );

      // Clear the reply content for this post
      setReplyContent(prev => ({ ...prev, [postId]: '' }));
      
      toast.success('Reply posted successfully!');
      
      // Refresh forum posts to ensure consistency
      setTimeout(() => loadForumPosts(), 500);
      
    } catch (error) {
      console.error('Error creating quick reply:', error);
      toast.error('Failed to post reply. Please try again.');
    } finally {
      setIsReplying(prev => ({ ...prev, [postId]: false }));
    }
  };

  // Toggle expanded view for a thread
  const toggleThreadExpansion = (threadId) => {
    setExpandedThreads(prev => ({
      ...prev,
      [threadId]: !prev[threadId]
    }));
  };

  // Use real forum posts instead of generated ones
  const actualThreads = forumPosts;

  const categories = [
    { id: 'all', name: 'All Threads', count: actualThreads.length },
    { id: 'general', name: 'General', count: actualThreads.filter(t => t.tags?.includes('General')).length },
    { id: 'assignment', name: 'Assignments', count: actualThreads.filter(t => t.tags?.some(tag => tag.toLowerCase().includes('assignment'))).length },
    { id: 'lecture', name: 'Lectures', count: actualThreads.filter(t => t.tags?.some(tag => tag.toLowerCase().includes('lecture'))).length },
    { id: 'project', name: 'Projects', count: actualThreads.filter(t => t.tags?.some(tag => tag.toLowerCase().includes('project'))).length }
  ];

  const filteredThreads = actualThreads.filter(thread => {
    const matchesCategory = selectedCategory === 'all' || 
      (selectedCategory === 'general' && thread.tags?.includes('General')) ||
      (selectedCategory === 'assignment' && thread.tags?.some(tag => tag.toLowerCase().includes('assignment'))) ||
      (selectedCategory === 'lecture' && thread.tags?.some(tag => tag.toLowerCase().includes('lecture'))) ||
      (selectedCategory === 'project' && thread.tags?.some(tag => tag.toLowerCase().includes('project')));
    
    const matchesSearch = thread.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          thread.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          thread.author?.full_name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          thread.tags?.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const stats = [
    {
      name: 'Total Threads',
      value: actualThreads.length,
      icon: QuestionMarkCircleIcon,
      color: 'bg-blue-500'
    },
    {
      name: 'Pending Response',
      value: actualThreads.filter(t => !t.replies || t.replies.length === 0).length,
      icon: ExclamationTriangleIcon,
      color: 'bg-orange-500'
    },
    {
      name: 'Answered Today',
      value: actualThreads.filter(t => {
        const today = new Date().toDateString();
        return t.replies?.some(r => new Date(r.created_at).toDateString() === today);
      }).length,
      icon: CheckCircleIcon,
      color: 'bg-green-500'
    },
    {
      name: 'Recent Questions',
      value: actualThreads.filter(t => {
        const yesterday = new Date();
        yesterday.setDate(yesterday.getDate() - 1);
        return new Date(t.created_at) > yesterday;
      }).length,
      icon: QuestionMarkCircleIcon,
      color: 'bg-purple-500'
    }
  ];

  return (
  <div className="space-y-10 lecturer-gradient-bg px-4 md:px-6 pt-4 pb-10">
      {/* Header */}
  <div className="glass-surface relative p-6 md:p-7">
        <div className="absolute inset-0 bg-gradient-to-br from-emerald-600/15 via-teal-500/10 to-transparent pointer-events-none"></div>
        <div className="relative flex flex-col md:flex-row md:items-center md:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold gradient-text-green">Forum Management</h1>
            <p className="mt-1 text-sm text-slate-600">Help students by answering their questions in the forum</p>
          </div>
          <button
            onClick={loadForumPosts}
            className="glass-tile flex items-center gap-2 px-5 py-2 rounded-xl text-sm font-semibold bg-gradient-to-r from-emerald-600 to-green-600 text-white shadow hover:shadow-lg transition disabled:opacity-60"
            disabled={isLoading}
          >
            {isLoading ? (
              <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/40 border-t-white"></div>
            ) : (
              <MagnifyingGlassIcon className="h-4 w-4" />
            )}
            Refresh
          </button>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(stat => (
          <div key={stat.name} className="glass-tile flex items-center gap-4 group hover:-translate-y-0.5 transition transform !p-4">
            <div className="p-3 rounded-xl bg-gradient-to-br from-emerald-500 to-green-600 text-white shadow ring-2 ring-white/30">
              <stat.icon className="h-6 w-6" />
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-xs font-medium tracking-wide text-slate-600 uppercase">{stat.name}</p>
              <p className="text-2xl font-semibold text-slate-800 mt-0.5">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1">
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search threads..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="forum-input-emerald pl-9"
            />
          </div>
        </div>
        <div className="flex gap-2 overflow-x-auto pb-1">
          {categories.map(category => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`px-4 py-2 rounded-xl whitespace-nowrap text-xs font-semibold tracking-wide transition-all glass-tile ${selectedCategory === category.id ? 'ring-2 ring-emerald-500/50 bg-gradient-to-r from-emerald-600/50 to-green-600/50 text-emerald-900' : 'text-slate-600 hover:text-emerald-700'}`}
            >
              {category.name} <span className="opacity-70">({category.count})</span>
            </button>
          ))}
        </div>
      </div>

      {/* Threads List */}
  <div className="space-y-6">
        {isLoading ? (
          <div className="flex justify-center items-center py-20">
            <div className="animate-spin rounded-full h-8 w-8 border-2 border-emerald-600/30 border-t-emerald-600"></div>
          </div>
        ) : filteredThreads.length === 0 ? (
          <div className="glass-surface text-center py-16">
            <QuestionMarkCircleIcon className="h-12 w-12 text-emerald-400/70 mx-auto mb-5" />
            <h3 className="text-lg font-semibold text-slate-800 mb-2">No questions yet</h3>
            <p className="text-slate-600 max-w-md mx-auto text-sm">
              {searchQuery || selectedCategory !== 'all' ? 'No questions match your search criteria.' : 'Students haven\'t asked any questions yet.'}
            </p>
          </div>
        ) : (
          filteredThreads.map(thread => (
            <div key={thread.id} className="glass-surface relative group p-5 md:p-6">
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity bg-gradient-to-br from-emerald-500/5 via-transparent to-transparent pointer-events-none rounded-2xl"></div>
              <div className="flex items-start gap-5 relative">
                <img
                  src={thread.author?.avatar_url || 'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face'}
                  alt={thread.author?.full_name || 'User'}
                  className="w-14 h-14 rounded-2xl object-cover ring-2 ring-white/40 shadow"
                />
                <div className="flex-1 min-w-0">
                  <div className="flex flex-col sm:flex-row sm:items-start sm:justify-between gap-2 mb-3">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-slate-800 text-base leading-snug">{thread.title}</h3>
                      {thread.is_locked && <CheckCircleIcon className="h-5 w-5 text-emerald-500" />}
                    </div>
                    <span className="text-xs font-medium text-slate-500/80 flex-shrink-0">
                      {new Date(thread.created_at).toLocaleDateString()}
                    </span>
                  </div>
                  <p className="text-slate-600 text-sm leading-relaxed mb-4">{thread.content}</p>
                  {thread.tags && thread.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-4">
                      {thread.tags.map((tag, i) => (
                        <span key={i} className="resource-tag !text-[10px] bg-gradient-to-r from-emerald-500/20 to-green-600/20 text-emerald-700 border-emerald-500/30 flex items-center gap-1">
                          <TagIcon className="h-3 w-3" /> {tag}
                        </span>
                      ))}
                    </div>
                  )}
                  <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                    <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[11px] font-medium text-slate-500">
                      <span className="flex items-center gap-1">
                        <AcademicCapIcon className="h-4 w-4" /> {thread.tags?.[0] || 'General'}
                      </span>
                      <span>by {thread.author?.full_name || (thread.author?.role ? thread.author.role.charAt(0).toUpperCase() + thread.author.role.slice(1) : 'Anonymous')}</span>
                      {thread.author?.role && <span className="capitalize text-emerald-600">{thread.author.role}</span>}
                    </div>
                    <div className="flex items-center gap-6 text-slate-500">
                      <span className="flex items-center gap-1 text-xs"><ChatBubbleLeftIcon className="h-4 w-4" />{thread.replies_count || 0}</span>
                      <span className="flex items-center gap-1 text-xs"><EyeIcon className="h-4 w-4" />{thread.views_count || 0}</span>
                    </div>
                  </div>
                  {thread.replies && thread.replies.length > 0 && (
                    <div className="mt-6 pt-6 border-t border-white/30">
                      <h4 className="font-semibold text-slate-700 mb-4 text-sm tracking-wide">Replies ({thread.replies.length})</h4>
                      <div className="space-y-3">
                        {thread.replies.map(reply => (
                          <div key={reply.id} className={`rounded-xl p-4 backdrop-blur-xl border flex flex-col gap-2 ${reply.author?.role === 'lecturer' ? 'bg-gradient-to-br from-emerald-500/10 to-green-600/10 border-emerald-500/30' : 'bg-white/60 border-white/40'} shadow-sm`}>                            
                            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className={`text-xs font-semibold ${reply.author?.role === 'lecturer' ? 'text-emerald-700' : 'text-slate-700'}`}>{reply.author?.full_name || (reply.author?.role ? reply.author.role.charAt(0).toUpperCase() + reply.author.role.slice(1) : 'Anonymous')}</span>
                                {reply.author?.role === 'lecturer' && <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-emerald-500/15 text-emerald-700 ring-1 ring-emerald-500/30">Lecturer</span>}
                                {reply.author?.role === 'student' && <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-sky-500/15 text-sky-700 ring-1 ring-sky-500/30">Student</span>}
                                {reply.author?.id === user?.id && <span className="px-2 py-0.5 rounded-full text-[10px] font-semibold bg-green-500/15 text-green-700 ring-1 ring-green-500/30">You</span>}
                              </div>
                              <span className="text-[10px] font-medium text-slate-500">{new Date(reply.created_at).toLocaleDateString()} at {new Date(reply.created_at).toLocaleTimeString([], {hour:'2-digit',minute:'2-digit'})}</span>
                            </div>
                            <p className="text-xs text-slate-600 leading-relaxed">{reply.content}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}
      <div className="mt-6 pt-6 border-t border-white/30">
                    <div className="flex gap-3">
                      <input
                        type="text"
                        placeholder="Quick reply to help this student..."
                        value={replyContent[thread.id] || ''}
                        onChange={(e) => setReplyContent(prev => ({ ...prev, [thread.id]: e.target.value }))}
        className="forum-input-emerald flex-1"
                        onKeyPress={(e) => { if (e.key === 'Enter' && e.target.value.trim()) { handleQuickReply(thread.id, e.target.value); } }}
                      />
                      <button
                        onClick={() => handleQuickReply(thread.id, replyContent[thread.id] || '')}
                        disabled={!replyContent[thread.id]?.trim() || isReplying[thread.id]}
                        className="chat-send-btn-emerald !h-11 px-6 disabled:opacity-50 disabled:cursor-not-allowed relative"
                      >
                        {isReplying[thread.id] ? (
                          <div className="animate-spin rounded-full h-5 w-5 border-2 border-white/30 border-t-white"></div>
                        ) : (
                          'Reply'
                        )}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>
    </div>
  );
};

export default LecturerForum;
