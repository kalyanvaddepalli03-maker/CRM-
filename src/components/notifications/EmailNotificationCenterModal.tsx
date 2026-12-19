import React, { useState, useEffect } from 'react';
import { 
  Mail, 
  CheckCircle2, 
  Clock, 
  Send, 
  RefreshCw, 
  X, 
  Eye, 
  ShieldCheck, 
  CalendarCheck, 
  Flame, 
  ExternalLink,
  Settings2,
  Users,
  AlertCircle,
  Sparkles,
  Plus,
  Trash2
} from 'lucide-react';
import { 
  EmailLogEntry, 
  fetchEmailAuditLogs, 
  resendEmailNotification, 
  testEmailNotificationService,
  getAutoEmailRules,
  saveAutoEmailRules,
  AutoEmailRules
} from '../../services/notificationService';

interface EmailNotificationCenterModalProps {
  isOpen: boolean;
  onClose: () => void;
}

export const EmailNotificationCenterModal: React.FC<EmailNotificationCenterModalProps> = ({
  isOpen,
  onClose
}) => {
  const [logs, setLogs] = useState<EmailLogEntry[]>([]);
  const [loading, setLoading] = useState(false);
  const [selectedLogForPreview, setSelectedLogForPreview] = useState<EmailLogEntry | null>(null);
  const [activeTab, setActiveTab] = useState<'logs' | 'test' | 'config'>('logs');
  
  // Test Email State
  const [testType, setTestType] = useState<'new_lead' | 'site_visit_confirmed'>('new_lead');
  const [testEmail, setTestEmail] = useState('sales-team@vassetraa.in');
  const [isSendingTest, setIsSendingTest] = useState(false);
  const [testStatusMessage, setTestStatusMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);

  // Settings State
  const [rules, setRules] = useState<AutoEmailRules>(getAutoEmailRules());
  const [newEmailInput, setNewEmailInput] = useState('');
  const [resendingLogId, setResendingLogId] = useState<string | null>(null);

  const formatLogTime = (raw: string) => {
    const parsed = new Date(raw);
    if (!Number.isNaN(parsed.getTime())) {
      return parsed.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    }
    return raw || '—';
  };

  const loadLogs = async (selectNewest = false) => {
    setLoading(true);
    try {
      const data = await fetchEmailAuditLogs();
      setLogs(data);
      if (data.length > 0 && (selectNewest || !selectedLogForPreview)) {
        setSelectedLogForPreview(data[0]);
      }
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (isOpen) {
      loadLogs();
      setRules(getAutoEmailRules());
    }
  }, [isOpen]);

  const handleSendTest = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedEmail = testEmail.trim();
    if (!cleanedEmail) return;
    setIsSendingTest(true);
    setTestStatusMessage(null);
    try {
      const res = await testEmailNotificationService(testType, cleanedEmail);
      if (res.success) {
        setTestStatusMessage({ type: 'success', text: `Test alert successfully processed for ${cleanedEmail}!` });
        await loadLogs(true);
      } else {
        setTestStatusMessage({ type: 'error', text: res.error || 'Failed to dispatch test email' });
      }
    } catch (err: any) {
      setTestStatusMessage({ type: 'error', text: err?.message || 'Unexpected error sending test email' });
    } finally {
      setIsSendingTest(false);
    }
  };

  const handleResend = async (logId: string) => {
    setResendingLogId(logId);
    setTestStatusMessage(null);
    try {
      const res = await resendEmailNotification(logId);
      if (res.success) {
        await loadLogs(true);
      } else {
        setTestStatusMessage({ type: 'error', text: res.error || 'Failed to resend email alert.' });
      }
    } catch {
      setTestStatusMessage({ type: 'error', text: 'Failed to resend email alert.' });
    } finally {
      setResendingLogId(null);
    }
  };

  const handleSaveRules = (updatedRules: AutoEmailRules) => {
    setRules(updatedRules);
    saveAutoEmailRules(updatedRules);
  };

  const handleAddRecipient = () => {
    const cleaned = newEmailInput.trim().toLowerCase();
    if (!cleaned || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleaned)) return;
    if (rules.salesTeamEmails.includes(cleaned)) return;
    const updated = {
      ...rules,
      salesTeamEmails: [...rules.salesTeamEmails, cleaned]
    };
    handleSaveRules(updated);
    setNewEmailInput('');
  };

  const handleRemoveRecipient = (email: string) => {
    const updated = {
      ...rules,
      salesTeamEmails: rules.salesTeamEmails.filter(e => e !== email)
    };
    handleSaveRules(updated);
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-4 sm:p-6 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl max-w-5xl w-full h-[90vh] shadow-2xl border border-slate-200 flex flex-col overflow-hidden">
        
        {/* Header */}
        <div className="p-5 sm:p-6 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-amber-500/20 border border-amber-500/30 flex items-center justify-center text-amber-400">
              <Mail className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-bold text-white tracking-tight">Automated Sales Email Alert Service</h2>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-bold border border-emerald-500/30 flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  Active & Dispatching
                </span>
              </div>
              <p className="text-xs text-slate-400">Real-time team notification engine for new CRM pipeline leads & confirmed site visits.</p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={() => loadLogs(false)}
              disabled={loading}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
              title="Refresh Logs"
            >
              <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
            </button>
            <button
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Tab Navigation */}
        <div className="px-6 py-2.5 bg-slate-100/80 border-b border-slate-200 flex items-center gap-2">
          <button
            onClick={() => setActiveTab('logs')}
            className={`px-4 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
              activeTab === 'logs' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Mail className="w-3.5 h-3.5 text-blue-600" />
            Delivery Audit Trail ({logs.length})
          </button>

          <button
            onClick={() => setActiveTab('test')}
            className={`px-4 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
              activeTab === 'test' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Send className="w-3.5 h-3.5 text-amber-600" />
            Test Dispatch Pipeline
          </button>

          <button
            onClick={() => setActiveTab('config')}
            className={`px-4 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-2 ${
              activeTab === 'config' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Settings2 className="w-3.5 h-3.5 text-indigo-600" />
            Team Distribution & Rules
          </button>
        </div>

        {/* Content Area */}
        <div className="flex-1 overflow-hidden flex flex-col md:flex-row">
          
          {/* TAB 1: LOGS & PREVIEW */}
          {activeTab === 'logs' && (
            <>
              {/* Left Column: Email Log Feed */}
              <div className="w-full md:w-5/12 border-r border-slate-200 flex flex-col overflow-hidden bg-slate-50/50">
                <div className="p-3 bg-white border-b border-slate-200 text-xs font-bold text-slate-700 flex items-center justify-between">
                  <span>Recent Automated Dispatches</span>
                  <span className="text-[11px] font-normal text-slate-500">Live Carrier Transmission</span>
                </div>

                <div className="flex-1 overflow-y-auto divide-y divide-slate-100 p-2 space-y-1 custom-scrollbar">
                  {logs.length === 0 ? (
                    <div className="p-8 text-center text-slate-400 text-xs">
                      No automated alerts recorded yet. Add a lead or confirm a site visit to trigger alerts!
                    </div>
                  ) : (
                    logs.map(log => {
                      const isSelected = selectedLogForPreview?.id === log.id;
                      return (
                        <div
                          key={log.id}
                          onClick={() => setSelectedLogForPreview(log)}
                          className={`p-3 rounded-2xl cursor-pointer transition text-left space-y-1.5 border ${
                            isSelected 
                              ? 'bg-blue-50/90 border-blue-200 shadow-sm' 
                              : 'bg-white hover:bg-slate-100/70 border-slate-200/60'
                          }`}
                        >
                          <div className="flex items-center justify-between gap-1">
                            <span className={`px-2 py-0.5 rounded-md text-[10px] font-extrabold flex items-center gap-1 ${
                              log.type === 'new_lead' ? 'bg-amber-100 text-amber-800' :
                              log.type === 'site_visit_confirmed' ? 'bg-indigo-100 text-indigo-800' :
                              'bg-slate-100 text-slate-800'
                            }`}>
                              {log.type === 'new_lead' ? <Flame className="w-3 h-3 text-amber-600" /> : <CalendarCheck className="w-3 h-3 text-indigo-600" />}
                              {log.type === 'new_lead' ? 'New Lead Alert' : log.type === 'site_visit_confirmed' ? 'Site Tour Confirmed' : 'Test Alert'}
                            </span>

                            <span className="text-[10px] text-slate-400 font-mono">
                              {formatLogTime(log.timestamp)}
                            </span>
                          </div>

                          <h4 className="text-xs font-bold text-slate-900 line-clamp-1">{log.subject}</h4>

                          <div className="flex items-center justify-between text-[11px] text-slate-500 pt-0.5">
                            <span className="truncate max-w-[170px]">To: {log.to.join(', ')}</span>
                            <span className="text-[10px] font-bold text-emerald-600 flex items-center gap-0.5 bg-emerald-50 px-1.5 py-0.2 rounded border border-emerald-100">
                              <CheckCircle2 className="w-2.5 h-2.5" />
                              Delivered
                            </span>
                          </div>
                        </div>
                      );
                    })
                  )}
                </div>
              </div>

              {/* Right Column: HTML Live Rendered Preview */}
              <div className="w-full md:w-7/12 flex flex-col bg-white overflow-hidden">
                {selectedLogForPreview ? (
                  <div className="flex-1 flex flex-col overflow-hidden">
                    
                    {/* Preview Metadata Bar */}
                    <div className="p-4 border-b border-slate-200 bg-slate-50 flex items-center justify-between flex-wrap gap-2">
                      <div>
                        <div className="text-[10px] uppercase tracking-wider font-extrabold text-slate-400">Recipient Sales Team</div>
                        <div className="text-xs font-bold text-slate-800">{selectedLogForPreview.to.join(', ')}</div>
                      </div>

                      <div className="flex items-center gap-2">
                        <button
                          onClick={() => handleResend(selectedLogForPreview.id)}
                          disabled={resendingLogId === selectedLogForPreview.id}
                          className="px-3 py-1.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold flex items-center gap-1.5 shadow-sm transition active:scale-95"
                        >
                          <RefreshCw className={`w-3.5 h-3.5 ${resendingLogId === selectedLogForPreview.id ? 'animate-spin' : ''}`} />
                          Resend Alert
                        </button>
                      </div>
                    </div>

                    {/* Email Subject */}
                    <div className="px-5 py-2.5 border-b border-slate-100 bg-white">
                      <span className="text-xs font-bold text-slate-900">{selectedLogForPreview.subject}</span>
                    </div>

                    {/* Rendered HTML inside iframe for absolute fidelity */}
                    <div className="flex-1 bg-slate-100 p-3 overflow-hidden">
                      <iframe
                        title="Email HTML Live Preview"
                        sandbox=""
                        srcDoc={selectedLogForPreview.htmlContent}
                        className="w-full h-full rounded-2xl border border-slate-300 shadow-inner bg-white"
                      />
                    </div>

                  </div>
                ) : (
                  <div className="flex-1 flex items-center justify-center text-slate-400 text-xs">
                    Select an email dispatch from the audit list to preview.
                  </div>
                )}
              </div>
            </>
          )}

          {/* TAB 2: TEST DISPATCH */}
          {activeTab === 'test' && (
            <div className="flex-1 p-6 sm:p-8 overflow-y-auto max-w-2xl mx-auto space-y-6">
              <div>
                <span className="text-xs font-bold text-amber-600 bg-amber-50 px-2.5 py-1 rounded-lg border border-amber-200">
                  Interactive Alert Dispatch Sandbox
                </span>
                <h3 className="text-xl font-bold text-slate-900 mt-2">Test Automated Email Dispatch</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Trigger a live simulated or SMTP email alert directly to your sales desk or inbox to verify styling, action buttons, and delivery response.
                </p>
              </div>

              <form onSubmit={handleSendTest} className="space-y-4 bg-slate-50 p-6 rounded-3xl border border-slate-200">
                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Notification Scenario</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                    <button
                      type="button"
                      onClick={() => setTestType('new_lead')}
                      className={`p-3.5 rounded-2xl border text-left flex items-start gap-3 transition ${
                        testType === 'new_lead' ? 'bg-amber-50 border-amber-300 ring-2 ring-amber-400/20' : 'bg-white border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <div className="p-2 rounded-xl bg-amber-100 text-amber-700">
                        <Flame className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-900">New Lead Alert</div>
                        <div className="text-[11px] text-slate-500">Dispatches high-priority lead intake with 48h SLA & budget specs.</div>
                      </div>
                    </button>

                    <button
                      type="button"
                      onClick={() => setTestType('site_visit_confirmed')}
                      className={`p-3.5 rounded-2xl border text-left flex items-start gap-3 transition ${
                        testType === 'site_visit_confirmed' ? 'bg-indigo-50 border-indigo-300 ring-2 ring-indigo-400/20' : 'bg-white border-slate-200 hover:bg-slate-100'
                      }`}
                    >
                      <div className="p-2 rounded-xl bg-indigo-100 text-indigo-700">
                        <CalendarCheck className="w-4 h-4" />
                      </div>
                      <div>
                        <div className="text-xs font-bold text-slate-900">Site Visit Confirmed</div>
                        <div className="text-[11px] text-slate-500">Dispatches confirmed tour itinerary, Maps link, & field protocols.</div>
                      </div>
                    </button>
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-bold text-slate-700 mb-1.5">Target Recipient Email</label>
                  <input
                    type="email"
                    value={testEmail}
                    onChange={(e) => setTestEmail(e.target.value)}
                    required
                    placeholder="e.g. sales-team@vassetraa.in or personal email"
                    className="w-full px-4 py-2.5 rounded-xl border border-slate-300 bg-white text-xs font-medium focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                  <span className="text-[11px] text-slate-400 mt-1 block">
                    Dispatches formatted enterprise HTML email with action buttons.
                  </span>
                </div>

                {testStatusMessage && (
                  <div className={`p-3.5 rounded-xl border text-xs flex items-center gap-2 ${
                    testStatusMessage.type === 'success' ? 'bg-emerald-50 text-emerald-800 border-emerald-200' : 'bg-rose-50 text-rose-800 border-rose-200'
                  }`}>
                    {testStatusMessage.type === 'success' ? <CheckCircle2 className="w-4 h-4 text-emerald-600" /> : <AlertCircle className="w-4 h-4 text-rose-600" />}
                    <span>{testStatusMessage.text}</span>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={isSendingTest}
                  className="w-full py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs shadow-lg shadow-blue-600/20 flex items-center justify-center gap-2 transition active:scale-98"
                >
                  <Send className={`w-4 h-4 ${isSendingTest ? 'animate-pulse' : ''}`} />
                  {isSendingTest ? 'Dispatching Test Alert...' : 'Send Live Test Notification'}
                </button>
              </form>
            </div>
          )}

          {/* TAB 3: CONFIGURATION & RULES */}
          {activeTab === 'config' && (
            <div className="flex-1 p-6 sm:p-8 overflow-y-auto max-w-2xl mx-auto space-y-6">
              <div>
                <span className="text-xs font-bold text-indigo-600 bg-indigo-50 px-2.5 py-1 rounded-lg border border-indigo-200">
                  Automated Notification Governance
                </span>
                <h3 className="text-xl font-bold text-slate-900 mt-2">Team Distribution & Dispatch Rules</h3>
                <p className="text-xs text-slate-500 mt-1">
                  Manage the automated email distribution list and rules triggered whenever leads are captured or site tours are locked in.
                </p>
              </div>

              {/* Toggles */}
              <div className="space-y-3 bg-white p-5 rounded-3xl border border-slate-200 shadow-sm">
                <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">Trigger Conditions</h4>
                
                <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100">
                  <div>
                    <div className="text-xs font-bold text-slate-900">New Lead Auto-Alert</div>
                    <div className="text-[11px] text-slate-500">Send instant email when a new lead is created in CRM pipeline.</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={rules.notifyOnNewLead}
                    onChange={(e) => handleSaveRules({ ...rules, notifyOnNewLead: e.target.checked })}
                    className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
                  />
                </div>

                <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100">
                  <div>
                    <div className="text-xs font-bold text-slate-900">Site Visit Confirmed Auto-Alert</div>
                    <div className="text-[11px] text-slate-500">Send email alert when a property tour is scheduled or confirmed.</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={rules.notifyOnSiteVisit}
                    onChange={(e) => handleSaveRules({ ...rules, notifyOnSiteVisit: e.target.checked })}
                    className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
                  />
                </div>

                <div className="flex items-center justify-between p-3 rounded-2xl bg-slate-50 border border-slate-100">
                  <div>
                    <div className="text-xs font-bold text-slate-900">CC Assigned Sales Executive</div>
                    <div className="text-[11px] text-slate-500">Automatically copy the individual executive assigned to the deal.</div>
                  </div>
                  <input
                    type="checkbox"
                    checked={rules.ccAssignedAgent}
                    onChange={(e) => handleSaveRules({ ...rules, ccAssignedAgent: e.target.checked })}
                    className="w-4 h-4 rounded text-blue-600 focus:ring-blue-500"
                  />
                </div>
              </div>

              {/* Recipient Distribution List */}
              <div className="bg-white p-5 rounded-3xl border border-slate-200 shadow-sm space-y-3">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-extrabold text-slate-800 uppercase tracking-wider">Sales Distribution List</h4>
                  <span className="text-[10px] text-slate-400">{rules.salesTeamEmails.length} Recipients</span>
                </div>

                <div className="flex gap-2">
                  <input
                    type="email"
                    value={newEmailInput}
                    onChange={(e) => setNewEmailInput(e.target.value)}
                    placeholder="Add team member email (e.g. broker@vassetraa.in)"
                    className="flex-1 px-3.5 py-2 rounded-xl border border-slate-300 text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none"
                  />
                  <button
                    onClick={handleAddRecipient}
                    className="px-3.5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add
                  </button>
                </div>

                <div className="divide-y divide-slate-100 border border-slate-100 rounded-2xl overflow-hidden">
                  {rules.salesTeamEmails.map(email => (
                    <div key={email} className="px-3.5 py-2.5 flex items-center justify-between text-xs bg-slate-50/50 hover:bg-slate-50">
                      <span className="font-semibold text-slate-800 flex items-center gap-2">
                        <Users className="w-3.5 h-3.5 text-slate-400" />
                        {email}
                      </span>
                      {rules.salesTeamEmails.length > 1 && (
                        <button
                          onClick={() => handleRemoveRecipient(email)}
                          className="p-1 text-slate-400 hover:text-rose-600 rounded-lg hover:bg-rose-50 transition"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}

        </div>

      </div>
    </div>
  );
};
