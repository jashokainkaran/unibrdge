import React, { useState } from 'react';
import { 
  PlusIcon,
  MagnifyingGlassIcon,
  TicketIcon,
  ClockIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline';
import { mockTickets } from '../../data/mockData';

const StudentTickets = () => {
  const [searchTerm, setSearchTerm] = useState('');
  const [statusFilter, setStatusFilter] = useState('all');
  const [showNewTicketModal, setShowNewTicketModal] = useState(false);
  const [newTicket, setNewTicket] = useState({
    title: '',
    description: '',
    subject: '',
    priority: 'medium',
    category: 'technical'
  });

  const statusOptions = [
    { value: 'all', label: 'All Tickets' },
    { value: 'open', label: 'Open' },
    { value: 'in-progress', label: 'In Progress' },
    { value: 'resolved', label: 'Resolved' }
  ];

  const priorityOptions = [
    { value: 'low', label: 'Low' },
    { value: 'medium', label: 'Medium' },
    { value: 'high', label: 'High' }
  ];

  const categoryOptions = [
    { value: 'technical', label: 'Technical Issue' },
    { value: 'academic', label: 'Academic Query' },
    { value: 'administrative', label: 'Administrative' },
    { value: 'other', label: 'Other' }
  ];

  const subjects = ['Database Systems', 'Web Development', 'Software Engineering'];

  const filteredTickets = mockTickets.filter(ticket => {
    const matchesSearch = ticket.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
                         ticket.description.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesStatus = statusFilter === 'all' || ticket.status === statusFilter;
    return matchesSearch && matchesStatus;
  });

  const getStatusIcon = (status) => {
    switch (status) {
      case 'open':
        return <ExclamationTriangleIcon className="h-5 w-5 text-red-500" />;
      case 'in-progress':
        return <ClockIcon className="h-5 w-5 text-yellow-500" />;
      case 'resolved':
        return <CheckCircleIcon className="h-5 w-5 text-green-500" />;
      default:
        return <TicketIcon className="h-5 w-5 text-secondary-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'open':
        return 'bg-red-100 text-red-700';
      case 'in-progress':
        return 'bg-yellow-100 text-yellow-700';
      case 'resolved':
        return 'bg-green-100 text-green-700';
      default:
        return 'bg-secondary-100 text-secondary-700';
    }
  };

  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return 'bg-red-100 text-red-700';
      case 'medium':
        return 'bg-yellow-100 text-yellow-700';
      case 'low':
        return 'bg-green-100 text-green-700';
      default:
        return 'bg-secondary-100 text-secondary-700';
    }
  };

  const handleCreateTicket = () => {
    if (!newTicket.title.trim() || !newTicket.description.trim()) return;

    // In a real app, this would be sent to the server
    console.log('Creating new ticket:', newTicket);
    setShowNewTicketModal(false);
    setNewTicket({
      title: '',
      description: '',
      subject: '',
      priority: 'medium',
      category: 'technical'
    });
  };

  return (
  <div className="space-y-6">
      {/* Header */}
      <div className="glass-surface p-5 md:p-6 rounded-2xl flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold gradient-text tracking-tight">Support Tickets</h1>
          <p className="text-slate-600 mt-1 text-sm">Track and manage your academic and technical support requests</p>
        </div>
        <button
          onClick={() => setShowNewTicketModal(true)}
          className="relative mt-4 md:mt-0 flex items-center gap-2 px-6 py-3 rounded-full font-semibold text-white bg-gradient-to-br from-blue-600 via-blue-500 to-indigo-600 shadow-[0_6px_18px_-4px_rgba(37,99,235,0.65),0_2px_4px_-1px_rgba(0,0,0,0.4)] hover:shadow-[0_10px_28px_-4px_rgba(37,99,235,0.75),0_4px_8px_-2px_rgba(0,0,0,0.45)] active:translate-y-[2px] transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-400/60 focus:ring-offset-2 focus:ring-offset-blue-100 group overflow-hidden"
        >
          <span className="absolute inset-0 rounded-full bg-[linear-gradient(140deg,rgba(255,255,255,0.55),rgba(255,255,255,0)_45%)] mix-blend-soft-light opacity-70 pointer-events-none" />
          <span className="absolute inset-0 rounded-full bg-gradient-to-tr from-white/25 to-transparent opacity-0 group-hover:opacity-40 transition-opacity" />
          <PlusIcon className="h-5 w-5 mr-2" />
          Create Ticket
        </button>
      </div>

      {/* Filters */}
  <div className="glass-surface p-5 md:p-6 rounded-2xl space-y-4">
        <div className="flex flex-col md:flex-row gap-4">
          {/* Search */}
          <div className="flex-1">
            <div className="relative">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-slate-400" />
              <input
                type="text"
                placeholder="Search tickets..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-2.5 rounded-xl bg-white/70 backdrop-blur-xl border border-slate-200/60 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 text-sm shadow-inner transition"
              />
            </div>
          </div>

          {/* Status Filter */}
          <div className="md:w-48">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl bg-white/70 backdrop-blur-xl border border-slate-200/60 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 text-sm shadow-inner"
            >
              {statusOptions.map(option => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Tickets List */}
      <div className="space-y-4">
        {filteredTickets.map((ticket) => (
          <div key={ticket.id} className="relative bg-white/55 backdrop-blur-xl border border-white/40 rounded-2xl p-5 md:p-6 shadow-[0_4px_24px_-6px_rgba(0,0,0,0.25)] hover:shadow-[0_8px_32px_-6px_rgba(0,0,0,0.30)] transition-all">
            <div className="flex items-start justify-between mb-4 gap-6">
              <div className="flex items-start gap-3">
                {getStatusIcon(ticket.status)}
                <div className="flex-1 min-w-0">
                  <h3 className="font-semibold text-slate-800 mb-1 leading-snug">{ticket.title}</h3>
                  <p className="text-slate-600 text-sm mb-3 line-clamp-3 leading-relaxed">{ticket.description}</p>
                  
                  <div className="flex flex-wrap gap-2 text-[11px] font-medium">
                    <span className={`px-2 py-1 rounded-full ring-1 ring-inset ${getStatusColor(ticket.status)} bg-white/40 backdrop-blur-md capitalize`}>{ticket.status.replace('-', ' ')}</span>
                    <span className={`px-2 py-1 rounded-full ring-1 ring-inset ${getPriorityColor(ticket.priority)} bg-white/40 backdrop-blur-md`}>{ticket.priority} priority</span>
                    <span className="px-2 py-1 rounded-full bg-gradient-to-r from-blue-500/15 to-indigo-500/15 text-blue-700/80 ring-1 ring-blue-500/25">{ticket.category}</span>
                  </div>
                </div>
              </div>
              
              <div className="text-right text-[11px] text-slate-500 space-y-1">
                <p className="font-semibold text-slate-600">#{ticket.id}</p>
                <p>Created: {ticket.createdDate}</p>
                <p>Updated: {ticket.lastUpdated}</p>
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3 pt-5 mt-2 border-t border-white/40 text-sm">
              <div className="flex flex-wrap gap-x-6 gap-y-2 text-slate-600">
                <span className="flex items-center gap-1"><span className="text-slate-500">Subject:</span> {ticket.subject}</span>
                <span className="flex items-center gap-1"><span className="text-slate-500">Assigned:</span> {ticket.assignedTo}</span>
                {ticket.responses.length > 0 && (<span>{ticket.responses.length} response{ticket.responses.length > 1 ? 's' : ''}</span>)}
              </div>
              <button className="text-blue-600 hover:text-blue-700 text-sm font-semibold tracking-wide">
                View Details
              </button>
            </div>

            {/* Recent Response */}
            {ticket.responses.length > 0 && (
              <div className="mt-4 pt-4 border-t border-white/40">
                <div className="rounded-xl p-4 bg-white/55 backdrop-blur-lg border border-white/50 shadow-sm">
                  <div className="flex items-center justify-between mb-2 gap-4">
                    <span className="font-medium text-slate-700 text-sm truncate">{ticket.responses[ticket.responses.length - 1].author}</span>
                    <span className="text-[10px] font-medium text-slate-500">{ticket.responses[ticket.responses.length - 1].date}</span>
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">{ticket.responses[ticket.responses.length - 1].message}</p>
                </div>
              </div>
            )}
          </div>
        ))}

        {filteredTickets.length === 0 && (
          <div className="text-center py-12">
            <TicketIcon className="h-12 w-12 text-secondary-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-secondary-900 mb-2">No tickets found</h3>
            <p className="text-secondary-600">
              {searchTerm || statusFilter !== 'all' 
                ? 'Try adjusting your search or filters.'
                : 'Create your first support ticket to get help.'
              }
            </p>
          </div>
        )}
      </div>

      {/* New Ticket Modal */}
      {showNewTicketModal && (
        <div className="fixed inset-0 flex items-center justify-center p-4 z-50">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={()=>setShowNewTicketModal(false)} />
          <div className="modal-glass">
            <h2 className="text-xl font-bold gradient-text mb-4">Create Support Ticket</h2>
            
            <div className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Title
                </label>
                <input
                  type="text"
                  value={newTicket.title}
                  onChange={(e) => setNewTicket(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="Brief description of your issue"
                  className="w-full px-3 py-2.5 rounded-xl bg-white/70 backdrop-blur-xl border border-slate-200/60 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 text-sm shadow-inner"
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Subject
                  </label>
                  <select
                    value={newTicket.subject}
                    onChange={(e) => setNewTicket(prev => ({ ...prev, subject: e.target.value }))}
                    className="w-full px-3 py-2.5 rounded-xl bg-white/70 backdrop-blur-xl border border-slate-200/60 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 text-sm shadow-inner"
                  >
                    <option value="">Select subject</option>
                    {subjects.map(subject => (
                      <option key={subject} value={subject}>{subject}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Category
                  </label>
                  <select
                    value={newTicket.category}
                    onChange={(e) => setNewTicket(prev => ({ ...prev, category: e.target.value }))}
                    className="w-full px-3 py-2.5 rounded-xl bg-white/70 backdrop-blur-xl border border-slate-200/60 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 text-sm shadow-inner"
                  >
                    {categoryOptions.map(option => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Priority
                </label>
                <select
                  value={newTicket.priority}
                  onChange={(e) => setNewTicket(prev => ({ ...prev, priority: e.target.value }))}
                  className="w-full px-3 py-2.5 rounded-xl bg-white/70 backdrop-blur-xl border border-slate-200/60 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 text-sm shadow-inner"
                >
                  {priorityOptions.map(option => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Description
                </label>
                <textarea
                  value={newTicket.description}
                  onChange={(e) => setNewTicket(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Provide detailed information about your issue..."
                  rows={6}
                  className="w-full px-3 py-2.5 rounded-xl bg-white/70 backdrop-blur-xl border border-slate-200/60 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 text-sm shadow-inner min-h-[140px]"
                />
              </div>
            </div>

      <div className="flex justify-end space-x-3 mt-6">
              <button
                onClick={() => setShowNewTicketModal(false)}
                className="btn-secondary"
              >
                Cancel
              </button>
              <button
                onClick={handleCreateTicket}
                className="relative flex items-center gap-2 px-7 py-3.5 rounded-full font-semibold text-white bg-gradient-to-br from-blue-600 via-blue-500 to-indigo-600 shadow-[0_6px_20px_-4px_rgba(37,99,235,0.7),0_2px_4px_-1px_rgba(0,0,0,0.45)] hover:shadow-[0_10px_30px_-4px_rgba(37,99,235,0.8),0_4px_10px_-2px_rgba(0,0,0,0.5)] active:translate-y-[2px] transition-all duration-300 disabled:opacity-50 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-blue-400/60 focus:ring-offset-2 focus:ring-offset-blue-100 group overflow-hidden"
                disabled={!newTicket.title.trim() || !newTicket.description.trim()}
              >
                <span className="absolute inset-0 rounded-full bg-[linear-gradient(145deg,rgba(255,255,255,0.6),rgba(255,255,255,0)_40%)] mix-blend-soft-light opacity-70" />
                <span className="absolute inset-0 rounded-full bg-gradient-to-tr from-white/25 to-transparent opacity-0 group-hover:opacity-40 transition-opacity" />
                <span className="relative">Create Ticket</span>
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentTickets;
