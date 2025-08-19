import React from 'react';
import { 
  UserGroupIcon,
  BuildingOfficeIcon,
  TicketIcon,
  ExclamationTriangleIcon,
  ChartBarIcon,
  ClockIcon,
  SpeakerWaveIcon,
  AcademicCapIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '../../contexts/AuthContext';
import { mockBatches, mockTickets, mockUsers } from '../../data/mockData';

const AdminDashboard = () => {
  const { user } = useAuth();
  // Calculate stats
  const totalStudents = 125; // Mock total
  const totalLecturers = 15; // Mock total
  const totalBatches = mockBatches.length;
  const unresolvedTickets = mockTickets.filter(ticket => ticket.status !== 'resolved').length;
  const criticalAlerts = 3; // Mock critical alerts

  const stats = [
    {
      name: 'Total Students',
      value: totalStudents,
      icon: UserGroupIcon,
      color: 'text-blue-600',
      bgColor: 'bg-blue-100',
      change: '+12',
      changeType: 'increase'
    },
    {
      name: 'Active Batches',
      value: totalBatches,
      icon: BuildingOfficeIcon,
      color: 'text-green-600',
      bgColor: 'bg-green-100'
    },
    {
      name: 'Unresolved Tickets',
      value: unresolvedTickets,
      icon: TicketIcon,
      color: 'text-yellow-600',
      bgColor: 'bg-yellow-100',
      change: '-5',
      changeType: 'decrease'
    },
    {
      name: 'Critical Alerts',
      value: criticalAlerts,
      icon: ExclamationTriangleIcon,
      color: 'text-red-600',
      bgColor: 'bg-red-100',
      change: '+2',
      changeType: 'increase'
    }
  ];

  const recentActivity = [
    {
      id: 1,
      type: 'ticket',
      title: 'New ticket created by Alex Johnson',
      description: 'Cannot access course materials for Database Systems',
      time: '5 minutes ago',
      severity: 'medium'
    },
    {
      id: 2,
      type: 'user',
      title: 'New lecturer registration',
      description: 'Dr. Emily Watson joined Computer Science department',
      time: '1 hour ago',
      severity: 'low'
    },
    {
      id: 3,
      type: 'alert',
      title: 'Low attendance alert',
      description: 'CS-2024-A batch attendance dropped below 80%',
      time: '2 hours ago',
      severity: 'high'
    },
    {
      id: 4,
      type: 'system',
      title: 'System maintenance completed',
      description: 'Database optimization and backup completed successfully',
      time: '3 hours ago',
      severity: 'low'
    }
  ];

  const batchStats = mockBatches.map(batch => ({
    ...batch,
    avgAttendance: Math.floor(Math.random() * 20) + 80, // Mock attendance 80-100%
    activeTickets: Math.floor(Math.random() * 10) + 1,
    forumActivity: Math.floor(Math.random() * 15) + 5
  }));

  return (
    <div className="space-y-6">
      {/* Enhanced Welcome Header with Admin Illustration */}
  <div className="relative admin-dashboard-hero rounded-xl p-6 text-rose-900 overflow-hidden">
        {/* Background Pattern */}
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-64 h-64 transform translate-x-32 -translate-y-32">
            <div className="w-full h-full bg-rose-200 rounded-full"></div>
          </div>
          <div className="absolute bottom-0 left-0 w-48 h-48 transform -translate-x-24 translate-y-24">
            <div className="w-full h-full bg-rose-100 rounded-full"></div>
          </div>
        </div>
        
        <div className="relative z-10 flex items-center justify-between">
          <div className="flex-1">
            <div className="flex items-center space-x-3 mb-3">
              <div className="w-12 h-12 bg-white bg-opacity-80 rounded-xl flex items-center justify-center">
                <BuildingOfficeIcon className="h-6 w-6 text-rose-700" />
              </div>
              <div>
                <h1 className="text-2xl font-bold text-rose-900">Admin Dashboard</h1>
                <p className="text-rose-800 text-sm">
                  System Control Center
                </p>
              </div>
            </div>
            <p className="text-rose-900 max-w-md">
              Welcome back, {user?.full_name || user?.name || 'Admin'}. Here's what's happening in the university today.
            </p>
            <div className="flex items-center space-x-4 mt-4">
              <div className="flex items-center space-x-2 text-rose-900 bg-white bg-opacity-80 px-3 py-1 rounded-full text-sm">
                <UserGroupIcon className="h-4 w-4" />
                <span>{totalStudents} Active Students</span>
              </div>
              <div className="flex items-center space-x-2 text-white bg-rose-500 bg-opacity-90 px-3 py-1 rounded-full text-sm">
                <ChartBarIcon className="h-4 w-4" />
                <span className="text-white">System Online</span>
              </div>
            </div>
          </div>
          
          {/* Enhanced Admin Illustration */}
          <div className="hidden lg:block relative">
            <div className="w-56 h-40 relative">
              {/* Main admin control center */}
              <div className="absolute inset-0 bg-white bg-opacity-15 rounded-3xl transform -rotate-1 shadow-lg">
                <div className="p-6 h-full flex flex-col justify-between">
                  {/* Admin at control dashboard */}
                  <div className="flex items-center justify-between mb-2">
                    <div className="w-14 h-14 bg-white bg-opacity-30 rounded-full flex items-center justify-center">
                      <div className="w-10 h-10 bg-gradient-to-br from-red-400 to-pink-500 rounded-full flex items-center justify-center">
                        <span className="text-white text-sm font-bold">👨‍💼</span>
                      </div>
                    </div>
                    {/* Control panel */}
                    <div className="w-16 h-10 bg-white bg-opacity-40 rounded-lg p-1">
                      <div className="w-full h-full bg-white bg-opacity-50 rounded flex flex-col items-center justify-center">
                        <div className="flex space-x-1 mb-1">
                          <div className="w-2 h-2 bg-green-400 rounded-full"></div>
                          <div className="w-2 h-2 bg-yellow-400 rounded-full"></div>
                          <div className="w-2 h-2 bg-red-400 rounded-full"></div>
                        </div>
                        <div className="w-10 h-1 bg-blue-400 rounded"></div>
                      </div>
                    </div>
                  </div>
                  
                  {/* System metrics */}
                  <div className="flex items-center justify-center space-x-2">
                    <div className="w-3 h-4 bg-blue-300 bg-opacity-70 rounded flex flex-col justify-end">
                      <div className="w-full h-3 bg-blue-400 rounded-b"></div>
                    </div>
                    <div className="w-3 h-4 bg-green-300 bg-opacity-70 rounded flex flex-col justify-end">
                      <div className="w-full h-2 bg-green-400 rounded-b"></div>
                    </div>
                    <div className="w-3 h-4 bg-yellow-300 bg-opacity-70 rounded flex flex-col justify-end">
                      <div className="w-full h-4 bg-yellow-400 rounded"></div>
                    </div>
                    <div className="w-3 h-4 bg-purple-300 bg-opacity-70 rounded flex flex-col justify-end">
                      <div className="w-full h-1 bg-purple-400 rounded-b"></div>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Floating admin elements */}
              <div className="absolute -top-3 -right-3 w-8 h-8 bg-green-400 rounded-full animate-bounce delay-100 flex items-center justify-center shadow-lg">
                <span className="text-sm">⚙️</span>
              </div>
              <div className="absolute top-8 -right-4 w-6 h-6 bg-blue-400 rounded-full animate-pulse delay-300 flex items-center justify-center shadow-md">
                <span className="text-xs">📊</span>
              </div>
              <div className="absolute -bottom-3 -left-3 w-7 h-7 bg-red-400 rounded-full animate-bounce delay-500 flex items-center justify-center shadow-lg">
                <span className="text-sm">🔐</span>
              </div>
              <div className="absolute bottom-6 -right-2 w-5 h-5 bg-yellow-400 rounded-full animate-pulse delay-700 flex items-center justify-center shadow-md">
                <span className="text-xs">📈</span>
              </div>
              <div className="absolute top-2 -left-2 w-6 h-6 bg-indigo-400 rounded-full animate-bounce delay-900 flex items-center justify-center shadow-md">
                <span className="text-xs">👥</span>
              </div>
              
              {/* System status */}
              <div className="absolute bottom-0 left-4 right-4 bg-white bg-opacity-20 rounded-full h-1 overflow-hidden">
                <div className="w-full h-full bg-green-400 rounded-full animate-pulse"></div>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {stats.map((stat) => (
          <div key={stat.name} className="card admin-card-bg">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className={`admin-stat-bg admin-stat-text p-3 rounded-lg`}>
                  <stat.icon className="h-6 w-6" />
                </div>
                <div className="ml-4">
                  <p className="text-sm font-medium text-rose-800">{stat.name}</p>
                  <p className="text-2xl font-semibold text-rose-900">{stat.value}</p>
                </div>
              </div>
              {stat.change && (
                <div className={`text-sm font-medium ${
                  stat.changeType === 'increase' ? 'text-green-600' : 'text-red-600'
                }`}>
                  {stat.change}
                </div>
              )}
            </div>
          </div>
        ))}
      </div>

      {/* University Management Hub - Enhanced Visibility */}
  <div className="relative admin-dashboard-section rounded-2xl p-8 overflow-hidden border-2 border-rose-200 shadow-lg text-rose-900">
        {/* Background decorative elements */}
        <div className="absolute inset-0 opacity-20">
          <div className="absolute top-0 left-0 w-32 h-32 bg-gray-600 rounded-full transform -translate-x-16 -translate-y-16"></div>
          <div className="absolute top-0 right-0 w-24 h-24 bg-blue-600 rounded-full transform translate-x-12 -translate-y-12"></div>
          <div className="absolute bottom-0 left-1/4 w-20 h-20 bg-green-600 rounded-full transform translate-y-10"></div>
          <div className="absolute bottom-0 right-0 w-28 h-28 bg-purple-600 rounded-full transform translate-x-14 translate-y-14"></div>
        </div>

        <div className="relative z-10 flex items-center justify-between">
          <div className="flex-1 max-w-2xl">
            <div className="flex items-center space-x-3 mb-4">
              <div className="w-12 h-12 bg-gradient-to-br from-gray-600 to-blue-600 rounded-xl flex items-center justify-center shadow-md">
                <span className="text-white text-lg">🏛️</span>
              </div>
              <div>
                <h2 className="text-2xl font-bold text-gray-900">University Control Center</h2>
                <p className="text-gray-600">Managing excellence in higher education</p>
              </div>
            </div>
            
            <p className="text-gray-800 mb-6 leading-relaxed font-medium">
              Your comprehensive administrative command center for overseeing university operations, 
              managing students and faculty, and ensuring institutional excellence across all departments.
            </p>
            
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
              <div className="flex items-center space-x-3 admin-card-bg p-3 rounded-lg border border-rose-100 shadow-sm">
                <div className="w-8 h-8 bg-rose-100 rounded-lg flex items-center justify-center">
                  <span className="text-rose-700 text-sm">👥</span>
                </div>
                <div>
                  <p className="text-sm font-bold text-rose-900">User Management</p>
                  <p className="text-xs text-rose-800">Students & Faculty</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3 admin-card-bg p-3 rounded-lg border border-rose-100 shadow-sm">
                <div className="w-8 h-8 bg-rose-100 rounded-lg flex items-center justify-center">
                  <span className="text-rose-700 text-sm">📊</span>
                </div>
                <div>
                  <p className="text-sm font-bold text-rose-900">Analytics</p>
                  <p className="text-xs text-rose-800">System insights</p>
                </div>
              </div>
              
              <div className="flex items-center space-x-3 admin-card-bg p-3 rounded-lg border border-rose-100 shadow-sm">
                <div className="w-8 h-8 bg-rose-100 rounded-lg flex items-center justify-center">
                  <span className="text-rose-700 text-sm">🔧</span>
                </div>
                <div>
                  <p className="text-sm font-bold text-rose-900">System Control</p>
                  <p className="text-xs text-rose-800">Configurations</p>
                </div>
              </div>
            </div>
          </div>
          
          {/* Large Admin Illustration - Enhanced */}
          <div className="hidden lg:block relative">
            <div className="w-80 h-56 relative">
              {/* Main admin control scene */}
              <div className="absolute inset-0 bg-gradient-to-br from-gray-600 to-blue-600 rounded-3xl shadow-xl transform rotate-1">
                <div className="absolute inset-4 bg-white rounded-2xl shadow-inner p-6 border-2 border-slate-100">
                  {/* Admin control setup */}
                  <div className="flex items-start justify-between h-full">
                    {/* Admin area */}
                    <div className="flex flex-col items-center space-y-3">
                      <div className="w-14 h-14 bg-gradient-to-br from-gray-600 to-blue-600 rounded-full flex items-center justify-center shadow-lg">
                        <span className="text-white text-lg">👨‍💼</span>
                      </div>
                      <div className="w-16 h-10 bg-gray-50 rounded-lg p-1 border border-gray-200">
                        <div className="w-full h-full bg-gradient-to-r from-gray-200 to-blue-200 rounded flex flex-col items-center justify-center">
                          <div className="flex space-x-1 mb-1">
                            <div className="w-1.5 h-1.5 bg-green-500 rounded-full border border-green-600"></div>
                            <div className="w-1.5 h-1.5 bg-yellow-500 rounded-full border border-yellow-600"></div>
                            <div className="w-1.5 h-1.5 bg-red-500 rounded-full border border-red-600"></div>
                          </div>
                          <div className="w-8 h-1 bg-blue-500 rounded"></div>
                        </div>
                      </div>
                    </div>
                    
                    {/* Dashboard metrics */}
                    <div className="flex flex-col space-y-2">
                      <div className="w-12 h-8 bg-gray-50 rounded p-1 border border-gray-200">
                        <div className="flex space-x-1 h-full">
                          <div className="w-2 bg-blue-500 rounded flex-1"></div>
                          <div className="w-2 bg-green-500 rounded flex-1"></div>
                          <div className="w-2 bg-yellow-500 rounded flex-1"></div>
                          <div className="w-2 bg-red-500 rounded flex-1"></div>
                        </div>
                      </div>
                      <div className="w-12 h-6 bg-gray-50 rounded p-1 border border-gray-200">
                        <div className="w-full h-full bg-gradient-to-r from-green-400 to-blue-400 rounded shadow-inner"></div>
                      </div>
                    </div>
                    
                    {/* User representations */}
                    <div className="flex flex-col space-y-2">
                      <div className="flex space-x-1">
                        <div className="w-3 h-3 bg-blue-400 rounded-full border border-blue-500"></div>
                        <div className="w-3 h-3 bg-green-400 rounded-full border border-green-500"></div>
                        <div className="w-3 h-3 bg-yellow-400 rounded-full border border-yellow-500"></div>
                      </div>
                      <div className="flex space-x-1">
                        <div className="w-3 h-3 bg-purple-400 rounded-full border border-purple-500"></div>
                        <div className="w-3 h-3 bg-pink-400 rounded-full border border-pink-500"></div>
                        <div className="w-3 h-3 bg-indigo-400 rounded-full border border-indigo-500"></div>
                      </div>
                      <div className="w-12 h-2 bg-gray-200 rounded-full overflow-hidden border border-gray-300">
                        <div className="w-full h-full bg-green-500 rounded-full"></div>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
              
              {/* Floating admin elements - Enhanced */}
              <div className="absolute -top-4 -right-4 w-10 h-10 bg-green-500 rounded-full animate-bounce delay-100 flex items-center justify-center shadow-lg border-2 border-green-400">
                <span className="text-white font-bold text-xs">100%</span>
              </div>
              <div className="absolute top-8 -right-6 w-8 h-8 bg-blue-500 rounded-full animate-pulse delay-300 flex items-center justify-center shadow-md border border-blue-400">
                <span className="text-white text-sm font-bold">⚡</span>
              </div>
              <div className="absolute -bottom-4 -left-4 w-10 h-10 bg-yellow-500 rounded-full animate-bounce delay-500 flex items-center justify-center shadow-lg border-2 border-yellow-400">
                <span className="text-white text-sm">📈</span>
              </div>
              <div className="absolute bottom-8 -right-2 w-6 h-6 bg-red-500 rounded-full animate-pulse delay-700 flex items-center justify-center shadow-md border border-red-400">
                <span className="text-white text-xs">🔧</span>
              </div>
              <div className="absolute top-4 -left-6 w-8 h-8 bg-purple-500 rounded-full animate-bounce delay-900 flex items-center justify-center shadow-md border border-purple-400">
                <span className="text-white text-sm">👑</span>
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Activity */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-secondary-900 flex items-center">
              <ChartBarIcon className="h-5 w-5 mr-2 text-primary-600" />
              Recent Activity
            </h2>
            <button className="text-sm text-primary-600 hover:text-primary-700">
              View all
            </button>
          </div>
          <div className="space-y-3">
            {recentActivity.map((activity) => (
              <div key={activity.id} className="flex items-start space-x-3 p-3 rounded-lg hover:bg-secondary-50">
                <div className={`w-2 h-2 rounded-full mt-2 ${
                  activity.severity === 'high' ? 'bg-red-500' :
                  activity.severity === 'medium' ? 'bg-yellow-500' : 'bg-green-500'
                }`}></div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-secondary-900">{activity.title}</p>
                  <p className="text-sm text-secondary-600">{activity.description}</p>
                  <p className="text-xs text-secondary-400 mt-1">{activity.time}</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Critical Alerts */}
        <div className="card">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-secondary-900 flex items-center">
              <ExclamationTriangleIcon className="h-5 w-5 mr-2 text-red-600" />
              Critical Alerts
            </h2>
            <span className="px-2 py-1 text-xs bg-red-100 text-red-700 rounded-full">
              {criticalAlerts} Active
            </span>
          </div>
          <div className="space-y-3">
            <div className="border-l-4 border-red-500 pl-4 py-2 bg-red-50">
              <h3 className="font-medium text-red-900 text-sm">Server Performance Warning</h3>
              <p className="text-sm text-red-700 mt-1">
                Database response time increased by 40% in the last hour
              </p>
              <p className="text-xs text-red-600 mt-1">30 minutes ago</p>
            </div>
            
            <div className="border-l-4 border-yellow-500 pl-4 py-2 bg-yellow-50">
              <h3 className="font-medium text-yellow-900 text-sm">Low Attendance Alert</h3>
              <p className="text-sm text-yellow-700 mt-1">
                CS-2024-B batch attendance dropped to 72% this week
              </p>
              <p className="text-xs text-yellow-600 mt-1">2 hours ago</p>
            </div>
            
            <div className="border-l-4 border-orange-500 pl-4 py-2 bg-orange-50">
              <h3 className="font-medium text-orange-900 text-sm">High Ticket Volume</h3>
              <p className="text-sm text-orange-700 mt-1">
                15 new tickets created in the last 2 hours
              </p>
              <p className="text-xs text-orange-600 mt-1">4 hours ago</p>
            </div>
          </div>
        </div>
      </div>

      {/* Batch Overview */}
      <div className="card">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-lg font-semibold text-secondary-900 flex items-center">
            <BuildingOfficeIcon className="h-5 w-5 mr-2 text-primary-600" />
            Batch Overview
          </h2>
          <a href="/admin/batches" className="text-sm text-primary-600 hover:text-primary-700">
            Manage all batches
          </a>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {batchStats.map((batch) => (
            <div key={batch.id} className="border border-secondary-200 rounded-lg p-4 hover:border-primary-300 transition-colors">
              <div className="flex items-center justify-between mb-3">
                <h3 className="font-semibold text-secondary-900">{batch.name}</h3>
                <span className="text-sm text-secondary-500">{batch.year}</span>
              </div>
              
              <div className="space-y-2">
                <div className="flex justify-between text-sm">
                  <span className="text-secondary-600">Students</span>
                  <span className="font-medium">{batch.studentCount}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-secondary-600">Avg. Attendance</span>
                  <span className={`font-medium ${
                    batch.avgAttendance >= 85 ? 'text-green-600' :
                    batch.avgAttendance >= 75 ? 'text-yellow-600' : 'text-red-600'
                  }`}>
                    {batch.avgAttendance}%
                  </span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-secondary-600">Active Tickets</span>
                  <span className="font-medium">{batch.activeTickets}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-secondary-600">Forum Posts</span>
                  <span className="font-medium">{batch.forumActivity}</span>
                </div>
              </div>
              
              <div className="mt-3 pt-3 border-t border-secondary-200">
                <p className="text-xs text-secondary-500">
                  CR: {batch.classRepresentative}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Quick Actions */}
      <div className="card">
        <h2 className="text-lg font-semibold text-secondary-900 mb-4">Administrative Actions</h2>
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <a
            href="/admin/users"
            className="flex flex-col items-center p-4 rounded-lg border border-secondary-200 hover:border-primary-300 hover:bg-primary-50 transition-colors"
          >
            <div className="w-12 h-12 bg-blue-100 rounded-lg flex items-center justify-center mb-2">
              <UserGroupIcon className="h-6 w-6 text-blue-600" />
            </div>
            <span className="text-sm font-medium text-secondary-700">Manage Users</span>
          </a>
          
          <a
            href="/admin/announcements"
            className="flex flex-col items-center p-4 rounded-lg border border-secondary-200 hover:border-primary-300 hover:bg-primary-50 transition-colors"
          >
            <div className="w-12 h-12 bg-green-100 rounded-lg flex items-center justify-center mb-2">
              <SpeakerWaveIcon className="h-6 w-6 text-green-600" />
            </div>
            <span className="text-sm font-medium text-secondary-700">Send Announcement</span>
          </a>
          
          <a
            href="/admin/timetable"
            className="flex flex-col items-center p-4 rounded-lg border border-secondary-200 hover:border-primary-300 hover:bg-primary-50 transition-colors"
          >
            <div className="w-12 h-12 bg-yellow-100 rounded-lg flex items-center justify-center mb-2">
              <ClockIcon className="h-6 w-6 text-yellow-600" />
            </div>
            <span className="text-sm font-medium text-secondary-700">View Timetables</span>
          </a>
          
          <a
            href="/admin/analytics"
            className="flex flex-col items-center p-4 rounded-lg border border-secondary-200 hover:border-primary-300 hover:bg-primary-50 transition-colors"
          >
            <div className="w-12 h-12 bg-purple-100 rounded-lg flex items-center justify-center mb-2">
              <ChartBarIcon className="h-6 w-6 text-purple-600" />
            </div>
            <span className="text-sm font-medium text-secondary-700">View Analytics</span>
          </a>
        </div>
      </div>

      {/* System Health */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="card">
          <h3 className="font-medium text-secondary-900 mb-3">System Performance</h3>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-secondary-600">CPU Usage</span>
              <span className="font-medium text-green-600">45%</span>
            </div>
            <div className="w-full bg-secondary-200 rounded-full h-2">
              <div className="bg-green-500 h-2 rounded-full" style={{ width: '45%' }}></div>
            </div>
          </div>
        </div>
        
        <div className="card">
          <h3 className="font-medium text-secondary-900 mb-3">Database Health</h3>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-secondary-600">Response Time</span>
              <span className="font-medium text-yellow-600">2.3s</span>
            </div>
            <div className="w-full bg-secondary-200 rounded-full h-2">
              <div className="bg-yellow-500 h-2 rounded-full" style={{ width: '70%' }}></div>
            </div>
          </div>
        </div>
        
        <div className="card">
          <h3 className="font-medium text-secondary-900 mb-3">Storage Usage</h3>
          <div className="space-y-2">
            <div className="flex justify-between text-sm">
              <span className="text-secondary-600">Used Space</span>
              <span className="font-medium text-blue-600">2.1TB / 5TB</span>
            </div>
            <div className="w-full bg-secondary-200 rounded-full h-2">
              <div className="bg-blue-500 h-2 rounded-full" style={{ width: '42%' }}></div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
