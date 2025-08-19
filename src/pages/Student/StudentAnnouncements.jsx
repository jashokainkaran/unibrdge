import React, { useState } from 'react';
import { 
  SpeakerWaveIcon,
  MagnifyingGlassIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import { mockAnnouncements } from '../../data/mockData';

const StudentAnnouncements = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedPriority, setSelectedPriority] = useState('all');

  const priorities = ['all', 'high', 'medium', 'low'];

  const filteredAnnouncements = mockAnnouncements.filter(announcement => {
    const matchesSearch = announcement.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         announcement.content.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesPriority = selectedPriority === 'all' || announcement.priority === selectedPriority;
    return matchesSearch && matchesPriority;
  });

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-700 border-red-200';
      case 'medium':
        return 'bg-yellow-100 text-yellow-700 border-yellow-200';
      case 'low':
        return 'bg-green-100 text-green-700 border-green-200';
      default:
        return 'bg-secondary-100 text-secondary-700 border-secondary-200';
    }
  };

  const getPriorityIcon = (priority) => {
    if (priority === 'high') {
      return <ExclamationTriangleIcon className="h-5 w-5 text-red-500" />;
    }
    return <SpeakerWaveIcon className="h-5 w-5 text-primary-500" />;
  };

  return (
    <div className="space-y-6">
      <div className="glass-surface p-5 md:p-6 rounded-2xl">
        <h1 className="text-2xl font-bold gradient-text tracking-tight">Announcements</h1>
        <p className="text-slate-600 mt-1 text-sm">Stay updated with the latest news and announcements</p>
      </div>

      {/* Filters */}
      <div className="glass-surface p-5 rounded-2xl">
        <div className="flex flex-col md:flex-row gap-4">
          <div className="flex-1 relative">
            <MagnifyingGlassIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search announcements..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-2.5 rounded-xl bg-white/70 backdrop-blur-xl border border-slate-200/60 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 text-sm shadow-inner"
            />
          </div>
          <select
            value={selectedPriority}
            onChange={(e) => setSelectedPriority(e.target.value)}
            className="md:w-48 px-3 py-2.5 rounded-xl bg-white/70 backdrop-blur-xl border border-slate-200/60 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 text-sm shadow-inner"
          >
            {priorities.map(priority => (
              <option key={priority} value={priority}>
                {priority === 'all' ? 'All Priorities' : priority.charAt(0).toUpperCase() + priority.slice(1)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Announcements List */}
      <div className="space-y-4">
        {filteredAnnouncements.map((announcement) => (
          <div key={announcement.id} className="relative rounded-2xl p-5 md:p-6 bg-white/55 backdrop-blur-xl border border-white/50 shadow-[0_4px_24px_-6px_rgba(0,0,0,0.25)] hover:shadow-[0_8px_32px_-6px_rgba(0,0,0,0.35)] transition-all">
            <div className="flex items-start gap-4">
              <div className="flex-shrink-0 mt-1">
                {getPriorityIcon(announcement.priority)}
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center justify-between gap-3 mb-3">
                  <h3 className="font-semibold text-slate-800 leading-snug">{announcement.title}</h3>
                  <div className="flex items-center gap-2">
                    <span className={`px-2 py-1 text-[11px] font-medium rounded-full ring-1 ring-inset bg-white/40 backdrop-blur-md ${getPriorityColor(announcement.priority)}`}>
                      {announcement.priority}
                    </span>
                    <span className="text-xs font-medium text-slate-500 tracking-wide">{announcement.date}</span>
                  </div>
                </div>
                <p className="text-slate-700/90 text-sm leading-relaxed mb-4 line-clamp-4">{announcement.content}</p>
                <div className="flex items-center justify-between gap-4">
                  <div className="flex flex-wrap items-center gap-x-6 gap-y-2 text-[11px] font-medium text-slate-500">
                    <span className="inline-flex items-center">By: {announcement.author}</span>
                    <span>Type: {announcement.type}</span>
                    {announcement.subject && (<span>Subject: {announcement.subject}</span>)}
                  </div>
                  {announcement.targetBatch !== 'all' && (
                    <span className="px-2 py-1 text-[11px] font-medium rounded-full bg-blue-500/15 text-blue-700 ring-1 ring-blue-500/30">
                      {announcement.targetBatch}
                    </span>
                  )}
                </div>
              </div>
            </div>
          </div>
        ))}
      </div>

      {filteredAnnouncements.length === 0 && (
        <div className="glass-surface rounded-2xl p-12 text-center">
          <SpeakerWaveIcon className="h-12 w-12 text-slate-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-800 mb-2">No announcements found</h3>
          <p className="text-slate-600 text-sm">
            {searchTerm || selectedPriority !== 'all' 
              ? 'Try adjusting your search or filters.'
              : 'No announcements available at the moment.'
            }
          </p>
        </div>
      )}
    </div>
  );
};

export default StudentAnnouncements;
