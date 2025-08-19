import React, { useState } from 'react';
import { Outlet, NavLink, useLocation } from 'react-router-dom';
import { useAuth } from '../contexts/AuthContext';
import { 
  HomeIcon,
  UserGroupIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  SpeakerWaveIcon,
  ChartBarIcon,
  Cog6ToothIcon,
  DocumentTextIcon,
  ArrowRightOnRectangleIcon,
  Bars3Icon,
  XMarkIcon,
  BellIcon,
  BuildingOfficeIcon
} from '@heroicons/react/24/outline';

const AdminLayout = () => {
  const { user, logout } = useAuth();
  const location = useLocation();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const navigation = [
    { name: 'Dashboard', href: '/admin/dashboard', icon: HomeIcon },
    { name: 'User Management', href: '/admin/users', icon: UserGroupIcon },
    { name: 'Batch Management', href: '/admin/batches', icon: BuildingOfficeIcon },
    { name: 'Global Timetable', href: '/admin/timetable', icon: ClockIcon },
    { name: 'Ticket Oversight', href: '/admin/tickets', icon: DocumentTextIcon },
    { name: 'Forum Oversight', href: '/admin/forum', icon: ExclamationTriangleIcon },
    { name: 'Announcements', href: '/admin/announcements', icon: SpeakerWaveIcon },
    { name: 'Analytics', href: '/admin/analytics', icon: ChartBarIcon },
    { name: 'Settings', href: '/admin/settings', icon: Cog6ToothIcon },
  ];

  const isActive = (href) => {
    return location.pathname === href || (href === '/admin/dashboard' && location.pathname === '/admin');
  };

  const handleLogout = () => {
    logout();
  };

  return (
  <div className="flex min-h-screen admin-gradient-bg">
      {/* Mobile sidebar overlay */}
      {sidebarOpen && (
        <div 
          className="fixed inset-0 flex z-40 md:hidden"
          onClick={() => setSidebarOpen(false)}
        >
          <div className="fixed inset-0 bg-secondary-600 bg-opacity-75"></div>
        </div>
      )}

      {/* Sidebar */}
      <div className={`
        fixed inset-y-0 left-0 flex flex-col w-64 admin-sidebar-bg border-r border-rose-200 z-50 transform transition-transform duration-300 ease-in-out
        ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'} md:translate-x-0 md:static md:w-64 shrink-0
      `}>
        {/* Logo */}
  <div className="flex items-center justify-between h-16 px-6 border-b border-rose-200">
          <div className="flex items-center">
            <div className="w-8 h-8 bg-rose-500 rounded-lg flex items-center justify-center">
              <span className="text-sm font-bold text-white">UB</span>
            </div>
            <span className="ml-2 text-lg font-semibold text-rose-900">UniBridge</span>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="md:hidden p-1 rounded-md text-secondary-400 hover:text-secondary-600"
          >
            <XMarkIcon className="h-6 w-6" />
          </button>
        </div>

        {/* User Info */}
  <div className="px-6 py-4 border-b border-rose-200">
          <div className="flex items-center">
            <img
              className="h-10 w-10 rounded-lg object-cover"
              src={user?.avatar || 'https://images.unsplash.com/photo-1507003211169-0a1dd7228f2d?w=100&h=100&fit=crop&crop=face'}
              alt={user?.name}
            />
            <div className="ml-3">
              <p className="text-sm font-medium text-rose-900">{user?.name}</p>
              <p className="text-xs text-rose-500">{user?.department} • Administrator</p>
            </div>
          </div>
        </div>

        {/* Navigation */}
        <nav className="flex-1 px-4 py-6 space-y-1">
          {navigation.map((item) => (
            <NavLink
              key={item.name}
              to={item.href}
              className={`
                sidebar-item
                ${isActive(item.href) ? 'sidebar-item-active-rose' : 'sidebar-item-inactive-rose'}
              `}
            >
              <item.icon className="mr-3 h-5 w-5" />
              {item.name}
            </NavLink>
          ))}
        </nav>

        {/* System Status */}
        <div className="px-4 py-4 border-t border-rose-200">
          <div className="bg-rose-50 border border-rose-200 rounded-lg p-3">
            <div className="flex items-center">
              <div className="w-2 h-2 bg-rose-400 rounded-full mr-2"></div>
              <span className="text-sm font-medium text-rose-800">System Online</span>
            </div>
            <p className="text-xs text-rose-600 mt-1">All services operational</p>
          </div>
        </div>

        {/* Logout */}
        <div className="px-4 py-4 border-t border-rose-200">
          <button
            onClick={handleLogout}
            className="sidebar-item sidebar-item-inactive-rose w-full text-left"
          >
            <ArrowRightOnRectangleIcon className="mr-3 h-5 w-5" />
            Logout
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className="flex-1 flex flex-col">
        {/* Page content (header removed as requested) */}
        <main className="flex-1 overflow-y-auto admin-content-bg p-4 sm:p-6 lg:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  );
};

export default AdminLayout;
