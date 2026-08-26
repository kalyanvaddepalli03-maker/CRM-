import React, { useState } from 'react';
import { Calendar as CalendarIcon, Clock, MapPin, User, Plus } from 'lucide-react';

interface CalendarEvent {
  id: string;
  title: string;
  time: string;
  date: string;
  type: string;
  client: string;
}

export const ERPCalendar: React.FC = () => {
  const [events, setEvents] = useState<CalendarEvent[]>([]);
  const [showAdd, setShowAdd] = useState(false);
  const [title, setTitle] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [time, setTime] = useState('10:00 AM - 11:00 AM');
  const [type, setType] = useState('Site Visit');
  const [client, setClient] = useState('');

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title) return;
    setEvents([
      ...events,
      {
        id: `ev-${Date.now()}`,
        title,
        date,
        time,
        type,
        client: client || 'General'
      }
    ]);
    setShowAdd(false);
    setTitle('');
    setClient('');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex justify-between items-center p-5 bg-white rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-slate-900">ERP Brokerage Master Calendar</h1>
          <p className="text-xs text-slate-500">Upcoming site visits, term sheet signings, and client meetings</p>
        </div>
        <button
          onClick={() => setShowAdd(true)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-md shadow-blue-600/20"
        >
          <Plus className="w-4 h-4" /> Add Event
        </button>
      </div>

      {events.length > 0 ? (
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
      ) : (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200 shadow-sm space-y-3">
          <div className="w-14 h-14 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
            <CalendarIcon className="w-7 h-7" />
          </div>
          <h3 className="text-base font-bold text-slate-800">No Scheduled Calendar Events</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
            Schedule walkthroughs, client negotiations, signing sessions, or due diligence hearings.
          </p>
          <div className="pt-2">
            <button
              onClick={() => setShowAdd(true)}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs inline-flex items-center gap-2 shadow-lg shadow-blue-600/20 transition"
            >
              <Plus className="w-4 h-4" /> Schedule First Event
            </button>
          </div>
        </div>
      )}

      {showAdd && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl p-6 shadow-2xl space-y-4">
            <h3 className="font-bold text-sm text-slate-900 border-b pb-2">Schedule New Calendar Event</h3>
            <form onSubmit={handleAdd} className="space-y-3 text-xs">
              <div>
                <label className="font-bold block mb-1">Event Title *</label>
                <input required type="text" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Site Visit at Cyber Gateway" className="w-full p-2 border rounded-xl" />
              </div>
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="font-bold block mb-1">Date</label>
                  <input type="date" value={date} onChange={e => setDate(e.target.value)} className="w-full p-2 border rounded-xl" />
                </div>
                <div>
                  <label className="font-bold block mb-1">Type</label>
                  <select value={type} onChange={e => setType(e.target.value)} className="w-full p-2 border rounded-xl bg-white">
                    <option>Site Visit</option>
                    <option>Contract Signing</option>
                    <option>Legal / Due Diligence</option>
                    <option>Client Meeting</option>
                  </select>
                </div>
              </div>
              <div>
                <label className="font-bold block mb-1">Time Range</label>
                <input type="text" value={time} onChange={e => setTime(e.target.value)} placeholder="e.g. 10:00 AM - 11:30 AM" className="w-full p-2 border rounded-xl" />
              </div>
              <div>
                <label className="font-bold block mb-1">Client / Stakeholder</label>
                <input type="text" value={client} onChange={e => setClient(e.target.value)} placeholder="e.g. Acme Corp" className="w-full p-2 border rounded-xl" />
              </div>
              <div className="flex gap-2 pt-2">
                <button type="button" onClick={() => setShowAdd(false)} className="flex-1 py-2 border rounded-xl">Cancel</button>
                <button type="submit" className="flex-1 py-2 bg-blue-600 text-white font-bold rounded-xl">Save Event</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
