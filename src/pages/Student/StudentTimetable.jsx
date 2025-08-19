import React from 'react';
import { ClockIcon, MapPinIcon, AcademicCapIcon } from '@heroicons/react/24/outline';
import { mockTimetable } from '../../data/mockData';

const StudentTimetable = () => {
  const weekDays = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'];
  
  // Group timetable by day (mock data for demonstration)
  const timetableByDay = {
    Monday: mockTimetable.filter(item => item.id === 'tt001'),
    Tuesday: mockTimetable.filter(item => item.id === 'tt002'),
    Wednesday: mockTimetable.filter(item => item.id === 'tt003'),
    Thursday: [],
    Friday: []
  };

  return (
    <div className="space-y-6">
      <div className="glass-surface p-5 md:p-6 rounded-2xl">
        <h1 className="text-2xl font-bold gradient-text tracking-tight">Timetable</h1>
        <p className="text-slate-600 mt-1 text-sm">Your weekly class schedule</p>
      </div>

      <div className="relative rounded-3xl overflow-hidden backdrop-blur-2xl bg-white/25 border border-white/30 shadow-[0_8px_40px_-8px_rgba(0,0,0,0.35)]">
        <div className="absolute inset-0 pointer-events-none opacity-70 bg-[radial-gradient(circle_at_15%_20%,rgba(59,130,246,0.25),transparent_55%),radial-gradient(circle_at_85%_80%,rgba(99,102,241,0.25),transparent_60%)]" />
        <div className="relative grid grid-cols-1 lg:grid-cols-5 gap-6 p-6">
          {weekDays.map((day) => (
            <div key={day} className="space-y-3">
              <h3 className="font-semibold text-slate-700 text-center pb-2 text-sm uppercase tracking-wide opacity-80 border-b border-white/40">
                {day}
              </h3>
              <div className="space-y-3">
                {timetableByDay[day].length > 0 ? (
                  timetableByDay[day].map((class_) => (
                    <div key={class_.id} className="relative rounded-xl p-4 bg-white/60 backdrop-blur-xl border border-white/50 shadow-[0_4px_18px_-6px_rgba(0,0,0,0.25)] hover:shadow-[0_8px_26px_-6px_rgba(0,0,0,0.35)] transition-all group overflow-hidden">
                      <span className="absolute inset-0 rounded-xl bg-gradient-to-br from-blue-500/10 via-indigo-500/5 to-transparent opacity-0 group-hover:opacity-100 transition-opacity" />
                      <div className="relative space-y-1.5">
                        <h4 className="font-semibold text-slate-800 text-sm flex items-center gap-2">
                          <span className="inline-block w-2 h-2 rounded-full bg-gradient-to-br from-blue-500 to-indigo-500 shadow-[0_0_0_3px_rgba(255,255,255,0.6)]" />
                          {class_.subject}
                        </h4>
                        <p className="text-[11px] font-medium text-slate-600">{class_.lecturer}</p>
                        <div className="flex items-center text-[11px] text-slate-500 gap-1 mt-1">
                          <ClockIcon className="h-3 w-3" />
                          {class_.time}
                        </div>
                        <div className="flex items-center text-[11px] text-slate-500 gap-1">
                          <MapPinIcon className="h-3 w-3" />
                          {class_.room}
                        </div>
                        {class_.notes && (
                          <p className="text-[11px] text-slate-500/80 mt-1 italic leading-snug">{class_.notes}</p>
                        )}
                      </div>
                    </div>
                  ))
                ) : (
                  <div className="text-center py-10 text-slate-400/80 bg-white/40 backdrop-blur-sm rounded-xl border border-white/40">
                    <AcademicCapIcon className="h-7 w-7 mx-auto mb-2" />
                    <p className="text-[11px] tracking-wide">No classes</p>
                  </div>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

export default StudentTimetable;
