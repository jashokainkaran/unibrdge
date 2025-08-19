import React, { useState } from 'react';
import { 
  DocumentArrowDownIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  FolderIcon,
  DocumentTextIcon,
  PhotoIcon,
  VideoCameraIcon,
  ArrowDownTrayIcon,
  EyeIcon,
  TrashIcon,
  PencilIcon,
  ShareIcon,
  CloudArrowUpIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '../../contexts/AuthContext';

const LecturerResources = () => {
  const { user } = useAuth();
  const [selectedCategory, setSelectedCategory] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [isUploading, setIsUploading] = useState(false);

  // Generate resources
  const generateResources = () => {
    const resourceTypes = [
      'Lecture Notes', 'Assignment Template', 'Lab Manual', 'Reference Paper',
      'Video Tutorial', 'Code Example', 'Presentation Slides', 'Study Guide',
      'Practice Problems', 'Solution Keys', 'Reading Material', 'Project Template'
    ];

    const subjects = user?.subjects || ['Computer Science 101', 'Data Structures', 'Algorithms'];

    const fileExtensions = {
      'Lecture Notes': 'pdf',
      'Assignment Template': 'docx',
      'Lab Manual': 'pdf',
      'Reference Paper': 'pdf',
      'Video Tutorial': 'mp4',
      'Code Example': 'zip',
      'Presentation Slides': 'pptx',
      'Study Guide': 'pdf',
      'Practice Problems': 'pdf',
      'Solution Keys': 'pdf',
      'Reading Material': 'pdf',
      'Project Template': 'zip'
    };

    return resourceTypes.map((type, index) => ({
      id: index + 1,
      name: `${type} - ${subjects[index % subjects.length]}`,
      description: `Comprehensive ${type.toLowerCase()} for ${subjects[index % subjects.length]} covering key concepts and practical applications.`,
      type: type,
      category: ['lecture', 'assignment', 'lab', 'reference', 'media'][Math.floor(Math.random() * 5)],
      subject: subjects[index % subjects.length],
      fileExtension: fileExtensions[type] || 'pdf',
      fileSize: `${Math.floor(Math.random() * 50) + 1} MB`,
      uploadDate: new Date(Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000).toLocaleDateString(),
      downloads: Math.floor(Math.random() * 500) + 10,
      isPublic: Math.random() > 0.3,
      isShared: Math.random() > 0.5,
      tags: ['fundamental', 'advanced', 'practical', 'theory', 'examples'].slice(0, Math.floor(Math.random() * 3) + 1),
      lastModified: `${Math.floor(Math.random() * 7) + 1} days ago`,
      createdBy: user?.name || 'Professor',
      version: `v${Math.floor(Math.random() * 5) + 1}.${Math.floor(Math.random() * 10)}`,
      accessLevel: ['public', 'students', 'specific-batch'][Math.floor(Math.random() * 3)],
      thumbnail: `https://images.unsplash.com/photo-${1551033292 + index}?w=300&h=200&fit=crop`,
      isFolder: Math.random() > 0.8,
      folderContents: Math.random() > 0.8 ? Math.floor(Math.random() * 10) + 1 : null
    }));
  };

  const [resources] = useState(generateResources());

  const categories = [
    { id: 'all', name: 'All Resources', count: resources.length },
    { id: 'lecture', name: 'Lectures', count: resources.filter(r => r.category === 'lecture').length },
    { id: 'assignment', name: 'Assignments', count: resources.filter(r => r.category === 'assignment').length },
    { id: 'lab', name: 'Labs', count: resources.filter(r => r.category === 'lab').length },
    { id: 'reference', name: 'References', count: resources.filter(r => r.category === 'reference').length },
    { id: 'media', name: 'Media', count: resources.filter(r => r.category === 'media').length }
  ];

  const filteredResources = resources.filter(resource => {
    const matchesCategory = selectedCategory === 'all' || resource.category === selectedCategory;
    const matchesSearch = resource.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          resource.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          resource.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          resource.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  const stats = [
    {
      name: 'Total Resources',
      value: resources.length,
      icon: DocumentArrowDownIcon,
      color: 'bg-blue-500'
    },
    {
      name: 'Downloads This Month',
      value: resources.reduce((sum, r) => sum + r.downloads, 0),
      icon: ArrowDownTrayIcon,
      color: 'bg-green-500'
    },
    {
      name: 'Public Resources',
      value: resources.filter(r => r.isPublic).length,
      icon: ShareIcon,
      color: 'bg-purple-500'
    },
    {
      name: 'Storage Used',
      value: '2.4 GB',
      icon: CloudArrowUpIcon,
      color: 'bg-orange-500'
    }
  ];

  const getFileIcon = (extension, isFolder) => {
    if (isFolder) return FolderIcon;
    
    switch (extension?.toLowerCase()) {
      case 'pdf':
      case 'doc':
      case 'docx':
        return DocumentTextIcon;
      case 'jpg':
      case 'jpeg':
      case 'png':
      case 'gif':
        return PhotoIcon;
      case 'mp4':
      case 'avi':
      case 'mov':
        return VideoCameraIcon;
      default:
        return DocumentTextIcon;
    }
  };

  const getAccessBadge = (accessLevel) => {
    switch (accessLevel) {
      case 'public':
        return <span className="badge-success">Public</span>;
      case 'students':
        return <span className="badge-info">Students Only</span>;
      case 'specific-batch':
        return <span className="badge-warning">Specific Batch</span>;
      default:
        return <span className="badge-secondary">{accessLevel}</span>;
    }
  };

  const handleUpload = () => {
    setIsUploading(true);
    setUploadProgress(0);
    
    // Simulate upload progress
    const interval = setInterval(() => {
      setUploadProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsUploading(false);
          setShowUploadModal(false);
          setUploadProgress(0);
          return 100;
        }
        return prev + 10;
      });
    }, 200);
  };

  return (
    <div className="space-y-8 lecturer-theme">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold gradient-text-green tracking-tight">Resource Center</h1>
          <p className="mt-1 text-sm text-secondary-600/90">Upload and manage learning materials for your students</p>
        </div>
        <button
          onClick={() => setShowUploadModal(true)}
          className="inline-flex items-center px-5 py-2 rounded-xl bg-emerald-500/90 hover:bg-emerald-500 text-white font-medium shadow-lg shadow-emerald-700/30 backdrop-blur focus:outline-none focus:ring-2 focus:ring-emerald-400/60 transition"
        >
          <PlusIcon className="h-4 w-4 mr-2" />
          Upload Resource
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
              placeholder="Search resources..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-11 forum-input-emerald"
            />
          </div>
        </div>
        <div className="flex space-x-2 overflow-x-auto pb-1">
          {categories.map((category) => (
            <button
              key={category.id}
              onClick={() => setSelectedCategory(category.id)}
              className={`whitespace-nowrap px-4 py-2 rounded-xl text-sm font-medium transition border backdrop-blur ${
                selectedCategory === category.id
                  ? 'bg-emerald-500/25 text-emerald-700 border-emerald-500/40 shadow-inner'
                  : 'bg-white/20 hover:bg-white/35 text-secondary-600 border-transparent'
              }`}
            >
              {category.name} ({category.count})
            </button>
          ))}
        </div>
      </div>

      {/* Resources Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
        {filteredResources.map((resource) => {
          const FileIcon = getFileIcon(resource.fileExtension, resource.isFolder);
          
          return (
            <div key={resource.id} className="glass-surface rounded-2xl border border-emerald-400/25 hover:border-emerald-400/40 transition shadow-sm hover:shadow-lg group overflow-hidden">
              <div className="p-4 relative">
                <div className="absolute inset-0 opacity-0 group-hover:opacity-100 transition pointer-events-none bg-gradient-to-br from-emerald-500/5 to-transparent" />
                {/* File Icon and Type */}
                <div className="flex items-center justify-between mb-3">
                  <div className="flex items-center space-x-2">
                    <FileIcon className={`h-8 w-8 ${
                      resource.isFolder ? 'text-amber-500' : 'text-emerald-500'
                    } drop-shadow`} />
                    <div>
                      <p className="text-[10px] text-secondary-500 uppercase font-semibold tracking-wide">
                        {resource.isFolder ? 'Folder' : resource.fileExtension?.toUpperCase()}
                      </p>
                      {resource.isFolder && resource.folderContents && (
                        <p className="text-[10px] text-secondary-400">
                          {resource.folderContents} items
                        </p>
                      )}
                    </div>
                  </div>
                  <div className="flex space-x-1">
                    <button className="p-1 text-secondary-400 hover:text-emerald-600 transition rounded">
                      <EyeIcon className="h-4 w-4" />
                    </button>
                    <button className="p-1 text-secondary-400 hover:text-emerald-600 transition rounded">
                      <PencilIcon className="h-4 w-4" />
                    </button>
                    <button className="p-1 text-secondary-400 hover:text-red-600 transition rounded">
                      <TrashIcon className="h-4 w-4" />
                    </button>
                  </div>
                </div>

                {/* Resource Info */}
                <div className="mb-3">
                  <h3 className="text-sm font-semibold text-secondary-900 mb-1 line-clamp-2 tracking-tight group-hover:text-emerald-600 transition">
                    {resource.name}
                  </h3>
                  <p className="text-xs text-secondary-600/80 line-clamp-2 leading-relaxed">
                    {resource.description}
                  </p>
                </div>

                {/* Subject and Access Level */}
                <div className="flex items-center justify-between mb-3">
                  <span className="px-2 py-1 rounded-lg bg-emerald-500/15 text-emerald-600 text-[11px] font-medium border border-emerald-400/30">{resource.subject}</span>
                  {getAccessBadge(resource.accessLevel)}
                </div>

                {/* Tags */}
                <div className="flex flex-wrap gap-1.5 mb-3">
                  {resource.tags.slice(0, 3).map(tag => (
                    <span key={tag} className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 text-[10px] font-medium border border-emerald-400/20 uppercase tracking-wide">
                      {tag}
                    </span>
                  ))}
                  {resource.tags.length > 3 && (
                    <span className="text-[10px] text-secondary-400">
                      +{resource.tags.length - 3}
                    </span>
                  )}
                </div>

                {/* File Details */}
                <div className="flex items-center justify-between text-[11px] text-secondary-500/80 mb-3">
                  <span>{resource.fileSize}</span>
                  <span>{resource.uploadDate}</span>
                </div>

                {/* Downloads and Actions */}
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1 text-[11px] text-secondary-500">
                    <ArrowDownTrayIcon className="h-3 w-3 text-emerald-500" />
                    <span>{resource.downloads} downloads</span>
                  </div>
                  <div className="flex gap-3">
                    <button className="text-emerald-600 hover:text-emerald-700 text-[11px] font-medium transition">Download</button>
                    <button className="text-secondary-500 hover:text-emerald-600 text-[11px] font-medium transition">Share</button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Upload Modal */}
      {showUploadModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="relative w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl bg-neutral-50 shadow-2xl border border-neutral-200 custom-scrollbar p-0">
            <div className="flex items-center justify-between px-6 pt-6 pb-2 border-b border-neutral-200">
              <h2 className="mx-auto text-2xl font-bold text-neutral-800 tracking-tight text-center w-full">Upload New Resource</h2>
              <button
                type="button"
                onClick={() => setShowUploadModal(false)}
                className="absolute right-6 top-6 p-2 rounded-full hover:bg-neutral-200 focus:outline-none focus:ring-2 focus:ring-emerald-400/60 transition"
                aria-label="Close"
              >
                <svg className="h-5 w-5 text-neutral-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            {isUploading ? (
              <div className="space-y-5 w-full flex flex-col items-center px-6 py-6">
                <div className="text-center">
                  <CloudArrowUpIcon className="h-12 w-12 text-emerald-500 mx-auto mb-3 drop-shadow" />
                  <p className="text-base text-emerald-700 font-semibold">Uploading...</p>
                </div>
                <div className="w-full h-3 rounded-full bg-white/20 backdrop-blur border border-emerald-400/30 overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-emerald-400 via-emerald-500 to-emerald-600 rounded-full transition-all duration-300"
                    style={{ width: `${uploadProgress}%` }}
                  />
                </div>
                <p className="text-center text-xs text-emerald-700 tracking-wide font-semibold">{uploadProgress}% complete</p>
              </div>
            ) : (
              <form className="space-y-6 px-6 py-6">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1 flex items-center">
                    File Upload
                    <span className="ml-1 text-red-500">*</span>
                  </label>
                  <div className="border-2 border-dashed border-emerald-400/60 rounded-xl p-6 text-center bg-white/30 hover:bg-white/40 transition backdrop-blur cursor-pointer w-full">
                    <CloudArrowUpIcon className="h-12 w-12 text-emerald-500 mx-auto mb-3" />
                    <p className="text-base text-emerald-800 font-semibold mb-1">Click to upload or drag and drop</p>
                    <p className="text-xs text-emerald-700/80 tracking-wide">PDF, DOC, PPT, ZIP, MP4 (max. 100MB)</p>
                    <input
                      type="file"
                      className="hidden"
                      multiple
                      accept=".pdf,.doc,.docx,.ppt,.pptx,.zip,.mp4,.jpg,.jpeg,.png"
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1 flex items-center">
                    Resource Name
                    <span className="ml-1 text-red-500">*</span>
                  </label>
                  <input type="text" placeholder="Enter resource name..." className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-base text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/40 focus:border-emerald-400 transition" required />
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1 flex items-center">
                    Description
                    <span className="ml-1 text-neutral-400 text-xs font-normal">(Optional)</span>
                  </label>
                  <textarea rows={3} placeholder="Describe the resource..." className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-base text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/40 focus:border-emerald-400 transition" />
                </div>
                <div className="grid grid-cols-2 gap-4">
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
                  <div>
                    <label className="block text-sm font-medium text-neutral-700 mb-1 flex items-center">
                      Category
                      <span className="ml-1 text-red-500">*</span>
                    </label>
                    <select className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-base text-neutral-800 focus:outline-none focus:ring-2 focus:ring-emerald-400/40 focus:border-emerald-400 transition" required>
                      <option value="lecture">Lecture</option>
                      <option value="assignment">Assignment</option>
                      <option value="lab">Lab</option>
                      <option value="reference">Reference</option>
                      <option value="media">Media</option>
                    </select>
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1 flex items-center">
                    Access Level
                    <span className="ml-1 text-red-500">*</span>
                  </label>
                  <select className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-base text-neutral-800 focus:outline-none focus:ring-2 focus:ring-emerald-400/40 focus:border-emerald-400 transition" required>
                    <option value="public">Public</option>
                    <option value="students">Students Only</option>
                    <option value="specific-batch">Specific Batch</option>
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1 flex items-center">
                    Tags (comma-separated)
                    <span className="ml-1 text-neutral-400 text-xs font-normal">(Optional)</span>
                  </label>
                  <input type="text" placeholder="fundamental, theory, examples..." className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-base text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/40 focus:border-emerald-400 transition" />
                </div>
                <div className="flex justify-end gap-3 mt-8 border-t border-neutral-200 pt-6">
                  <button
                    type="button"
                    onClick={() => setShowUploadModal(false)}
                    className="px-5 py-2 rounded-lg bg-neutral-200 hover:bg-neutral-300 text-neutral-800 text-base font-medium border border-neutral-300 transition focus:outline-none focus:ring-2 focus:ring-emerald-400/60"
                    disabled={isUploading}
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    onClick={handleUpload}
                    className="inline-flex items-center px-5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-base font-semibold shadow focus:outline-none focus:ring-2 focus:ring-emerald-400/60 transition"
                    disabled={isUploading}
                  >
                    {isUploading ? 'Uploading...' : 'Upload Resource'}
                  </button>
                </div>
              </form>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default LecturerResources;
