import React, { useState } from 'react';
import { 
  ClockIcon, 
  PlusIcon, 
  PencilIcon, 
  TrashIcon,
  CalendarDaysIcon,
  MapPinIcon,
  AcademicCapIcon
} from '@heroicons/react/24/outline';
import { useAuth } from '../../contexts/AuthContext';

const LecturerTimetable = () => {
  const { user } = useAuth();
  const [selectedWeek, setSelectedWeek] = useState('current');
  const [showAddModal, setShowAddModal] = useState(false);
  const [newClass, setNewClass] = useState({
    subject: '',
    day: '',
    time: '',
    duration: '',
    room: '',
    batch: ''
  });

  // Generate timetable based on user's subjects
  const generateTimetable = () => {
    const days = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
    const timeSlots = [
      '09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00'
    ];
    
    const subjects = user?.subjects || ['Computer Science 101', 'Data Structures', 'Algorithms'];
    const batches = ['CS-2024-A', 'CS-2024-B', 'CS-2023-A'];
    
    const timetable = {};
    days.forEach(day => {
      timetable[day] = [];
      // Add some random classes for demonstration
      const numClasses = Math.floor(Math.random() * 3) + 1;
      for (let i = 0; i < numClasses; i++) {
        timetable[day].push({
          id: `${day}-${i}`,
          subject: subjects[Math.floor(Math.random() * subjects.length)],
          time: timeSlots[Math.floor(Math.random() * timeSlots.length)],
          duration: '1 hour',
          room: `Room ${Math.floor(Math.random() * 20) + 101}`,
          batch: batches[Math.floor(Math.random() * batches.length)],
          type: Math.random() > 0.5 ? 'Lecture' : 'Lab'
        });
      }
      // Sort by time
      timetable[day].sort((a, b) => a.time.localeCompare(b.time));
    });
    
    return timetable;
  };

  const [timetable] = useState(generateTimetable());

  const handleAddClass = () => {
    // Add class logic here
    console.log('Adding class:', newClass);
    setShowAddModal(false);
    setNewClass({
      subject: '',
      day: '',
      time: '',
      duration: '',
      room: '',
      batch: ''
    });
  };

  const stats = [
    { name: 'Classes This Week', value: Object.values(timetable).flat().length, icon: ClockIcon, color: 'from-emerald-600 to-green-600' },
    { name: 'Total Subjects', value: user?.subjects?.length || 3, icon: AcademicCapIcon, color: 'from-teal-500 to-emerald-500' },
    { name: 'Active Batches', value: '5', icon: CalendarDaysIcon, color: 'from-green-500 to-emerald-600' },
    { name: 'Room Bookings', value: '12', icon: MapPinIcon, color: 'from-emerald-500 to-teal-500' }
  ];

  return (
    <div className="space-y-6 -mt-2">
      {/* Hero / Header */}
  <div className="relative glass-surface gradient-accent-ring p-4 sm:p-6 md:p-7 overflow-hidden">
        <div className="absolute inset-0 opacity-40 pointer-events-none">
          <div className="absolute -top-14 -right-14 w-48 h-48 bg-gradient-to-br from-emerald-500/30 to-green-500/30 blur-3xl rounded-full" />
          <div className="absolute bottom-0 left-1/2 -translate-x-1/2 w-72 h-72 bg-gradient-to-tr from-green-400/20 to-teal-400/20 blur-3xl rounded-full" />
        </div>
  <div className="relative z-10 flex flex-col md:flex-row md:items-center md:justify-between gap-6">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold gradient-text-green tracking-tight">Timetable Manager</h1>
            <p className="mt-2 text-sm md:text-base text-slate-600 max-w-xl leading-relaxed">Manage and optimize your weekly teaching schedule, classes, and room allocations.</p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <select
              value={selectedWeek}
              onChange={(e) => setSelectedWeek(e.target.value)}
              className="glass-tile !p-2 text-sm font-medium text-slate-600 pr-9"
            >
              <option value="current">Current Week</option>
              <option value="next">Next Week</option>
              <option value="custom">Custom Range</option>
            </select>
            <button
              onClick={() => setShowAddModal(true)}
              className="glass-tile !p-2.5 flex items-center space-x-2 bg-gradient-to-r from-emerald-600 to-green-600 text-white shadow-[0_4px_14px_-2px_rgba(16,185,129,0.55)] hover:shadow-[0_6px_18px_-2px_rgba(16,185,129,0.65)] transition-all"
            >
              <PlusIcon className="h-4 w-4" />
              <span className="text-sm font-semibold">Add Class</span>
            </button>
          </div>
        </div>
      </div>

      {/* Stats */}
  <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
        {stats.map(stat => (
          <div key={stat.name} className="glass-tile flex items-center space-x-3 !p-4">
            <div className={`w-11 h-11 rounded-xl bg-gradient-to-br ${stat.color} flex items-center justify-center text-white shadow-inner`}>
              <stat.icon className="h-5 w-5" />
            </div>
            <div>
              <p className="text-[11px] uppercase tracking-wide font-medium text-slate-500">{stat.name}</p>
              <p className="text-xl font-semibold text-slate-800 -mt-0.5">{stat.value}</p>
            </div>
          </div>
        ))}
      </div>

      {/* Timetable Grid */}
  <div className="glass-surface p-0">
  <div className="px-4 sm:px-6 py-4 border-b border-white/30 backdrop-blur-xl bg-white/40">
          <h3 className="text-base font-semibold text-slate-800 flex items-center">
            <ClockIcon className="h-5 w-5 mr-2 text-emerald-600" /> Weekly Schedule
          </h3>
        </div>
        <div className="w-full">
          <table className="w-full table-fixed divide-y divide-white/20 text-[10px] sm:text-xs md:text-sm">
            <thead className="bg-white/50 backdrop-blur-xl">
              <tr>
                <th className="px-1 sm:px-2 py-2 text-left text-[9px] sm:text-[10px] font-semibold tracking-wide text-slate-600 uppercase whitespace-nowrap">Time</th>
                {Object.keys(timetable).map(day => (
                  <th key={day} className="px-1 sm:px-2 py-2 text-left text-[9px] sm:text-[10px] font-semibold tracking-wide text-slate-600 uppercase whitespace-nowrap">{day}</th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-white/10">
              {['09:00', '10:00', '11:00', '12:00', '13:00', '14:00', '15:00', '16:00'].map(time => (
                <tr key={time} className="align-top">
                  <td className="px-1 sm:px-2 py-2 text-[10px] sm:text-xs font-semibold text-slate-700 whitespace-nowrap">{time}</td>
                  {Object.keys(timetable).map(day => {
                    const classAtTime = timetable[day].find(cls => cls.time === time);
                    return (
                      <td key={`${day}-${time}`} className="px-0.5 sm:px-2 py-1 sm:py-2 align-top">
                        {classAtTime ? (
                          <div className="glass-tile !p-1 sm:!p-2 border-l-4 border-emerald-500/60 min-w-[60px] max-w-[110px] md:max-w-xs">
                            <div className="flex flex-col gap-1 sm:flex-row sm:items-start sm:justify-between sm:gap-2">
                              <div className="min-w-0">
                                <p className="text-[10px] sm:text-xs font-semibold text-slate-800 truncate">{classAtTime.subject}</p>
                                <p className="text-[9px] sm:text-[10px] text-slate-500 mt-0.5">{classAtTime.room} • {classAtTime.batch}</p>
                                <p className="text-[9px] sm:text-[10px] text-emerald-600 mt-0.5 font-medium">{classAtTime.type} • {classAtTime.duration}</p>
                              </div>
                              <div className="flex space-x-1 flex-shrink-0 mt-1 sm:mt-0">
                                <button className="p-1 text-slate-400 hover:text-emerald-600 transition-colors"><PencilIcon className="h-4 w-4" /></button>
                                <button className="p-1 text-red-400 hover:text-red-600 transition-colors"><TrashIcon className="h-4 w-4" /></button>
                              </div>
                            </div>
                          </div>
                        ) : (
                          <div className="h-10 sm:h-16 rounded-lg flex items-center justify-center border-2 border-dashed border-slate-300/50 hover:border-emerald-400/60 transition-colors min-w-[60px]">
                            <button onClick={() => setShowAddModal(true)} className="text-[9px] sm:text-[10px] font-medium text-slate-400 hover:text-emerald-600 transition-colors">Add Class</button>
                          </div>
                        )}
                      </td>
                    );
                  })}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Add Class Modal */}
      {showAddModal && (
        <div className="fixed inset-0 bg-slate-900/50 backdrop-blur-sm flex items-center justify-center z-50 p-2 sm:p-4">
          <div className="modal-glass w-full max-w-lg mx-auto">
            <h3 className="text-lg font-semibold text-slate-800 mb-4 gradient-text-green">Add New Class</h3>
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold tracking-wide text-slate-600 mb-1 uppercase">
                  Subject
                </label>
                <select
                  value={newClass.subject}
                  onChange={(e) => setNewClass({...newClass, subject: e.target.value})}
                  className="forum-select"
                >
                  <option value="">Select Subject</option>
                  {user?.subjects?.map(subject => (
                    <option key={subject} value={subject}>{subject}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold tracking-wide text-slate-600 mb-1 uppercase">
                  Day
                </label>
                <select
                  value={newClass.day}
                  onChange={(e) => setNewClass({...newClass, day: e.target.value})}
                  className="forum-select"
                >
                  <option value="">Select Day</option>
                  <option value="Monday">Monday</option>
                  <option value="Tuesday">Tuesday</option>
                  <option value="Wednesday">Wednesday</option>
                  <option value="Thursday">Thursday</option>
                  <option value="Friday">Friday</option>
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold tracking-wide text-slate-600 mb-1 uppercase">
                  Time
                </label>
                <input
                  type="time"
                  value={newClass.time}
                  onChange={(e) => setNewClass({...newClass, time: e.target.value})}
                  className="forum-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold tracking-wide text-slate-600 mb-1 uppercase">
                  Room
                </label>
                <input
                  type="text"
                  value={newClass.room}
                  onChange={(e) => setNewClass({...newClass, room: e.target.value})}
                  placeholder="e.g., Room 101"
                  className="forum-input"
                />
              </div>
              <div>
                <label className="block text-xs font-semibold tracking-wide text-slate-600 mb-1 uppercase">
                  Batch
                </label>
                <input
                  type="text"
                  value={newClass.batch}
                  onChange={(e) => setNewClass({...newClass, batch: e.target.value})}
                  placeholder="e.g., CS-2024-A"
                  className="forum-input"
                />
              </div>
            </div>
            <div className="flex justify-end space-x-3 mt-6">
              <button onClick={() => setShowAddModal(false)} className="glass-tile !p-2 px-4 text-sm font-medium text-slate-600 hover:text-slate-800">Cancel</button>
              <button onClick={handleAddClass} className="glass-tile !p-2 px-5 bg-gradient-to-r from-emerald-600 to-green-600 text-white font-semibold text-sm shadow-[0_4px_14px_-2px_rgba(16,185,129,0.55)] hover:shadow-[0_6px_18px_-2px_rgba(16,185,129,0.65)]">Add Class</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default LecturerTimetable;
