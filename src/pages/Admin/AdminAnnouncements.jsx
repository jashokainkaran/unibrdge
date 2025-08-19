import React, { useState } from 'react';
import { 
  SpeakerWaveIcon,
  MagnifyingGlassIcon,
  FunnelIcon,
  PlusIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  ClockIcon,
  UserIcon,
  FlagIcon,
  TagIcon,
  CalendarIcon,
  AcademicCapIcon,
  BuildingOfficeIcon,
  UsersIcon,
  CheckCircleIcon
} from '@heroicons/react/24/outline';

const AdminAnnouncements = () => {
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [selectedAudience, setSelectedAudience] = useState('all');
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);

  // Mock announcements data
  const announcements = [
    {
      id: 1,
      title: 'New Library Hours Effective Immediately',
      content: 'The university library will now be open from 6 AM to 11 PM on weekdays and 8 AM to 8 PM on weekends.',
      category: 'Academic',
      audience: 'All Students',
      priority: 'high',
      status: 'published',
      author: 'Dr. Sarah Wilson',
      authorRole: 'Academic Administrator',
      publishedAt: '2024-01-15T08:00:00Z',
      expiresAt: '2024-02-15T23:59:59Z',
      targetGroups: ['All Students', 'Faculty'],
      views: 342,
      isSticky: true,
      tags: ['library', 'hours', 'important']
    },
    {
      id: 2,
      title: 'Registration Deadline Extension',
      content: 'The deadline for course registration has been extended to January 25th due to technical issues.',
      category: 'Academic',
      audience: 'Students',
      priority: 'urgent',
      status: 'published',
      author: 'Registration Office',
      authorRole: 'Administrative Staff',
      publishedAt: '2024-01-14T14:30:00Z',
      expiresAt: '2024-01-26T00:00:00Z',
      targetGroups: ['All Students'],
      views: 156,
      isSticky: false,
      tags: ['registration', 'deadline', 'extension']
    },
    {
      id: 3,
      title: 'Spring Semester Faculty Meeting',
      content: 'All faculty members are required to attend the spring semester planning meeting.',
      category: 'Administrative',
      audience: 'Faculty',
      priority: 'medium',
      status: 'draft',
      author: 'Dr. Michael Chen',
      authorRole: 'Dean',
      publishedAt: null,
      expiresAt: '2024-02-01T00:00:00Z',
      targetGroups: ['Faculty'],
      views: 0,
      isSticky: false,
      tags: ['faculty', 'meeting', 'planning']
    },
    {
      id: 4,
      title: 'Campus Wi-Fi Maintenance Schedule',
      content: 'Network maintenance will be performed on Saturday from 2 AM to 6 AM. Internet services may be interrupted.',
      category: 'Technical',
      audience: 'All Users',
      priority: 'medium',
      status: 'scheduled',
      author: 'IT Department',
      authorRole: 'Technical Staff',
      publishedAt: '2024-01-20T02:00:00Z',
      expiresAt: '2024-01-21T00:00:00Z',
      targetGroups: ['All Students', 'Faculty', 'Staff'],
      views: 0,
      isSticky: false,
      tags: ['maintenance', 'wifi', 'network']
    }
  ];

  const categories = ['all', 'Academic', 'Administrative', 'Technical', 'Social', 'Emergency'];
  const audiences = ['all', 'All Users', 'Students', 'Faculty', 'Staff', 'All Students'];
  const statusOptions = ['all', 'draft', 'scheduled', 'published', 'expired', 'archived'];
  const priorityOptions = ['low', 'medium', 'high', 'urgent'];

  const getStatusColor = (status) => {
    const colors = {
      draft: 'bg-gray-100 text-gray-800',
      scheduled: 'bg-yellow-100 text-yellow-800',
      published: 'bg-green-100 text-green-800',
      expired: 'bg-red-100 text-red-800',
      archived: 'bg-gray-100 text-gray-600'
    };
    return colors[status] || 'bg-gray-100 text-gray-800';
  };

  const getPriorityColor = (priority) => {
    const colors = {
      low: 'bg-green-100 text-green-800 border-green-200',
      medium: 'bg-blue-100 text-blue-800 border-blue-200',
      high: 'bg-orange-100 text-orange-800 border-orange-200',
      urgent: 'bg-red-100 text-red-800 border-red-200'
    };
    return colors[priority] || 'bg-blue-100 text-blue-800 border-blue-200';
  };

  const filteredAnnouncements = announcements.filter(announcement => {
    const matchesCategory = selectedCategory === 'all' || announcement.category === selectedCategory;
    const matchesAudience = selectedAudience === 'all' || announcement.audience === selectedAudience;
    const matchesStatus = selectedStatus === 'all' || announcement.status === selectedStatus;
    const matchesSearch = announcement.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         announcement.content.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         announcement.author.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesCategory && matchesAudience && matchesStatus && matchesSearch;
  });

  const getAnnouncementStats = () => {
    const total = announcements.length;
    const published = announcements.filter(a => a.status === 'published').length;
    const draft = announcements.filter(a => a.status === 'draft').length;
    const scheduled = announcements.filter(a => a.status === 'scheduled').length;
    const urgent = announcements.filter(a => a.priority === 'urgent').length;

    return { total, published, draft, scheduled, urgent };
  };

  const stats = getAnnouncementStats();

  const formatDate = (dateString) => {
    if (!dateString) return 'Not scheduled';
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric',
      year: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  const isExpired = (expiresAt) => {
    return expiresAt && new Date(expiresAt) < new Date();
  };

  return (
    <div className="page-container py-8">
      {/* Header */}
      <div className="section-header">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="section-title flex items-center">
              <SpeakerWaveIcon className="h-8 w-8 mr-3 text-blue-600" />
              Announcements
            </h1>
            <p className="section-subtitle">
              Create and manage university-wide announcements
            </p>
          </div>
          <button
            onClick={() => setShowCreateModal(true)}
            className="btn-primary flex items-center"
          >
            <PlusIcon className="h-5 w-5 mr-2" />
            Create Announcement
          </button>
        </div>
      </div>

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <SpeakerWaveIcon className="h-8 w-8 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total</p>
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
              <p className="text-sm font-medium text-gray-500">Published</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.published}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <PencilIcon className="h-8 w-8 text-gray-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Drafts</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.draft}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <ClockIcon className="h-8 w-8 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Scheduled</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.scheduled}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <FlagIcon className="h-8 w-8 text-red-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Urgent</p>
              <p className="text-2xl font-semibold text-gray-900">{stats.urgent}</p>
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
                placeholder="Search announcements..."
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

            {/* Audience Filter */}
            <div className="flex items-center space-x-2">
              <select
                value={selectedAudience}
                onChange={(e) => setSelectedAudience(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {audiences.map(audience => (
                  <option key={audience} value={audience}>
                    {audience === 'all' ? 'All Audiences' : audience}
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
                    {status === 'all' ? 'All Status' : status.charAt(0).toUpperCase() + status.slice(1)}
                  </option>
                ))}
              </select>
            </div>
          </div>
        </div>
      </div>

      {/* Announcements List */}
      <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="min-w-full divide-y divide-gray-200">
            <thead className="bg-gray-50">
              <tr>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Announcement
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Category
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Audience
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Status
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Published
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Views
                </th>
                <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody className="bg-white divide-y divide-gray-200">
              {filteredAnnouncements.map((announcement) => (
                <tr key={announcement.id} className={`hover:bg-gray-50 ${isExpired(announcement.expiresAt) ? 'opacity-60' : ''}`}>
                  <td className="px-6 py-4">
                    <div>
                      <div className="flex items-center space-x-2">
                        {announcement.isSticky && (
                          <FlagIcon className="h-4 w-4 text-blue-600" />
                        )}
                        <span className="text-sm font-medium text-gray-900">
                          {announcement.title}
                        </span>
                        <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded border ${getPriorityColor(announcement.priority)}`}>
                          {announcement.priority}
                        </span>
                      </div>
                      <div className="text-sm text-gray-500 mt-1 line-clamp-2">
                        {announcement.content}
                      </div>
                      <div className="flex items-center space-x-2 mt-2">
                        <UserIcon className="h-4 w-4 text-gray-400" />
                        <span className="text-xs text-gray-500">{announcement.author}</span>
                        <div className="flex space-x-1">
                          {announcement.tags.map(tag => (
                            <span key={tag} className="bg-gray-100 px-2 py-1 rounded text-xs">
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <TagIcon className="h-4 w-4 text-gray-400 mr-2" />
                      <span className="text-sm text-gray-900">{announcement.category}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <UsersIcon className="h-4 w-4 text-gray-400 mr-2" />
                      <span className="text-sm text-gray-900">{announcement.audience}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className={`inline-flex px-2 py-1 text-xs font-semibold rounded-full ${getStatusColor(announcement.status)}`}>
                      {announcement.status}
                    </span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-500">
                    {formatDate(announcement.publishedAt)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-900">
                    {announcement.views}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center space-x-2">
                      <button className="text-blue-600 hover:text-blue-900" title="View">
                        <EyeIcon className="h-5 w-5" />
                      </button>
                      <button className="text-gray-600 hover:text-gray-900" title="Edit">
                        <PencilIcon className="h-5 w-5" />
                      </button>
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

      {filteredAnnouncements.length === 0 && (
        <div className="text-center py-12">
          <SpeakerWaveIcon className="mx-auto h-12 w-12 text-gray-400" />
          <h3 className="mt-2 text-sm font-medium text-gray-900">No announcements found</h3>
          <p className="mt-1 text-sm text-gray-500">
            Try adjusting your search criteria or filters.
          </p>
        </div>
      )}
    </div>
  );
};

export default AdminAnnouncements;
