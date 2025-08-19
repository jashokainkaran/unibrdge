import React, { useState, useEffect } from 'react';
import { 
  CalendarDaysIcon,
  ClockIcon,
  VideoCameraIcon,
  MapPinIcon,
  PlusIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  UserIcon,
  LinkIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  EyeIcon
} from '@heroicons/react/24/outline';
import toast from 'react-hot-toast';
import { useAuth } from '../../contexts/AuthContext';
import { dbQueries } from '../../lib/supabase';

const LecturerAppointments = () => {
  const { user } = useAuth();
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [selectedAppointment, setSelectedAppointment] = useState(null);
  const [appointments, setAppointments] = useState([]);
  const [students, setStudents] = useState([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isLoading, setIsLoading] = useState(true);
  const [view, setView] = useState('week'); // 'day', 'week', 'month'
  
  const [newAppointment, setNewAppointment] = useState({
    studentId: '',
    title: '',
    date: '',
    time: '',
    meetingType: 'in-person',
    description: '',
    duration: 30
  });

  // Initialize data
  useEffect(() => {
    if (user) {
      loadData();
    }
  }, [user]);

  const loadData = async () => {
    try {
      setIsLoading(true);
      console.log('Loading lecturer appointments data...');
      
      // Load appointments and students
      const [appointmentsData, studentsData] = await Promise.all([
        dbQueries.getAppointments(user.id, 'lecturer'),
        dbQueries.getStudents()
      ]);
      
      setAppointments(appointmentsData || []);
      setStudents(studentsData || []);
      
      console.log('Lecturer appointments loaded:', appointmentsData?.length || 0);
      console.log('Students loaded:', studentsData?.length || 0);
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Failed to load appointments');
    } finally {
      setIsLoading(false);
    }
  };

  // Get today's date in Sri Lanka timezone
  const getSriLankaDate = () => {
    const today = new Date();
    const sriLankaOffset = 5.5 * 60; // Sri Lanka is UTC+5:30
    const utc = today.getTime() + (today.getTimezoneOffset() * 60000);
    const sriLankaTime = new Date(utc + (sriLankaOffset * 60000));
    return sriLankaTime.toISOString().split('T')[0];
  };

  // Generate time slots
  const getAvailableTimeSlots = () => {
    const slots = [];
    for (let hour = 8; hour <= 17; hour++) {
      for (let minute = 0; minute < 60; minute += 30) {
        const time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
        const period = hour >= 12 ? 'PM' : 'AM';
        const displayHour = hour > 12 ? hour - 12 : hour === 0 ? 12 : hour;
        const displayTime = `${displayHour}:${minute.toString().padStart(2, '0')} ${period}`;
        slots.push(displayTime);
      }
    }
    return slots;
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!newAppointment.studentId || !newAppointment.title || !newAppointment.date || !newAppointment.time) {
      toast.error('Please fill in all required fields');
      return;
    }

    try {
      setIsSubmitting(true);
      
      const appointmentData = {
        student_id: newAppointment.studentId,
        lecturer_id: user.id,
        title: newAppointment.title,
        description: newAppointment.description,
        appointment_date: newAppointment.date,
        appointment_time: newAppointment.time,
        meeting_type: newAppointment.meetingType,
        duration: newAppointment.duration,
        status: 'pending'  // Use 'pending' instead of 'scheduled'
      };

      let createdAppointment;
      
      if (newAppointment.meetingType === 'online') {
        // Create appointment with Zoom meeting
        createdAppointment = await dbQueries.createAppointmentWithZoom(appointmentData, 'lecturer');
        
        if (createdAppointment) {
          toast.success('Appointment scheduled successfully with Zoom meeting!');
        } else {
          toast.success('Appointment scheduled successfully! Meeting details will be provided later.');
        }
      } else {
        // Create regular in-person appointment
        createdAppointment = await dbQueries.createAppointment(appointmentData, 'lecturer');
        toast.success('In-person appointment scheduled successfully!');
      }

      if (createdAppointment) {
        // Reset form and close modal
        setNewAppointment({
          studentId: '',
          title: '',
          date: '',
          time: '',
          meetingType: 'in-person',
          description: '',
          duration: 30
        });
        setShowBookingModal(false);
        
        // Reload appointments
        await loadData();
      }

    } catch (error) {
      console.error('Error scheduling appointment:', error);
      toast.error('Failed to schedule appointment. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  // Calculate stats
  const stats = [
    {
      name: 'Total Appointments',
      value: appointments.length,
      icon: CalendarDaysIcon,
      color: 'bg-blue-500'
    },
    {
      name: 'This Week',
      value: appointments.filter(app => {
        const appointmentDate = new Date(app.start_time);
        const now = new Date();
        const weekStart = new Date(now.setDate(now.getDate() - now.getDay()));
        const weekEnd = new Date(now.setDate(now.getDate() - now.getDay() + 6));
        return appointmentDate >= weekStart && appointmentDate <= weekEnd;
      }).length,
      icon: ClockIcon,
      color: 'bg-green-500'
    },
    {
      name: 'Scheduled',
      value: appointments.filter(app => app.status === 'scheduled').length,
      icon: ExclamationTriangleIcon,
      color: 'bg-yellow-500'
    },
    {
      name: 'Completed',
      value: appointments.filter(app => app.status === 'confirmed').length,
      icon: CheckCircleIcon,
      color: 'bg-purple-500'
    }
  ];

  // Get appointments for a specific date
  const getAppointmentsForDate = (date) => {
    const appointmentDate = new Date(date);
    return appointments.filter(appointment => {
      const appDate = new Date(appointment.start_time);
      return appDate.toDateString() === appointmentDate.toDateString();
    });
  };

  // Navigation functions
  const prevWeek = () => {
    const current = new Date(selectedDate);
    current.setDate(current.getDate() - 7);
    setSelectedDate(current.toISOString().split('T')[0]);
  };

  const nextWeek = () => {
    const current = new Date(selectedDate);
    current.setDate(current.getDate() + 7);
    setSelectedDate(current.toISOString().split('T')[0]);
  };

  // Get week view data
  const getAppointmentsForWeek = () => {
    const startOfWeek = new Date(selectedDate);
    const day = startOfWeek.getDay();
    const diff = startOfWeek.getDate() - day + (day === 0 ? -6 : 1); // Adjust when day is Sunday
    startOfWeek.setDate(diff);

    const weekDays = [];
    for (let i = 0; i < 7; i++) {
      const currentDay = new Date(startOfWeek);
      currentDay.setDate(startOfWeek.getDate() + i);
      weekDays.push({
        date: currentDay.toISOString().split('T')[0],
        dayName: currentDay.toLocaleDateString('en-US', { weekday: 'short' }),
        dayNumber: currentDay.getDate(),
        appointments: getAppointmentsForDate(currentDay.toISOString().split('T')[0])
      });
    }
    return weekDays;
  };

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600 mx-auto"></div>
          <p className="mt-4 text-secondary-600">Loading appointments...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8 lecturer-theme">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold gradient-text-green tracking-tight">My Appointments</h1>
          <p className="mt-1 text-sm text-secondary-600/90">Schedule and manage appointments with students</p>
        </div>
        <div>
          <button
            onClick={() => setShowBookingModal(true)}
            className="inline-flex items-center px-5 py-2 rounded-xl bg-emerald-500/90 hover:bg-emerald-500 text-white font-medium shadow-lg shadow-emerald-700/30 backdrop-blur focus:outline-none focus:ring-2 focus:ring-emerald-400/60 transition"
          >
            <PlusIcon className="h-5 w-5 mr-2" />
            Schedule Appointment
          </button>
        </div>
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

      {/* Calendar Navigation */}
      <div className="glass-surface rounded-2xl p-4 border border-emerald-400/20 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="flex items-center gap-4 flex-wrap">
          <button
            onClick={prevWeek}
            className="px-4 py-2 rounded-xl bg-white/25 hover:bg-white/40 text-secondary-800 text-sm font-medium backdrop-blur border border-emerald-400/30 transition"
          >
            ← Previous Week
          </button>
          <h2 className="text-lg font-semibold gradient-text-green">
            Week of {new Date(getAppointmentsForWeek()[0].date).toLocaleDateString('en-US', { month: 'long', day: 'numeric', year: 'numeric' })}
          </h2>
          <button
            onClick={nextWeek}
            className="px-4 py-2 rounded-xl bg-white/25 hover:bg-white/40 text-secondary-800 text-sm font-medium backdrop-blur border border-emerald-400/30 transition"
          >
            Next Week →
          </button>
        </div>
        <div className="flex gap-2">
          {['day', 'week', 'month'].map((viewType) => (
            <button
              key={viewType}
              onClick={() => setView(viewType)}
              className={`px-4 py-2 rounded-xl text-sm font-medium transition border backdrop-blur ${
                view === viewType
                  ? 'bg-emerald-500/25 text-emerald-700 border-emerald-500/40 shadow-inner'
                  : 'bg-white/20 hover:bg-white/35 text-secondary-600 border-transparent'
              }`}
            >
              {viewType.charAt(0).toUpperCase() + viewType.slice(1)}
            </button>
          ))}
        </div>
      </div>

      {/* Week View */}
      {view === 'week' && (
        <div className="glass-surface rounded-2xl overflow-hidden border border-emerald-400/30">
          <div className="grid grid-cols-7 divide-x divide-emerald-500/10">
            {getAppointmentsForWeek().map((day, index) => (
              <div key={index} className="p-4 min-h-[260px] flex flex-col">
                <div className="text-center mb-3">
                  <p className="text-xs font-medium uppercase tracking-wide text-emerald-700/70">{day.dayName}</p>
                  <p className={`text-lg font-semibold ${
                    day.date === getSriLankaDate()
                      ? 'text-emerald-600 drop-shadow'
                      : 'text-secondary-900'
                  }`}>
                    {day.dayNumber}
                  </p>
                </div>
                <div className="space-y-2 flex-1 overflow-y-auto pr-1 custom-scrollbar">
                  {day.appointments.map((appointment) => (
                    <div
                      key={appointment.id}
                      className={`p-2 rounded-xl text-[11px] cursor-pointer border backdrop-blur transition shadow-sm hover:shadow ${
                        appointment.status === 'scheduled' ? 'bg-amber-500/15 text-amber-800 border-amber-400/30' :
                        appointment.status === 'confirmed' ? 'bg-emerald-500/20 text-emerald-800 border-emerald-400/40' :
                        'bg-white/25 text-secondary-800 border-emerald-400/20'
                      }`}
                      onClick={() => setSelectedAppointment(appointment)}
                    >
                      <p className="font-semibold leading-tight line-clamp-2">{appointment.title}</p>
                      <p className="text-[10px] opacity-75 mt-0.5">
                        {new Date(appointment.start_time).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}
                      </p>
                      <div className="flex items-center mt-1 gap-1 opacity-80">
                        {appointment.meeting_type === 'virtual' ? (
                          <VideoCameraIcon className="w-3 h-3" />
                        ) : (
                          <MapPinIcon className="w-3 h-3" />
                        )}
                        <UserIcon className="w-3 h-3" />
                      </div>
                    </div>
                  ))}
                  {day.appointments.length === 0 && (
                    <p className="text-[10px] text-secondary-500/70 text-center py-2 italic">No appointments</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Appointment Details Modal */}
      {selectedAppointment && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="glass-float-card p-6 w-full max-w-md border border-emerald-400/30 shadow-2xl shadow-emerald-900/30">
            <h3 className="text-lg font-semibold gradient-text-green mb-5 tracking-tight">Appointment Details</h3>
            <div className="space-y-4 text-sm">
              <div className="flex items-start justify-between">
                <div className="space-y-2 flex-1 pr-4">
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700/70">Title</p>
                    <p className="text-secondary-900 font-medium">{selectedAppointment.title}</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700/70">Student</p>
                    <p className="text-secondary-900">{selectedAppointment.student?.full_name || 'Unknown Student'}</p>
                  </div>
                  <div>
                    <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700/70">Date & Time</p>
                    <p className="text-secondary-900">
                      {new Date(selectedAppointment.start_time).toLocaleDateString('en-US', { weekday: 'long', year: 'numeric', month: 'long', day: 'numeric' })}
                      {' '}at{' '}
                      {new Date(selectedAppointment.start_time).toLocaleTimeString('en-US', { hour: 'numeric', minute: '2-digit', hour12: true })}
                    </p>
                  </div>
                </div>
                <div className="flex flex-col items-end gap-3">
                  <span className={`px-2 py-1 rounded-full text-[10px] font-semibold tracking-wide border backdrop-blur ${
                    selectedAppointment.status === 'scheduled' ? 'bg-amber-500/15 text-amber-700 border-amber-400/30' :
                    selectedAppointment.status === 'confirmed' ? 'bg-emerald-500/25 text-emerald-700 border-emerald-400/40' :
                    'bg-white/25 text-secondary-700 border-emerald-400/25'
                  }`}>
                    {selectedAppointment.status?.charAt(0).toUpperCase() + selectedAppointment.status?.slice(1)}
                  </span>
                  <div className="flex items-center gap-2 px-2 py-1 rounded-lg bg-white/25 border border-emerald-400/30">
                    {selectedAppointment.meeting_type === 'virtual' ? (
                      <VideoCameraIcon className="w-4 h-4 text-emerald-600" />
                    ) : (
                      <MapPinIcon className="w-4 h-4 text-emerald-600" />
                    )}
                    <span className="text-[11px] font-medium text-secondary-800">
                      {selectedAppointment.meeting_type === 'virtual' ? 'Online Meeting' : 'In-person Meeting'}
                    </span>
                  </div>
                </div>
              </div>
              {selectedAppointment.description && (
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700/70">Description</p>
                  <p className="text-secondary-900 leading-relaxed text-sm">{selectedAppointment.description}</p>
                </div>
              )}
              {selectedAppointment.meeting_url && (
                <div>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-emerald-700/70 mb-1">Meeting Link</p>
                  <a
                    href={selectedAppointment.meeting_url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-700 text-xs font-medium border border-emerald-400/30 transition"
                  >
                    <LinkIcon className="w-4 h-4" />
                    Join Meeting
                  </a>
                </div>
              )}
            </div>
            <div className="flex justify-end mt-6">
              <button
                onClick={() => setSelectedAppointment(null)}
                className="px-4 py-2 rounded-xl bg-white/25 hover:bg-white/40 text-secondary-800 text-sm font-medium backdrop-blur border border-emerald-400/30 transition"
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* New Appointment Modal */}
      {showBookingModal && (
        <div className="fixed inset-0 bg-black/60 backdrop-blur-sm flex items-center justify-center p-4 z-50">
          <div className="relative w-full max-w-md max-h-[90vh] overflow-y-auto rounded-2xl bg-neutral-50 shadow-2xl border border-neutral-200 custom-scrollbar p-0">
            {/* Modal Header with Close Button */}
            <div className="flex items-center justify-between px-6 pt-6 pb-2 border-b border-neutral-200">
              <h2 className="mx-auto text-2xl font-bold text-neutral-800 tracking-tight text-center w-full">Schedule Appointment</h2>
              <button
                type="button"
                onClick={() => setShowBookingModal(false)}
                className="absolute right-6 top-6 p-2 rounded-full hover:bg-neutral-200 focus:outline-none focus:ring-2 focus:ring-emerald-400/60 transition"
                aria-label="Close"
              >
                <svg className="h-5 w-5 text-neutral-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-6 px-6 py-6">
              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1 flex items-center">
                  Appointment Title
                  <span className="ml-1 text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={newAppointment.title}
                  onChange={(e) => setNewAppointment(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="e.g., Office Hours, Project Discussion"
                  className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-base text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/40 focus:border-emerald-400 transition"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1 flex items-center">
                  Select Student
                  <span className="ml-1 text-red-500">*</span>
                </label>
                <select
                  value={newAppointment.studentId}
                  onChange={(e) => setNewAppointment(prev => ({ ...prev, studentId: e.target.value }))}
                  className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-base text-neutral-800 focus:outline-none focus:ring-2 focus:ring-emerald-400/40 focus:border-emerald-400 transition"
                  required
                >
                  <option value="">Choose a student</option>
                  {students.map(student => (
                    <option key={student.id} value={student.id}>
                      {student.full_name} - {student.email}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1 flex items-center">
                    Date
                    <span className="ml-1 text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={newAppointment.date}
                    onChange={(e) => setNewAppointment(prev => ({ ...prev, date: e.target.value }))}
                    min={getSriLankaDate()}
                    className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-base text-neutral-800 focus:outline-none focus:ring-2 focus:ring-emerald-400/40 focus:border-emerald-400 transition"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-neutral-700 mb-1 flex items-center">
                    Time
                    <span className="ml-1 text-red-500">*</span>
                  </label>
                  <select
                    value={newAppointment.time}
                    onChange={(e) => setNewAppointment(prev => ({ ...prev, time: e.target.value }))}
                    className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-base text-neutral-800 focus:outline-none focus:ring-2 focus:ring-emerald-400/40 focus:border-emerald-400 transition"
                    required
                  >
                    <option value="">Select time</option>
                    {getAvailableTimeSlots().map(slot => (
                      <option key={slot} value={slot}>{slot}</option>
                    ))}
                  </select>
                  {newAppointment.date === getSriLankaDate() && getAvailableTimeSlots().length === 0 && (
                    <p className="text-xs text-red-600 mt-1">
                      No available time slots for today. Please select a future date.
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">Duration</label>
                <select
                  value={newAppointment.duration}
                  onChange={(e) => setNewAppointment(prev => ({ ...prev, duration: parseInt(e.target.value) }))}
                  className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-base text-neutral-800 focus:outline-none focus:ring-2 focus:ring-emerald-400/40 focus:border-emerald-400 transition"
                >
                  <option value={30}>30 minutes</option>
                  <option value={45}>45 minutes</option>
                  <option value={60}>1 hour</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1 flex items-center">
                  Meeting Type
                  <span className="ml-1 text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className={`flex-1 flex items-center p-3 border-2 rounded-xl cursor-pointer transition ${newAppointment.meetingType === 'in-person' ? 'border-emerald-500 bg-emerald-50' : 'border-neutral-200 bg-white hover:bg-neutral-100'}`}>
                    <input
                      type="radio"
                      value="in-person"
                      checked={newAppointment.meetingType === 'in-person'}
                      onChange={(e) => setNewAppointment(prev => ({ ...prev, meetingType: e.target.value }))}
                      className="text-emerald-600 focus:ring-emerald-500"
                    />
                    <div className="ml-3">
                      <MapPinIcon className="w-5 h-5 text-emerald-600 mb-1" />
                      <span className="text-base font-semibold text-neutral-800">In-person</span>
                      <p className="text-xs text-neutral-500">Meet at office</p>
                    </div>
                  </label>
                  <label className={`flex-1 flex items-center p-3 border-2 rounded-xl cursor-pointer transition ${newAppointment.meetingType === 'online' ? 'border-emerald-500 bg-emerald-50' : 'border-neutral-200 bg-white hover:bg-neutral-100'}`}>
                    <input
                      type="radio"
                      value="online"
                      checked={newAppointment.meetingType === 'online'}
                      onChange={(e) => setNewAppointment(prev => ({ ...prev, meetingType: e.target.value }))}
                      className="text-emerald-600 focus:ring-emerald-500"
                    />
                    <div className="ml-3">
                      <VideoCameraIcon className="w-5 h-5 text-emerald-600 mb-1" />
                      <span className="text-base font-semibold text-neutral-800">Online</span>
                      <p className="text-xs text-neutral-500">Zoom meeting</p>
                    </div>
                  </label>
                </div>
                {newAppointment.meetingType === 'online' && (
                  <div className="mt-2 p-3 rounded-xl bg-emerald-50 border border-emerald-100">
                    <div className="flex items-start gap-2">
                      <VideoCameraIcon className="w-5 h-5 text-emerald-600 mt-0.5" />
                      <div>
                        <p className="text-base font-semibold text-emerald-700">Zoom Meeting</p>
                        <p className="text-xs text-emerald-700/80 leading-relaxed">
                          A Zoom meeting link will be automatically created and sent to the student via messages after scheduling.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-medium text-neutral-700 mb-1">Purpose <span className="text-neutral-400 text-xs font-normal">(Optional)</span></label>
                <textarea
                  value={newAppointment.description}
                  onChange={(e) => setNewAppointment(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Brief description of what you'd like to discuss..."
                  rows={3}
                  className="w-full rounded-lg border border-neutral-300 bg-white px-3 py-2 text-base text-neutral-800 placeholder-neutral-400 focus:outline-none focus:ring-2 focus:ring-emerald-400/40 focus:border-emerald-400 transition"
                />
              </div>

              <div className="flex justify-end gap-3 mt-8 border-t border-neutral-200 pt-6">
                <button
                  type="button"
                  onClick={() => setShowBookingModal(false)}
                  className="px-5 py-2 rounded-lg bg-neutral-200 hover:bg-neutral-300 text-neutral-800 text-base font-medium border border-neutral-300 transition focus:outline-none focus:ring-2 focus:ring-emerald-400/60"
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="inline-flex items-center px-5 py-2 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white text-base font-semibold shadow focus:outline-none focus:ring-2 focus:ring-emerald-400/60 transition"
                  disabled={isSubmitting || !newAppointment.studentId || !newAppointment.title || !newAppointment.date || !newAppointment.time}
                >
                  {isSubmitting ? (
                    <>
                      <svg className="animate-spin -ml-1 mr-3 h-4 w-4 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                        <path className="opacity-75" fill="currentColor" d="m4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                      </svg>
                      Scheduling...
                    </>
                  ) : (
                    'Schedule Appointment'
                  )}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

export default LecturerAppointments;
