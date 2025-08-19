import React, { useState } from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  HomeIcon,
  ChatBubbleLeftRightIcon,
  QuestionMarkCircleIcon,
  TicketIcon,
  CalendarDaysIcon,
  ClockIcon,
  DocumentArrowDownIcon,
  SpeakerWaveIcon,
  UserIcon,
  ArrowRightOnRectangleIcon,
  Bars3Icon,
  XMarkIcon,
  BellIcon,
  AcademicCapIcon
} from '@heroicons/react/24/outline';

const LecturerLayout = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navigation = [
    { name: 'Dashboard', href: '/lecturer/dashboard', icon: HomeIcon },
    { name: 'Timetable Manager', href: '/lecturer/timetable', icon: ClockIcon },
    { name: 'Messages', href: '/lecturer/messages', icon: ChatBubbleLeftRightIcon },
    { name: 'Forum Management', href: '/lecturer/forum', icon: QuestionMarkCircleIcon },
    { name: 'Ticket Manager', href: '/lecturer/tickets', icon: TicketIcon },
    { name: 'Appointments', href: '/lecturer/appointments', icon: CalendarDaysIcon },
    { name: 'Resource Center', href: '/lecturer/resources', icon: DocumentArrowDownIcon },
    { name: 'Announcements', href: '/lecturer/announcements', icon: SpeakerWaveIcon },
  ];

  const isActive = (href) => {
    return location.pathname === href || (href === '/lecturer/dashboard' && location.pathname === '/lecturer');
  };

  const handleLogout = () => {
    logout();
  };

  return (
    <div className="flex min-h-screen lecturer-gradient-bg lecturer-theme">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 flex z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <div className="fixed inset-0 bg-secondary-600 bg-opacity-40"></div>
        </div>
      )}

      {/* Sidebar */}
      <div className={`
        fixed inset-y-0 left-0 flex flex-col w-64 bg-white/75 backdrop-blur-xl border-r border-white/30 shadow-[0_4px_32px_-4px_rgba(0,0,0,0.25)] z-50 transform transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 md:static md:inset-0
      `}>
        {/* Logo */}
        <div className="flex items-center justify-between h-16 px-6 border-b border-white/30">
          <div className="flex items-center">
            <div className="w-9 h-9 rounded-xl flex items-center justify-center bg-gradient-to-br from-emerald-600 to-green-600 shadow ring-2 ring-white/40">
              <span className="text-sm font-bold text-white tracking-wide">UB</span>
            </div>
            <span className="ml-2 text-lg font-semibold gradient-text-green">UniBridge</span>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="md:hidden p-1 rounded-lg text-slate-400 hover:text-emerald-600 hover:bg-white/40 backdrop-blur-sm transition"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        {/* User Info */}
    <div className="px-6 py-4 border-b border-white/30">
          <div className="flex items-center">
            <img
              className="h-11 w-11 rounded-xl object-cover ring-2 ring-white/50 shadow"
              src={user?.avatar || `https://randomuser.me/api/portraits/${Math.random() > 0.5 ? 'men' : 'women'}/${Math.floor(Math.random()*60)+1}.jpg`}
              alt={user?.name || 'Lecturer'}
            />
            <div className="ml-3">
      <p className="text-sm font-semibold text-slate-800">{user?.name}</p>
      <p className="text-[11px] font-medium text-emerald-600/80 tracking-wide">{user?.department} • Lecturer</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
  <nav className="flex-1 px-4 py-6 space-y-1 overflow-y-auto">
          {navigation.map((item) => (
            <NavLink
              key={item.name}
              to={item.href}
              className={`
    sidebar-item rounded-xl flex items-center px-4 py-3 text-sm font-medium transition-all duration-300 relative
    ${isActive(item.href) ? 'sidebar-item-active-emerald ring-1 ring-emerald-500/30 shadow-sm' : 'text-slate-600 hover:text-emerald-700 hover:bg-white/50'}
              `}
            >
        <item.icon className={`mr-3 h-5 w-5 ${isActive(item.href) ? 'text-emerald-600' : 'text-slate-400 group-hover:text-emerald-500'}`} />
              {item.name}
            </NavLink>
          ))}
        </nav>

        {/* Subjects */}
        <div className="px-4 py-4 border-t border-white/30">
          <h3 className="text-[10px] font-semibold text-slate-500 uppercase tracking-wider mb-3">
            My Subjects
          </h3>
          <div className="space-y-2">
            {user?.subjects?.map((subject) => (
              <div key={subject} className="flex items-center text-xs font-medium text-slate-600">
                <AcademicCapIcon className="h-4 w-4 mr-2 text-emerald-600" />
                {subject}
              </div>
            ))}
          </div>
        </div>

        {/* Logout */}
    <div className="px-4 py-4 border-t border-white/30">
          <button
            onClick={handleLogout}
      className="w-full flex items-center px-4 py-3 text-sm font-medium rounded-xl text-slate-600 hover:text-red-600 hover:bg-red-50/60 transition"
          >
            <ArrowRightOnRectangleIcon className="mr-3 h-5 w-5" />
            Logout
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col min-h-screen">
        {/* Page content (header removed as requested) */}
        <main className="flex-1 p-4 sm:p-6 lg:p-10 xl:p-12 max-w-7xl w-full mx-auto">
          <div className="min-h-full space-y-8">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  );
};

export default LecturerLayout;
