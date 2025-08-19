import React, { useState } from 'react';
import { 
  ChartBarIcon,
  MagnifyingGlassIcon,
  CalendarIcon,
  UserIcon,
  AcademicCapIcon,
  ChatBubbleLeftRightIcon,
  ExclamationTriangleIcon,
  ClockIcon,
  ArrowUpIcon,
  ArrowDownIcon,
  EyeIcon
} from '@heroicons/react/24/outline';
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts';

const AdminAnalytics = () => {
  const [selectedPeriod, setSelectedPeriod] = useState('7d');
  const [selectedMetric, setSelectedMetric] = useState('users');

  // Mock analytics data
  const userActivityData = [
    { date: '2024-01-08', students: 245, faculty: 78, staff: 34 },
    { date: '2024-01-09', students: 298, faculty: 82, staff: 41 },
    { date: '2024-01-10', students: 267, faculty: 89, staff: 38 },
    { date: '2024-01-11', students: 321, faculty: 94, staff: 45 },
    { date: '2024-01-12', students: 289, faculty: 87, staff: 42 },
    { date: '2024-01-13', students: 178, faculty: 56, staff: 28 },
    { date: '2024-01-14', students: 156, faculty: 48, staff: 22 }
  ];

  const forumActivityData = [
    { month: 'Aug', posts: 142, replies: 398, views: 2847 },
    { month: 'Sep', posts: 189, replies: 512, views: 3654 },
    { month: 'Oct', posts: 234, replies: 687, views: 4821 },
    { month: 'Nov', posts: 198, replies: 598, views: 4234 },
    { month: 'Dec', posts: 156, replies: 445, views: 3567 },
    { month: 'Jan', posts: 267, replies: 743, views: 5432 }
  ];

  const ticketDistribution = [
    { name: 'Technical', value: 45, color: '#3B82F6' },
    { name: 'Academic', value: 32, color: '#10B981' },
    { name: 'Facilities', value: 18, color: '#F59E0B' },
    { name: 'Administrative', value: 15, color: '#EF4444' }
  ];

  const departmentUsage = [
    { department: 'Computer Science', students: 423, faculty: 34 },
    { department: 'Mathematics', students: 312, faculty: 28 },
    { department: 'Physics', students: 245, faculty: 22 },
    { department: 'Engineering', students: 389, faculty: 31 },
    { department: 'Business', students: 467, faculty: 29 },
    { department: 'Arts', students: 234, faculty: 19 }
  ];

  const systemMetrics = {
    totalUsers: 1247,
    activeUsers: 891,
    totalPosts: 2456,
    totalTickets: 342,
    responseTime: '2.3h',
    satisfaction: 4.2
  };

  const getChangePercentage = (current, previous) => {
    const change = ((current - previous) / previous) * 100;
    return { value: Math.abs(change).toFixed(1), isPositive: change > 0 };
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      month: 'short',
      day: 'numeric'
    });
  };

  return (
    <div className="page-container py-8">
      {/* Header */}
      <div className="section-header">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="section-title flex items-center">
              <ChartBarIcon className="h-8 w-8 mr-3 text-blue-600" />
              Analytics Dashboard
            </h1>
            <p className="section-subtitle">
              Monitor system performance and user engagement metrics
            </p>
          </div>
          <div className="flex space-x-2">
            <select
              value={selectedPeriod}
              onChange={(e) => setSelectedPeriod(e.target.value)}
              className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            >
              <option value="7d">Last 7 days</option>
              <option value="30d">Last 30 days</option>
              <option value="90d">Last 3 months</option>
              <option value="1y">Last year</option>
            </select>
          </div>
        </div>
      </div>

      {/* Key Metrics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-6 gap-6 mb-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Total Users</p>
              <p className="text-2xl font-semibold text-gray-900">{systemMetrics.totalUsers.toLocaleString()}</p>
              <div className="flex items-center mt-1">
                <ArrowUpIcon className="h-4 w-4 text-green-500 mr-1" />
                <span className="text-sm text-green-600">12.3%</span>
              </div>
            </div>
            <UserIcon className="h-8 w-8 text-blue-600" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Active Users</p>
              <p className="text-2xl font-semibold text-gray-900">{systemMetrics.activeUsers.toLocaleString()}</p>
              <div className="flex items-center mt-1">
                <ArrowUpIcon className="h-4 w-4 text-green-500 mr-1" />
                <span className="text-sm text-green-600">8.7%</span>
              </div>
            </div>
            <EyeIcon className="h-8 w-8 text-green-600" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Forum Posts</p>
              <p className="text-2xl font-semibold text-gray-900">{systemMetrics.totalPosts.toLocaleString()}</p>
              <div className="flex items-center mt-1">
                <ArrowUpIcon className="h-4 w-4 text-green-500 mr-1" />
                <span className="text-sm text-green-600">15.2%</span>
              </div>
            </div>
            <ChatBubbleLeftRightIcon className="h-8 w-8 text-purple-600" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Support Tickets</p>
              <p className="text-2xl font-semibold text-gray-900">{systemMetrics.totalTickets.toLocaleString()}</p>
              <div className="flex items-center mt-1">
                <ArrowDownIcon className="h-4 w-4 text-red-500 mr-1" />
                <span className="text-sm text-red-600">5.1%</span>
              </div>
            </div>
            <ExclamationTriangleIcon className="h-8 w-8 text-orange-600" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Avg Response</p>
              <p className="text-2xl font-semibold text-gray-900">{systemMetrics.responseTime}</p>
              <div className="flex items-center mt-1">
                <ArrowDownIcon className="h-4 w-4 text-green-500 mr-1" />
                <span className="text-sm text-green-600">18.5%</span>
              </div>
            </div>
            <ClockIcon className="h-8 w-8 text-blue-600" />
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500">Satisfaction</p>
              <p className="text-2xl font-semibold text-gray-900">{systemMetrics.satisfaction}/5.0</p>
              <div className="flex items-center mt-1">
                <ArrowUpIcon className="h-4 w-4 text-green-500 mr-1" />
                <span className="text-sm text-green-600">3.2%</span>
              </div>
            </div>
            <div className="text-yellow-400 text-2xl">★</div>
          </div>
        </div>
      </div>

      {/* Charts Section */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 mb-8">
        {/* User Activity Chart */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex justify-between items-center mb-6">
            <h3 className="text-lg font-semibold text-gray-900">Daily User Activity</h3>
            <select
              value={selectedMetric}
              onChange={(e) => setSelectedMetric(e.target.value)}
              className="border border-gray-300 rounded px-3 py-1 text-sm"
            >
              <option value="users">All Users</option>
              <option value="students">Students Only</option>
              <option value="faculty">Faculty Only</option>
            </select>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={userActivityData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="date" 
                tickFormatter={formatDate}
                fontSize={12}
              />
              <YAxis fontSize={12} />
              <Tooltip 
                labelFormatter={formatDate}
                formatter={(value, name) => [value, name.charAt(0).toUpperCase() + name.slice(1)]}
              />
              <Legend />
              <Area 
                type="monotone" 
                dataKey="students" 
                stackId="1"
                stroke="#3B82F6" 
                fill="#3B82F6" 
                fillOpacity={0.6}
                name="Students"
              />
              <Area 
                type="monotone" 
                dataKey="faculty" 
                stackId="1"
                stroke="#10B981" 
                fill="#10B981" 
                fillOpacity={0.6}
                name="Faculty"
              />
              <Area 
                type="monotone" 
                dataKey="staff" 
                stackId="1"
                stroke="#F59E0B" 
                fill="#F59E0B" 
                fillOpacity={0.6}
                name="Staff"
              />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Ticket Distribution */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Ticket Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={ticketDistribution}
                cx="50%"
                cy="50%"
                outerRadius={100}
                fill="#8884d8"
                dataKey="value"
                label={({ name, percent }) => `${name}: ${(percent * 100).toFixed(0)}%`}
              >
                {ticketDistribution.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Forum Activity and Department Usage */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        {/* Forum Activity Trend */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Forum Activity Trend</h3>
          <ResponsiveContainer width="100%" height={300}>
            <LineChart data={forumActivityData}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="month" fontSize={12} />
              <YAxis fontSize={12} />
              <Tooltip />
              <Legend />
              <Line 
                type="monotone" 
                dataKey="posts" 
                stroke="#3B82F6" 
                strokeWidth={2}
                name="Posts"
              />
              <Line 
                type="monotone" 
                dataKey="replies" 
                stroke="#10B981" 
                strokeWidth={2}
                name="Replies"
              />
              <Line 
                type="monotone" 
                dataKey="views" 
                stroke="#F59E0B" 
                strokeWidth={2}
                name="Views"
              />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Department Usage */}
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">Department Usage</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={departmentUsage} margin={{ left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis 
                dataKey="department" 
                fontSize={10}
                angle={-45}
                textAnchor="end"
                height={80}
              />
              <YAxis fontSize={12} />
              <Tooltip />
              <Legend />
              <Bar dataKey="students" fill="#3B82F6" name="Students" />
              <Bar dataKey="faculty" fill="#10B981" name="Faculty" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* System Health Indicators */}
      <div className="mt-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <h3 className="text-lg font-semibold text-gray-900 mb-6">System Health</h3>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            <div className="text-center">
              <div className="w-16 h-16 mx-auto bg-green-100 rounded-full flex items-center justify-center mb-3">
                <span className="text-2xl font-bold text-green-600">98%</span>
              </div>
              <p className="text-sm font-medium text-gray-900">Uptime</p>
              <p className="text-xs text-gray-500">Last 30 days</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 mx-auto bg-blue-100 rounded-full flex items-center justify-center mb-3">
                <span className="text-2xl font-bold text-blue-600">1.2s</span>
              </div>
              <p className="text-sm font-medium text-gray-900">Load Time</p>
              <p className="text-xs text-gray-500">Average</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 mx-auto bg-yellow-100 rounded-full flex items-center justify-center mb-3">
                <span className="text-2xl font-bold text-yellow-600">3</span>
              </div>
              <p className="text-sm font-medium text-gray-900">Open Issues</p>
              <p className="text-xs text-gray-500">Critical: 0</p>
            </div>
            <div className="text-center">
              <div className="w-16 h-16 mx-auto bg-purple-100 rounded-full flex items-center justify-center mb-3">
                <span className="text-2xl font-bold text-purple-600">2.1GB</span>
              </div>
              <p className="text-sm font-medium text-gray-900">Storage Used</p>
              <p className="text-xs text-gray-500">Of 10GB limit</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminAnalytics;
