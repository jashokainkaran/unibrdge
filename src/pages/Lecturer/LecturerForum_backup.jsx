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

  const handleThreadClick = async (thread) => {
    try {
      // Load fresh data for the selected thread to ensure we have all replies
      console.log('Loading fresh thread data for:', thread.id);
      const posts = await dbQueries.getForumPosts();
      const freshThread = posts.find(post => post.id === thread.id);
      
      if (freshThread) {
        console.log('Fresh thread data:', freshThread);
        setSelectedThread(freshThread);
      } else {
        setSelectedThread(thread);
      }
    } catch (error) {
      console.error('Error loading fresh thread data:', error);
      setSelectedThread(thread);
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

  const handleReply = async () => {
    if (!replyContent.trim()) {
      toast.error('Please enter a reply');
      return;
    }

    if (!selectedThread || !user?.id) {
      toast.error('Unable to submit reply');
      return;
    }

    try {
      setIsReplying(true);
      
      console.log('Creating forum reply:', {
        postId: selectedThread.id,
        authorId: user.id,
        content: replyContent
      });

      const reply = await dbQueries.createForumReply(
        selectedThread.id,
        user.id,
        replyContent
      );

      console.log('Reply created:', reply);

      // Add the reply to the selected thread's replies
      const replyWithAuthor = {
        ...reply,
        author: {
          id: user.id,
          full_name: user.full_name || user.email || 'Lecturer',
          avatar_url: user.avatar_url,
          role: user.role
        }
      };

      setSelectedThread(prev => ({
        ...prev,
        replies: [...(prev.replies || []), replyWithAuthor],
        replies_count: (prev.replies_count || 0) + 1
      }));

      // Update the post in the main list and refresh from database
      setForumPosts(prevPosts => 
        prevPosts.map(post => 
          post.id === selectedThread.id 
            ? { ...post, replies_count: (post.replies_count || 0) + 1 }
            : post
        )
      );

      // Immediately refresh the forum posts from database to get accurate reply count
      loadForumPosts();

      setReplyContent('');
      toast.success('Reply posted successfully!');

    } catch (error) {
      console.error('Error creating reply:', error);
      toast.error('Failed to post reply. Please try again.');
    } finally {
      setIsReplying(false);
    }
  };

  // Generate forum threads
  const generateThreads = () => {
    return forumPosts;
  };

  const [threads] = useState([]);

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

  const getStatusBadge = (hasReplies) => {
    if (hasReplies) {
      return <span className="badge-success">Answered</span>;
    } else {
      return <span className="badge-warning">Needs Reply</span>;
    }
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-secondary-900">Forum Management</h1>
          <p className="mt-1 text-sm text-secondary-600">
            Help students by answering their questions in the forum
          </p>
        </div>
        <button
          onClick={loadForumPosts}
          className="mt-4 sm:mt-0 btn-secondary"
          disabled={isLoading}
        >
          {isLoading ? (
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-current mr-2"></div>
          ) : (
            <MagnifyingGlassIcon className="h-4 w-4 mr-2" />
          )}
          Refresh
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <div key={stat.name} className="card">
            <div className="flex items-center">
              <div className={`p-2 rounded-lg ${stat.color}`}>
                <stat.icon className="h-6 w-6 text-white" />
              </div>
              <div className="ml-4">
                <p className="text-sm font-medium text-secondary-600">{stat.name}</p>
                <p className="text-2xl font-semibold text-secondary-900">{stat.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters and Search */}
      <div className="flex flex-col sm:flex-row space-y-4 sm:space-y-0 sm:space-x-4">
        <div className="flex-1">
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-secondary-400" />
            <input
              type="text"
              placeholder="Search threads..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-10 input-field"
            />
          </div>
        </div>
        <div className="flex space-x-2 overflow-x-auto">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`whitespace-nowrap px-4 py-2 rounded-lg text-sm font-medium ${
                selectedCategory === category.id
                  ? 'bg-primary-100 text-primary-700'
                  : 'bg-white text-secondary-600 hover:bg-secondary-50'
              }`}
            >
              {category.name} ({category.count})
            </button>
          ))}
        </div>
      </div>

      {/* Threads List */}
      <div className="space-y-4">
        {isLoading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
          </div>
        ) : filteredThreads.length === 0 ? (
          <div className="text-center py-12">
            <QuestionMarkCircleIcon className="h-12 w-12 text-secondary-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-secondary-900 mb-2">No questions yet</h3>
            <p className="text-secondary-600">
              {searchQuery || selectedCategory !== 'all' 
                ? 'No questions match your search criteria.' 
                : 'Students haven\'t asked any questions yet.'}
            </p>
          </div>
        ) : (
          filteredThreads.map((thread) => (
            <div key={thread.id} className="card hover:shadow-md transition-shadow">
              <div className="flex items-start space-x-4">
                <img
                  src={thread.author?.avatar_url || "https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=100&h=100&fit=crop&crop=face"}
                  alt={thread.author?.full_name || 'User'}
                  className="w-12 h-12 rounded-lg object-cover"
                />
                
                <div className="flex-1">
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center space-x-2">
                      <h3 className="font-semibold text-secondary-900">{thread.title}</h3>
                      {thread.is_locked && (
                        <CheckCircleIcon className="h-5 w-5 text-green-500" />
                      )}
                    </div>
                    <span className="text-sm text-secondary-500">
                      {new Date(thread.created_at).toLocaleDateString()}
                    </span>
                  </div>

                  <p className="text-secondary-700 mb-3">{thread.content}</p>

                  {/* Tags */}
                  {thread.tags && thread.tags.length > 0 && (
                    <div className="flex flex-wrap gap-2 mb-3">
                      {thread.tags.map((tag, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center px-2 py-1 text-xs bg-primary-100 text-primary-700 rounded-full"
                        >
                          <TagIcon className="h-3 w-3 mr-1" />
                          {tag}
                        </span>
                      ))}
                    </div>
                  )}

                  {/* Meta Info */}
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-4 text-sm text-secondary-500">
                      <span className="flex items-center">
                        <AcademicCapIcon className="h-4 w-4 mr-1" />
                        {thread.tags?.[0] || 'General'}
                      </span>
                      <span>by {thread.author?.full_name || 'Anonymous'}</span>
                      {thread.author?.role && (
                        <span className="capitalize">{thread.author.role}</span>
                      )}
                    </div>

                    <div className="flex items-center space-x-4">
                      <span className="flex items-center space-x-1 text-secondary-500">
                        <ChatBubbleLeftIcon className="h-4 w-4" />
                        <span className="text-sm">{thread.replies_count || 0}</span>
                      </span>
                      <span className="flex items-center space-x-1 text-secondary-500">
                        <EyeIcon className="h-4 w-4" />
                        <span className="text-sm">{thread.views_count || 0}</span>
                      </span>
                    </div>
                  </div>

                  {/* Replies Section */}
                  {thread.replies && thread.replies.length > 0 && (
                    <div className="mt-4 pt-4 border-t border-secondary-200">
                      <h4 className="font-medium text-secondary-900 mb-3">
                        Replies ({thread.replies.length})
                      </h4>
                      <div className="space-y-3">
                        {thread.replies.map((reply) => (
                          <div 
                            key={reply.id} 
                            className={`rounded-lg p-3 ${
                              reply.author?.role === 'lecturer' 
                                ? 'bg-primary-50 border-l-4 border-primary-300' 
                                : 'bg-secondary-50 border-l-4 border-secondary-300'
                            }`}
                          >
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center space-x-2">
                                <span className={`font-medium text-sm ${
                                  reply.author?.role === 'lecturer' ? 'text-primary-700' : 'text-secondary-900'
                                }`}>
                                  {reply.author?.full_name || 'Anonymous'}
                                </span>
                                {reply.author?.role === 'lecturer' && (
                                  <span className="px-2 py-1 text-xs bg-primary-100 text-primary-700 rounded-full">
                                    Lecturer
                                  </span>
                                )}
                                {reply.author?.id === user?.id && (
                                  <span className="px-2 py-1 text-xs bg-green-100 text-green-700 rounded-full">
                                    You
                                  </span>
                                )}
                              </div>
                              <span className="text-xs text-secondary-500">
                                {new Date(reply.created_at).toLocaleDateString()} at {new Date(reply.created_at).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                              </span>
                            </div>
                            <p className="text-sm text-secondary-700">{reply.content}</p>
                          </div>
                        ))}
                      </div>
                    </div>
                  )}

                  {/* Quick Reply Section */}
                  <div className="mt-4 pt-4 border-t border-secondary-200">
                    <div className="flex space-x-3">
                      <input
                        type="text"
                        placeholder="Quick reply to help this student..."
                        value={replyContent[thread.id] || ''}
                        onChange={(e) => setReplyContent(prev => ({ ...prev, [thread.id]: e.target.value }))}
                        className="flex-1 px-3 py-2 text-sm border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                        onKeyPress={(e) => {
                          if (e.key === 'Enter' && e.target.value.trim()) {
                            handleQuickReply(thread.id, e.target.value);
                          }
                        }}
                      />
                      <button
                        onClick={() => handleQuickReply(thread.id, replyContent[thread.id] || '')}
                        disabled={!replyContent[thread.id]?.trim() || isReplying[thread.id]}
                        className="px-4 py-2 text-sm bg-primary-600 text-white rounded-lg hover:bg-primary-700 focus:outline-none focus:ring-2 focus:ring-primary-500 disabled:opacity-50 disabled:cursor-not-allowed relative"
                      >
                        {isReplying[thread.id] ? (
                          <>
                            <span className="opacity-0">Reply</span>
                            <div className="absolute inset-0 flex items-center justify-center">
                              <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                            </div>
                          </>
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
            <div className="p-6 border-b border-secondary-200">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <h3 className="text-lg font-medium text-secondary-900 mb-2">
                    {selectedThread.title}
                  </h3>
                  <div className="flex items-center space-x-4 text-sm text-secondary-500">
                    <span>By {selectedThread.author?.full_name || 'Anonymous'}</span>
                    <span>{new Date(selectedThread.created_at).toLocaleDateString()}</span>
                    {selectedThread.tags && selectedThread.tags.length > 0 && (
                      <div className="flex gap-1">
                        {selectedThread.tags.slice(0, 3).map((tag, index) => (
                          <span key={index} className="badge-info text-xs">{tag}</span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
                <button
                  onClick={() => {
                    setSelectedThread(null);
                    setReplyContent('');
                  }}
                  className="text-secondary-400 hover:text-secondary-600"
                >
                  <XCircleIcon className="h-6 w-6" />
                </button>
              </div>
            </div>
            <div className="p-6 max-h-96 overflow-y-auto">
              <div className="space-y-6">
                <div>
                  <p className="text-secondary-700">{selectedThread.content}</p>
                </div>
                {selectedThread.replies && selectedThread.replies.length > 0 ? (
                  selectedThread.replies.map((reply) => (
                    <div key={reply.id} className={`border-l-4 pl-4 ${reply.author?.role === 'lecturer' ? 'border-primary-300 bg-primary-50' : 'border-secondary-200'}`}>
                      <div className="flex items-center justify-between mb-2">
                        <div className="flex items-center space-x-2">
                          <span className={`text-sm font-medium ${reply.author?.role === 'lecturer' ? 'text-primary-700' : 'text-secondary-900'}`}>
                            {reply.author?.full_name || 'Anonymous'}
                            {reply.author?.role === 'lecturer' && (
                              <span className="badge-primary ml-2">Lecturer</span>
                            )}
                            {reply.author?.id === user?.id && (
                              <span className="badge-success ml-2">You</span>
                            )}
                          </span>
                          <span className="text-xs text-secondary-500">
                            {new Date(reply.created_at).toLocaleDateString()} at {new Date(reply.created_at).toLocaleTimeString()}
                          </span>
                        </div>
                        <div className="flex items-center space-x-2">
                          <button className="text-secondary-400 hover:text-secondary-600">
                            <HandThumbUpIcon className="h-4 w-4" />
                          </button>
                          <span className="text-xs text-secondary-500">{reply.likes_count || 0}</span>
                        </div>
                      </div>
                      <p className="text-secondary-700">{reply.content}</p>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-8">
                    <ChatBubbleLeftIcon className="h-8 w-8 text-secondary-400 mx-auto mb-2" />
                    <p className="text-secondary-500">No replies yet. Be the first to help this student!</p>
                  </div>
                )}
              </div>
            </div>
            <div className="p-6 border-t border-secondary-200">
              <div className="space-y-3">
                <textarea
                  value={replyContent}
                  onChange={(e) => setReplyContent(e.target.value)}
                  placeholder="Type your reply to help this student..."
                  rows={3}
                  className="w-full px-3 py-2 border border-secondary-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
                  disabled={isReplying}
                />
                <div className="flex justify-end space-x-3">
                  <button
                    onClick={() => {
                      setSelectedThread(null);
                      setReplyContent('');
                    }}
                    className="btn-secondary"
                    disabled={isReplying}
                  >
                    Close
                  </button>
                  <button 
                    onClick={handleReply}
                    className="btn-primary relative"
                    disabled={!replyContent.trim() || isReplying}
                  >
                    {isReplying ? (
                      <>
                        <span className="opacity-0">Post Reply</span>
                        <div className="absolute inset-0 flex items-center justify-center">
                          <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        </div>
                      </>
                    ) : (
                      'Post Reply'
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LecturerForum;
