import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  ClockIcon, 
  CalendarDaysIcon,
  SpeakerWaveIcon,
  TicketIcon,
  ExclamationTriangleIcon,
  ChartBarIcon,
  AcademicCapIcon,
  UserGroupIcon,
  BookOpenIcon,
  BellIcon,
  DocumentTextIcon,
  PlusIcon
} from '@heroicons/react/24/outline';
import { 
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon as SolidClockIcon
} from '@heroicons/react/24/solid';
import { useAuth } from '../../contexts/AuthContext';
import { dbQueries, subscriptions } from '../../lib/supabase';
import { format, isToday, isTomorrow, parseISO } from 'date-fns';
import toast from 'react-hot-toast';
import { mockTimetable, mockAnnouncements, mockAppointments, mockTickets } from '../../data/mockData';

const StudentDashboard = () => {
  const { user } = useAuth();
  
  // Get today's schedule
  const todaySchedule = mockTimetable.filter(item => item.date === '2024-07-25');
  
  // Get recent announcements
  const recentAnnouncements = mockAnnouncements.slice(0, 3);
  
  // Get upcoming appointments
  const upcomingAppointments = mockAppointments.filter(app => app.status === 'confirmed').slice(0, 2);
  
  // Get unresolved tickets
  const unresolvedTickets = mockTickets.filter(ticket => ticket.status !== 'resolved');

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
      value: unresolvedTickets.length,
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
      name: 'Attendance',
      value: '85%',
      icon: ChartBarIcon,
      color: 'text-purple-600',
      bgColor: 'bg-purple-100'
    }
  ];

  return (
    <div className="-mt-2 space-y-6">
      {/* Hero / Welcome Section */}
      <div className="relative glass-surface gradient-accent-ring p-6 md:p-8 overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-50 pointer-events-none">
          <div className="absolute -top-24 -right-24 w-72 h-72 bg-gradient-to-br from-blue-500/30 to-indigo-500/30 blur-3xl rounded-full" />
          <div className="absolute bottom-0 left-1/3 w-80 h-80 bg-gradient-to-tr from-sky-400/20 to-purple-400/20 blur-3xl rounded-full" />
          <div className="absolute -bottom-20 -left-20 w-72 h-72 bg-gradient-to-tr from-indigo-400/20 to-blue-400/20 blur-3xl rounded-full" />
        </div>
        
        <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-8">
          <div className="flex-1">
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-14 h-14 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg ring-1 ring-white/30">
                <AcademicCapIcon className="h-7 w-7 text-white" />
              </div>
              <div>
                <h1 className="text-2xl md:text-3xl font-bold gradient-text tracking-tight">Welcome back, {user?.full_name || user?.name || 'Student'} 👋</h1>
                <p className="text-slate-600 text-sm md:text-base font-medium mt-1">Ready for another productive day of learning?</p>
              </div>
            </div>
            <p className="text-slate-600 max-w-2xl mb-5 text-sm md:text-base leading-relaxed">
              {`You have ${todaySchedule.length} class${todaySchedule.length!==1?'es':''} today and ${unresolvedTickets.length} pending ticket${unresolvedTickets.length!==1?'s':''}. Stay on track and reach out if you need support.`}
            </p>
            <div className="flex flex-wrap items-center gap-3">
              <div className="glass-tile flex items-center space-x-2 !p-2 !pr-4">
                <div className="w-7 h-7 rounded-lg bg-gradient-to-br from-blue-600 to-indigo-600 flex items-center justify-center text-white"><ClockIcon className="h-4 w-4" /></div>
                <span className="text-xs md:text-sm font-medium text-slate-700">Next: Database Systems 10:30</span>
              </div>
              <div className="glass-tile flex items-center space-x-2 !p-2 !pr-4">
                <div className="w-7 h-7 rounded-lg bg-green-500 flex items-center justify-center text-white"><ChartBarIcon className="h-4 w-4" /></div>
                <span className="text-xs md:text-sm font-medium text-slate-700">85% Attendance</span>
              </div>
            </div>
          </div>
          
          {/* Side Visual */}
          <div className="hidden lg:flex flex-col items-end justify-between w-80">
            <div className="grid grid-cols-2 gap-4 w-full">
              {stats.slice(0,2).map(s => (
                <div key={s.name} className="glass-float-card">
                  <div className={`glass-float-icon ${s.bgColor} ${s.color}`}> <s.icon className="h-5 w-5"/> </div>
                  <div className="leading-tight">
                    <p className="text-[10px] uppercase tracking-wide font-semibold text-slate-500 mb-0.5">{s.name}</p>
                    <p className="text-lg font-bold text-slate-800">{s.value}</p>
                  </div>
                </div>
              ))}
            </div>
            <div className="glass-float-card h-28 w-full flex items-center justify-center mt-4">
              <div className="text-center space-y-1">
                <p className="text-[11px] font-medium tracking-wide text-slate-500">Motivation</p>
                <p className="text-sm font-semibold text-slate-700">Small steps, big gains 🚀</p>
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

      {/* Learning Hub */}
      <div className="relative glass-surface p-6 md:p-7 overflow-hidden">
        {/* Background decorative elements */}
        <div className="absolute inset-0 opacity-40 pointer-events-none">
          <div className="absolute -top-10 -left-10 w-40 h-40 bg-blue-400/30 blur-3xl rounded-full" />
          <div className="absolute top-1/2 -right-10 w-56 h-56 bg-purple-400/30 blur-3xl rounded-full" />
          <div className="absolute bottom-0 left-1/3 w-48 h-48 bg-sky-300/20 blur-3xl rounded-full" />
        </div>

        <div className="relative z-10 flex items-center justify-between gap-4">
          <div className="flex-1 max-w-2xl">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-14 h-14 bg-gradient-to-br from-blue-600 to-indigo-600 rounded-2xl flex items-center justify-center shadow-lg ring-1 ring-white/30">
                <span className="text-white text-xl">🎓</span>
              </div>
              <div>
                <h2 className="text-xl md:text-2xl font-bold text-slate-800 tracking-tight">Your Learning Journey</h2>
                <p className="text-slate-500 text-sm">Discover, learn, grow every day</p>
              </div>
            </div>
            
            <p className="text-slate-600 mb-6 leading-relaxed text-sm md:text-base">
              Your personalized hub where academic success meets modern experience. Track progress, access resources, and stay connected with your learning community.
            </p>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="glass-tile flex items-center space-x-3 !p-3">
                <div className="w-9 h-9 bg-blue-500/10 rounded-lg flex items-center justify-center ring-1 ring-blue-500/30">
                  <span className="text-blue-600 text-base">📚</span>
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-700">Materials</p>
                  <p className="text-[11px] text-slate-500">Access resources</p>
                </div>
              </div>
              
              <div className="glass-tile flex items-center space-x-3 !p-3">
                <div className="w-9 h-9 bg-green-500/10 rounded-lg flex items-center justify-center ring-1 ring-green-500/30">
                  <span className="text-green-600 text-base">📝</span>
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-700">Assignments</p>
                  <p className="text-[11px] text-slate-500">Submit work</p>
                </div>
              </div>
              
              <div className="glass-tile flex items-center space-x-3 !p-3">
                <div className="w-9 h-9 bg-purple-500/10 rounded-lg flex items-center justify-center ring-1 ring-purple-500/30">
                  <span className="text-purple-600 text-base">🏆</span>
                </div>
                <div>
                  <p className="text-sm font-semibold text-slate-700">Achievements</p>
                  <p className="text-[11px] text-slate-500">Track progress</p>
                </div>
              </div>
            </div>
          </div>
          
          {/* Real Graduation Hero Image - Full Size */}
          <div className="hidden md:block relative flex-shrink-0 w-[420px]">
            <div className="glass-surface h-80 w-full overflow-hidden flex items-center justify-center">
              <img 
                src="/graduation-hero.jpg" 
                alt="Happy graduates celebrating"
                className="w-full h-full object-cover object-center opacity-90 mix-blend-normal"
                onError={(e) => { e.target.style.display='none'; }}
              />
              <div className="absolute inset-0 bg-gradient-to-t from-slate-900/30 via-transparent" />
              <div className="absolute top-4 left-4 bg-white/60 backdrop-blur-sm rounded-full px-4 py-1 text-xs font-semibold text-blue-700 shadow-md">Class of 2024</div>
              <div className="absolute bottom-4 right-4 bg-white/60 backdrop-blur-sm rounded-full px-4 py-1 text-xs font-semibold text-indigo-700 shadow-md">Aim High</div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Today's Timetable */}
        <div className="glass-surface p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-800 flex items-center">
              <ClockIcon className="h-5 w-5 mr-2 text-blue-600" />
              Today's Schedule
            </h2>
            <span className="text-xs font-medium text-slate-500 tracking-wide uppercase">July 25, 2024</span>
          </div>
          <div className="space-y-3">
            {todaySchedule.map((class_) => (
              <div key={class_.id} className="glass-tile flex items-center !p-3">
                <div className="flex-1">
                  <h3 className="font-semibold text-slate-800 text-sm">{class_.subject}</h3>
                  <p className="text-xs text-slate-500">{class_.lecturer}</p>
                  <p className="text-xs text-slate-400 mt-0.5">{class_.time} • {class_.room}</p>
                </div>
                <div className="text-right">
                  <span className={`px-2 py-0.5 text-[10px] font-medium rounded-full ${
                    class_.type === 'lecture' 
                      ? 'bg-blue-500/10 text-blue-700 ring-1 ring-blue-500/30' 
                      : 'bg-green-500/10 text-green-700 ring-1 ring-green-500/30'
                  }`}>
                    {class_.type}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Upcoming Appointments */}
        <div className="glass-surface p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-800 flex items-center">
              <CalendarDaysIcon className="h-5 w-5 mr-2 text-blue-600" />
              Upcoming Appointments
            </h2>
            <a href="/student/appointments" className="text-xs font-medium text-blue-600 hover:text-blue-700">
              View all
            </a>
          </div>
          <div className="space-y-3">
            {upcomingAppointments.map((appointment) => (
              <div key={appointment.id} className="glass-tile !p-3">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <h3 className="font-semibold text-slate-800 text-sm">{appointment.title}</h3>
                    <p className="text-xs text-slate-500">{appointment.lecturerName}</p>
                    <p className="text-xs text-slate-400 mt-0.5">
                      {appointment.date} • {appointment.time}
                    </p>
                  </div>
                  <div className="text-right">
                    <span className={`px-2 py-0.5 text-[10px] font-medium rounded-full ${
                      appointment.type === 'zoom' 
                        ? 'bg-blue-500/10 text-blue-700 ring-1 ring-blue-500/30' 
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
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Announcements */}
        <div className="glass-surface p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-800 flex items-center">
              <SpeakerWaveIcon className="h-5 w-5 mr-2 text-blue-600" />
              Recent Announcements
            </h2>
            <a href="/student/announcements" className="text-xs font-medium text-blue-600 hover:text-blue-700">
              View all
            </a>
          </div>
          <div className="space-y-3">
            {recentAnnouncements.map((announcement) => (
              <div key={announcement.id} className="glass-tile !p-3 border-l-4 border-blue-500/70">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-slate-800 text-sm">{announcement.title}</h3>
                  <span className={`px-2 py-0.5 text-[10px] font-medium rounded-full ${
                    announcement.priority === 'high' 
                      ? 'bg-red-500/10 text-red-700 ring-1 ring-red-500/30'
                      : announcement.priority === 'medium'
                      ? 'bg-yellow-500/10 text-yellow-700 ring-1 ring-yellow-500/30'
                      : 'bg-slate-500/10 text-slate-700 ring-1 ring-slate-500/30'
                  }`}>
                    {announcement.priority}
                  </span>
                </div>
                <p className="text-sm text-secondary-600 mt-1 line-clamp-2">
                  {announcement.content}
                </p>
                <p className="text-xs text-slate-400 mt-1">{announcement.author} • {announcement.date}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Tickets & Warnings */}
        <div className="glass-surface p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-base font-semibold text-slate-800 flex items-center">
              <TicketIcon className="h-5 w-5 mr-2 text-blue-600" />
              Tickets & Alerts
            </h2>
            <a href="/student/tickets" className="text-xs font-medium text-blue-600 hover:text-blue-700">
              View all
            </a>
          </div>
          
          {/* Warnings */}
          <div className="space-y-3 mb-4">
            <div className="glass-tile !p-3 bg-yellow-50/70 border border-yellow-200/70">
              <div className="flex items-center">
                <ExclamationTriangleIcon className="h-5 w-5 text-yellow-600 mr-2" />
                <div className="flex-1">
                  <h4 className="font-medium text-yellow-800">Low Attendance Warning</h4>
                  <p className="text-sm text-yellow-700">Database Systems (75%)</p>
                </div>
              </div>
            </div>
          </div>

          {/* Active Tickets */}
          <div className="space-y-3">
            {unresolvedTickets.slice(0, 2).map((ticket) => (
              <div key={ticket.id} className="glass-tile !p-3">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold text-slate-800 text-sm">{ticket.title}</h3>
                  <span className={`px-2 py-0.5 text-[10px] font-medium rounded-full ${
                    ticket.status === 'open' 
                      ? 'bg-red-500/10 text-red-700 ring-1 ring-red-500/30'
                      : ticket.status === 'in-progress'
                      ? 'bg-yellow-500/10 text-yellow-700 ring-1 ring-yellow-500/30'
                      : 'bg-green-500/10 text-green-700 ring-1 ring-green-500/30'
                  }`}>
                    {ticket.status}
                  </span>
                </div>
                <p className="text-sm text-slate-600 mt-1">{ticket.subject}</p>
                <p className="text-xs text-slate-400 mt-1">
                  Created: {ticket.createdDate}
                </p>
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
            { href:'/student/messages', label:'New Message', icon:UserGroupIcon, color:'from-blue-500 to-indigo-500'},
            { href:'/student/forum', label:'Ask Question', icon:AcademicCapIcon, color:'from-green-500 to-emerald-500'},
            { href:'/student/tickets', label:'Create Ticket', icon:TicketIcon, color:'from-yellow-500 to-amber-500'},
            { href:'/student/appointments', label:'Book Appointment', icon:CalendarDaysIcon, color:'from-purple-500 to-indigo-500'},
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
  </div>
  );
};

export default StudentDashboard;
