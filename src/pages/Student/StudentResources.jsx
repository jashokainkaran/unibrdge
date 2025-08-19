import React, { useState } from 'react';
import { 
  DocumentArrowDownIcon,
  MagnifyingGlassIcon,
  PlusIcon,
  ArrowDownTrayIcon
} from '@heroicons/react/24/outline';
import { mockResources } from '../../data/mockData';

const StudentResources = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedSubject, setSelectedSubject] = useState('all');
  const [selectedType, setSelectedType] = useState('all');

  const subjects = ['all', 'Database Systems', 'Web Development', 'Software Engineering'];
  const types = ['all', 'slides', 'notes', 'exercises', 'recordings'];

  const filteredResources = mockResources.filter(resource => {
    const matchesSearch = resource.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesSubject = selectedSubject === 'all' || resource.subject === selectedSubject;
    const matchesType = selectedType === 'all' || resource.type === selectedType;
    return matchesSearch && matchesSubject && matchesType;
  });

  const getFileIcon = (fileType) => {
    switch (fileType) {
      case 'pdf':
        return '📄';
      case 'pptx':
        return '📊';
      case 'docx':
        return '📝';
      case 'mp4':
        return '🎥';
      default:
        return '📎';
    }
  };

  return (
    <div className="space-y-6">
      <div className="glass-surface p-5 md:p-6 rounded-2xl flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold gradient-text tracking-tight">Resource Center</h1>
          <p className="text-slate-600 mt-1 text-sm">Access lecture materials, notes, and assignments</p>
        </div>
        <button className="relative mt-4 md:mt-0 flex items-center gap-2 px-6 py-3 rounded-full font-semibold text-white bg-gradient-to-br from-blue-600 via-blue-500 to-indigo-600 shadow-[0_6px_18px_-4px_rgba(37,99,235,0.65),0_2px_4px_-1px_rgba(0,0,0,0.4)] hover:shadow-[0_10px_28px_-4px_rgba(37,99,235,0.75),0_4px_8px_-2px_rgba(0,0,0,0.45)] active:translate-y-[2px] transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-400/60 focus:ring-offset-2 focus:ring-offset-blue-100 overflow-hidden">
          <span className="absolute inset-0 rounded-full bg-[linear-gradient(140deg,rgba(255,255,255,0.55),rgba(255,255,255,0)_45%)] mix-blend-soft-light opacity-70 pointer-events-none" />
          <PlusIcon className="h-5 w-5" />
          <span className="relative">Upload Resource</span>
        </button>
      </div>

      {/* Filters */}
      <div className="glass-surface p-5 rounded-2xl">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
            <input
              type="text"
              placeholder="Search resources..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              className="w-full pl-12 pr-4 py-2.5 rounded-xl bg-white/70 backdrop-blur-xl border border-slate-200/60 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 text-sm shadow-inner"
            />
          </div>
          <select
            value={selectedSubject}
            onChange={(e) => setSelectedSubject(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-white/70 backdrop-blur-xl border border-slate-200/60 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 text-sm shadow-inner"
          >
            {subjects.map(subject => (
              <option key={subject} value={subject}>
                {subject === 'all' ? 'All Subjects' : subject}
              </option>
            ))}
          </select>
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="w-full px-3 py-2.5 rounded-xl bg-white/70 backdrop-blur-xl border border-slate-200/60 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 text-sm shadow-inner"
          >
            {types.map(type => (
              <option key={type} value={type}>
                {type === 'all' ? 'All Types' : type.charAt(0).toUpperCase() + type.slice(1)}
              </option>
            ))}
          </select>
        </div>
      </div>

      {/* Resources Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredResources.map((resource) => (
          <div key={resource.id} className="relative rounded-2xl p-5 bg-white/55 backdrop-blur-xl border border-white/50 shadow-[0_4px_18px_-6px_rgba(0,0,0,0.25)] hover:shadow-[0_8px_28px_-6px_rgba(0,0,0,0.35)] transition-all flex flex-col">
            <div className="flex items-start justify-between mb-4">
              <div className="text-3xl leading-none select-none">{getFileIcon(resource.fileType)}</div>
              <span className={`px-2 py-1 text-[11px] font-medium rounded-full ring-1 ring-inset bg-white/40 backdrop-blur-md ${
                resource.type === 'slides' ? 'text-blue-700 ring-blue-500/30' :
                resource.type === 'notes' ? 'text-green-700 ring-green-500/30' :
                resource.type === 'exercises' ? 'text-amber-700 ring-amber-500/30' :
                'text-purple-700 ring-purple-500/30'
              }`}>{resource.type}</span>
            </div>
            <h3 className="font-semibold text-slate-800 mb-2 leading-snug line-clamp-2 min-h-[40px]">{resource.title}</h3>
            <div className="grid grid-cols-2 gap-x-6 gap-y-1 text-[11px] tracking-wide text-slate-600 mb-4">
              <p><span className="font-semibold text-slate-500">Subject:</span> {resource.subject}</p>
              <p><span className="font-semibold text-slate-500">Uploaded:</span> {resource.uploadedBy}</p>
              <p><span className="font-semibold text-slate-500">Date:</span> {resource.uploadDate}</p>
              <p><span className="font-semibold text-slate-500">Size:</span> {resource.fileSize}</p>
              <p><span className="font-semibold text-slate-500">Downloads:</span> {resource.downloadCount}</p>
            </div>
            <div className="flex flex-wrap gap-2 mb-5 h-10 overflow-hidden items-start content-start">
              {resource.tags.slice(0,3).map(tag => (
                <span key={tag} className="resource-tag">{tag}</span>
              ))}
              {resource.tags.length > 3 && (
                <span className="resource-tag">+{resource.tags.length - 3}</span>
              )}
            </div>
            <button className="relative flex items-center justify-center gap-2 w-full mt-auto px-5 py-2.5 rounded-xl font-semibold text-white bg-gradient-to-br from-blue-600 via-blue-500 to-indigo-600 shadow-[0_4px_14px_-4px_rgba(37,99,235,0.6),0_2px_4px_-1px_rgba(0,0,0,0.35)] hover:shadow-[0_8px_22px_-4px_rgba(37,99,235,0.7),0_4px_8px_-2px_rgba(0,0,0,0.4)] active:translate-y-[2px] transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-400/60 focus:ring-offset-2 focus:ring-offset-blue-100 overflow-hidden">
              <span className="absolute inset-0 bg-[linear-gradient(140deg,rgba(255,255,255,0.55),rgba(255,255,255,0)_45%)] mix-blend-soft-light pointer-events-none" />
              <ArrowDownTrayIcon className="h-4 w-4" />
              <span className="relative text-sm">Download</span>
            </button>
          </div>
        ))}
      </div>

      {filteredResources.length === 0 && (
        <div className="glass-surface rounded-2xl p-12 text-center">
          <DocumentArrowDownIcon className="h-12 w-12 text-slate-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-800 mb-2">No resources found</h3>
          <p className="text-slate-600 text-sm">Try adjusting your search or filters.</p>
        </div>
      )}
    </div>
  );
};

export default StudentResources;
