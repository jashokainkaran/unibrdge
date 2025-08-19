import React, { useState } from 'react';
import { 
  SpeakerWaveIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  BellIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  UserGroupIcon,
  CalendarIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
  CheckCircleIcon,
  XMarkIcon,
  PaperAirplaneIcon,
  DocumentTextIcon,
  PhotoIcon,
  LinkIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '../../contexts/AuthContext';

const LecturerAnnouncements = () => {
  const { user } = useAuth();
  const [selectedFilter, setSelectedFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [selectedAudience, setSelectedAudience] = useState('all-students');
  const [announcementType, setAnnouncementType] = useState('general');
  const [isScheduled, setIsScheduled] = useState(false);

  // Generate announcements
  const generateAnnouncements = () => {
    const announcementTypes = [
      'general', 'urgent', 'assignment', 'exam', 'class-change', 'deadline',
      'resource', 'event', 'policy', 'grade', 'feedback', 'reminder'
    ];

    const subjects = user?.subjects || ['Computer Science 101', 'Data Structures', 'Algorithms'];
    
    const titles = [
      'Assignment #3 Due Date Extended',
      'Mid-term Exam Schedule Announced',
      'New Reference Materials Available',
      'Class Canceled - Alternative Arrangement',
      'Lab Session Rescheduled',
      'Project Presentation Guidelines',
      'Important: Grade Submission Deadline',
      'Guest Lecture on Advanced Topics',
      'Study Group Formation',
      'Final Project Requirements',
      'Office Hours Updated',
      'Course Feedback Survey',
      'Emergency Contact Information',
      'Academic Calendar Changes',
      'Resource Library Update'
    ];

    return titles.map((title, index) => {
      const type = announcementTypes[index % announcementTypes.length];
      const subject = subjects[index % subjects.length];
      const createdDate = new Date(Date.now() - Math.random() * 14 * 24 * 60 * 60 * 1000);
      const isUrgent = type === 'urgent' || Math.random() > 0.8;
      const isPinned = Math.random() > 0.7;
      
      return {
        id: index + 1,
        title,
        content: `This is a ${type} announcement regarding ${subject}. ${
          type === 'assignment' ? 'Please review the updated requirements and submission guidelines.' :
          type === 'exam' ? 'Make sure to prepare accordingly and review all covered materials.' :
          type === 'class-change' ? 'Note the new timing and classroom arrangements.' :
          type === 'deadline' ? 'Please submit your work before the specified deadline.' :
          'Please read this announcement carefully and take necessary action.'
        } For any questions, please contact me during office hours or through the messaging system.`,
        type,
        subject,
        audience: ['all-students', 'specific-batch', 'individual-students'][Math.floor(Math.random() * 3)],
        targetBatch: Math.random() > 0.5 ? 'Batch 2023-A' : 'Batch 2024-B',
        priority: isUrgent ? 'high' : (Math.random() > 0.6 ? 'medium' : 'low'),
        status: Math.random() > 0.2 ? 'published' : 'draft',
        createdAt: createdDate,
        publishedAt: Math.random() > 0.3 ? createdDate : null,
        scheduledFor: isScheduled && Math.random() > 0.7 ? new Date(Date.now() + Math.random() * 7 * 24 * 60 * 60 * 1000) : null,
        views: Math.floor(Math.random() * 200) + 10,
        reactions: Math.floor(Math.random() * 50) + 1,
        replies: Math.floor(Math.random() * 20),
        isPinned,
        isUrgent,
        hasAttachment: Math.random() > 0.7,
        attachmentType: Math.random() > 0.5 ? 'document' : 'image',
        estimatedReach: Math.floor(Math.random() * 150) + 50,
        actualReach: Math.floor(Math.random() * 120) + 30,
        readPercentage: Math.floor(Math.random() * 40) + 60,
        tags: ['important', 'deadline', 'update', 'reminder', 'announcement'].slice(0, Math.floor(Math.random() * 3) + 1),
        lastEdited: Math.random() > 0.5 ? new Date(createdDate.getTime() + Math.random() * 24 * 60 * 60 * 1000) : null,
        createdBy: user?.name || 'Professor',
        visibility: Math.random() > 0.8 ? 'hidden' : 'visible',
        expiresAt: Math.random() > 0.6 ? new Date(Date.now() + (Math.random() * 30 + 7) * 24 * 60 * 60 * 1000) : null
      };
    });
  };

  const [announcements] = useState(generateAnnouncements());

  const filters = [
    { id: 'all', name: 'All Announcements', count: announcements.length },
    { id: 'published', name: 'Published', count: announcements.filter(a => a.status === 'published').length },
    { id: 'draft', name: 'Drafts', count: announcements.filter(a => a.status === 'draft').length },
    { id: 'scheduled', name: 'Scheduled', count: announcements.filter(a => a.scheduledFor).length },
    { id: 'urgent', name: 'Urgent', count: announcements.filter(a => a.isUrgent).length },
    { id: 'pinned', name: 'Pinned', count: announcements.filter(a => a.isPinned).length }
  ];

  const filteredAnnouncements = announcements.filter(announcement => {
    const matchesFilter = selectedFilter === 'all' || 
                         (selectedFilter === 'published' && announcement.status === 'published') ||
                         (selectedFilter === 'draft' && announcement.status === 'draft') ||
                         (selectedFilter === 'scheduled' && announcement.scheduledFor) ||
                         (selectedFilter === 'urgent' && announcement.isUrgent) ||
                         (selectedFilter === 'pinned' && announcement.isPinned);
    
    const matchesSearch = announcement.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          announcement.content.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          announcement.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          announcement.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    
    return matchesFilter && matchesSearch;
  });

  const stats = [
    {
      name: 'Total Announcements',
      value: announcements.length,
      icon: SpeakerWaveIcon,
      color: 'bg-blue-500'
    },
    {
      name: 'Published This Week',
      value: announcements.filter(a => {
        if (!a.publishedAt) return false;
        const weekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
        return new Date(a.publishedAt) > weekAgo;
      }).length,
      icon: CalendarIcon,
      color: 'bg-green-500'
    },
    {
      name: 'Average Reach',
      value: Math.round(announcements.reduce((sum, a) => sum + a.actualReach, 0) / announcements.length),
      icon: UserGroupIcon,
      color: 'bg-purple-500'
    },
    {
      name: 'Read Rate',
      value: `${Math.round(announcements.reduce((sum, a) => sum + a.readPercentage, 0) / announcements.length)}%`,
      icon: EyeIcon,
      color: 'bg-orange-500'
    }
  ];

  const getPriorityIcon = (priority) => {
    switch (priority) {
      case 'high':
        return <ExclamationTriangleIcon className="h-4 w-4 text-red-500" />;
      case 'medium':
        return <InformationCircleIcon className="h-4 w-4 text-yellow-500" />;
      case 'low':
        return <CheckCircleIcon className="h-4 w-4 text-green-500" />;
      default:
        return null;
    }
  };

  const getPriorityBadge = (priority) => {
    switch (priority) {
      case 'high':
        return <span className="badge-error">High Priority</span>;
      case 'medium':
        return <span className="badge-warning">Medium Priority</span>;
      case 'low':
        return <span className="badge-success">Low Priority</span>;
      default:
        return <span className="badge-secondary">{priority}</span>;
    }
  };

  const getStatusBadge = (announcement) => {
    if (announcement.scheduledFor && new Date(announcement.scheduledFor) > new Date()) {
      return <span className="badge-info">Scheduled</span>;
    }
    if (announcement.status === 'published') {
      return <span className="badge-success">Published</span>;
    }
    if (announcement.status === 'draft') {
      return <span className="badge-secondary">Draft</span>;
    }
    return <span className="badge-secondary">{announcement.status}</span>;
  };

  const getAudienceBadge = (audience, targetBatch) => {
    switch (audience) {
      case 'all-students':
        return <span className="badge-primary">All Students</span>;
      case 'specific-batch':
        return <span className="badge-info">{targetBatch}</span>;
      case 'individual-students':
        return <span className="badge-warning">Selected Students</span>;
      default:
        return <span className="badge-secondary">{audience}</span>;
    }
  };

  const handleCreateAnnouncement = () => {
    // Simulate creating announcement
    console.log('Creating announcement...');
    setShowCreateModal(false);
  };

  return (
    <div className="space-y-8 lecturer-theme">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold gradient-text-green tracking-tight">Announcements</h1>
          <p className="mt-1 text-sm text-secondary-600/90">Create and manage announcements for your students</p>
        </div>
        <button
          onClick={() => setShowCreateModal(true)}
          className="inline-flex items-center px-5 py-2 rounded-xl bg-emerald-500/90 hover:bg-emerald-500 text-white font-medium shadow-lg shadow-emerald-700/30 backdrop-blur focus:outline-none focus:ring-2 focus:ring-emerald-400/60 transition"
        >
          <PlusIcon className="h-4 w-4 mr-2" />
          New Announcement
        </button>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <div key={stat.name} className="glass-tile p-4">
            <div className="flex items-center">
              <div className="p-2 rounded-xl bg-emerald-500/15 border border-emerald-400/30 backdrop-blur">
                <stat.icon className="h-6 w-6 text-emerald-500" />
              </div>
              <div className="ml-4">
                <p className="text-xs font-semibold uppercase tracking-wide text-emerald-600/70">{stat.name}</p>
                <p className="text-2xl font-semibold text-secondary-900 drop-shadow-sm">{stat.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters and Search */}
      <div className="glass-surface p-4 rounded-2xl border border-emerald-400/20 flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-emerald-500/60" />
            <input
              type="text"
              placeholder="Search announcements..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-11 forum-input-emerald"
            />
          </div>
        </div>
        <div className="flex space-x-2 overflow-x-auto pb-1">
          {filters.map((filter) => (
            <button
              key={filter.id}
              onClick={() => setSelectedFilter(filter.id)}
              className={`whitespace-nowrap px-4 py-2 rounded-xl text-sm font-medium transition border backdrop-blur ${
                selectedFilter === filter.id
                  ? 'bg-emerald-500/25 text-emerald-700 border-emerald-500/40 shadow-inner'
                  : 'bg-white/20 hover:bg-white/35 text-secondary-600 border-transparent'
              }`}
            >
              {filter.name} ({filter.count})
            </button>
          ))}
        </div>
      </div>

      {/* Announcements List */}
      <div className="space-y-5">
        {filteredAnnouncements.map((announcement) => (
          <div key={announcement.id} className="glass-surface rounded-2xl border border-emerald-400/25 hover:border-emerald-400/40 transition shadow-sm hover:shadow-lg group overflow-hidden">
            <div className="p-6 relative">
              <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition pointer-events-none bg-gradient-to-br from-emerald-500/5 to-transparent" />
              {/* Header */}
              <div className="flex items-start justify-between mb-4">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center space-x-2 mb-2">
                    {getPriorityIcon(announcement.priority)}
                    {announcement.isPinned && (
                      <BellIcon className="h-4 w-4 text-emerald-500" />
                    )}
                    <h3 className="text-lg font-semibold text-secondary-900 truncate tracking-tight group-hover:text-emerald-600 transition">
                      {announcement.title}
                    </h3>
                  </div>
                  <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[13px] text-secondary-600/90">
                    <span>{announcement.subject}</span>
                    <span>•</span>
                    <span>{announcement.createdAt.toLocaleDateString()}</span>
                    {announcement.lastEdited && (
                      <>
                        <span>•</span>
                        <span>Edited {announcement.lastEdited.toLocaleDateString()}</span>
                      </>
                    )}
                  </div>
                </div>
                <div className="flex items-center space-x-2 ml-4">
                  <button className="p-2 text-secondary-400 hover:text-emerald-600 rounded transition">
                    <EyeIcon className="h-4 w-4" />
                  </button>
                  <button className="p-2 text-secondary-400 hover:text-emerald-600 rounded transition">
                    <PencilIcon className="h-4 w-4" />
                  </button>
                  <button className="p-2 text-secondary-400 hover:text-red-600 rounded transition">
                    <TrashIcon className="h-4 w-4" />
                  </button>
                </div>
              </div>

              {/* Content Preview */}
              <p className="text-secondary-700/90 mb-4 line-clamp-2 leading-relaxed">
                {announcement.content}
              </p>

              {/* Badges */}
              <div className="flex flex-wrap items-center gap-2 mb-4">
                {getStatusBadge(announcement)}
                {getPriorityBadge(announcement.priority)}
                {getAudienceBadge(announcement.audience, announcement.targetBatch)}
                {announcement.hasAttachment && (
                  <span className="px-2 py-1 rounded-full bg-emerald-500/15 text-emerald-600 text-[11px] font-medium border border-emerald-400/30 inline-flex items-center gap-1">
                    {announcement.attachmentType === 'document' ? (
                      <DocumentTextIcon className="h-3 w-3 mr-1" />
                    ) : (
                      <PhotoIcon className="h-3 w-3 mr-1" />
                    )}
                    Attachment
                  </span>
                )}
                {announcement.expiresAt && new Date(announcement.expiresAt) < new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) && (
                  <span className="px-2 py-1 rounded-full bg-amber-500/20 text-amber-700 text-[11px] font-semibold tracking-wide">Expires Soon</span>
                )}
              </div>

              {/* Tags */}
              <div className="flex flex-wrap gap-1.5 mb-4">
                {announcement.tags.map(tag => (
                  <span key={tag} className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 text-[10px] font-medium border border-emerald-400/20 uppercase tracking-wide">
                    #{tag}
                  </span>
                ))}
              </div>

              {/* Stats */}
              <div className="flex items-center justify-between pt-4 border-t border-emerald-500/20">
                <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[13px] text-secondary-600/90">
                  <div className="flex items-center gap-1">
                    <EyeIcon className="h-4 w-4 text-emerald-500" />
                    <span>{announcement.views} views</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <UserGroupIcon className="h-4 w-4 text-emerald-500" />
                    <span>{announcement.actualReach} reached</span>
                  </div>
                  <div className="flex items-center gap-1">
                    <CheckCircleIcon className="h-4 w-4 text-emerald-500" />
                    <span>{announcement.readPercentage}% read</span>
                  </div>
                  {announcement.replies > 0 && (
                    <div className="flex items-center gap-1">
                      <span>{announcement.replies} replies</span>
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-3">
                  <button className="text-emerald-600 hover:text-emerald-700 text-sm font-medium transition">View Details</button>
                  <button className="text-secondary-600 hover:text-emerald-600 text-sm font-medium transition">Share</button>
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Create Announcement Modal */}
      {showCreateModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="relative w-full max-w-lg max-h-[90vh] overflow-y-auto rounded-2xl bg-neutral-50 shadow-2xl border border-neutral-200 custom-scrollbar p-0">
            <div className="flex items-center justify-between px-6 pt-6 pb-2 border-b border-neutral-200">
              <h2 className="mx-auto text-2xl font-bold text-neutral-800 tracking-tight text-center w-full">New Announcement</h2>
              <button
                type="button"
                onClick={() => setShowCreateModal(false)}
                className="absolute right-6 top-6 p-2 rounded-full hover:bg-neutral-200 focus:outline-none focus:ring-2 focus:ring-emerald-400/60 transition"
                aria-label="Close"
              >
                <XMarkIcon className="h-5 w-5 text-neutral-500" />
              </button>
            </div>
            <form className="space-y-6 px-6 py-6">
              {/* Basic Info */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1 flex items-center">
                    Type
                    <span className="ml-1 text-red-500">*</span>
                  </label>
                  <select
                    value={announcementType}
                    onChange={(e) => setAnnouncementType(e.target.value)}
                    className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-base text-neutral-800 focus:outline-none focus:ring-2 focus:ring-emerald-400/40 focus:border-emerald-400 transition"
                    required
                  >
                    <option value="general">General</option>
                    <option value="urgent">Urgent</option>
                    <option value="assignment">Assignment</option>
                    <option value="exam">Exam</option>
                    <option value="class-change">Class Change</option>
                    <option value="deadline">Deadline</option>
                    <option value="resource">Resource</option>
                    <option value="event">Event</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1 flex items-center">
                    Subject
                    <span className="ml-1 text-red-500">*</span>
                  </label>
                  <select className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-base text-neutral-800 focus:outline-none focus:ring-2 focus:ring-emerald-400/40 focus:border-emerald-400 transition" required>
                    <option value="">Select Subject</option>
                    {user?.subjects?.map(subject => (
                      <option key={subject} value={subject}>{subject}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1 flex items-center">
                  Title
                  <span className="ml-1 text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="Enter announcement title..."
                  className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-base text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/40 focus:border-emerald-400 transition"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1 flex items-center">
                  Content
                  <span className="ml-1 text-red-500">*</span>
                </label>
                <textarea
                  rows={6}
                  placeholder="Write your announcement content..."
                  className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-base text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/40 focus:border-emerald-400 transition"
                  required
                />
              </div>

              {/* Audience */}
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1 flex items-center">
                  Audience
                  <span className="ml-1 text-red-500">*</span>
                </label>
                <select
                  value={selectedAudience}
                  onChange={(e) => setSelectedAudience(e.target.value)}
                  className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-base text-neutral-800 focus:outline-none focus:ring-2 focus:ring-emerald-400/40 focus:border-emerald-400 transition"
                  required
                >
                  <option value="all-students">All Students</option>
                  <option value="specific-batch">Specific Batch</option>
                  <option value="individual-students">Selected Students</option>
                </select>
              </div>

              {selectedAudience === 'specific-batch' && (
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1 flex items-center">
                    Select Batch
                    <span className="ml-1 text-red-500">*</span>
                  </label>
                  <select className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-base text-neutral-800 focus:outline-none focus:ring-2 focus:ring-emerald-400/40 focus:border-emerald-400 transition" required>
                    <option value="batch-2023-a">Batch 2023-A</option>
                    <option value="batch-2023-b">Batch 2023-B</option>
                    <option value="batch-2024-a">Batch 2024-A</option>
                    <option value="batch-2024-b">Batch 2024-B</option>
                  </select>
                </div>
              )}

              {/* Options */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1 flex items-center">
                    Priority
                    <span className="ml-1 text-red-500">*</span>
                  </label>
                  <select className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-base text-neutral-800 focus:outline-none focus:ring-2 focus:ring-emerald-400/40 focus:border-emerald-400 transition" required>
                    <option value="low">Low Priority</option>
                    <option value="medium">Medium Priority</option>
                    <option value="high">High Priority</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1 flex items-center">
                    Expiration Date
                    <span className="ml-1 text-neutral-400 text-xs font-normal">(Optional)</span>
                  </label>
                  <input
                    type="date"
                    className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-base text-neutral-800 focus:outline-none focus:ring-2 focus:ring-emerald-400/40 focus:border-emerald-400 transition"
                    min={new Date().toISOString().split('T')[0]}
                  />
                </div>
              </div>

              {/* Advanced Options */}
              <div className="space-y-4">
                <div className="flex items-center gap-3 p-3 rounded-xl bg-white/40 border border-neutral-200 backdrop-blur">
                  <input type="checkbox" id="pin-announcement" className="rounded border-neutral-300 text-emerald-600 focus:ring-emerald-500" />
                  <label htmlFor="pin-announcement" className="text-sm text-neutral-700">Pin this announcement</label>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-xl bg-white/40 border border-neutral-200 backdrop-blur">
                  <input type="checkbox" id="send-notification" className="rounded border-neutral-300 text-emerald-600 focus:ring-emerald-500" defaultChecked />
                  <label htmlFor="send-notification" className="text-sm text-neutral-700">Send push notification</label>
                </div>
                <div className="flex items-center gap-3 p-3 rounded-xl bg-white/40 border border-neutral-200 backdrop-blur">
                  <input type="checkbox" id="schedule-announcement" checked={isScheduled} onChange={(e) => setIsScheduled(e.target.checked)} className="rounded border-neutral-300 text-emerald-600 focus:ring-emerald-500" />
                  <label htmlFor="schedule-announcement" className="text-sm text-neutral-700">Schedule for later</label>
                </div>
                {isScheduled && (
                  <div className="ml-6 grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-1 flex items-center">Date</label>
                      <input type="date" className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-base text-neutral-800 focus:outline-none focus:ring-2 focus:ring-emerald-400/40 focus:border-emerald-400 transition" min={new Date().toISOString().split('T')[0]} />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-neutral-700 mb-1 flex items-center">Time</label>
                      <input type="time" className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-base text-neutral-800 focus:outline-none focus:ring-2 focus:ring-emerald-400/40 focus:border-emerald-400 transition" />
                    </div>
                  </div>
                )}
              </div>

              {/* Attachment */}
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1 flex items-center">
                  Attachment <span className="ml-1 text-neutral-400 text-xs font-normal">(Optional)</span>
                </label>
                <div className="border-2 border-dashed border-emerald-400/60 rounded-xl p-6 text-center bg-white/30 hover:bg-white/40 transition backdrop-blur cursor-pointer w-full">
                  <DocumentTextIcon className="h-8 w-8 text-emerald-500 mx-auto mb-3" />
                  <p className="text-sm text-emerald-800 font-medium mb-1">Click to upload or drag and drop</p>
                  <p className="text-xs text-emerald-700/80 tracking-wide">PDF, DOC, PPT, Images (max. 10MB)</p>
                </div>
              </div>

              {/* Tags */}
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1 flex items-center">
                  Tags (comma-separated)
                  <span className="ml-1 text-neutral-400 text-xs font-normal">(Optional)</span>
                </label>
                <input type="text" placeholder="important, deadline, assignment..." className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-base text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/40 focus:border-emerald-400 transition" />
              </div>
              <div className="flex justify-end gap-3 mt-10 border-t border-neutral-200 pt-6">
                <button type="button" onClick={() => setShowCreateModal(false)} className="px-5 py-2 rounded-lg bg-neutral-200 hover:bg-neutral-300 text-neutral-800 text-base font-medium border border-neutral-300 transition focus:outline-none focus:ring-2 focus:ring-emerald-400/60" >Cancel</button>
                <button type="button" onClick={handleCreateAnnouncement} className="px-5 py-2 rounded-lg bg-neutral-200 hover:bg-neutral-300 text-neutral-800 text-base font-medium border border-neutral-300 transition focus:outline-none focus:ring-2 focus:ring-emerald-400/60">Save as Draft</button>
                <button type="submit" onClick={handleCreateAnnouncement} className="inline-flex items-center px-5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-base font-semibold shadow focus:outline-none focus:ring-2 focus:ring-emerald-400/60 transition">
                  <PaperAirplaneIcon className="h-4 w-4 mr-2" />
                  {isScheduled ? 'Schedule' : 'Publish'} Announcement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default LecturerAnnouncements;
