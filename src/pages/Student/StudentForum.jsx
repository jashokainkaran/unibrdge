import React, { useState, useEffect } from 'react';
import { 
  PlusIcon,
  MagnifyingGlassIcon,
  ChatBubbleLeftIcon,
  HandThumbUpIcon,
  CheckCircleIcon,
  AcademicCapIcon,
  TagIcon
} from '@heroicons/react/24/outline';
import { 
  HandThumbUpIcon as HandThumbUpSolidIcon,
  CheckCircleIcon as CheckCircleSolidIcon
} from '@heroicons/react/24/solid';
import { dbQueries } from '../../lib/supabase';
import { useAuth } from '../../contexts/AuthContext';
import toast from 'react-hot-toast';

const StudentForum = () => {
  const { user } = useAuth();
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('all');
  const [showNewPostModal, setShowNewPostModal] = useState(false);
  const [forumPosts, setForumPosts] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isReplying, setIsReplying] = useState({});
  const [replyContent, setReplyContent] = useState({});
  const [expandedThreads, setExpandedThreads] = useState(new Set());
  const [newPost, setNewPost] = useState({
    title: '',
    content: '',
    subject: '',
    tags: ''
  });

  // Handle quick reply to a post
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
          full_name: user.full_name || user.email || 'Student',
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
  const toggleThreadExpansion = (postId) => {
    setExpandedThreads(prev => {
      const newSet = new Set(prev);
      if (newSet.has(postId)) {
        newSet.delete(postId);
      } else {
        newSet.add(postId);
      }
      return newSet;
    });
  };

  const subjects = ['all', 'Database Systems', 'Web Development', 'Software Engineering', 'Data Structures', 'Computer Networks'];

  // Load forum posts on component mount and refresh replies
  useEffect(() => {
    loadForumPosts();
    
    // Refresh forum posts every 30 seconds to show new replies
    const interval = setInterval(loadForumPosts, 30000);
    
    return () => clearInterval(interval);
  }, []);

  const loadForumPosts = async () => {
    try {
      setIsLoading(true);
      const posts = await dbQueries.getForumPosts();
      console.log('Loaded forum posts:', posts);
      setForumPosts(posts || []);
    } catch (error) {
      console.error('Error loading forum posts:', error);
      toast.error('Failed to load forum posts');
      // Fallback to empty array if there's an error
      setForumPosts([]);
    } finally {
      setIsLoading(false);
    }
  };

  const filteredPosts = forumPosts.filter(post => {
    const matchesSearch = post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         post.content.toLowerCase().includes(searchTerm.toLowerCase());
    
    // For now, we'll use tags as subjects since the database doesn't have a subject field
    const postSubjects = post.tags || [];
    const matchesSubject = selectedSubject === 'all' || 
                          postSubjects.some(tag => tag.toLowerCase().includes(selectedSubject.toLowerCase()));
    
    return matchesSearch && matchesSubject;
  });

  const handleCreatePost = async () => {
    if (!newPost.title.trim() || !newPost.content.trim()) {
      toast.error('Please fill in both title and content');
      return;
    }

    if (!user?.id) {
      toast.error('You must be logged in to post');
      return;
    }

    try {
      setIsSubmitting(true);
      
      // Convert tags string to array
      const tagsArray = newPost.tags 
        ? newPost.tags.split(',').map(tag => tag.trim()).filter(tag => tag.length > 0)
        : [];
      
      // Add subject as a tag if specified
      if (newPost.subject && newPost.subject !== '') {
        tagsArray.unshift(newPost.subject);
      }

      console.log('Creating forum post:', {
        authorId: user.id,
        title: newPost.title,
        content: newPost.content,
        tags: tagsArray
      });

      const createdPost = await dbQueries.createForumPost(
        user.id,
        newPost.title,
        newPost.content,
        tagsArray
      );

      console.log('Forum post created:', createdPost);
      
      // Add the new post to the local state with user info
      const postWithAuthor = {
        ...createdPost,
        author: {
          id: user.id,
          full_name: user.full_name || user.email || 'Anonymous',
          avatar_url: user.avatar_url,
          role: user.role
        },
        replies: []
      };
      
      setForumPosts(prevPosts => [postWithAuthor, ...prevPosts]);
      
      // Close modal and reset form
      setShowNewPostModal(false);
      setNewPost({ title: '', content: '', subject: '', tags: '' });
      
      toast.success('Question posted successfully!');
      
    } catch (error) {
      console.error('Error creating forum post:', error);
      toast.error('Failed to post question. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
  <div className="space-y-6">
      {/* Header */}
    <div className="flex flex-col md:flex-row md:items-center md:justify-between glass-surface p-5 md:p-6 rounded-2xl">
        <div>
      <h1 className="text-2xl font-bold gradient-text tracking-tight">Doubt Forum</h1>
      <p className="text-slate-600 mt-1 text-sm">Ask questions and get help from peers & staff</p>
        </div>
        <button
          onClick={() => setShowNewPostModal(true)}
      className="btn-primary mt-4 md:mt-0 flex items-center"
        >
          <PlusIcon className="h-5 w-5 mr-2" />
          Ask Question
        </button>
      </div>

      {/* Filters */}
  <div className="forum-filters rounded-2xl">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-slate-400" />
              <input
                type="text"
                placeholder="Search questions..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="forum-input pl-10"
              />
            </div>
          </div>

          {/* Subject Filter */}
          <div className="md:w-64">
            <select
              value={selectedSubject}
              onChange={(e) => setSelectedSubject(e.target.value)}
              className="forum-select"
            >
              {subjects.map(subject => (
                <option key={subject} value={subject}>
                  {subject === 'all' ? 'All Subjects' : subject}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Forum Posts */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="text-center py-12">
            <ChatBubbleLeftIcon className="h-12 w-12 text-secondary-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-secondary-900 mb-2">No questions yet</h3>
            <p className="text-secondary-600 mb-4">
              {searchTerm || selectedSubject !== 'all' 
                ? 'No questions match your search criteria.' 
                : 'Be the first to ask a question in the forum!'}
            </p>
            {!searchTerm && selectedSubject === 'all' && (
              <button
                onClick={() => setShowNewPostModal(true)}
                className="btn-primary"
              >
                <PlusIcon className="h-5 w-5 mr-2" />
                Ask Question
              </button>
            )}
          </div>
        ) : (
          filteredPosts.map((post) => (
            <div key={post.id} className="forum-thread rounded-2xl">
              <div className="flex items-start gap-4">
                <img
                  src={post.author?.avatar_url || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face"}
                  alt={post.author?.full_name || 'User'}
                  className="forum-avatar"
                />
                <div className="flex-1">
                  <div className="flex flex-col gap-2 md:flex-row md:items-start md:justify-between mb-2">
                    <div className="flex items-center gap-2 flex-wrap">
                      <h3 className="font-semibold text-slate-800 text-base">{post.title}</h3>
                      {post.is_locked && <CheckCircleSolidIcon className="h-5 w-5 text-green-500" />}
                    </div>
                    <span className="text-[11px] font-medium text-slate-500">{new Date(post.created_at).toLocaleDateString()}</span>
                  </div>
                  <p className="text-slate-600 leading-relaxed text-sm mb-3">{post.content}</p>
                  {post.tags && post.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-3">
                      {post.tags.map((tag, index) => (
                        <span key={index} className="forum-tag"><TagIcon className="h-3 w-3" /> {tag}</span>
                      ))}
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center flex-wrap gap-4 text-xs text-slate-500">
                      <span className="flex items-center gap-1"><AcademicCapIcon className="h-4 w-4" /> {post.tags?.[0] || 'General'}</span>
                      <span>by {post.author?.full_name || (post.author?.role ? post.author.role.charAt(0).toUpperCase() + post.author.role.slice(1) : 'Anonymous')}</span>
                      {post.author?.role && <span className="px-2 py-1 text-[10px] rounded-full bg-slate-500/10 text-slate-600 capitalize">{post.author.role}</span>}
                    </div>
                    <div className="flex items-center space-x-3">
                      <button className="forum-stat-btn">
                        <HandThumbUpIcon className="h-4 w-4" /> {post.likes_count || 0}
                      </button>
                      <div className="forum-stat-btn">
                        <ChatBubbleLeftIcon className="h-4 w-4" /> {post.replies_count || 0}
                      </div>
                    </div>
                  </div>
                  {post.replies && post.replies.length > 0 && (
                    <div className="forum-replies">
                      <h4 className="text-sm font-semibold text-slate-700 mb-2">Replies ({post.replies.length})</h4>
                      <div className="space-y-3">
                        {(expandedThreads.has(post.id) ? post.replies : post.replies.slice(0, 2)).map((reply) => (
                          <div key={reply.id} className={`forum-reply ${reply.author?.role === 'lecturer' ? 'staff' : ''} ${reply.author?.id === user?.id ? 'you' : ''}`}>
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-2 flex-wrap">
                                <span className={`text-sm font-medium ${reply.author?.role === 'lecturer' ? 'text-blue-700' : 'text-slate-700'}`}>{reply.author?.full_name || (reply.author?.role ? reply.author.role.charAt(0).toUpperCase() + reply.author.role.slice(1) : 'Anonymous')}</span>
                                {reply.author?.role === 'lecturer' && <span className="px-2 py-0.5 text-[10px] rounded-full bg-blue-500/10 text-blue-700 ring-1 ring-blue-500/30">Staff</span>}
                                {reply.author?.role === 'student' && <span className="px-2 py-0.5 text-[10px] rounded-full bg-slate-500/10 text-slate-600">Student</span>}
                                {reply.author?.id === user?.id && <span className="px-2 py-0.5 text-[10px] rounded-full bg-green-500/10 text-green-700 ring-1 ring-green-500/30">You</span>}
                              </div>
                              <span className="text-[10px] font-medium text-slate-500">{new Date(reply.created_at).toLocaleDateString()} {new Date(reply.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}</span>
                            </div>
                            <p className="text-sm text-slate-600 leading-relaxed">{reply.content}</p>
                          </div>
                        ))}
                        {post.replies.length > 2 && (
                          <button onClick={() => toggleThreadExpansion(post.id)} className="text-sm text-blue-600 hover:text-blue-700 font-medium">
                            {expandedThreads.has(post.id) ? 'Show less' : `View all ${post.replies.length} replies`}
                          </button>
                        )}
                      </div>
                    </div>
                  )}
                  <div className="forum-quick-reply">
                    <div className="flex gap-3">
                      <input
                        type="text"
                        placeholder="Add a reply to help answer this question..."
                        value={replyContent[post.id] || ''}
                        onChange={(e) => setReplyContent(prev => ({ ...prev, [post.id]: e.target.value }))}
                        className="forum-quick-input"
                        onKeyPress={(e) => { if (e.key === 'Enter' && e.target.value.trim()) { handleQuickReply(post.id, e.target.value); } }}
                        disabled={isReplying[post.id]}
                      />
                      <button
                        onClick={() => handleQuickReply(post.id, replyContent[post.id])}
                        className="forum-quick-button"
                        disabled={!replyContent[post.id]?.trim() || isReplying[post.id]}
                      >
                        {isReplying[post.id] ? <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/40 border-t-white"></div> : 'Reply'}
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* New Post Modal */}
      {showNewPostModal && (
        <div className="fixed inset-0 flex items-center justify-center p-4 z-50">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={()=>setShowNewPostModal(false)} />
          <div className="modal-glass">
            <h2 className="text-xl font-bold gradient-text mb-4">Ask a Question</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Question Title
                </label>
                <input
                  type="text"
                  value={newPost.title}
                  onChange={(e) => setNewPost(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="What's your question about?"
                  className="forum-input"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Subject/Topic
                </label>
                <select
                  value={newPost.subject}
                  onChange={(e) => setNewPost(prev => ({ ...prev, subject: e.target.value }))}
                  className="forum-select"
                >
                  <option value="">Select a subject (optional)</option>
                  {subjects.slice(1).map(subject => (
                    <option key={subject} value={subject}>{subject}</option>
                  ))}
                </select>
                <p className="text-[11px] text-slate-500 mt-1">
                  This will be added as a tag to help categorize your question
                </p>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Question Details
                </label>
                <textarea
                  value={newPost.content}
                  onChange={(e) => setNewPost(prev => ({ ...prev, content: e.target.value }))}
                  placeholder="Provide more details about your question..."
                  rows={6}
                  className="forum-input min-h-[140px]"
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Tags (comma-separated)
                </label>
                <input
                  type="text"
                  value={newPost.tags}
                  onChange={(e) => setNewPost(prev => ({ ...prev, tags: e.target.value }))}
                  placeholder="javascript, react, hooks"
                  className="forum-input"
                />
              </div>
            </div>

            <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowNewPostModal(false)}
                className="btn-secondary"
                disabled={isSubmitting}
              >
                Cancel
              </button>
              <button
                onClick={handleCreatePost}
                className="btn-primary relative"
                disabled={!newPost.title.trim() || !newPost.content.trim() || isSubmitting}
              >
                {isSubmitting ? (
                  <>
                    <span className="opacity-0">Post Question</span>
                    <div className="absolute inset-0 flex items-center justify-center">
                      <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                    </div>
                  </>
                ) : (
                  'Post Question'
                )}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentForum;
