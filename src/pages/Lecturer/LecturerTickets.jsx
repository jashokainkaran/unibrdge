import React, { useState } from 'react';
import { 
  TicketIcon,
  PlusIcon,
  MagnifyingGlassIcon,
  ClockIcon,
  UserIcon,
  ChatBubbleLeftRightIcon,
  ExclamationTriangleIcon,
  CheckCircleIcon,
  XCircleIcon,
  EyeIcon,
  PencilIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '../../contexts/AuthContext';

const LecturerTickets = () => {
  const { user } = useAuth();
  const [selectedStatus, setSelectedStatus] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedTicket, setSelectedTicket] = useState(null);
  const [showNewTicket, setShowNewTicket] = useState(false);

  // Generate tickets for lecturer
  const generateTickets = () => {
    const ticketTypes = [
      'Grade Appeal', 'Assignment Extension', 'Technical Issue', 'Course Content Question',
      'Attendance Issue', 'Schedule Conflict', 'Lab Access Request', 'Project Clarification',
      'Exam Accommodation', 'General Inquiry'
    ];

    const studentNames = [
      'Alex Johnson', 'Sarah Chen', 'Marcus Williams', 'Emily Davis', 
      'David Rodriguez', 'Jessica Kim', 'Michael Brown', 'Amanda Taylor',
      'Chris Lee', 'Samantha Wilson'
    ];

    const descriptions = [
      'I believe there was an error in my assignment grading. Could you please review?',
      'Due to unexpected circumstances, I need an extension for the upcoming assignment.',
      'I\'m experiencing technical difficulties accessing the course materials.',
      'I need clarification on the requirements for the final project.',
      'I was unable to attend class due to illness. Could we arrange a makeup session?',
      'I have a scheduling conflict with another required course.',
      'I need access to the computer lab for my project work.',
      'Could you provide more details about the group project requirements?',
      'I require special accommodation for the upcoming exam.',
      'I have a general question about the course structure.'
    ];

    const subjects = user?.subjects || ['Computer Science 101', 'Data Structures', 'Algorithms'];

    return ticketTypes.map((type, index) => {
      // Use a random avatar for each student
      const gender = Math.random() > 0.5 ? 'men' : 'women';
      const avatarId = Math.floor(Math.random() * 60) + 1;
      return {
        id: `TKT-${1000 + index}`,
        title: type,
        description: descriptions[index],
        student: studentNames[index],
        studentAvatar: `https://randomuser.me/api/portraits/${gender}/${avatarId}.jpg`,
        subject: subjects[index % subjects.length],
        priority: ['low', 'medium', 'high', 'urgent'][Math.floor(Math.random() * 4)],
        status: ['open', 'in-progress', 'resolved', 'closed'][Math.floor(Math.random() * 4)],
        category: ['academic', 'technical', 'administrative'][Math.floor(Math.random() * 3)],
        createdAt: `${Math.floor(Math.random() * 7) + 1} days ago`,
        updatedAt: `${Math.floor(Math.random() * 24)} hours ago`,
        assignedTo: Math.random() > 0.5 ? user?.name : null,
        responses: Math.floor(Math.random() * 5),
        isUrgent: Math.random() > 0.8,
        dueDate: new Date(Date.now() + Math.random() * 7 * 24 * 60 * 60 * 1000).toLocaleDateString(),
        tags: ['grade-appeal', 'extension', 'technical', 'clarification', 'attendance'].slice(0, Math.floor(Math.random() * 3) + 1),
        conversation: [
          {
            id: 1,
            author: studentNames[index],
            message: descriptions[index],
            timestamp: '2 days ago',
            isStudent: true
          },
          {
            id: 2,
            author: user?.name || 'Professor',
            message: 'Thank you for reaching out. I\'ll look into this and get back to you shortly.',
            timestamp: '1 day ago',
            isStudent: false
          }
        ]
      };
    });
  };

  const [tickets] = useState(generateTickets());

  const statusFilters = [
    { id: 'all', name: 'All Tickets', count: tickets.length },
    { id: 'open', name: 'Open', count: tickets.filter(t => t.status === 'open').length },
    { id: 'in-progress', name: 'In Progress', count: tickets.filter(t => t.status === 'in-progress').length },
    { id: 'resolved', name: 'Resolved', count: tickets.filter(t => t.status === 'resolved').length },
    { id: 'urgent', name: 'Urgent', count: tickets.filter(t => t.isUrgent).length }
  ];

  const filteredTickets = tickets.filter(ticket => {
    const matchesStatus = selectedStatus === 'all' || 
                          (selectedStatus === 'urgent' ? ticket.isUrgent : ticket.status === selectedStatus);
    const matchesSearch = ticket.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          ticket.student.toLowerCase().includes(searchQuery.toLowerCase()) ||
                          ticket.id.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const stats = [
    {
      name: 'Total Tickets',
      value: tickets.length,
      icon: TicketIcon,
      color: 'bg-blue-500'
    },
    {
      name: 'Open Tickets',
      value: tickets.filter(t => t.status === 'open').length,
      icon: ExclamationTriangleIcon,
      color: 'bg-orange-500'
    },
    {
      name: 'Resolved Today',
      value: tickets.filter(t => t.status === 'resolved' && t.updatedAt.includes('hours ago')).length,
      icon: CheckCircleIcon,
      color: 'bg-green-500'
    },
    {
      name: 'Urgent Priority',
      value: tickets.filter(t => t.priority === 'urgent' || t.isUrgent).length,
      icon: ClockIcon,
      color: 'bg-red-500'
    }
  ];

  const getStatusBadge = (status) => {
    switch (status) {
      case 'open':
        return <span className="badge-warning">Open</span>;
      case 'in-progress':
        return <span className="badge-info">In Progress</span>;
      case 'resolved':
        return <span className="badge-success">Resolved</span>;
      case 'closed':
        return <span className="badge-secondary">Closed</span>;
      default:
        return <span className="badge-secondary">{status}</span>;
    }
  };

  const getPriorityBadge = (priority, isUrgent) => {
    if (isUrgent) {
      return <span className="badge-error">Urgent</span>;
    }
    
    switch (priority) {
      case 'high':
        return <span className="badge-warning">High</span>;
      case 'medium':
        return <span className="badge-info">Medium</span>;
      case 'low':
        return <span className="badge-secondary">Low</span>;
      default:
        return <span className="badge-secondary">{priority}</span>;
    }
  };

  const handleUpdateTicketStatus = (ticketId, newStatus) => {
    // Update ticket status logic here
    console.log('Updating ticket', ticketId, 'to status', newStatus);
  };

  return (
    <div className="space-y-8 lecturer-theme">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold gradient-text-green">Ticket Manager</h1>
          <p className="mt-1 text-sm text-secondary-600/90">
            Manage student support requests and track their resolution
          </p>
        </div>
        <button
          onClick={() => setShowNewTicket(true)}
          className="mt-2 sm:mt-0 inline-flex items-center px-4 py-2 rounded-lg bg-emerald-500/90 hover:bg-emerald-500 text-white font-medium shadow-lg shadow-emerald-600/20 backdrop-blur focus:outline-none focus:ring-2 focus:ring-emerald-400/60 transition"
        >
          <PlusIcon className="h-4 w-4 mr-2" />
          New Ticket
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
                <p className="text-xs font-medium uppercase tracking-wide text-emerald-600/80">{stat.name}</p>
                <p className="text-2xl font-semibold text-secondary-900 drop-shadow-sm">{stat.value}</p>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Filters */}
      <div className="glass-surface p-4 rounded-2xl border border-emerald-400/20 flex flex-col sm:flex-row gap-4">
        <div className="flex-1">
          <div className="relative">
            <MagnifyingGlassIcon className="absolute left-3 top-1/2 -translate-y-1/2 h-5 w-5 text-emerald-500/60" />
            <input
              type="text"
              placeholder="Search tickets..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-11 forum-input-emerald"
            />
          </div>
        </div>
        <div className="flex space-x-2 overflow-x-auto pb-1">
          {statusFilters.map((filter) => (
            <button
              key={filter.id}
              onClick={() => setSelectedStatus(filter.id)}
              className={`whitespace-nowrap px-4 py-2 rounded-xl text-sm font-medium transition border backdrop-blur ${
                selectedStatus === filter.id
                  ? 'bg-emerald-500/20 text-emerald-700 border-emerald-500/40 shadow-inner'
                  : 'bg-white/20 hover:bg-white/35 text-secondary-600 border-transparent'
              }`}
            >
              {filter.name} ({filter.count})
            </button>
          ))}
        </div>
      </div>

      {/* Tickets Table */}
      <div className="glass-surface rounded-2xl overflow-hidden border border-emerald-400/25">
        <div className="overflow-x-auto">
          <table className="min-w-full">
            <thead className="bg-emerald-500/10 backdrop-blur">
              <tr className="text-left text-xs font-semibold uppercase tracking-wider text-emerald-700/80">
                <th className="px-6 py-3">Ticket</th>
                <th className="px-6 py-3">Student</th>
                <th className="px-6 py-3">Subject</th>
                <th className="px-6 py-3">Priority</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Updated</th>
                <th className="px-6 py-3">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-emerald-500/10">
              {filteredTickets.map((ticket) => (
                <tr key={ticket.id} className="hover:bg-emerald-500/5 transition">
                  <td className="px-6 py-4 align-top">
                    <div className="flex items-start space-x-3">
                      <div className="flex-1 min-w-0">
                        <button
                          onClick={() => setSelectedTicket(ticket)}
                          className="text-sm font-semibold text-secondary-900 hover:text-emerald-600 text-left tracking-tight"
                        >
                          {ticket.id}: {ticket.title}
                        </button>
                        <p className="text-xs text-secondary-600/80 mt-1 line-clamp-2">
                          {ticket.description.substring(0, 120)}...
                        </p>
                        <div className="flex flex-wrap items-center gap-1 mt-2">
                          {ticket.tags.map(tag => (
                            <span key={tag} className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-600 text-[10px] font-medium border border-emerald-400/20 tracking-wide uppercase">
                              {tag}
                            </span>
                          ))}
                        </div>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <div className="flex items-center">
                      <img
                        src={ticket.studentAvatar}
                        alt={ticket.student}
                        className="w-9 h-9 rounded-xl object-cover border border-emerald-400/30 shadow-sm"
                      />
                      <div className="ml-3">
                        <p className="text-sm font-medium text-secondary-900">{ticket.student}</p>
                        <p className="text-[11px] text-secondary-500">{ticket.createdAt}</p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    <span className="px-2 py-1 rounded-lg bg-emerald-500/15 text-emerald-600 text-xs font-medium border border-emerald-400/30">{ticket.subject}</span>
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getPriorityBadge(ticket.priority, ticket.isUrgent)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap">
                    {getStatusBadge(ticket.status)}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-xs text-secondary-600/80">
                    {ticket.updatedAt}
                  </td>
                  <td className="px-6 py-4 whitespace-nowrap text-sm">
                    <div className="flex space-x-2">
                      <button
                        onClick={() => setSelectedTicket(ticket)}
                        className="text-emerald-600 hover:text-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-400/50 rounded"
                        title="View Ticket"
                      >
                        <EyeIcon className="h-4 w-4" />
                      </button>
                      <button
                        className="text-green-600 hover:text-green-700 focus:outline-none focus:ring-2 focus:ring-green-400/50 rounded"
                        title="Mark as Resolved"
                        onClick={() => handleUpdateTicketStatus(ticket.id, 'resolved')}
                      >
                        <CheckCircleIcon className="h-4 w-4" />
                      </button>
                      <button
                        className="text-secondary-500 hover:text-secondary-700 focus:outline-none focus:ring-2 focus:ring-secondary-400/40 rounded"
                        title="Edit Ticket"
                      >
                        <PencilIcon className="h-4 w-4" />
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Ticket Detail Modal */}
      {selectedTicket && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="glass-float-card w-full max-w-4xl max-h-[90vh] overflow-hidden border border-emerald-400/30 shadow-2xl shadow-emerald-800/30">
            <div className="p-6 border-b border-emerald-500/20 bg-gradient-to-r from-emerald-500/10 to-transparent">
              <div className="flex items-start justify-between gap-6">
                <div className="flex-1">
                  <h3 className="text-lg font-semibold gradient-text-green mb-3 tracking-tight">
                    {selectedTicket.id}: {selectedTicket.title}
                  </h3>
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <div className="flex items-center gap-2 pr-3 border-r border-emerald-500/20">
                      <img
                        src={selectedTicket.studentAvatar}
                        alt={selectedTicket.student}
                        className="w-7 h-7 rounded-lg object-cover border border-emerald-400/30"
                      />
                      <span className="text-secondary-700 font-medium">{selectedTicket.student}</span>
                    </div>
                    <span className="px-2 py-1 rounded-lg bg-emerald-500/15 text-emerald-600 font-medium border border-emerald-400/30 text-[11px]">{selectedTicket.subject}</span>
                    {getPriorityBadge(selectedTicket.priority, selectedTicket.isUrgent)}
                    {getStatusBadge(selectedTicket.status)}
                  </div>
                </div>
                <button
                  onClick={() => setSelectedTicket(null)}
                  className="text-secondary-400 hover:text-emerald-500 transition"
                >
                  <XCircleIcon className="h-7 w-7" />
                </button>
              </div>
            </div>
            <div className="p-6 max-h-96 overflow-y-auto custom-scrollbar space-y-4">
              {selectedTicket.conversation.map((message) => (
                <div key={message.id} className={`flex ${message.isStudent ? 'justify-start' : 'justify-end'}`}>
                  <div className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl shadow-sm backdrop-blur-md border ${
                    message.isStudent
                      ? 'bg-white/30 border-emerald-400/20 text-secondary-900'
                      : 'bg-emerald-500/30 border-emerald-400/40 text-emerald-900'
                  }`}>
                    <p className="text-xs font-semibold mb-1 tracking-wide uppercase opacity-75">{message.author}</p>
                    <p className="text-sm leading-relaxed">{message.message}</p>
                    <p className="text-[10px] mt-2 opacity-60 tracking-wide">{message.timestamp}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="p-6 border-t border-emerald-500/20 bg-white/5 backdrop-blur">
              <div className="flex flex-col space-y-4">
                <div className="flex gap-3">
                  <input
                    type="text"
                    placeholder="Type your response..."
                    className="flex-1 forum-input-emerald"
                  />
                  <button className="px-5 py-2 rounded-xl bg-emerald-500/90 hover:bg-emerald-500 text-white font-medium shadow shadow-emerald-600/30 transition">Send</button>
                </div>
                <div className="flex gap-3">
                  <select
                    onChange={(e) => handleUpdateTicketStatus(selectedTicket.id, e.target.value)}
                    className="forum-input-emerald flex-1"
                    defaultValue={selectedTicket.status}
                  >
                    <option value="open">Open</option>
                    <option value="in-progress">In Progress</option>
                    <option value="resolved">Resolved</option>
                    <option value="closed">Closed</option>
                  </select>
                  <select className="forum-input-emerald flex-1" defaultValue={selectedTicket.priority}>
                    <option value="low">Low Priority</option>
                    <option value="medium">Medium Priority</option>
                    <option value="high">High Priority</option>
                    <option value="urgent">Urgent</option>
                  </select>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* New Ticket Modal */}
      {showNewTicket && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="relative w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl bg-neutral-50 shadow-2xl border border-neutral-200 custom-scrollbar p-0">
            <div className="flex items-center justify-between px-6 pt-6 pb-2 border-b border-neutral-200">
              <h2 className="mx-auto text-2xl font-bold text-neutral-800 tracking-tight text-center w-full">Create New Ticket</h2>
              <button
                type="button"
                onClick={() => setShowNewTicket(false)}
                className="absolute right-6 top-6 p-2 rounded-full hover:bg-neutral-200 focus:outline-none focus:ring-2 focus:ring-emerald-400/60 transition"
                aria-label="Close"
              >
                <svg className="h-5 w-5 text-neutral-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form className="space-y-6 px-6 py-6">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1 flex items-center">
                  Ticket Title
                  <span className="ml-1 text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="Ticket title..."
                  className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-base text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/40 focus:border-emerald-400 transition"
                  required
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1 flex items-center">
                  Student Name/ID
                  <span className="ml-1 text-red-500">*</span>
                </label>
                <input
                  type="text"
                  placeholder="Student name or ID..."
                  className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-base text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/40 focus:border-emerald-400 transition"
                  required
                />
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
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1 flex items-center">
                  Priority
                  <span className="ml-1 text-red-500">*</span>
                </label>
                <select className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-base text-neutral-800 focus:outline-none focus:ring-2 focus:ring-emerald-400/40 focus:border-emerald-400 transition" required>
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1 flex items-center">
                  Description
                  <span className="ml-1 text-neutral-400 text-xs font-normal">(Optional)</span>
                </label>
                <textarea
                  rows={4}
                  placeholder="Describe the issue..."
                  className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-base text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/40 focus:border-emerald-400 transition"
                />
              </div>
              <div className="flex justify-end gap-3 mt-8 border-t border-neutral-200 pt-6">
                <button
                  type="button"
                  onClick={() => setShowNewTicket(false)}
                  className="px-5 py-2 rounded-lg bg-neutral-200 hover:bg-neutral-300 text-neutral-800 text-base font-medium border border-neutral-300 transition focus:outline-none focus:ring-2 focus:ring-emerald-400/60"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center px-5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-base font-semibold shadow focus:outline-none focus:ring-2 focus:ring-emerald-400/60 transition"
                >
                  Create Ticket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default LecturerTickets;
