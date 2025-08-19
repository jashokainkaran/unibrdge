import React, { useState } from 'react';
import { 
  ChatBubbleLeftRightIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  PlusIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  ClockIcon,
  UserIcon,
  FlagIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  XMarkIcon,
  HandRaisedIcon
} from '@heroicons/react/24/outline';

const AdminForum = () => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState('posts'); // 'posts' or 'moderation'

  // Mock forum data
  const forumPosts = [
    {
      id: 1,
      title: 'How to submit assignments through the portal?',
      content: 'I am having trouble finding the assignment submission feature...',
      author: 'Alex Johnson',
      authorRole: 'Student',
      category: 'Academic Help',
      status: 'open',
      priority: 'normal',
      createdAt: '2024-01-15T10:30:00Z',
      replies: 8,
      views: 42,
      lastActivity: '2024-01-15T14:20:00Z',
      tags: ['assignments', 'portal', 'help'],
      isSticky: false,
      isLocked: false,
      needsModeration: false
    },
    {
      id: 2,
      title: 'Study group for Advanced Mathematics',
      content: 'Looking for students interested in forming a study group...',
      author: 'Sarah Martinez',
      authorRole: 'Student',
      category: 'Study Groups',
      status: 'open',
      priority: 'normal',
      createdAt: '2024-01-14T09:15:00Z',
      replies: 15,
      views: 78,
      lastActivity: '2024-01-15T11:30:00Z',
      tags: ['study-group', 'mathematics', 'collaboration'],
      isSticky: false,
      isLocked: false,
      needsModeration: false
    },
    {
      id: 3,
      title: 'Inappropriate content reported',
      content: 'This post contains offensive language and should be reviewed...',
      author: 'Michael Chen',
      authorRole: 'Student',
      category: 'General Discussion',
      status: 'reported',
      priority: 'high',
      createdAt: '2024-01-13T15:45:00Z',
      replies: 3,
      views: 25,
      lastActivity: '2024-01-14T16:20:00Z',
      tags: ['reported', 'moderation-needed'],
      isSticky: false,
      isLocked: false,
      needsModeration: true
    },
    {
      id: 4,
      title: 'Important: New Library Hours',
      content: 'Please note the updated library operating hours for this semester...',
      author: 'Dr. Emily Johnson',
      authorRole: 'Faculty',
      category: 'Announcements',
      status: 'sticky',
      priority: 'high',
      createdAt: '2024-01-12T08:00:00Z',
      replies: 5,
      views: 156,
      lastActivity: '2024-01-15T08:30:00Z',
      tags: ['announcement', 'library', 'important'],
      isSticky: true,
      isLocked: false,
      needsModeration: false
    }
  ];

  const categories = ['all', 'Academic Help', 'Study Groups', 'General Discussion', 'Announcements', 'Technical Support'];
  const statusOptions = ['all', 'open', 'closed', 'sticky', 'reported'];

  const getStatusColor = (status) => {
    const colors = {
      open: 'bg-green-100 text-green-800',
      closed: 'bg-gray-100 text-gray-800',
      sticky: 'bg-blue-100 text-blue-800',
      reported: 'bg-red-100 text-red-800'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getPriorityColor = (priority) => {
    const colors = {
      low: 'bg-green-100 text-green-800 border-green-200',
      normal: 'bg-blue-100 text-blue-800 border-blue-200',
      high: 'bg-orange-100 text-orange-800 border-orange-200',
      urgent: 'bg-red-100 text-red-800 border-red-200'
    };
    return colors[priority] || 'bg-blue-100 text-blue-800 border-blue-200';
  };

  const filteredPosts = forumPosts.filter(post => {
    const matchesCategory = selectedCategory === 'all' || post.category === selectedCategory;
    const matchesStatus = selectedStatus === 'all' || post.status === selectedStatus;
    const matchesSearch = post.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         post.author.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         post.content.toLowerCase().includes(searchTerm.toLowerCase());
    
    if (viewMode === 'moderation') {
      return matchesCategory && matchesStatus && matchesSearch && post.needsModeration;
    }
    
    return matchesCategory && matchesStatus && matchesSearch;
  });

  const getForumStats = () => {
    const total = forumPosts.length;
    const open = forumPosts.filter(p => p.status === 'open').length;
    const reported = forumPosts.filter(p => p.status === 'reported').length;
    const sticky = forumPosts.filter(p => p.isSticky).length;
    const needsModeration = forumPosts.filter(p => p.needsModeration).length;

    return { total, open, reported, sticky, needsModeration };
  };

  const stats = getForumStats();

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const handleModeratePost = (postId, action) => {
    console.log(`Moderating post ${postId} with action: ${action}`);
    // Handle moderation actions
  };

  return (
    <div className="page-container py-8">
      {/* Header */}
      <div className="section-header">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="section-title flex items-center">
              <ChatBubbleLeftRightIcon className="h-8 w-8 mr-3 text-blue-600" />
              Forum Oversight
            </h1>
            <p className="section-subtitle">
              Monitor and moderate university forum discussions
            </p>
          </div>
          <div className="flex space-x-2">
            <button
              onClick={() => setViewMode('posts')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                viewMode === 'posts'
                  ? 'bg-blue-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              All Posts
            </button>
            <button
              onClick={() => setViewMode('moderation')}
              className={`px-4 py-2 rounded-lg font-medium transition-colors ${
                viewMode === 'moderation'
                  ? 'bg-red-600 text-white'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              Moderation Queue ({stats.needsModeration})
            </button>
          </div>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <ChatBubbleLeftRightIcon className="h-8 w-8 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Posts</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.total}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <CheckCircleIcon className="h-8 w-8 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Open</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.open}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <FlagIcon className="h-8 w-8 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Sticky</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.sticky}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <ExclamationTriangleIcon className="h-8 w-8 text-red-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Reported</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.reported}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <HandRaisedIcon className="h-8 w-8 text-orange-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Needs Moderation</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.needsModeration}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="mb-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex flex-wrap gap-4 items-center">
            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search posts..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>

            {/* Category Filter */}
            <div className="flex items-center space-x-2">
              <FunnelIcon className="h-5 w-5 text-gray-400" />
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {categories.map(category => (
                  <option key={category} value={category}>
                    {category === 'all' ? 'All Categories' : category}
                  </option>
                ))}
              </select>
            </div>

            {/* Status Filter */}
            <div className="flex items-center space-x-2">
              <select
                value={selectedStatus}
                onChange={(e) => setSelectedStatus(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {statusOptions.map(status => (
                  <option key={status} value={status}>
                    {status === 'all' ? 'All Status' : status.toUpperCase()}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Forum Posts List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Post
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Author
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Category
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Activity
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredPosts.map((post) => (
                <tr key={post.id} className={`hover:bg-gray-50 ${post.needsModeration ? 'bg-red-50' : ''}`}>
                  <td className="px-6 py-4">
                    <div>
                      <div className="flex items-center space-x-2">
                        {post.isSticky && (
                          <FlagIcon className="h-4 w-4 text-blue-600" />
                        )}
                        {post.needsModeration && (
                          <ExclamationTriangleIcon className="h-4 w-4 text-red-600" />
                        )}
                        <span className="text-sm font-medium text-gray-900">
                          {post.title}
                        </span>
                      </div>
                      <div className="text-sm text-gray-500 mt-1 line-clamp-2">
                        {post.content}
                      </div>
                      <div className="flex items-center space-x-4 mt-2 text-xs text-gray-500">
                        <span>{post.replies} replies</span>
                        <span>{post.views} views</span>
                        <div className="flex space-x-1">
                          {post.tags.map(tag => (
                            <span key={tag} className="bg-gray-100 px-2 py-1 rounded">
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <UserIcon className="h-5 w-5 text-gray-400 mr-2" />
                      <div>
                        <div className="text-sm font-medium text-gray-900">{post.author}</div>
                        <div className="text-sm text-gray-500">{post.authorRole}</div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="text-sm text-gray-900">{post.category}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(post.status)}`}>
                      {post.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatDate(post.lastActivity)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      <button className="text-blue-600 hover:text-blue-900" title="View">
                        <EyeIcon className="h-5 w-5" />
                      </button>
                      <button className="text-gray-600 hover:text-gray-900" title="Edit">
                        <PencilIcon className="h-5 w-5" />
                      </button>
                      {post.needsModeration && (
                        <>
                          <button 
                            onClick={() => handleModeratePost(post.id, 'approve')}
                            className="text-green-600 hover:text-green-900" 
                            title="Approve"
                          >
                            <CheckCircleIcon className="h-5 w-5" />
                          </button>
                          <button 
                            onClick={() => handleModeratePost(post.id, 'reject')}
                            className="text-red-600 hover:text-red-900" 
                            title="Reject"
                          >
                            <XMarkIcon className="h-5 w-5" />
                          </button>
                        </>
                      )}
                      <button className="text-red-600 hover:text-red-900" title="Delete">
                        <TrashIcon className="h-5 w-5" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {filteredPosts.length === 0 && (
        <div className="text-center py-12">
          <ChatBubbleLeftRightIcon className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No posts found</h3>
          <p className="mt-1 text-sm text-gray-500">
            {viewMode === 'moderation' 
              ? 'No posts need moderation at this time.'
              : 'Try adjusting your search criteria or filters.'
            }
          </p>
        </div>
      )}
    </div>
  );
};

export default AdminForum;
