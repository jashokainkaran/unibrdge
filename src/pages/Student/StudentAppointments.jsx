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
  KeyIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '../../contexts/AuthContext';
import { dbQueries } from '../../lib/supabase';
import toast from 'react-hot-toast';

const StudentAppointments = () => {
  const { user } = useAuth();
  const [selectedView, setSelectedView] = useState('list');
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [appointments, setAppointments] = useState([]);
  const [lecturers, setLecturers] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [newAppointment, setNewAppointment] = useState({
    lecturerId: '',
    title: '',
    date: '',
    time: '',
    meetingType: 'in-person',
    description: '',
    duration: 30
  });

  const timeSlots = [
    '09:00 AM',
    '09:30 AM', 
    '10:00 AM',
    '10:30 AM',
    '11:00 AM',
    '11:30 AM',
    '02:00 PM',
    '02:30 PM',
    '03:00 PM',
    '03:30 PM',
    '04:00 PM',
    '04:30 PM'
  ];

  // Filter time slots based on selected date
  const getAvailableTimeSlots = () => {
    if (!newAppointment.date) return timeSlots;
    
    const today = getSriLankaDate();
    if (newAppointment.date !== today) return timeSlots;
    
    // For today, filter out past time slots
    return timeSlots.filter(slot => isValidTimeForToday(newAppointment.date, slot));
  };

  // Helper function to get current date in Sri Lanka time
  const getSriLankaDate = () => {
    const now = new Date();
    // Sri Lanka is UTC+5:30
    const sriLankaTime = new Date(now.getTime() + (5.5 * 60 * 60 * 1000));
    return sriLankaTime.toISOString().split('T')[0];
  };

  // Helper function to get current time in Sri Lanka
  const getSriLankaTime = () => {
    const now = new Date();
    const sriLankaTime = new Date(now.getTime() + (5.5 * 60 * 60 * 1000));
    return sriLankaTime.toTimeString().split(' ')[0]; // Returns HH:MM:SS
  };

  // Helper function to validate if selected time is in the future for today
  const isValidTimeForToday = (selectedDate, selectedTime) => {
    const today = getSriLankaDate();
    if (selectedDate !== today) return true; // Not today, so any time is fine
    
    const currentTime = getSriLankaTime();
    const selected24Hour = convertTo12HourTo24Hour(selectedTime);
    
    return selected24Hour > currentTime;
  };

  // Convert 12-hour time to 24-hour format for comparison
  const convertTo12HourTo24Hour = (time12h) => {
    const [time, modifier] = time12h.split(' ');
    let [hours, minutes] = time.split(':');
    
    if (hours === '12') {
      hours = '00';
    }
    
    if (modifier === 'PM') {
      hours = parseInt(hours, 10) + 12;
    }
    
    return `${hours.toString().padStart(2, '0')}:${minutes}:00`;
  };

  // Load data on component mount
  useEffect(() => {
    loadData();
  }, [user]);

  // Clear time selection if it becomes invalid when date changes
  useEffect(() => {
    if (newAppointment.date && newAppointment.time) {
      if (!isValidTimeForToday(newAppointment.date, newAppointment.time)) {
        setNewAppointment(prev => ({ ...prev, time: '' }));
      }
    }
  }, [newAppointment.date]);

  const loadData = async () => {
    if (!user?.id) return;
    
    try {
      setIsLoading(true);
      
      // Load appointments and lecturers in parallel
      const [appointmentsData, lecturersData] = await Promise.all([
        dbQueries.getAppointments(user.id, 'student'),
        dbQueries.getLecturers()
      ]);
      
      setAppointments(appointmentsData || []);
      setLecturers(lecturersData || []);
      
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error('Failed to load appointments');
    } finally {
      setIsLoading(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'confirmed':
        return <CheckCircleIcon className="h-5 w-5 text-green-500" />;
      case 'pending':
        return <ExclamationTriangleIcon className="h-5 w-5 text-yellow-500" />;
      default:
        return <ClockIcon className="h-5 w-5 text-secondary-500" />;
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'confirmed':
        return 'bg-green-100 text-green-700';
      case 'pending':
        return 'bg-yellow-100 text-yellow-700';
      default:
        return 'bg-secondary-100 text-secondary-700';
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!user?.id) {
      toast.error('Please log in to book an appointment');
      return;
    }

    // Validate required fields
    if (!newAppointment.lecturerId || !newAppointment.title || !newAppointment.date || !newAppointment.time) {
      toast.error('Please fill in all required fields');
      return;
    }

    // Validate time for today's appointments
    if (!isValidTimeForToday(newAppointment.date, newAppointment.time)) {
      toast.error('Please select a future time for today\'s appointments');
      return;
    }

    try {
      setIsSubmitting(true);
      
      const appointmentData = {
        student_id: user.id,
        lecturer_id: newAppointment.lecturerId,
        title: newAppointment.title,
        description: newAppointment.description,
        appointment_date: newAppointment.date,
        appointment_time: newAppointment.time,
        meeting_type: newAppointment.meetingType,
        duration: newAppointment.duration,
        status: 'pending'
      };

      let createdAppointment;
      
      if (newAppointment.meetingType === 'online') {
        // Create appointment with Zoom meeting
        createdAppointment = await dbQueries.createAppointmentWithZoom(appointmentData, 'student');
        
        if (createdAppointment) {
          toast.success('Appointment booked successfully!');
        } else {
          toast.success('Appointment booked successfully! Meeting details will be provided by lecturer.');
        }
      } else {
        // Create regular in-person appointment
        createdAppointment = await dbQueries.createAppointment(appointmentData, 'student');
        toast.success('In-person appointment booked successfully!');
      }

      if (createdAppointment) {
        // Reset form and close modal
        setNewAppointment({
          lecturerId: '',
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
      console.error('Error booking appointment:', error);
      toast.error('Failed to book appointment. Please try again.');
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleJoinMeeting = (appointment) => {
    if (appointment.zoom_join_url) {
      // Open Zoom meeting in new tab
      window.open(appointment.zoom_join_url, '_blank', 'noopener,noreferrer');
      toast.success('Opening Zoom meeting...');
    } else {
      toast.error('Meeting link not available');
    }
  };

  const copyMeetingInfo = (appointment) => {
    const meetingInfo = `
Meeting: ${appointment.title}
Date: ${formatDate(appointment.start_time)}
Time: ${formatTime(appointment.start_time)}
Type: ${appointment.meeting_type === 'virtual' ? 'Online Meeting' : 'In-person Meeting'}
    `.trim();
    
    navigator.clipboard.writeText(meetingInfo).then(() => {
      toast.success('Meeting information copied to clipboard');
    }).catch(() => {
      toast.error('Failed to copy meeting information');
    });
  };

  const getMeetingTypeIcon = (meetingType) => {
    return meetingType === 'online' ? (
      <VideoCameraIcon className="w-4 h-4 text-blue-600" />
    ) : (
      <MapPinIcon className="w-4 h-4 text-green-600" />
    );
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString('en-US', {
      weekday: 'long',
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    });
  };

  const formatTime = (dateString) => {
    return new Date(dateString).toLocaleTimeString('en-US', {
      hour: 'numeric',
      minute: '2-digit',
      hour12: true
    });
  };

  const upcomingAppointments = appointments.filter(app => 
    new Date(app.start_time) >= new Date()
  );

  const pastAppointments = appointments.filter(app => 
    new Date(app.start_time) < new Date()
  );

  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="glass-surface p-5 md:p-6 rounded-2xl flex flex-col md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-2xl font-bold gradient-text tracking-tight">Appointments</h1>
          <p className="text-slate-600 mt-1 text-sm">Schedule and manage your meetings with lecturers</p>
        </div>
        <button
          onClick={() => setShowBookingModal(true)}
          className="relative mt-4 md:mt-0 flex items-center gap-2 px-6 py-3 rounded-full font-semibold text-white bg-gradient-to-br from-blue-600 via-blue-500 to-indigo-600 shadow-[0_6px_18px_-4px_rgba(37,99,235,0.65),0_2px_4px_-1px_rgba(0,0,0,0.4)] hover:shadow-[0_10px_28px_-4px_rgba(37,99,235,0.75),0_4px_8px_-2px_rgba(0,0,0,0.45)] active:translate-y-[2px] transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-400/60 focus:ring-offset-2 focus:ring-offset-blue-100 group overflow-hidden"
        >
          <span className="absolute inset-0 rounded-full bg-[linear-gradient(140deg,rgba(255,255,255,0.55),rgba(255,255,255,0)_45%)] mix-blend-soft-light opacity-70 pointer-events-none" />
          <PlusIcon className="h-5 w-5" />
          <span className="relative">Book Appointment</span>
        </button>
      </div>

      {/* View Toggle */}
      <div className="glass-surface p-4 rounded-2xl">
        <div className="flex bg-white/40 backdrop-blur-xl border border-white/40 rounded-full p-1 w-fit shadow-inner">
          <button
            onClick={() => setSelectedView('list')}
            className={`relative px-5 py-2 text-sm font-medium rounded-full transition-all ${selectedView==='list' ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-[0_4px_16px_-4px_rgba(37,99,235,0.6)]' : 'text-slate-600 hover:text-slate-800'} `}
          >
            {selectedView==='list' && <span className="absolute inset-0 rounded-full bg-[linear-gradient(150deg,rgba(255,255,255,0.5),rgba(255,255,255,0)_45%)] mix-blend-soft-light" />}
            <span className="relative">List View</span>
          </button>
          <button
            onClick={() => setSelectedView('calendar')}
            className={`relative px-5 py-2 text-sm font-medium rounded-full transition-all ${selectedView==='calendar' ? 'bg-gradient-to-r from-blue-600 to-indigo-600 text-white shadow-[0_4px_16px_-4px_rgba(37,99,235,0.6)]' : 'text-slate-600 hover:text-slate-800'} `}
          >
            {selectedView==='calendar' && <span className="absolute inset-0 rounded-full bg-[linear-gradient(150deg,rgba(255,255,255,0.5),rgba(255,255,255,0)_45%)] mix-blend-soft-light" />}
            <span className="relative">Calendar View</span>
          </button>
        </div>
      </div>

      {selectedView === 'list' ? (
        <div className="space-y-6">
          {/* Upcoming Appointments */}
          <div className="glass-surface p-6 rounded-2xl">
            <h2 className="text-lg font-semibold text-slate-800 mb-5 flex items-center">
              <CalendarDaysIcon className="h-5 w-5 mr-2 text-blue-600" />
              Upcoming Appointments
            </h2>
            
            {upcomingAppointments.length > 0 ? (
              <div className="space-y-4">
                {upcomingAppointments.map((appointment) => (
                  <div key={appointment.id} className="relative rounded-2xl p-5 bg-white/55 backdrop-blur-xl border border-white/50 shadow-[0_4px_18px_-6px_rgba(0,0,0,0.25)] hover:shadow-[0_8px_28px_-6px_rgba(0,0,0,0.35)] transition-all">
                    <div className="flex items-start justify-between">
                      <div className="flex items-start gap-3">
                        {getStatusIcon(appointment.status)}
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold text-slate-800 leading-snug">{appointment.title}</h3>
                          <p className="text-slate-600 text-sm mb-3">
                            {appointment.lecturer?.name || 'Lecturer'}
                          </p>
                          <div className="flex flex-wrap gap-x-6 gap-y-2 text-[13px] text-slate-500 mb-3">
                            <span className="flex items-center gap-1"><CalendarDaysIcon className="h-4 w-4" />{formatDate(appointment.start_time)}</span>
                            <span className="flex items-center gap-1"><ClockIcon className="h-4 w-4" />{formatTime(appointment.start_time)}</span>
                        {appointment.meeting_type && (
                          <span className="flex items-center gap-1">
                            {getMeetingTypeIcon(appointment.meeting_type === 'virtual' ? 'online' : 'in-person')}
                            {appointment.meeting_type === 'virtual' ? 'Online' : 'In-person'}
                          </span>
                        )}
                          </div>

                          {appointment.description && (<p className="text-sm text-slate-600 mb-3 leading-relaxed line-clamp-3">{appointment.description}</p>)}

                          <div className="flex flex-wrap gap-2 text-[11px] font-medium">
                            <span className={`px-2 py-1 rounded-full ring-1 ring-inset ${getStatusColor(appointment.status)} bg-white/40 backdrop-blur-md capitalize`}>{appointment.status}</span>
                            <span className={`px-2 py-1 rounded-full ${appointment.meeting_type === 'virtual' ? 'bg-blue-500/15 text-blue-700 ring-1 ring-blue-500/30' : 'bg-green-500/15 text-green-700 ring-1 ring-green-500/30'}`}>{appointment.meeting_type === 'virtual' ? 'Online' : 'In-person'}</span>
                            {appointment.end_time && (<span className="px-2 py-1 rounded-full bg-slate-500/10 text-slate-600 ring-1 ring-slate-500/20">{Math.round((new Date(appointment.end_time) - new Date(appointment.start_time)) / (1000 * 60))} min</span>)}
                          </div>
                        </div>
                      </div>
                      
                      <div className="flex flex-col space-y-2">
                        {/* Zoom integration will be added when database schema is updated */}
                        {appointment.meeting_type === 'virtual' && (
                          <div className="text-sm text-blue-600">
                            Online meeting - Link will be provided by lecturer
                          </div>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <CalendarDaysIcon className="h-12 w-12 text-secondary-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-secondary-900 mb-2">No upcoming appointments</h3>
                <p className="text-secondary-600">Book an appointment with a lecturer to get started.</p>
              </div>
            )}
          </div>

          {/* Past Appointments */}
          {pastAppointments.length > 0 && (
            <div className="glass-surface p-6 rounded-2xl">
              <h2 className="text-lg font-semibold text-slate-800 mb-5 flex items-center">
                <ClockIcon className="h-5 w-5 mr-2 text-slate-600" />
                Past Appointments
              </h2>
              <div className="space-y-3">
                {pastAppointments.slice(0, 3).map((appointment) => (
                  <div key={appointment.id} className="relative rounded-xl p-4 bg-white/55 backdrop-blur-xl border border-white/50 shadow-sm hover:shadow-md transition">
                    <div className="flex items-center justify-between gap-4">
                      <div className="space-y-1">
                        <h4 className="font-medium text-slate-700 text-sm">{appointment.title}</h4>
                        <p className="text-[11px] text-slate-500">{appointment.lecturer?.name || 'Lecturer'}</p>
                        <p className="text-[10px] font-medium text-slate-400 tracking-wide">{formatDate(appointment.start_time)} • {formatTime(appointment.start_time)}</p>
                      </div>
                      <div className="flex items-center gap-2">
                        {appointment.meeting_type === 'virtual' && (<span className="px-2 py-1 rounded-full bg-blue-500/15 text-blue-700 text-[11px] font-medium ring-1 ring-blue-500/30">Online</span>)}
                        <span className={`px-2 py-1 rounded-full text-[11px] font-medium ring-1 ring-inset ${getStatusColor(appointment.status)} bg-white/40 backdrop-blur-md capitalize`}>{appointment.status}</span>
                      </div>
                    </div>
                  </div>
                ))}
                {pastAppointments.length > 3 && (
                  <button className="text-blue-600 hover:text-blue-700 text-sm font-semibold">
                    View all past appointments
                  </button>
                )}
              </div>
            </div>
          )}
        </div>
      ) : (
        /* Calendar View */
        <div className="glass-surface p-10 rounded-2xl text-center">
          <CalendarDaysIcon className="h-12 w-12 text-slate-400 mx-auto mb-4" />
          <h3 className="text-lg font-semibold text-slate-800 mb-2">Calendar View</h3>
            <p className="text-slate-600 text-sm">Calendar integration coming soon!</p>
        </div>
      )}

      {/* Booking Modal */}
      {showBookingModal && (
        <div className="fixed inset-0 flex items-center justify-center p-4 z-50">
          <div className="absolute inset-0 bg-slate-900/40 backdrop-blur-sm" onClick={()=>setShowBookingModal(false)} />
          <div className="modal-glass max-w-lg">
            <h2 className="text-xl font-bold gradient-text mb-4">Book Appointment</h2>
            
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Appointment Title <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  value={newAppointment.title}
                  onChange={(e) => setNewAppointment(prev => ({ ...prev, title: e.target.value }))}
                  placeholder="e.g., Project Discussion, Office Hours"
                  className="w-full px-3 py-2.5 rounded-xl bg-white/70 backdrop-blur-xl border border-slate-200/60 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 text-sm shadow-inner"
                  required
                />
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Select Lecturer <span className="text-red-500">*</span>
                </label>
                <select
                  value={newAppointment.lecturerId}
                  onChange={(e) => setNewAppointment(prev => ({ ...prev, lecturerId: e.target.value }))}
                  className="w-full px-3 py-2.5 rounded-xl bg-white/70 backdrop-blur-xl border border-slate-200/60 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 text-sm shadow-inner"
                  required
                >
                  <option value="">Choose a lecturer</option>
                  {lecturers.map(lecturer => (
                    <option key={lecturer.id} value={lecturer.id}>
                      {lecturer.name} - {lecturer.subject || 'General'}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Date <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="date"
                    value={newAppointment.date}
                    onChange={(e) => setNewAppointment(prev => ({ ...prev, date: e.target.value }))}
                    min={getSriLankaDate()}
                    className="w-full px-3 py-2.5 rounded-xl bg-white/70 backdrop-blur-xl border border-slate-200/60 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 text-sm shadow-inner"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-slate-700 mb-2">
                    Time <span className="text-red-500">*</span>
                  </label>
                  <select
                    value={newAppointment.time}
                    onChange={(e) => setNewAppointment(prev => ({ ...prev, time: e.target.value }))}
                    className="w-full px-3 py-2.5 rounded-xl bg-white/70 backdrop-blur-xl border border-slate-200/60 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 text-sm shadow-inner"
                    required
                  >
                    <option value="">Select time</option>
                    {getAvailableTimeSlots().map(slot => (
                      <option key={slot} value={slot}>{slot}</option>
                    ))}
                  </select>
                  {newAppointment.date === getSriLankaDate() && getAvailableTimeSlots().length === 0 && (
                    <p className="text-sm text-red-600 mt-1">
                      No available time slots for today. Please select a future date.
                    </p>
                  )}
                </div>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Duration
                </label>
                <select
                  value={newAppointment.duration}
                  onChange={(e) => setNewAppointment(prev => ({ ...prev, duration: parseInt(e.target.value) }))}
                  className="w-full px-3 py-2.5 rounded-xl bg-white/70 backdrop-blur-xl border border-slate-200/60 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 text-sm shadow-inner"
                >
                  <option value={30}>30 minutes</option>
                  <option value={45}>45 minutes</option>
                  <option value={60}>1 hour</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Meeting Type <span className="text-red-500">*</span>
                </label>
                <div className="grid grid-cols-2 gap-3">
                  <label className="flex items-center p-3 rounded-xl cursor-pointer bg-white/55 backdrop-blur-xl border border-white/50 hover:bg-white/70 transition">
                    <input
                      type="radio"
                      value="in-person"
                      checked={newAppointment.meetingType === 'in-person'}
                      onChange={(e) => setNewAppointment(prev => ({ ...prev, meetingType: e.target.value }))}
                      className="text-primary-600 focus:ring-primary-500"
                    />
                    <div className="ml-3">
                      <MapPinIcon className="w-5 h-5 text-green-600 mb-1" />
                      <span className="text-sm font-medium text-secondary-900">In-person</span>
                      <p className="text-xs text-secondary-600">Meet at office</p>
                    </div>
                  </label>
                  <label className="flex items-center p-3 rounded-xl cursor-pointer bg-white/55 backdrop-blur-xl border border-white/50 hover:bg-white/70 transition">
                    <input
                      type="radio"
                      value="online"
                      checked={newAppointment.meetingType === 'online'}
                      onChange={(e) => setNewAppointment(prev => ({ ...prev, meetingType: e.target.value }))}
                      className="text-primary-600 focus:ring-primary-500"
                    />
                    <div className="ml-3">
                      <VideoCameraIcon className="w-5 h-5 text-blue-600 mb-1" />
                      <span className="text-sm font-medium text-secondary-900">Online</span>
                      <p className="text-xs text-secondary-600">Zoom meeting</p>
                    </div>
                  </label>
                </div>
                {newAppointment.meetingType === 'online' && (
                  <div className="mt-2 p-3 rounded-xl bg-blue-500/10 border border-blue-400/30 backdrop-blur-xl">
                    <div className="flex items-start">
                      <VideoCameraIcon className="w-5 h-5 text-blue-600 mt-0.5 mr-2" />
                      <div>
                        <p className="text-sm font-medium text-blue-800">Zoom Meeting</p>
                        <p className="text-xs text-blue-600">
                          A Zoom meeting link will be automatically created and sent to the lecturer via messages after booking.
                        </p>
                      </div>
                    </div>
                  </div>
                )}
              </div>

              <div>
                <label className="block text-sm font-semibold text-slate-700 mb-2">
                  Purpose (Optional)
                </label>
                <textarea
                  value={newAppointment.description}
                  onChange={(e) => setNewAppointment(prev => ({ ...prev, description: e.target.value }))}
                  placeholder="Brief description of what you'd like to discuss..."
                  rows={3}
                  className="w-full px-3 py-2.5 rounded-xl bg-white/70 backdrop-blur-xl border border-slate-200/60 focus:outline-none focus:ring-2 focus:ring-blue-500/40 focus:border-blue-500 text-sm shadow-inner"
                />
              </div>

              <div className="flex justify-end space-x-3 mt-6">
                <button
                  type="button"
                  onClick={() => setShowBookingModal(false)}
                  className="btn-secondary"
                  disabled={isSubmitting}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="relative flex items-center gap-2 px-6 py-3 rounded-full font-semibold text-white bg-gradient-to-br from-blue-600 via-blue-500 to-indigo-600 shadow-[0_6px_18px_-4px_rgba(37,99,235,0.65),0_2px_4px_-1px_rgba(0,0,0,0.4)] hover:shadow-[0_10px_28px_-4px_rgba(37,99,235,0.75),0_4px_8px_-2px_rgba(0,0,0,0.45)] active:translate-y-[2px] transition-all duration-300 focus:outline-none focus:ring-2 focus:ring-blue-400/60 focus:ring-offset-2 focus:ring-offset-blue-100 disabled:opacity-50 disabled:cursor-not-allowed"
                  disabled={isSubmitting || !newAppointment.lecturerId || !newAppointment.title || !newAppointment.date || !newAppointment.time}
                >
                  <span className="absolute inset-0 rounded-full bg-[linear-gradient(150deg,rgba(255,255,255,0.55),rgba(255,255,255,0)_45%)] mix-blend-soft-light" />
                  {isSubmitting ? (
                    <>
                      <div className="animate-spin rounded-full h-4 w-4 border-2 border-white/40 border-t-white"></div>
                      Booking...
                    </>
                  ) : (
                    'Book Appointment'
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

export default StudentAppointments;
