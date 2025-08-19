import React from 'react';
import { 
  ClockIcon, 
  CalendarDaysIcon,
  TicketIcon,
  QuestionMarkCircleIcon,
  UserGroupIcon,
  UserIcon,
  AcademicCapIcon,
  ChartBarIcon,
  ExclamationCircleIcon
} from '@heroicons/react/24/outline';
import { mockTimetable, mockTickets, mockAppointments, mockForumPosts } from '../../data/mockData';

const LecturerDashboard = () => {
  // Get today's teaching schedule
  const todaySchedule = mockTimetable.filter(item => 
    item.date === '2024-07-25' && item.lecturer === 'Dr. Sarah Martinez'
  );

  // Remove default padding
  const containerStyle = {
    margin: '-1px',  // To negate any default spacing
    width: 'calc(100% + 2px)'  // Compensate for the negative margin
  };
  
  // Get pending tickets assigned to lecturer
  const pendingTickets = mockTickets.filter(ticket => 
    ticket.assignedTo === 'Dr. Sarah Martinez' && ticket.status !== 'resolved'
  );
  
  // Get upcoming appointments
  const upcomingAppointments = mockAppointments.filter(app => 
    app.lecturerName === 'Dr. Sarah Martinez' && app.status === 'confirmed'
  ).slice(0, 2);
  
  // Get recent forum activity
  const recentForumActivity = mockForumPosts.filter(post => 
    post.replies.some(reply => reply.authorId === 'lec001')
  );

  const stats = [
    {
      name: "Today's Classes",
      value: todaySchedule.length,
      icon: ClockIcon,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100'
    },
    {
      name: 'Pending Tickets',
      value: pendingTickets.length,
      icon: TicketIcon,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-100'
    },
    {
      name: 'Upcoming Appointments',
      value: upcomingAppointments.length,
      icon: CalendarDaysIcon,
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    },
    {
      name: 'Forum Activity',
      value: recentForumActivity.length,
      icon: QuestionMarkCircleIcon,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100'
    }
  ];

  return (
    <div style={containerStyle} className="space-y-8 -mt-2">
      {/* Hero / Welcome Section (Green Themed Glass) */}
      <div className="relative glass-surface gradient-accent-ring p-6 md:p-8 overflow-hidden">
        <div className="absolute inset-0 opacity-50 pointer-events-none">
          <div className="absolute -top-24 -right-24 w-72 h-72 bg-gradient-to-br from-emerald-500/30 to-green-500/30 blur-3xl rounded-full" />
          <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-gradient-to-tr from-green-400/20 to-teal-400/20 blur-3xl rounded-full" />
          <div className="absolute -bottom-20 -left-20 w-72 h-72 bg-gradient-to-tr from-emerald-400/20 to-green-400/20 blur-3xl rounded-full" />
        </div>
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-8">
          <div className="flex-1">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-14 h-14 bg-gradient-to-br from-emerald-600 to-green-600 rounded-2xl flex items-center justify-center shadow-lg ring-1 ring-white/30">
                <AcademicCapIcon className="h-7 w-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold gradient-text-green tracking-tight">Good morning, Dr. Martinez 👋</h1>
                <p className="text-slate-600 text-sm md:text-base font-medium mt-1">
                  {new Date().toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                </p>
              </div>
            </div>
            <p className="text-slate-600 max-w-2xl mb-5 text-sm md:text-base leading-relaxed">
              {`You have ${todaySchedule.length} class${todaySchedule.length!==1?'es':''} today and ${pendingTickets.length} pending ticket${pendingTickets.length!==1?'s':''}. Let's elevate the learning experience today.`}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <div className="glass-tile flex items-center space-x-2 !p-2 !pr-4">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-emerald-600 to-green-600 flex items-center justify-center text-white"><ClockIcon className="h-4 w-4" /></div>
                <span className="text-xs md:text-sm font-medium text-slate-700">Next: Database Systems 10:30</span>
              </div>
              <div className="glass-tile flex items-center space-x-2 !p-2 !pr-4">
                <div className="w-7 h-7 rounded-lg bg-green-500 flex items-center justify-center text-white"><ChartBarIcon className="h-4 w-4" /></div>
                <span className="text-xs md:text-sm font-medium text-slate-700">{pendingTickets.length} Tickets</span>
              </div>
            </div>
          </div>
          {/* Side Visual Adapted */}
          <div className="hidden lg:flex flex-col items-end justify-between w-72">
            <div className="grid grid-cols-2 gap-4 w-full">
              {stats.slice(0,2).map(s => (
                <div key={s.name} className="glass-float-card">
                  <div className={`glass-float-icon ${s.bgColor} ${s.color}`}><s.icon className="h-5 w-5" /></div>
                  <div className="leading-tight">
                    <p className="text-[10px] uppercase tracking-wide font-semibold text-slate-500 mb-0.5">{s.name}</p>
                    <p className="text-lg font-bold text-slate-800">{s.value}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="glass-float-card h-24 w-full flex items-center justify-center mt-4">
              <div className="text-center space-y-1">
                <p className="text-[11px] font-medium tracking-wide text-slate-500">Focus</p>
                <p className="text-sm font-semibold text-slate-700">Inspire & Lead ✨</p>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map((stat) => (
          <div key={stat.name} className="glass-tile flex items-center space-x-3">
            <div className={`${stat.bgColor} ${stat.color} w-11 h-11 rounded-xl flex items-center justify-center shadow-inner`}>
              <stat.icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wide font-medium text-slate-500">{stat.name}</p>
              <p className="text-xl font-semibold text-slate-800 -mt-0.5">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Teaching Hub */}
      <div className="relative glass-surface p-6 md:p-7 overflow-hidden">
        <div className="absolute inset-0 opacity-40 pointer-events-none">
          <div className="absolute -top-10 -left-10 w-40 h-40 bg-emerald-400/30 blur-3xl rounded-full" />
          <div className="absolute top-1/2 -right-10 w-56 h-56 bg-green-400/30 blur-3xl rounded-full" />
          <div className="absolute bottom-0 left-1/3 w-48 h-48 bg-teal-300/20 blur-3xl rounded-full" />
        </div>
        <div className="relative z-10 flex items-center justify-between gap-4">
          <div className="flex-1 max-w-2xl">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-14 h-14 bg-gradient-to-br from-emerald-600 to-green-600 rounded-2xl flex items-center justify-center shadow-lg ring-1 ring-white/30">
                <span className="text-white text-xl">🎯</span>
              </div>
              <div>
                <h2 className="text-xl md:text-2xl font-bold text-slate-800 tracking-tight">Teaching Excellence</h2>
                <p className="text-slate-500 text-sm">Empower, engage, elevate</p>
              </div>
            </div>
            <p className="text-slate-600 mb-6 leading-relaxed text-sm md:text-base">
              Central hub for managing academic delivery, supporting students, and monitoring engagement.
            </p>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="glass-tile flex items-center space-x-3 !p-3">
                <div className="w-9 h-9 bg-emerald-500/10 rounded-lg flex items-center justify-center ring-1 ring-emerald-500/30">
                  <span className="text-emerald-600 text-base">📊</span>
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-700">Analytics</p>
                  <p className="text-[11px] text-slate-500">Student insights</p>
                </div>
              </div>
              <div className="glass-tile flex items-center space-x-3 !p-3">
                <div className="w-9 h-9 bg-green-500/10 rounded-lg flex items-center justify-center ring-1 ring-green-500/30">
                  <span className="text-green-600 text-base">💬</span>
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-700">Communication</p>
                  <p className="text-[11px] text-slate-500">Stay connected</p>
                </div>
              </div>
              <div className="glass-tile flex items-center space-x-3 !p-3">
                <div className="w-9 h-9 bg-teal-500/10 rounded-lg flex items-center justify-center ring-1 ring-teal-500/30">
                  <span className="text-teal-600 text-base">📚</span>
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-700">Resources</p>
                  <p className="text-[11px] text-slate-500">Manage content</p>
                </div>
              </div>
            </div>
          </div>
          <div className="hidden md:block relative flex-shrink-0 w-[360px]">
            <div className="glass-surface h-64 w-full overflow-hidden flex items-center justify-center">
              <div className="text-center space-y-3">
                <div className="flex justify-center gap-2">
                  <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-500 to-green-500 flex items-center justify-center text-white shadow-lg">👨‍🏫</span>
                  <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-teal-500 to-emerald-500 flex items-center justify-center text-white shadow-lg">👩‍🎓</span>
                  <span className="w-10 h-10 rounded-xl bg-gradient-to-br from-green-500 to-emerald-600 flex items-center justify-center text-white shadow-lg">👨‍🎓</span>
                </div>
                <p className="text-sm font-medium text-slate-600">Guiding active learners</p>
                <div className="flex justify-center space-x-2 mt-2">
                  <div className="w-20 h-2 bg-slate-200 rounded-full overflow-hidden"><div className="w-3/5 h-full bg-emerald-500 rounded-full"></div></div>
                  <div className="w-20 h-2 bg-slate-200 rounded-full overflow-hidden"><div className="w-4/5 h-full bg-green-500 rounded-full"></div></div>
                  <div className="w-20 h-2 bg-slate-200 rounded-full overflow-hidden"><div className="w-2/3 h-full bg-teal-500 rounded-full"></div></div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Teaching Schedule */}
        <div className="glass-surface p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-800 flex items-center">
              <ClockIcon className="h-5 w-5 mr-2 text-emerald-600" />
              Today's Teaching Schedule
            </h2>
            <span className="text-xs font-medium text-slate-500 tracking-wide uppercase">July 25, 2024</span>
          </div>
          <div className="space-y-3">
            {todaySchedule.map((class_) => (
              <div key={class_.id} className="glass-tile flex items-center !p-3">
                <div className="flex-1">
                  <h3 className="font-semibold text-slate-800 text-sm">{class_.subject}</h3>
                  <p className="text-xs text-slate-500">{class_.batch}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{class_.time} • {class_.room}</p>
                  {class_.notes && (
                    <p className="text-xs text-emerald-600 mt-1">Note: {class_.notes}</p>
                  )}
                </div>
                <div className="text-right">
                  <span className={`px-2 py-0.5 text-[10px] font-medium rounded-full ${
                    class_.type === 'lecture' 
                      ? 'bg-emerald-500/10 text-emerald-700 ring-1 ring-emerald-500/30' 
                      : 'bg-green-500/10 text-green-700 ring-1 ring-green-500/30'
                  }`}>
                    {class_.type}
                  </span>
                </div>
              </div>
            ))}
            {todaySchedule.length === 0 && (
              <p className="text-slate-500 text-center py-4 text-sm">No classes scheduled for today</p>
            )}
          </div>
        </div>

        {/* Pending Tickets */}
        <div className="glass-surface p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-800 flex items-center">
              <TicketIcon className="h-5 w-5 mr-2 text-emerald-600" />
              Pending Tickets
            </h2>
            <a href="/lecturer/tickets" className="text-xs font-medium text-emerald-600 hover:text-emerald-700">
              View all
            </a>
          </div>
          <div className="space-y-3">
            {pendingTickets.map((ticket) => (
              <div key={ticket.id} className="glass-tile !p-3">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-slate-800 text-sm">{ticket.title}</h3>
                  <span className={`px-2 py-0.5 text-[10px] font-medium rounded-full ${
                    ticket.priority === 'high' 
                      ? 'bg-red-500/10 text-red-700 ring-1 ring-red-500/30'
                      : ticket.priority === 'medium'
                      ? 'bg-yellow-500/10 text-yellow-700 ring-1 ring-yellow-500/30'
                      : 'bg-slate-500/10 text-slate-700 ring-1 ring-slate-500/30'
                  }`}>
                    {ticket.priority}
                  </span>
                </div>
                <p className="text-sm text-slate-600">{ticket.studentName} • {ticket.subject}</p>
                <p className="text-xs text-slate-400 mt-1">
                  Created: {ticket.createdDate}
                </p>
              </div>
            ))}
            {pendingTickets.length === 0 && (
              <p className="text-slate-500 text-center py-4 text-sm">No pending tickets</p>
            )}
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Upcoming Appointments */}
        <div className="glass-surface p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-800 flex items-center">
              <CalendarDaysIcon className="h-5 w-5 mr-2 text-emerald-600" />
              Upcoming Appointments
            </h2>
            <a href="/lecturer/appointments" className="text-xs font-medium text-emerald-600 hover:text-emerald-700">
              View all
            </a>
          </div>
          <div className="space-y-3">
            {upcomingAppointments.map((appointment) => (
              <div key={appointment.id} className="glass-tile !p-3">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-slate-800 text-sm">{appointment.title}</h3>
                    <p className="text-xs text-slate-500">{appointment.studentName}</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {appointment.date} • {appointment.time}
                    </p>
                    <p className="text-[11px] text-slate-500 mt-1 line-clamp-2">
                      {appointment.description}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className={`px-2 py-0.5 text-[10px] font-medium rounded-full ${
                      appointment.type === 'zoom' 
                        ? 'bg-emerald-500/10 text-emerald-700 ring-1 ring-emerald-500/30' 
                        : 'bg-green-500/10 text-green-700 ring-1 ring-green-500/30'
                    }`}>
                      {appointment.type}
                    </span>
                  </div>
                </div>
              </div>
            ))}
            {upcomingAppointments.length === 0 && (
              <p className="text-slate-500 text-center py-4 text-sm">No upcoming appointments</p>
            )}
          </div>
        </div>

        {/* Recent Forum Activity */}
        <div className="glass-surface p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-800 flex items-center">
              <QuestionMarkCircleIcon className="h-5 w-5 mr-2 text-emerald-600" />
              Recent Forum Activity
            </h2>
            <a href="/lecturer/forum" className="text-xs font-medium text-emerald-600 hover:text-emerald-700">
              View all
            </a>
          </div>
          <div className="space-y-3">
            {recentForumActivity.map((post) => (
              <div key={post.id} className="glass-tile !p-3 border-l-4 border-emerald-500/70">
                <h3 className="font-semibold text-slate-800 text-sm">{post.title}</h3>
                <p className="text-xs text-slate-500 mt-1">
                  {post.subject} • {post.batch}
                </p>
                <div className="flex items-center justify-between mt-2">
                  <span className="text-[11px] text-slate-400">
                    {post.replies.length} replies • {post.upvotes} upvotes
                  </span>
                  {post.isResolved ? (
                    <span className="px-2 py-0.5 text-[10px] font-medium bg-green-500/10 text-green-700 ring-1 ring-green-500/30 rounded-full">
                      Resolved
                    </span>
                  ) : (
                    <span className="px-2 py-0.5 text-[10px] font-medium bg-yellow-500/10 text-yellow-700 ring-1 ring-yellow-500/30 rounded-full">
                      Active
                    </span>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Quick Actions */}
      <div className="glass-surface p-5">
        <h2 className="text-base font-semibold text-slate-800 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {[
            { href:'/lecturer/timetable', label:'Update Schedule', icon:ClockIcon, color:'from-emerald-500 to-green-500'},
            { href:'/lecturer/resources', label:'Upload Resource', icon:AcademicCapIcon, color:'from-teal-500 to-emerald-500'},
            { href:'/lecturer/announcements', label:'Send Announcement', icon:ExclamationCircleIcon, color:'from-yellow-500 to-amber-500'},
            { href:'/lecturer/appointments', label:'Set Availability', icon:CalendarDaysIcon, color:'from-green-500 to-emerald-600'},
          ].map(a => (
            <a key={a.href} href={a.href} className="group glass-tile flex flex-col items-center justify-center !p-4">
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${a.color} flex items-center justify-center text-white shadow-md mb-2 group-hover:scale-105 transition-transform`}>
                <a.icon className="h-6 w-6" />
              </div>
              <span className="text-xs font-medium text-slate-600 group-hover:text-slate-800">{a.label}</span>
            </a>
          ))}
        </div>
      </div>

      {/* Subject Overview */}
      <div className="glass-surface p-5">
        <h2 className="text-base font-semibold text-slate-800 mb-4">Subject Overview</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {['Database Systems', 'Web Development', 'Software Engineering'].map((subject) => (
            <div key={subject} className="glass-tile !p-4">
              <h3 className="font-semibold text-slate-800 mb-2 text-sm">{subject}</h3>
              <div className="space-y-2 text-xs">
                <div className="flex justify-between">
                  <span className="text-slate-500">Active Tickets</span>
                  <span className="font-medium text-slate-700">2</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Forum Posts</span>
                  <span className="font-medium text-slate-700">8</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Avg. Attendance</span>
                  <span className="font-medium text-slate-700">87%</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default LecturerDashboard;
