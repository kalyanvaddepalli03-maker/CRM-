import React from 'react';
import { Calendar as CalendarIcon, Clock, MapPin, User } from 'lucide-react';

export const ERPCalendar: React.FC = () => {
  const events = [
    { id: '1', title: 'Site Tour: Silicon Logistics Hub', time: '10:00 AM - 11:30 AM', date: '2026-07-26', type: 'Site Visit', client: 'Amazon Logistics' },
    { id: '2', title: 'Lease Agreement Signing: Goldman Sachs', time: '02:00 PM - 03:00 PM', date: '2026-07-27', type: 'Contract', client: 'Goldman Sachs' },
    { id: '3', title: 'Land Zoning Hearing with Municipal Board', time: '11:00 AM - 01:00 PM', date: '2026-07-29', type: 'Legal', client: 'DLF Cybercity' }
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex justify-between items-center p-5 bg-white rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-slate-900">ERP Brokerage Master Calendar</h1>
          <p className="text-xs text-slate-500">Upcoming site visits, term sheet signings, and legal hearings</p>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
        {events.map(ev => (
          <div key={ev.id} className="p-5 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-3">
            <span className="px-2.5 py-1 rounded bg-blue-50 text-blue-700 font-bold text-[10px]">
              {ev.type} • {ev.date}
            </span>
            <h3 className="font-bold text-sm text-slate-900">{ev.title}</h3>
            <div className="text-xs text-slate-500 space-y-1">
              <p className="flex items-center gap-1.5"><Clock className="w-3.5 h-3.5 text-slate-400" /> {ev.time}</p>
              <p className="flex items-center gap-1.5"><User className="w-3.5 h-3.5 text-slate-400" /> {ev.client}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
