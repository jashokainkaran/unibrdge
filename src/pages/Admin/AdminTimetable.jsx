import React, { useState, useEffect } from 'react';
import { 
  ClockIcon, 
  PlusIcon,
  PencilIcon,
  TrashIcon,
  FunnelIcon,
  MagnifyingGlassIcon,
  CalendarDaysIcon,
  XMarkIcon
} from '@heroicons/react/24/outline';
import { api } from '../../lib/supabase';

const AdminTimetable = () => {
  const [selectedView, setSelectedView] = useState('week');
  const [selectedDepartment, setSelectedDepartment] = useState('all');
  const [searchTerm, setSearchTerm] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [editingEntry, setEditingEntry] = useState(null);
  const [timetableEntries, setTimetableEntries] = useState([]);
  const [batches, setBatches] = useState([]);
  const [subjects, setSubjects] = useState([]);
  const [lecturers, setLecturers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  // Form state
  const [formData, setFormData] = useState({
    subject_id: '',
    day_of_week: '',
    start_time: '',
    end_time: '',
    room: '',
    notes: ''
  });

  const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  const timeSlots = [
    '09:00', '09:30', '10:00', '10:30', '11:00', '11:30',
    '12:00', '12:30', '13:00', '13:30', '14:00', '14:30',
    '15:00', '15:30', '16:00', '16:30', '17:00', '17:30'
  ];

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      setLoading(true);
      setError('');
      
      const [entriesData, batchesData, subjectsData] = await Promise.all([
        api.getAllTimetableEntries(),
        api.getBatches(),
        api.getSubjects()
      ]);
      
      console.log('Loaded subjects:', subjectsData);
      console.log('Loaded batches:', batchesData);
      console.log('Loaded timetable entries:', entriesData);
      
      setTimetableEntries(entriesData);
      setBatches(batchesData);
      setSubjects(subjectsData);
    } catch (err) {
      console.error('Error loading data:', err);
      setError('Failed to load timetable data. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  const departments = [...new Set(batches.map(batch => batch.department))];

  const filteredEntries = timetableEntries.filter(entry => {
    const matchesDepartment = selectedDepartment === 'all' || 
      entry.subject?.batch?.department === selectedDepartment;
    
    const matchesSearch = searchTerm === '' || 
      entry.subject?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.subject?.lecturer?.full_name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.subject?.batch?.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
      entry.room?.toLowerCase().includes(searchTerm.toLowerCase());
    
    return matchesDepartment && matchesSearch;
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    try {
      setError('');
      
      if (editingEntry) {
        await api.updateTimetableEntry(editingEntry.id, formData);
      } else {
        await api.createTimetableEntry(formData);
      }
      
      await loadData();
      resetForm();
      setShowAddModal(false);
      setEditingEntry(null);
    } catch (err) {
      console.error('Error saving timetable entry:', err);
      setError(err.message || 'Failed to save timetable entry');
    }
  };

  const handleEdit = (entry) => {
    setEditingEntry(entry);
    setFormData({
      subject_id: entry.subject_id,
      day_of_week: entry.day_of_week,
      start_time: entry.start_time,
      end_time: entry.end_time,
      room: entry.room,
      notes: entry.notes || ''
    });
    setShowAddModal(true);
  };

  const handleDelete = async (id) => {
    if (!confirm('Are you sure you want to delete this timetable entry?')) {
      return;
    }
    
    try {
      setError('');
      await api.deleteTimetableEntry(id);
      await loadData();
    } catch (err) {
      console.error('Error deleting timetable entry:', err);
      setError('Failed to delete timetable entry');
    }
  };

  const resetForm = () => {
    setFormData({
      subject_id: '',
      day_of_week: '',
      start_time: '',
      end_time: '',
      room: '',
      notes: ''
    });
  };

  const formatTime = (time) => {
    if (!time) return '';
    return time.substring(0, 5); // Get HH:MM from HH:MM:SS
  };

  // Group entries by day for week view
  const entriesByDay = days.reduce((acc, day) => {
    acc[day] = filteredEntries
      .filter(entry => {
        // Map day numbers to day names (assuming 1=Monday, 2=Tuesday, etc.)
        const dayNames = {
          1: 'Monday',
          2: 'Tuesday', 
          3: 'Wednesday',
          4: 'Thursday',
          5: 'Friday'
        };
        return dayNames[entry.day_of_week] === day;
      })
      .sort((a, b) => a.start_time.localeCompare(b.start_time));
    return acc;
  }, {});

  if (loading) {
    return (
      <div className="page-container py-8">
        <div className="flex items-center justify-center h-64">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="page-container py-8">
      {/* Header */}
      <div className="section-header">
        <div className="flex justify-between items-start">
          <div>
            <h1 className="section-title flex items-center">
              <ClockIcon className="h-8 w-8 mr-3 text-blue-600" />
              Global Timetable Management
            </h1>
            <p className="section-subtitle">
              Manage university-wide class schedules and room allocations
            </p>
          </div>
          <button 
            onClick={() => setShowAddModal(true)}
            className="btn-primary"
          >
            <PlusIcon className="h-5 w-5 mr-2" />
            Add Schedule
          </button>
        </div>
      </div>

      {/* Filters and Controls */}
      <div className="mb-6">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex flex-wrap gap-4 items-center">
            {/* View Toggle */}
            <div className="flex bg-gray-100 rounded-lg p-1">
              <button
                onClick={() => setSelectedView('week')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                  selectedView === 'week'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Week View
              </button>
              <button
                onClick={() => setSelectedView('day')}
                className={`px-4 py-2 rounded-md text-sm font-medium transition-all ${
                  selectedView === 'day'
                    ? 'bg-white text-blue-600 shadow-sm'
                    : 'text-gray-600 hover:text-gray-900'
                }`}
              >
                Day View
              </button>
            </div>

            {/* Department Filter */}
            <div className="flex items-center space-x-2">
              <FunnelIcon className="h-5 w-5 text-gray-400" />
              <select
                value={selectedDepartment}
                onChange={(e) => setSelectedDepartment(e.target.value)}
                className="border border-gray-300 rounded-lg px-3 py-2 text-sm focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                <option value="all">All Departments</option>
                {departments.map(dept => (
                  <option key={dept} value={dept}>{dept}</option>
                ))}
              </select>
            </div>

            {/* Search */}
            <div className="relative flex-1 max-w-md">
              <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                placeholder="Search subjects, lecturers, or rooms..."
                className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>
        </div>
      </div>

      {/* Timetable Grid */}
      {selectedView === 'week' ? (
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 overflow-hidden">
          <div className="overflow-x-auto">
            <table className="min-w-full">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Time
                  </th>
                  {days.map(day => (
                    <th key={day} className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                      {day}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {timeSlots.map(timeSlot => (
                  <tr key={timeSlot}>
                    <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">
                      {timeSlot}
                    </td>
                    {days.map(day => {
                      const dayNumber = days.indexOf(day) + 1; // Monday=1, Tuesday=2, etc.
                      
                      const dayClasses = timetableEntries.filter(item => {
                        // Check if this entry matches the day and time slot
                        const entryStartTime = formatTime(item.start_time);
                        const matches = item.day_of_week === dayNumber && entryStartTime === timeSlot;
                        return matches;
                      });
                      
                      return (
                        <td key={day} className="px-6 py-4 whitespace-nowrap align-top">
                          {dayClasses.map(classItem => (
                            <div
                              key={classItem.id}
                              className="bg-blue-50 border border-blue-200 rounded-lg p-3 mb-2 hover:bg-blue-100 transition-colors cursor-pointer"
                            >
                              <div className="font-medium text-sm text-blue-900">
                                {classItem.subject?.name || 'Subject'} ({classItem.subject?.code || 'N/A'})
                              </div>
                              <div className="text-xs text-blue-700">
                                {classItem.subject?.lecturer?.full_name || 'No Lecturer Assigned'}
                              </div>
                              <div className="text-blue-600 mt-1">
                                {classItem.subject?.batch?.name || 'Batch'} • {classItem.room || 'Room'}
                              </div>
                              <div className="text-blue-500 mt-1">
                                {formatTime(classItem.start_time)} - {formatTime(classItem.end_time)}
                              </div>
                              <div className="mt-2 flex space-x-1">
                                <button
                                  onClick={() => handleEdit(classItem)}
                                  className="p-1 text-blue-600 hover:text-blue-800 transition-colors"
                                  title="Edit"
                                >
                                  <PencilIcon className="h-3 w-3" />
                                </button>
                                <button
                                  onClick={() => handleDelete(classItem.id)}
                                  className="p-1 text-red-600 hover:text-red-800 transition-colors"
                                  title="Delete"
                                >
                                  <TrashIcon className="h-3 w-3" />
                                </button>
                              </div>
                            </div>
                          ))}
                        </td>
                      );
                    })}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        /* List View */
        <div className="space-y-4">
          {filteredEntries.map((item) => (
            <div key={item.id} className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center space-x-4">
                    <div className="flex-shrink-0">
                      <CalendarDaysIcon className="h-8 w-8 text-blue-600" />
                    </div>
                    <div>
                      <h3 className="text-lg font-semibold text-gray-900">
                        {item.subject?.name} ({item.subject?.code})
                      </h3>
                      <p className="text-sm text-gray-600">
                        {item.subject?.lecturer?.full_name || 'No Lecturer Assigned'} • {item.subject?.batch?.name}
                      </p>
                      <div className="flex items-center space-x-4 mt-1">
                        <span className="text-sm text-gray-500">
                          {['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'][item.day_of_week - 1]}, {formatTime(item.start_time)} - {formatTime(item.end_time)}
                        </span>
                        <span className="text-sm text-gray-500">
                          {item.room}
                        </span>
                        <span className="badge badge-primary">
                          {item.subject?.batch?.department}
                        </span>
                      </div>
                    </div>
                  </div>
                </div>
                <div className="flex items-center space-x-2">
                  <button 
                    onClick={() => handleEdit(item)}
                    className="p-2 text-gray-400 hover:text-blue-600 transition-colors"
                  >
                    <PencilIcon className="h-5 w-5" />
                  </button>
                  <button 
                    onClick={() => handleDelete(item.id)}
                    className="p-2 text-gray-400 hover:text-red-600 transition-colors"
                  >
                    <TrashIcon className="h-5 w-5" />
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* Statistics Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6 mt-8">
        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <ClockIcon className="h-8 w-8 text-blue-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Classes</p>
              <p className="text-2xl font-semibold text-gray-900">{filteredEntries.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <CalendarDaysIcon className="h-8 w-8 text-green-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Active Schedules</p>
              <p className="text-2xl font-semibold text-gray-900">{timetableEntries.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <FunnelIcon className="h-8 w-8 text-yellow-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Departments</p>
              <p className="text-2xl font-semibold text-gray-900">{departments.length}</p>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl shadow-sm border border-gray-200 p-6">
          <div className="flex items-center">
            <div className="flex-shrink-0">
              <PlusIcon className="h-8 w-8 text-purple-600" />
            </div>
            <div className="ml-4">
              <p className="text-sm font-medium text-gray-500">Total Subjects</p>
              <p className="text-2xl font-semibold text-gray-900">{subjects.length}</p>
            </div>
          </div>
        </div>
      </div>

      {/* Add/Edit Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center" style={{zIndex: 9999}}>
          <div className="bg-white rounded-xl shadow-xl w-full max-w-md mx-4" style={{position: 'relative', zIndex: 10000}}>
            <div className="flex items-center justify-between p-6 border-b border-gray-200">
              <h3 className="text-lg font-semibold text-gray-900">
                {editingEntry ? 'Edit Schedule' : 'Add New Schedule'}
              </h3>
              <button
                onClick={() => {
                  setShowAddModal(false);
                  setEditingEntry(null);
                  resetForm();
                }}
                className="text-gray-400 hover:text-gray-600"
              >
                <XMarkIcon className="h-6 w-6" />
              </button>
            </div>

            <form onSubmit={handleSubmit} className="p-6 space-y-4">
              {error && (
                <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm">
                  {error}
                </div>
              )}

              {/* Subject Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Subject
                </label>
                <select
                  value={formData.subject_id}
                  onChange={(e) => setFormData({ ...formData, subject_id: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="">Select a subject</option>
                  {subjects.map((subject) => (
                    <option key={subject.id} value={subject.id}>
                      {subject.name} ({subject.code}) - {subject.batch?.name} - {subject.lecturer?.full_name || 'No Lecturer'}
                    </option>
                  ))}
                </select>
              </div>

              {/* Day of Week */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Day of Week
                </label>
                <select
                  value={formData.day_of_week}
                  onChange={(e) => setFormData({ ...formData, day_of_week: parseInt(e.target.value) })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  required
                >
                  <option value="">Select a day</option>
                  <option value={1}>Monday</option>
                  <option value={2}>Tuesday</option>
                  <option value={3}>Wednesday</option>
                  <option value={4}>Thursday</option>
                  <option value={5}>Friday</option>
                </select>
              </div>

              {/* Time Slots */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    Start Time
                  </label>
                  <select
                    value={formData.start_time}
                    onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  >
                    <option value="">Select time</option>
                    {timeSlots.map((time) => (
                      <option key={time} value={time}>
                        {time}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">
                    End Time
                  </label>
                  <select
                    value={formData.end_time}
                    onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
                    className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                    required
                  >
                    <option value="">Select time</option>
                    {timeSlots.map((time) => (
                      <option key={time} value={time}>
                        {time}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Room */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Room
                </label>
                <input
                  type="text"
                  value={formData.room}
                  onChange={(e) => setFormData({ ...formData, room: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  placeholder="e.g., Room 101"
                />
              </div>

              {/* Notes */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Notes
                </label>
                <textarea
                  value={formData.notes}
                  onChange={(e) => setFormData({ ...formData, notes: e.target.value })}
                  className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-blue-500"
                  rows="3"
                  placeholder="Additional notes..."
                />
              </div>

              {/* Form Actions */}
              <div className="flex space-x-3 pt-4">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddModal(false);
                    setEditingEntry(null);
                    resetForm();
                  }}
                  className="flex-1 px-4 py-2 border border-gray-300 rounded-lg text-gray-700 hover:bg-gray-50 transition-colors"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="flex-1 bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors"
                >
                  {editingEntry ? 'Update Schedule' : 'Add Schedule'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default AdminTimetable;
