import React, { useState, useEffect } from 'react';
import { 
  CalendarCheck, 
  Plus, 
  Clock, 
  User, 
  Phone, 
  MapPin, 
  CheckCircle2, 
  XCircle,
  ExternalLink,
  Bell,
  Camera,
  MessageSquare,
  X,
  Share2,
  Mail,
  Send,
  SendHorizontal
} from 'lucide-react';
import { SiteVisit, BaseProperty } from '../../types';
import { sendSiteVisitConfirmedEmailAlert } from '../../services/notificationService';

interface SiteVisitsProps {
  siteVisits: SiteVisit[];
  properties: BaseProperty[];
  preselectedProperty?: BaseProperty | null;
  onAddVisit: (visit: SiteVisit) => void;
  onUpdateVisit?: (visit: SiteVisit) => void;
  onOpenEmailCenter?: () => void;
}

export const SiteVisitsManager: React.FC<SiteVisitsProps> = ({
  siteVisits,
  properties,
  preselectedProperty,
  onAddVisit,
  onUpdateVisit,
  onOpenEmailCenter
}) => {
  const [showModal, setShowModal] = useState(false);
  const [selectedVisitForDetails, setSelectedVisitForDetails] = useState<SiteVisit | null>(null);
  const [emailAlertToast, setEmailAlertToast] = useState<{ message: string; visitTitle: string } | null>(null);
  const [sendingAlertVisitId, setSendingAlertVisitId] = useState<string | null>(null);
  
  const [form, setForm] = useState({
    propertyId: properties[0]?.id || '',
    propertyTitle: properties[0]?.title || '',
    clientName: '',
    clientPhone: '',
    agentName: '',
    date: new Date().toISOString().split('T')[0],
    time: '11:00 AM',
    reminderMinutesBefore: 60,
    googleMapsUrl: '',
    feedback: '',
    photos: [] as string[]
  });

  useEffect(() => {
    if (preselectedProperty) {
      setForm(prev => ({
        ...prev,
        propertyId: preselectedProperty.id,
        propertyTitle: preselectedProperty.title
      }));
      setShowModal(true);
    }
  }, [preselectedProperty]);

  const handleSchedule = (e: React.FormEvent) => {
    e.preventDefault();
    const selProp = properties.find(p => p.id === form.propertyId);
    const resolvedTitle = (selProp ? selProp.title : form.propertyTitle).trim();
    if (!resolvedTitle) return;

    const newVisit: SiteVisit = {
      id: `visit-${Date.now()}`,
      propertyId: selProp ? selProp.id : (form.propertyId || `custom-${Date.now()}`),
      propertyTitle: resolvedTitle,
      clientName: form.clientName,
      clientPhone: form.clientPhone,
      agentName: form.agentName || 'Sales Team',
      date: form.date,
      time: form.time,
      status: 'Scheduled',
      googleMapsUrl: form.googleMapsUrl,
      reminderMinutesBefore: form.reminderMinutesBefore,
      feedback: form.feedback || 'Walkthrough scheduled with client.',
      photos: form.photos
    };

    onAddVisit(newVisit);
    setShowModal(false);
    setForm({
      propertyId: properties[0]?.id || '',
      propertyTitle: properties[0]?.title || '',
      clientName: '',
      clientPhone: '',
      agentName: '',
      date: new Date().toISOString().split('T')[0],
      time: '11:00 AM',
      reminderMinutesBefore: 60,
      googleMapsUrl: '',
      feedback: '',
      photos: []
    });

    sendSiteVisitConfirmedEmailAlert(newVisit, selProp).then(res => {
      if (res.success) {
        setEmailAlertToast({
          message: `Site visit confirmation alert logged for Sales Team & ${newVisit.agentName}`,
          visitTitle: newVisit.propertyTitle
        });
        setTimeout(() => setEmailAlertToast(null), 5000);
      }
    });
  };

  const handleManualSendAlert = async (visit: SiteVisit) => {
    setSendingAlertVisitId(visit.id);
    const selProp = properties.find(p => p.id === visit.propertyId);
    try {
      const res = await sendSiteVisitConfirmedEmailAlert(visit, selProp);
      if (res.success) {
        setEmailAlertToast({
          message: `Walkthrough confirmation alert logged for Sales Team (${visit.clientName})`,
          visitTitle: visit.propertyTitle
        });
        setTimeout(() => setEmailAlertToast(null), 5000);
      }
    } finally {
      setSendingAlertVisitId(null);
    }
  };

  const handleOpenGoogleMaps = (url?: string, title?: string) => {
    const fallbackUrl = `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(title || 'Real Estate Property')}`;
    let safeHref = fallbackUrl;
    if (url) {
      try {
        const parsed = new URL(url);
        if (parsed.protocol === 'https:' || parsed.protocol === 'http:') {
          safeHref = parsed.toString();
        }
      } catch {
        safeHref = fallbackUrl;
      }
    }
    const anchor = document.createElement('a');
    anchor.href = safeHref;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">

      {/* Automated Email Notification Toast */}
      {emailAlertToast && (
        <div className="fixed top-5 right-5 z-50 bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-2xl border border-indigo-500/40 flex items-center gap-3 animate-in slide-in-from-top-4 duration-300">
          <div className="p-2 rounded-xl bg-indigo-500/20 text-indigo-400 border border-indigo-500/30">
            <Mail className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-indigo-300 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-indigo-400" />
              Sales Team Walkthrough Alert Dispatched
            </div>
            <div className="text-[11px] text-slate-300">{emailAlertToast.message}</div>
          </div>
        </div>
      )}
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 bg-white rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-md bg-indigo-50 text-indigo-700 text-xs font-bold border border-indigo-200">
              Site Tour Scheduler &amp; Alert Engine
            </span>
            <span className="text-xs text-slate-500 font-medium">{siteVisits.length} Walkthroughs Scheduled</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900">Site Visits & Property Tours</h1>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {onOpenEmailCenter && (
            <button
              onClick={onOpenEmailCenter}
              className="px-3.5 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border border-indigo-200 text-xs font-bold flex items-center gap-1.5 transition active:scale-95 shadow-sm"
              title="View Automated Email Notification Logs & Deliveries"
              id="site-visits-email-hub-btn"
            >
              <Mail className="w-3.5 h-3.5 text-indigo-600" />
              <span>Email Alerts Hub</span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            </button>
          )}

          <button
            onClick={() => setShowModal(true)}
            className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-2 transition active:scale-95"
            id="schedule-tour-btn"
          >
            <Plus className="w-4 h-4" />
            Schedule Walkthrough
          </button>
        </div>
      </div>

      {/* Grid of Visits */}
      {siteVisits.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {siteVisits.map(visit => {
            const prop = properties.find(p => p.id === visit.propertyId);
            return (
              <div 
                key={visit.id} 
                className="p-5 bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition space-y-3.5 flex flex-col justify-between"
              >
                <div className="space-y-3">
                  
                  {/* Header Row */}
                  <div className="flex items-start justify-between">
                    <div>
                      <span className="text-[10px] font-extrabold text-indigo-700 bg-indigo-50 px-2.5 py-0.5 rounded-md border border-indigo-100 flex items-center gap-1 w-max">
                        <Clock className="w-3 h-3" />
                        {visit.date} @ {visit.time}
                      </span>
                      <h3 className="font-bold text-sm text-slate-900 mt-2 line-clamp-1">{visit.propertyTitle}</h3>
                    </div>

                    <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                      visit.status === 'Completed' ? 'bg-emerald-100 text-emerald-800' :
                      visit.status === 'Cancelled' ? 'bg-rose-100 text-rose-800' : 'bg-indigo-100 text-indigo-800'
                    }`}>
                      {visit.status}
                    </span>
                  </div>

                  {/* Details */}
                  <div className="text-xs text-slate-600 space-y-1.5 p-3 bg-slate-50 rounded-xl border border-slate-100">
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 font-medium">Client:</span>
                      <span className="font-bold text-slate-800">{visit.clientName} ({visit.clientPhone})</span>
                    </div>
                    <div className="flex items-center justify-between">
                      <span className="text-slate-400 font-medium">Assigned Executive:</span>
                      <span className="font-bold text-slate-800">{visit.agentName}</span>
                    </div>
                    {visit.reminderMinutesBefore && (
                      <div className="flex items-center justify-between text-amber-700">
                        <span className="text-[10px] font-bold flex items-center gap-1">
                          <Bell className="w-3 h-3" /> Alert Reminder
                        </span>
                        <span className="font-bold text-[10px]">{visit.reminderMinutesBefore} mins prior</span>
                      </div>
                    )}
                  </div>

                  {/* Feedback */}
                  {visit.feedback && (
                    <div className="text-[11px] text-slate-600 italic bg-amber-50/50 p-2.5 rounded-xl border border-amber-100">
                      <span className="font-bold text-amber-800 not-italic block mb-0.5">Tour Feedback:</span>
                      "{visit.feedback}"
                    </div>
                  )}

                </div>

                {/* Actions Footer */}
                <div className="pt-3 border-t border-slate-100 flex items-center justify-between gap-1.5 flex-wrap">
                  <div className="flex items-center gap-1.5">
                    <button
                      onClick={() => handleOpenGoogleMaps(visit.googleMapsUrl, visit.propertyTitle)}
                      className="px-2.5 py-1.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs flex items-center gap-1 transition"
                      id={`visit-maps-btn-${visit.id}`}
                    >
                      <MapPin className="w-3 h-3 text-blue-600" />
                      Maps
                    </button>

                    <button
                      onClick={() => handleManualSendAlert(visit)}
                      disabled={sendingAlertVisitId === visit.id}
                      className="px-2.5 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 font-bold text-xs flex items-center gap-1 border border-amber-200 transition active:scale-95"
                      title="Send automated walkthrough notification email to sales team"
                      id={`visit-email-alert-btn-${visit.id}`}
                    >
                      <Mail className={`w-3 h-3 text-amber-600 ${sendingAlertVisitId === visit.id ? 'animate-pulse' : ''}`} />
                      {sendingAlertVisitId === visit.id ? 'Sending...' : 'Email Team'}
                    </button>
                  </div>

                  <button
                    onClick={() => setSelectedVisitForDetails(visit)}
                    className="px-2.5 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-600 hover:text-white text-blue-700 font-bold text-xs transition"
                  >
                    Photos & Specs
                  </button>
                </div>

              </div>
            );
          })}
        </div>
      ) : (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
          <div className="w-14 h-14 rounded-full bg-indigo-50 text-indigo-600 flex items-center justify-center mx-auto">
            <CalendarCheck className="w-7 h-7" />
          </div>
          <h3 className="text-base font-bold text-slate-800">No Property Site Visits Scheduled</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
            Schedule a walkthrough with a prospective buyer or tenant to track site tour feedback and location details.
          </p>
          <div className="pt-2">
            <button
              onClick={() => setShowModal(true)}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs inline-flex items-center gap-2 shadow-lg shadow-blue-600/20 transition active:scale-95"
            >
              <Plus className="w-4 h-4" /> Schedule Walkthrough
            </button>
          </div>
        </div>
      )}

      {/* Details & Photos Modal */}
      {selectedVisitForDetails && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded">
                  Tour Media Gallery
                </span>
                <h3 className="font-bold text-base text-slate-900 mt-1">{selectedVisitForDetails.propertyTitle}</h3>
              </div>
              <button onClick={() => setSelectedVisitForDetails(null)} className="p-1.5 rounded-xl hover:bg-slate-100">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <div className="space-y-3">
              <h4 className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
                <Camera className="w-4 h-4 text-blue-600" /> Walkthrough Photographs
              </h4>
              <div className="grid grid-cols-2 gap-2">
                {(selectedVisitForDetails.photos || ['https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=600&q=80']).map((img, idx) => (
                  <img key={idx} src={img} alt="Tour snapshot" className="w-full h-28 object-cover rounded-xl border border-slate-200" />
                ))}
              </div>

              <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
                <div className="font-bold text-slate-900">Client: {selectedVisitForDetails.clientName}</div>
                <div className="text-slate-600">Executive: {selectedVisitForDetails.agentName}</div>
                <div className="text-slate-500 italic">"{selectedVisitForDetails.feedback || 'Walkthrough complete'}"</div>
              </div>
            </div>

            <button
              onClick={() => setSelectedVisitForDetails(null)}
              className="w-full py-2 bg-slate-900 text-white font-bold text-xs rounded-xl"
            >
              Close Gallery
            </button>
          </div>
        </div>
      )}

      {/* Schedule Tour Modal */}
      {showModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-3xl p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-base text-slate-900">Schedule Property Site Visit</h3>
              <button onClick={() => setShowModal(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleSchedule} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Property Asset *</label>
                {properties.length > 0 ? (
                  <select
                    value={form.propertyId}
                    onChange={(e) => {
                      const picked = properties.find(p => p.id === e.target.value);
                      setForm({ ...form, propertyId: e.target.value, propertyTitle: picked?.title || '' });
                    }}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-white"
                  >
                    {properties.map(p => (
                      <option key={p.id} value={p.id}>{p.code} - {p.title} ({p.city})</option>
                    ))}
                  </select>
                ) : (
                  <input
                    type="text"
                    required
                    value={form.propertyTitle}
                    onChange={(e) => setForm({ ...form, propertyTitle: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200"
                    placeholder="Enter property title or address"
                  />
                )}
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Client Name *</label>
                  <input
                    type="text"
                    required
                    value={form.clientName}
                    onChange={(e) => setForm({ ...form, clientName: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200"
                    placeholder="e.g. David Miller"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Client Phone *</label>
                  <input
                    type="text"
                    required
                    value={form.clientPhone}
                    onChange={(e) => setForm({ ...form, clientPhone: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200"
                    placeholder="+1 555-0192"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Date *</label>
                  <input
                    type="date"
                    required
                    value={form.date}
                    onChange={(e) => setForm({ ...form, date: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Time *</label>
                  <input
                    type="text"
                    required
                    value={form.time}
                    onChange={(e) => setForm({ ...form, time: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200"
                    placeholder="11:00 AM"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Assigned Executive</label>
                  <input
                    type="text"
                    value={form.agentName}
                    onChange={(e) => setForm({ ...form, agentName: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Alert Reminder</label>
                  <select
                    value={form.reminderMinutesBefore}
                    onChange={(e) => setForm({ ...form, reminderMinutesBefore: Number(e.target.value) })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-white"
                  >
                    <option value={15}>15 Mins Before</option>
                    <option value={30}>30 Mins Before</option>
                    <option value={60}>1 Hour Before</option>
                    <option value={1440}>24 Hours Before</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">Initial Tour Notes / Feedback</label>
                <textarea
                  value={form.feedback}
                  onChange={(e) => setForm({ ...form, feedback: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200"
                  rows={2}
                  placeholder="Key instructions or special request..."
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setShowModal(false)} className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-bold">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 bg-blue-600 text-white rounded-xl font-bold shadow-md">
                  Confirm Schedule
                </button>
              </div>
            </form>

          </div>
        </div>
      )}

    </div>
  );
};
