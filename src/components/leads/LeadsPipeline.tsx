import React, { useState, useMemo } from 'react';
import { 
  Plus, 
  Sparkles, 
  Mail, 
  Phone, 
  MapPin, 
  CheckCircle2, 
  Kanban,
  ListFilter,
  MessageSquare,
  Calendar,
  Clock,
  Send,
  X,
  User,
  AlertCircle,
  FileText,
  PhoneCall,
  Bell,
  AlertTriangle,
  Zap,
  Check,
  Search,
  Filter,
  ShieldAlert,
  ChevronRight,
  ArrowUpRight,
  RefreshCw,
  Download,
  FileSpreadsheet,
  ChevronDown
} from 'lucide-react';
import { Lead, BaseProperty, CRMActivity } from '../../types';
import { runAIMatchmaker } from '../../services/aiService';
import { exportLeadsToCSV, exportLeadsToPDF } from '../../utils/exportUtils';
import { sendNewLeadEmailAlert } from '../../services/notificationService';

interface LeadsPipelineProps {
  leads: Lead[];
  properties: BaseProperty[];
  onAddLead: (lead: Lead) => void;
  onUpdateLead?: (lead: Lead) => void;
  currency: string;
  onOpenEmailCenter?: () => void;
}

export interface FollowUpInfo {
  status: 'overdue' | 'due-soon' | 'on-track' | 'closed';
  elapsedHours: number;
  lastContactDate: Date;
  lastContactText: string;
  overdueHours: number;
  hoursRemaining: number;
  slaBadgeText: string;
  isOverdue: boolean;
  isDueSoon: boolean;
}

export const LeadsPipeline: React.FC<LeadsPipelineProps> = ({
  leads,
  properties,
  onAddLead,
  onUpdateLead,
  currency,
  onOpenEmailCenter
}) => {
  // Navigation & View State
  const [viewMode, setViewMode] = useState<'kanban' | 'table'>('kanban');
  const [slaFilter, setSlaFilter] = useState<'all' | 'overdue' | 'due-soon' | 'on-track'>('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [typeFilter, setTypeFilter] = useState<string>('All');
  const [thresholdHours, setThresholdHours] = useState<number>(48); // Standard 48-hour follow-up threshold

  // Modals & Drawers
  const [selectedLeadForAI, setSelectedLeadForAI] = useState<Lead | null>(null);
  const [selectedLeadForDetail, setSelectedLeadForDetail] = useState<Lead | null>(null);
  const [quickFollowUpLead, setQuickFollowUpLead] = useState<Lead | null>(null);
  const [showAddModal, setShowAddModal] = useState(false);
  const [showAutoNotificationToast, setShowAutoNotificationToast] = useState(false);
  const [autoNotificationSummary, setAutoNotificationSummary] = useState<{ count: number; agents: string[]; time: string } | null>(null);
  const [showExportDropdown, setShowExportDropdown] = useState(false);
  const [exportNotification, setExportNotification] = useState<{ message: string; format: 'CSV' | 'PDF' } | null>(null);
  const [emailAlertToast, setEmailAlertToast] = useState<{ clientName: string; agent: string; message: string } | null>(null);

  // AI Matchmaker State
  const [aiMatchResult, setAiMatchResult] = useState<any>(null);
  const [isMatching, setIsMatching] = useState(false);

  // Quick Follow-up Form State
  const [quickActionType, setQuickActionType] = useState<'Call' | 'WhatsApp' | 'Email' | 'Task'>('Call');
  const [quickActionNote, setQuickActionNote] = useState('Followed up with client regarding property requirements and timeline.');
  const [quickNextDate, setQuickNextDate] = useState(new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0]);

  // Activity Log State for Drawer
  const [activityNote, setActivityNote] = useState('');
  const [activityType, setActivityType] = useState<'Call' | 'Email' | 'WhatsApp' | 'Task'>('Call');
  const [leadActivities, setLeadActivities] = useState<Record<string, CRMActivity[]>>({});

  // New Lead Form State
  const [newLeadForm, setNewLeadForm] = useState({
    clientName: '',
    email: '',
    phone: '',
    company: '',
    source: 'Website' as any,
    interestedType: 'Commercial' as any,
    requirement: '',
    budget: 35000000,
    areaRequiredSqFt: 15000,
    preferredLocation: 'Hyderabad, Telangana',
    assignedAgent: 'Sarah Jenkins',
    priority: 'High' as 'High' | 'Medium' | 'Low',
    followUpDate: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
    notes: ''
  });

  const stages: ('New' | 'Contacted' | 'Meeting' | 'Site Visit' | 'Negotiation' | 'Closed Won' | 'Closed Lost')[] = [
    'New',
    'Contacted',
    'Meeting',
    'Site Visit',
    'Negotiation',
    'Closed Won',
    'Closed Lost'
  ];

  // SLA Calculation Helper
  const getFollowUpStatus = (lead: Lead): FollowUpInfo => {
    if (lead.stage === 'Closed Won' || lead.stage === 'Closed Lost') {
      return {
        status: 'closed',
        elapsedHours: 0,
        lastContactDate: new Date(),
        lastContactText: 'Closed Lead',
        overdueHours: 0,
        hoursRemaining: 0,
        slaBadgeText: 'Closed',
        isOverdue: false,
        isDueSoon: false
      };
    }

    let latestTime = lead.lastContactedAt ? new Date(lead.lastContactedAt).getTime() : 0;
    const acts = leadActivities[lead.id] || [];
    acts.forEach(act => {
      const actTime = act.timestamp ? new Date(act.timestamp).getTime() : (act.date ? new Date(act.date).getTime() : 0);
      if (!isNaN(actTime) && actTime > latestTime) {
        latestTime = actTime;
      }
    });

    if (!latestTime || isNaN(latestTime)) {
      latestTime = lead.createdAt ? new Date(lead.createdAt).getTime() : Date.now() - 50 * 3600 * 1000;
    }

    const now = Date.now();
    const elapsedMs = Math.max(0, now - latestTime);
    const elapsedHours = Math.round(elapsedMs / (1000 * 60 * 60));

    let lastContactText = '';
    if (elapsedHours < 1) {
      lastContactText = 'Just now';
    } else if (elapsedHours < 24) {
      lastContactText = `${elapsedHours}h ago`;
    } else {
      const days = Math.floor(elapsedHours / 24);
      const remHours = elapsedHours % 24;
      lastContactText = remHours > 0 ? `${days}d ${remHours}h ago` : `${days}d ago`;
    }

    const isOverdue = elapsedHours >= thresholdHours;
    const isDueSoon = !isOverdue && elapsedHours >= thresholdHours * 0.5;
    const overdueHours = Math.max(0, elapsedHours - thresholdHours);
    const hoursRemaining = Math.max(0, thresholdHours - elapsedHours);

    let status: 'overdue' | 'due-soon' | 'on-track' = 'on-track';
    let slaBadgeText = `${elapsedHours}h ago`;

    if (isOverdue) {
      status = 'overdue';
      slaBadgeText = `${elapsedHours}h Inactive (${overdueHours}h Overdue)`;
    } else if (isDueSoon) {
      status = 'due-soon';
      slaBadgeText = `Due in ${hoursRemaining}h (${elapsedHours}h ago)`;
    } else {
      status = 'on-track';
      slaBadgeText = `Active (${lastContactText})`;
    }

    return {
      status,
      elapsedHours,
      lastContactDate: new Date(latestTime),
      lastContactText,
      overdueHours,
      hoursRemaining,
      slaBadgeText,
      isOverdue,
      isDueSoon
    };
  };

  // Compute Aggregate SLA Counts
  const slaMetrics = useMemo(() => {
    let overdueCount = 0;
    let dueSoonCount = 0;
    let onTrackCount = 0;
    const overdueLeadsList: Lead[] = [];

    leads.forEach(lead => {
      const info = getFollowUpStatus(lead);
      if (info.status === 'overdue') {
        overdueCount++;
        overdueLeadsList.push(lead);
      } else if (info.status === 'due-soon') {
        dueSoonCount++;
      } else if (info.status === 'on-track') {
        onTrackCount++;
      }
    });

    return {
      overdueCount,
      dueSoonCount,
      onTrackCount,
      totalActive: overdueCount + dueSoonCount + onTrackCount,
      overdueLeadsList
    };
  }, [leads, leadActivities, thresholdHours]);

  // Filtered Leads
  const filteredLeads = useMemo(() => {
    return leads.filter(lead => {
      // Search query
      if (searchQuery.trim()) {
        const q = searchQuery.toLowerCase();
        const matchName = (lead.clientName || '').toLowerCase().includes(q);
        const matchComp = (lead.company || '').toLowerCase().includes(q);
        const matchEmail = (lead.email || '').toLowerCase().includes(q);
        const matchAgent = (lead.assignedAgent || '').toLowerCase().includes(q);
        const matchLoc = (lead.preferredLocation || '').toLowerCase().includes(q);
        if (!matchName && !matchComp && !matchEmail && !matchAgent && !matchLoc) return false;
      }

      // Property type filter
      if (typeFilter !== 'All' && lead.interestedType !== typeFilter) {
        return false;
      }

      // SLA filter
      if (slaFilter !== 'all') {
        const info = getFollowUpStatus(lead);
        if (info.status !== slaFilter) return false;
      }

      return true;
    });
  }, [leads, searchQuery, typeFilter, slaFilter, leadActivities, thresholdHours]);

  const formatBudget = (val: number) => {
    const num = Number(val) || 0;
    if (num >= 10000000) return `₹${(num / 10000000).toFixed(2)} Cr`;
    if (num >= 100000) return `₹${(num / 100000).toFixed(2)} Lakh`;
    return `₹${num.toLocaleString('en-IN')}`;
  };

  const symbol = currency === 'INR' ? '₹' : currency === 'EUR' ? '€' : '$';

  // Trigger Automated Follow-up Reminders to Agents
  const handleDispatchAutoReminders = () => {
    const affectedAgents = Array.from(new Set(slaMetrics.overdueLeadsList.map(l => l.assignedAgent || 'Unassigned')));
    const nowTime = new Date().toLocaleString();

    // Append automated notification event to activities of each overdue lead
    const updatedActivities = { ...leadActivities };
    slaMetrics.overdueLeadsList.forEach(lead => {
      const autoAct: CRMActivity = {
        id: `auto-remind-${Date.now()}-${lead.id}`,
        type: 'Task',
        title: '🤖 Automated 48h Follow-up Notification Sent',
        details: `Automated SLA reminder ping dispatched to assigned agent ${lead.assignedAgent || 'Sarah Jenkins'} due to >48 hours without recorded contact.`,
        description: `Automated SLA reminder ping dispatched to assigned agent ${lead.assignedAgent || 'Sarah Jenkins'} due to >48 hours without recorded contact.`,
        timestamp: nowTime,
        date: nowTime,
        user: 'System Automation Bot',
        executive: lead.assignedAgent || 'Sarah Jenkins'
      };
      updatedActivities[lead.id] = [autoAct, ...(updatedActivities[lead.id] || [])];
    });

    setLeadActivities(updatedActivities);
    setAutoNotificationSummary({
      count: slaMetrics.overdueCount,
      agents: affectedAgents,
      time: nowTime
    });
    setShowAutoNotificationToast(true);
  };

  // Quick 1-Click Follow-up Handler (Resets the 48-Hour Timer)
  const handleSaveQuickFollowUp = (e: React.FormEvent) => {
    e.preventDefault();
    if (!quickFollowUpLead) return;

    const nowIso = new Date().toISOString();
    const nowLocal = new Date().toLocaleString();

    const newAct: CRMActivity = {
      id: `act-${Date.now()}`,
      type: quickActionType,
      title: `${quickActionType} Completed (SLA Reset)`,
      details: quickActionNote,
      description: quickActionNote,
      timestamp: nowLocal,
      date: nowLocal,
      user: quickFollowUpLead.assignedAgent || 'Sarah Jenkins',
      executive: quickFollowUpLead.assignedAgent || 'Sarah Jenkins'
    };

    // Update activities
    const currentList = leadActivities[quickFollowUpLead.id] || [];
    setLeadActivities({
      ...leadActivities,
      [quickFollowUpLead.id]: [newAct, ...currentList]
    });

    // Update lead record with new contact timestamp
    const updated: Lead = {
      ...quickFollowUpLead,
      lastContactedAt: nowIso,
      followUpDate: quickNextDate,
      stage: quickFollowUpLead.stage === 'New' ? 'Contacted' : quickFollowUpLead.stage
    };

    if (onUpdateLead) {
      onUpdateLead(updated);
    }

    // If currently selected in detail drawer, update that too
    if (selectedLeadForDetail && selectedLeadForDetail.id === quickFollowUpLead.id) {
      setSelectedLeadForDetail(updated);
    }

    setQuickFollowUpLead(null);
  };

  // Create Lead
  const handleCreateLead = (e: React.FormEvent) => {
    e.preventDefault();
    const created: Lead = {
      id: `lead-${Date.now()}`,
      ...newLeadForm,
      stage: 'New',
      score: 88,
      lastContactedAt: new Date().toISOString(),
      createdAt: new Date().toISOString().split('T')[0]
    };
    onAddLead(created);
    setShowAddModal(false);

    // Automated Email Notification Dispatch to Sales Team
    sendNewLeadEmailAlert(created).then(res => {
      if (res.success) {
        setEmailAlertToast({
          clientName: created.clientName,
          agent: created.assignedAgent || 'Sales Desk',
          message: `Automated email alert dispatched to Sales Team & ${created.assignedAgent || 'assigned executive'} with 48h SLA.`
        });
        setTimeout(() => setEmailAlertToast(null), 5000);
      }
    });

    setNewLeadForm({
      clientName: '',
      email: '',
      phone: '',
      company: '',
      source: 'Website',
      interestedType: 'Commercial',
      requirement: '',
      budget: 35000000,
      areaRequiredSqFt: 15000,
      preferredLocation: 'Hyderabad, Telangana',
      assignedAgent: 'Sarah Jenkins',
      priority: 'High',
      followUpDate: new Date(Date.now() + 86400000 * 2).toISOString().split('T')[0],
      notes: ''
    });
  };

  // Add Activity in Drawer
  const handleAddActivity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLeadForDetail || !activityNote.trim()) return;

    const nowIso = new Date().toISOString();
    const nowLocal = new Date().toLocaleString();

    const newAct: CRMActivity = {
      id: `act-${Date.now()}`,
      type: activityType,
      title: `${activityType} Logged`,
      details: activityNote,
      description: activityNote,
      timestamp: nowLocal,
      date: nowLocal,
      user: selectedLeadForDetail.assignedAgent || 'Sarah Jenkins',
      executive: selectedLeadForDetail.assignedAgent || 'Sarah Jenkins'
    };

    const currentList = leadActivities[selectedLeadForDetail.id] || [];
    setLeadActivities({
      ...leadActivities,
      [selectedLeadForDetail.id]: [newAct, ...currentList]
    });

    const updatedLead: Lead = {
      ...selectedLeadForDetail,
      lastContactedAt: nowIso,
      stage: selectedLeadForDetail.stage === 'New' ? 'Contacted' : selectedLeadForDetail.stage
    };

    setSelectedLeadForDetail(updatedLead);
    if (onUpdateLead) {
      onUpdateLead(updatedLead);
    }

    setActivityNote('');
  };

  // Advance Stage in Drawer
  const handleUpdateStage = (newStage: any) => {
    if (!selectedLeadForDetail) return;
    const nowIso = new Date().toISOString();
    const updatedLead: Lead = {
      ...selectedLeadForDetail,
      stage: newStage,
      lastContactedAt: nowIso
    };
    setSelectedLeadForDetail(updatedLead);
    if (onUpdateLead) {
      onUpdateLead(updatedLead);
    }
  };

  const handleRunMatchmaker = async (lead: Lead) => {
    setSelectedLeadForAI(lead);
    setIsMatching(true);
    setAiMatchResult(null);

    const res = await runAIMatchmaker(lead, properties);
    setAiMatchResult(res);
    setIsMatching(false);
  };

  const handleExportCSV = (scope: 'filtered' | 'all') => {
    const list = scope === 'filtered' ? filteredLeads : leads;
    const label = scope === 'filtered' ? `${typeFilter} Type / ${slaFilter.toUpperCase()} SLA` : 'All Pipeline';
    exportLeadsToCSV(list, (l) => getFollowUpStatus(l), label);
    setShowExportDropdown(false);
    setExportNotification({
      message: `Exported ${list.length} leads with SLA metrics to CSV spreadsheet.`,
      format: 'CSV'
    });
    setTimeout(() => setExportNotification(null), 4000);
  };

  const handleExportPDF = (scope: 'filtered' | 'all') => {
    const list = scope === 'filtered' ? filteredLeads : leads;
    const label = scope === 'filtered' ? `${typeFilter} Type / ${slaFilter.toUpperCase()} SLA` : 'All Pipeline';
    exportLeadsToPDF(list, (l) => getFollowUpStatus(l), label);
    setShowExportDropdown(false);
    setExportNotification({
      message: `Generated official PDF SLA audit report for ${list.length} pipeline leads.`,
      format: 'PDF'
    });
    setTimeout(() => setExportNotification(null), 4000);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300 relative">
      
      {/* Export Notification Toast */}
      {exportNotification && (
        <div className="fixed top-5 right-5 z-50 bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-xl border border-slate-700 flex items-center gap-3 animate-in slide-in-from-top-4 duration-300">
          <div className={`p-2 rounded-xl ${exportNotification.format === 'PDF' ? 'bg-rose-500/20 text-rose-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
            {exportNotification.format === 'PDF' ? <FileText className="w-5 h-5" /> : <FileSpreadsheet className="w-5 h-5" />}
          </div>
          <div>
            <div className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              {exportNotification.format} Export Downloaded
            </div>
            <div className="text-[11px] text-slate-400">{exportNotification.message}</div>
          </div>
        </div>
      )}

      {/* Automated Email Alert Dispatch Toast */}
      {emailAlertToast && (
        <div className="fixed top-20 right-5 z-50 bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-2xl border border-amber-500/40 flex items-center gap-3 animate-in slide-in-from-top-4 duration-300">
          <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 border border-amber-500/30">
            <Mail className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-amber-300 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-amber-400" />
              Sales Team Auto-Notified
            </div>
            <div className="text-[11px] text-slate-300">{emailAlertToast.message}</div>
          </div>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1 flex-wrap">
            <span className="px-2.5 py-0.5 rounded-md bg-amber-50 text-amber-700 text-xs font-bold border border-amber-200">
              CRM Enterprise Pipeline
            </span>
            <span className="text-xs text-slate-500 font-medium">
              Showing {filteredLeads.length} of {leads.length} Enterprise Leads
            </span>
            <span className="px-2 py-0.5 rounded-md bg-blue-50 text-blue-700 text-[11px] font-bold border border-blue-200 flex items-center gap-1">
              <Clock className="w-3 h-3 text-blue-600" />
              Auto-Follow-up Policy: {thresholdHours}h SLA
            </span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Sales Pipeline, Follow-ups &amp; AI Matchmaker</h1>
        </div>

        <div className="flex items-center gap-2.5 flex-wrap">
          {/* SLA Threshold Selector */}
          <div className="flex items-center gap-1.5 bg-slate-100 px-2.5 py-1.5 rounded-xl text-xs">
            <ShieldAlert className="w-3.5 h-3.5 text-slate-500" />
            <span className="font-semibold text-slate-600">SLA:</span>
            <select
              value={thresholdHours}
              onChange={(e) => setThresholdHours(Number(e.target.value))}
              className="bg-white border border-slate-200 rounded-lg px-2 py-1 text-xs font-bold text-slate-800 outline-none shadow-sm cursor-pointer"
            >
              <option value={24}>24 Hours</option>
              <option value={48}>48 Hours (Standard)</option>
              <option value={72}>72 Hours</option>
            </select>
          </div>

          <div className="bg-slate-100 p-1 rounded-xl flex items-center">
            <button
              onClick={() => setViewMode('kanban')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                viewMode === 'kanban' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Kanban className="w-3.5 h-3.5 text-blue-600" />
              Kanban
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                viewMode === 'table' ? 'bg-white text-slate-900 shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <ListFilter className="w-3.5 h-3.5 text-blue-600" />
              Table
            </button>
          </div>

          {/* Export Dropdown Menu */}
          <div className="relative">
            <button
              onClick={() => setShowExportDropdown(!showExportDropdown)}
              className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-2 transition border border-slate-200/80"
              id="export-leads-menu-btn"
            >
              <Download className="w-4 h-4 text-rose-600" />
              Export Pipeline
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showExportDropdown ? 'rotate-180' : ''}`} />
            </button>

            {showExportDropdown && (
              <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-slate-200 p-2 z-40 animate-in fade-in zoom-in-95 duration-150">
                <div className="px-3 py-2 border-b border-slate-100">
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">CRM Audit &amp; Offline Governance</span>
                  <span className="text-xs font-bold text-slate-800">Export Leads Pipeline</span>
                </div>

                <div className="py-1 space-y-1">
                  {/* CSV Options */}
                  <div className="px-2 pt-1 pb-0.5 text-[10px] font-bold text-slate-500 uppercase">Spreadsheet (CSV)</div>
                  <button
                    onClick={() => handleExportCSV('filtered')}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-emerald-50 text-slate-700 hover:text-emerald-900 text-xs font-semibold flex items-center justify-between transition group"
                  >
                    <span className="flex items-center gap-2">
                      <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                      Filtered ({filteredLeads.length})
                    </span>
                    <span className="text-[10px] bg-slate-100 group-hover:bg-emerald-100 text-slate-600 px-1.5 py-0.5 rounded font-mono">.csv</span>
                  </button>

                  <button
                    onClick={() => handleExportCSV('all')}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-emerald-50 text-slate-700 hover:text-emerald-900 text-xs font-semibold flex items-center justify-between transition group"
                  >
                    <span className="flex items-center gap-2">
                      <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                      All Pipeline ({leads.length})
                    </span>
                    <span className="text-[10px] bg-slate-100 group-hover:bg-emerald-100 text-slate-600 px-1.5 py-0.5 rounded font-mono">.csv</span>
                  </button>

                  {/* PDF Options */}
                  <div className="px-2 pt-2 pb-0.5 text-[10px] font-bold text-slate-500 uppercase border-t border-slate-100">Executive PDF SLA Audit Report</div>
                  <button
                    onClick={() => handleExportPDF('filtered')}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-rose-50 text-slate-700 hover:text-rose-900 text-xs font-semibold flex items-center justify-between transition group"
                  >
                    <span className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-rose-600" />
                      Filtered SLA Audit ({filteredLeads.length})
                    </span>
                    <span className="text-[10px] bg-rose-100 text-rose-700 px-1.5 py-0.5 rounded font-bold">PDF</span>
                  </button>

                  <button
                    onClick={() => handleExportPDF('all')}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-rose-50 text-slate-700 hover:text-rose-900 text-xs font-semibold flex items-center justify-between transition group"
                  >
                    <span className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-rose-600" />
                      Full Pipeline Audit ({leads.length})
                    </span>
                    <span className="text-[10px] bg-rose-100 text-rose-700 px-1.5 py-0.5 rounded font-bold">PDF</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {onOpenEmailCenter && (
            <button
              onClick={onOpenEmailCenter}
              className="px-3.5 py-2 rounded-xl bg-amber-500/10 hover:bg-amber-500/20 text-amber-900 border border-amber-300 text-xs font-bold flex items-center gap-1.5 transition active:scale-95 shadow-sm"
              title="View Automated Email Notification Logs & Deliveries"
              id="open-email-center-btn"
            >
              <Mail className="w-3.5 h-3.5 text-amber-600" />
              <span>Email Alerts Hub</span>
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse"></span>
            </button>
          )}

          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs flex items-center gap-2 shadow-md shadow-blue-600/20 transition active:scale-95"
            id="add-lead-btn"
          >
            <Plus className="w-4 h-4" />
            New CRM Lead
          </button>
        </div>
      </div>

      {/* ========================================================================= */}
      {/* AUTOMATED FOLLOW-UP NOTIFICATION SYSTEM ALERT HUB & FILTERS */}
      {/* ========================================================================= */}
      <div className="p-5 rounded-2xl bg-gradient-to-r from-slate-900 via-slate-800 to-indigo-950 text-white shadow-lg border border-slate-800 space-y-4">
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2 flex-wrap">
              <div className="p-1.5 rounded-lg bg-rose-500/20 text-rose-400 border border-rose-500/30 flex items-center gap-1.5">
                <Bell className="w-4 h-4 animate-bounce" />
                <span className="text-xs font-black tracking-wide uppercase">Automated Follow-up Sentinel</span>
              </div>
              {slaMetrics.overdueCount > 0 ? (
                <span className="px-2.5 py-0.5 rounded-full bg-rose-500 text-white font-extrabold text-xs shadow-sm shadow-rose-500/40 flex items-center gap-1">
                  <AlertTriangle className="w-3.5 h-3.5" />
                  {slaMetrics.overdueCount} {slaMetrics.overdueCount === 1 ? 'Lead' : 'Leads'} Flagged (&gt;48h Stale)
                </span>
              ) : (
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 font-bold text-xs flex items-center gap-1">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                  All Leads On Track
                </span>
              )}
            </div>
            <p className="text-xs text-slate-300 font-normal">
              Continuously monitors client communication logs. Leads without recorded contact for <strong className="text-white font-bold">&gt;{thresholdHours} hours</strong> are automatically flagged for immediate follow-up.
            </p>
          </div>

          {/* Action Trigger Buttons */}
          <div className="flex items-center gap-2.5 flex-wrap">
            {slaMetrics.overdueCount > 0 && (
              <button
                onClick={handleDispatchAutoReminders}
                className="px-4 py-2 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-bold text-xs flex items-center gap-2 shadow-lg shadow-amber-500/20 transition active:scale-95"
                title="Dispatch automated push reminders to assigned executives"
              >
                <Zap className="w-4 h-4 fill-current" />
                Dispatch Auto-Reminders ({slaMetrics.overdueCount})
              </button>
            )}

            <button
              onClick={() => setSlaFilter(slaFilter === 'overdue' ? 'all' : 'overdue')}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition ${
                slaFilter === 'overdue' 
                  ? 'bg-rose-600 text-white shadow-md' 
                  : 'bg-white/10 hover:bg-white/20 text-white border border-white/10'
              }`}
            >
              <AlertCircle className="w-3.5 h-3.5" />
              {slaFilter === 'overdue' ? 'Showing Overdue' : 'Filter Overdue (>48h)'}
            </button>
          </div>
        </div>

        {/* SLA Status Metrics & Filter Chips */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2 border-t border-slate-700/60 text-xs">
          
          <button
            onClick={() => setSlaFilter('all')}
            className={`p-3 rounded-xl text-left transition border ${
              slaFilter === 'all' 
                ? 'bg-white/15 border-blue-400/80 ring-1 ring-blue-400' 
                : 'bg-white/5 border-white/5 hover:bg-white/10'
            }`}
          >
            <span className="text-[10px] text-slate-400 block font-semibold">Total Pipeline</span>
            <div className="text-lg font-black text-white mt-0.5">{leads.length} Leads</div>
            <span className="text-[10px] text-slate-400">All stages included</span>
          </button>

          <button
            onClick={() => setSlaFilter('overdue')}
            className={`p-3 rounded-xl text-left transition border ${
              slaFilter === 'overdue' 
                ? 'bg-rose-500/25 border-rose-400 ring-1 ring-rose-400' 
                : 'bg-rose-950/40 border-rose-500/30 hover:bg-rose-900/40'
            }`}
          >
            <div className="flex items-center justify-between">
              <span className="text-[10px] text-rose-300 font-bold flex items-center gap-1">
                <span className="w-2 h-2 rounded-full bg-rose-500 animate-ping" />
                Overdue (&gt;{thresholdHours}h)
              </span>
              <span className="text-[10px] px-1.5 py-0.2 rounded bg-rose-500/40 text-rose-200 font-extrabold">FLAGGED</span>
            </div>
            <div className="text-lg font-black text-rose-400 mt-0.5">{slaMetrics.overdueCount} Leads</div>
            <span className="text-[10px] text-rose-300/80">Require immediate contact</span>
          </button>

          <button
            onClick={() => setSlaFilter('due-soon')}
            className={`p-3 rounded-xl text-left transition border ${
              slaFilter === 'due-soon' 
                ? 'bg-amber-500/25 border-amber-400 ring-1 ring-amber-400' 
                : 'bg-amber-950/30 border-amber-500/30 hover:bg-amber-900/30'
            }`}
          >
            <span className="text-[10px] text-amber-300 font-bold block">Due Soon (24h-{thresholdHours}h)</span>
            <div className="text-lg font-black text-amber-300 mt-0.5">{slaMetrics.dueSoonCount} Leads</div>
            <span className="text-[10px] text-amber-300/80">Follow up within 24 hours</span>
          </button>

          <button
            onClick={() => setSlaFilter('on-track')}
            className={`p-3 rounded-xl text-left transition border ${
              slaFilter === 'on-track' 
                ? 'bg-emerald-500/25 border-emerald-400 ring-1 ring-emerald-400' 
                : 'bg-emerald-950/30 border-emerald-500/30 hover:bg-emerald-900/30'
            }`}
          >
            <span className="text-[10px] text-emerald-300 font-bold block">Active &amp; On Track</span>
            <div className="text-lg font-black text-emerald-400 mt-0.5">{slaMetrics.onTrackCount} Leads</div>
            <span className="text-[10px] text-emerald-300/80">Contacted within 24h</span>
          </button>

        </div>

        {/* Global Search & Property Type Filter Bar */}
        <div className="flex flex-col sm:flex-row items-center justify-between gap-3 pt-2">
          <div className="relative w-full sm:w-80">
            <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search by client, company, agent or city..."
              className="w-full pl-9 pr-3 py-1.5 rounded-xl bg-slate-800/80 border border-slate-700 text-white placeholder-slate-400 text-xs focus:outline-none focus:border-blue-400"
            />
            {searchQuery && (
              <button 
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <div className="flex items-center gap-2 w-full sm:w-auto overflow-x-auto">
            <span className="text-[11px] text-slate-400 font-medium whitespace-nowrap">Asset Type:</span>
            {['All', 'Commercial', 'Warehouse', 'Retail', 'Residential', 'Land'].map((t) => (
              <button
                key={t}
                onClick={() => setTypeFilter(t)}
                className={`px-2.5 py-1 rounded-lg text-[11px] font-bold whitespace-nowrap transition ${
                  typeFilter === t
                    ? 'bg-blue-600 text-white'
                    : 'bg-slate-800/60 text-slate-300 hover:bg-slate-700/60'
                }`}
              >
                {t}
              </button>
            ))}
          </div>
        </div>

      </div>

      {/* ========================================================================= */}
      {/* KANBAN PIPELINE VIEW */}
      {/* ========================================================================= */}
      {viewMode === 'kanban' ? (
        <div className="flex gap-4 overflow-x-auto pb-4 custom-scrollbar">
          {stages.map((stage) => {
            const stageLeads = filteredLeads.filter((l) => l.stage === stage);
            const stageOverdueCount = stageLeads.filter(l => getFollowUpStatus(l).status === 'overdue').length;

            return (
              <div
                key={stage}
                className="w-84 shrink-0 bg-slate-100/90 p-3 rounded-2xl border border-slate-200 flex flex-col max-h-[78vh]"
              >
                {/* Column Header */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-3 px-1">
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${
                      stage === 'Closed Won' ? 'bg-emerald-500' :
                      stage === 'Closed Lost' ? 'bg-rose-500' :
                      stage === 'Negotiation' ? 'bg-purple-500' :
                      stage === 'Site Visit' ? 'bg-amber-500' : 'bg-blue-500'
                    }`} />
                    <h3 className="font-bold text-xs text-slate-800">{stage}</h3>
                  </div>
                  <div className="flex items-center gap-1.5">
                    {stageOverdueCount > 0 && (
                      <span className="text-[10px] font-black bg-rose-100 text-rose-700 px-1.5 py-0.5 rounded-md border border-rose-200 flex items-center gap-0.5" title="Overdue leads in this stage">
                        <AlertTriangle className="w-2.5 h-2.5" /> {stageOverdueCount}
                      </span>
                    )}
                    <span className="text-[10px] font-extrabold bg-slate-200 text-slate-700 px-2 py-0.5 rounded-full">
                      {stageLeads.length}
                    </span>
                  </div>
                </div>

                {/* Cards List */}
                <div className="space-y-3 overflow-y-auto custom-scrollbar flex-1 pr-1">
                  {stageLeads.map((lead) => {
                    const sla = getFollowUpStatus(lead);

                    return (
                      <div
                        key={lead.id}
                        onClick={() => setSelectedLeadForDetail(lead)}
                        className={`bg-white p-3.5 rounded-xl border shadow-sm hover:shadow-md transition cursor-pointer space-y-2.5 group relative ${
                          sla.isOverdue 
                            ? 'border-rose-300 hover:border-rose-400 bg-gradient-to-br from-white via-white to-rose-50/40 ring-1 ring-rose-200' 
                            : sla.isDueSoon
                            ? 'border-amber-300 hover:border-amber-400'
                            : 'border-slate-200 hover:border-blue-300'
                        }`}
                      >
                        {/* 48-Hour SLA Follow-up Notification Badge */}
                        <div className="flex items-center justify-between gap-1">
                          {sla.isOverdue ? (
                            <span className="px-2 py-0.5 rounded-md bg-rose-50 text-rose-700 border border-rose-200 text-[10px] font-extrabold flex items-center gap-1">
                              <span className="w-1.5 h-1.5 rounded-full bg-rose-600 animate-ping" />
                              ⚠️ &gt;48h Stale ({sla.overdueHours}h Overdue)
                            </span>
                          ) : sla.isDueSoon ? (
                            <span className="px-2 py-0.5 rounded-md bg-amber-50 text-amber-700 border border-amber-200 text-[10px] font-bold flex items-center gap-1">
                              <Clock className="w-3 h-3 text-amber-600" />
                              Due in {sla.hoursRemaining}h
                            </span>
                          ) : (
                            <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              Active ({sla.lastContactText})
                            </span>
                          )}

                          <span className="px-1.5 py-0.5 rounded text-[9px] font-black bg-slate-100 text-slate-600">
                            Score {lead.score}
                          </span>
                        </div>

                        {/* Client Info */}
                        <div>
                          <h4 className="font-bold text-xs text-slate-900 group-hover:text-blue-600 transition flex items-center justify-between">
                            <span>{lead.clientName}</span>
                            <ArrowUpRight className="w-3.5 h-3.5 text-slate-400 opacity-0 group-hover:opacity-100 transition" />
                          </h4>
                          <span className="text-[10px] text-slate-500 font-medium">{lead.company || 'Private Buyer'}</span>
                        </div>

                        {/* Specs & Budget */}
                        <div className="space-y-1 text-[11px] text-slate-600 bg-slate-50/90 p-2.5 rounded-xl border border-slate-100">
                          <div className="flex items-center justify-between">
                            <span className="text-slate-400 font-medium">Type:</span>
                            <span className="font-bold text-slate-800">{lead.interestedType}</span>
                          </div>
                          <div className="flex items-center justify-between">
                            <span className="text-slate-400 font-medium">Budget:</span>
                            <span className="font-extrabold text-blue-700">{formatBudget(lead.budget)}</span>
                          </div>
                          {lead.areaRequiredSqFt && (
                            <div className="flex items-center justify-between">
                              <span className="text-slate-400 font-medium">Area:</span>
                              <span className="font-bold text-slate-800">{lead.areaRequiredSqFt.toLocaleString()} sqft</span>
                            </div>
                          )}
                          <div className="flex items-center justify-between pt-1 border-t border-slate-200/60 text-[10px]">
                            <span className="text-slate-400">Last Contact:</span>
                            <span className={`font-bold ${sla.isOverdue ? 'text-rose-600' : 'text-slate-700'}`}>
                              {sla.lastContactText}
                            </span>
                          </div>
                        </div>

                        {/* Card Footer Actions */}
                        <div className="flex items-center justify-between text-[10px] pt-1 gap-1.5">
                          <span className="flex items-center gap-1 text-slate-500 truncate max-w-[120px]" title={lead.assignedAgent}>
                            <User className="w-3 h-3 text-slate-400 shrink-0" />
                            <span className="truncate">{lead.assignedAgent || 'Sarah Jenkins'}</span>
                          </span>

                          <div className="flex items-center gap-1 shrink-0">
                            {/* Quick 1-Click Follow-up Action Button */}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                setQuickFollowUpLead(lead);
                              }}
                              className={`px-2 py-1 rounded-lg font-bold flex items-center gap-1 transition ${
                                sla.isOverdue
                                  ? 'bg-rose-600 text-white hover:bg-rose-500 shadow-sm shadow-rose-600/20'
                                  : 'bg-blue-50 text-blue-700 hover:bg-blue-100'
                              }`}
                              title="Quick Log Follow-up (Resets 48h Timer)"
                            >
                              <PhoneCall className="w-3 h-3" />
                              Follow-up
                            </button>

                            {/* AI Match Button */}
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                handleRunMatchmaker(lead);
                              }}
                              className="text-purple-700 font-bold hover:bg-purple-100 flex items-center gap-1 bg-purple-50 px-2 py-1 rounded-lg transition"
                              title="Run AI Matchmaker against Inventory"
                            >
                              <Sparkles className="w-3 h-3" />
                              Match
                            </button>
                          </div>
                        </div>

                      </div>
                    );
                  })}

                  {stageLeads.length === 0 && (
                    <div className="text-center py-10 text-slate-400 text-xs border border-dashed border-slate-200 rounded-xl">
                      No leads in {stage}
                    </div>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      ) : (
        /* ========================================================================= */
        /* TABLE VIEW WITH SLA COLUMNS */
        /* ========================================================================= */
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 font-bold text-slate-500 uppercase tracking-wider">
                  <th className="p-3.5 pl-5">Client &amp; Company</th>
                  <th className="p-3.5">Contact Details</th>
                  <th className="p-3.5">Requirement &amp; Budget</th>
                  <th className="p-3.5">Assigned Agent</th>
                  <th className="p-3.5">Follow-up SLA Health</th>
                  <th className="p-3.5">Stage</th>
                  <th className="p-3.5 text-right pr-5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {filteredLeads.map((lead) => {
                  const sla = getFollowUpStatus(lead);

                  return (
                    <tr 
                      key={lead.id} 
                      className={`hover:bg-slate-50/80 cursor-pointer transition ${
                        sla.isOverdue ? 'bg-rose-50/20' : ''
                      }`} 
                      onClick={() => setSelectedLeadForDetail(lead)}
                    >
                      <td className="p-3.5 pl-5">
                        <div className="font-bold text-slate-900 flex items-center gap-1.5">
                          {lead.clientName}
                          {sla.isOverdue && (
                            <span className="w-2 h-2 rounded-full bg-rose-500" title=">48h Overdue" />
                          )}
                        </div>
                        <div className="text-[10px] text-slate-500">{lead.company || 'Individual Buyer'}</div>
                      </td>

                      <td className="p-3.5 space-y-0.5">
                        <div className="flex items-center gap-1 text-slate-600"><Mail className="w-3 h-3 text-slate-400" /> {lead.email}</div>
                        <div className="flex items-center gap-1 text-slate-600"><Phone className="w-3 h-3 text-slate-400" /> {lead.phone}</div>
                      </td>

                      <td className="p-3.5 space-y-0.5">
                        <div className="font-semibold text-slate-800">{lead.interestedType} • {lead.preferredLocation}</div>
                        <div className="font-bold text-blue-700">{formatBudget(lead.budget)}</div>
                      </td>

                      <td className="p-3.5 text-slate-700 font-medium">
                        <div className="flex items-center gap-1">
                          <User className="w-3 h-3 text-slate-400" />
                          {lead.assignedAgent || 'Sarah Jenkins'}
                        </div>
                      </td>

                      {/* SLA Health Column */}
                      <td className="p-3.5">
                        {sla.isOverdue ? (
                          <div className="space-y-0.5">
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-rose-100 text-rose-800 border border-rose-200 inline-flex items-center gap-1">
                              <AlertTriangle className="w-3 h-3 text-rose-600" />
                              {sla.overdueHours}h Overdue
                            </span>
                            <div className="text-[10px] text-rose-600 font-medium pl-1">
                              Last contact: {sla.lastContactText}
                            </div>
                          </div>
                        ) : sla.isDueSoon ? (
                          <div className="space-y-0.5">
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-amber-50 text-amber-800 border border-amber-200 inline-flex items-center gap-1">
                              <Clock className="w-3 h-3 text-amber-600" />
                              Due in {sla.hoursRemaining}h
                            </span>
                            <div className="text-[10px] text-slate-500 pl-1">
                              Last: {sla.lastContactText}
                            </div>
                          </div>
                        ) : (
                          <div className="space-y-0.5">
                            <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-emerald-50 text-emerald-800 border border-emerald-200 inline-flex items-center gap-1">
                              <CheckCircle2 className="w-3 h-3 text-emerald-600" />
                              On Track
                            </span>
                            <div className="text-[10px] text-slate-500 pl-1">
                              Last: {sla.lastContactText}
                            </div>
                          </div>
                        )}
                      </td>

                      <td className="p-3.5">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold border ${
                          lead.stage === 'Closed Won' ? 'bg-emerald-50 text-emerald-700 border-emerald-200' :
                          lead.stage === 'Closed Lost' ? 'bg-rose-50 text-rose-700 border-rose-200' :
                          lead.stage === 'Negotiation' ? 'bg-purple-50 text-purple-700 border-purple-200' :
                          'bg-blue-50 text-blue-700 border-blue-200'
                        }`}>
                          {lead.stage}
                        </span>
                      </td>

                      <td className="p-3.5 text-right pr-5 space-x-1.5 whitespace-nowrap">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            setQuickFollowUpLead(lead);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-blue-50 text-blue-700 hover:bg-blue-100 font-bold text-[10px] inline-flex items-center gap-1"
                          title="Quick Log Follow-up"
                        >
                          <PhoneCall className="w-3 h-3" />
                          Follow-up
                        </button>

                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRunMatchmaker(lead);
                          }}
                          className="px-2.5 py-1 rounded-lg bg-purple-50 text-purple-700 hover:bg-purple-100 font-bold text-[10px] inline-flex items-center gap-1"
                        >
                          <Sparkles className="w-3 h-3" />
                          AI Match
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* 1-CLICK QUICK FOLLOW-UP MODAL (RESETS 48H SLA TIMER) */}
      {/* ========================================================================= */}
      {quickFollowUpLead && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-lg w-full p-6 space-y-4 shadow-2xl border border-slate-200 animate-in zoom-in-95 duration-200">
            
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-blue-100 text-blue-700">
                  <PhoneCall className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-slate-900">Record Follow-up Contact</h3>
                  <p className="text-xs text-slate-500">Resets the 48-hour SLA timer for {quickFollowUpLead.clientName}</p>
                </div>
              </div>
              <button onClick={() => setQuickFollowUpLead(null)} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Lead Status Header */}
            <div className="p-3 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between text-xs">
              <div>
                <div className="font-bold text-slate-900">{quickFollowUpLead.clientName}</div>
                <div className="text-[10px] text-slate-500">{quickFollowUpLead.company || 'Private Buyer'} • {quickFollowUpLead.phone}</div>
              </div>
              <div className="text-right">
                <span className="text-[10px] text-slate-400 block font-medium">Assigned Agent</span>
                <span className="font-bold text-slate-800">{quickFollowUpLead.assignedAgent || 'Sarah Jenkins'}</span>
              </div>
            </div>

            <form onSubmit={handleSaveQuickFollowUp} className="space-y-3.5 text-xs">
              
              {/* Channel Selector */}
              <div>
                <label className="font-bold text-slate-700 block mb-1.5">Communication Channel *</label>
                <div className="grid grid-cols-4 gap-2">
                  {[
                    { type: 'Call', label: 'Phone Call', icon: Phone },
                    { type: 'WhatsApp', label: 'WhatsApp', icon: MessageSquare },
                    { type: 'Email', label: 'Email', icon: Mail },
                    { type: 'Task', label: 'Meeting', icon: Calendar }
                  ].map((ch) => {
                    const Icon = ch.icon;
                    return (
                      <button
                        type="button"
                        key={ch.type}
                        onClick={() => setQuickActionType(ch.type as any)}
                        className={`p-2.5 rounded-xl border flex flex-col items-center gap-1 font-bold text-[11px] transition ${
                          quickActionType === ch.type
                            ? 'bg-blue-50 border-blue-600 text-blue-700 ring-1 ring-blue-600'
                            : 'bg-white border-slate-200 text-slate-600 hover:bg-slate-50'
                        }`}
                      >
                        <Icon className="w-4 h-4" />
                        {ch.label}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Follow-up Note */}
              <div>
                <div className="flex items-center justify-between mb-1">
                  <label className="font-bold text-slate-700">Communication Summary &amp; Notes *</label>
                  <div className="flex gap-1">
                    <button
                      type="button"
                      onClick={() => setQuickActionNote('Called client; confirmed budget and location preferences. Shared brochure.')}
                      className="text-[10px] text-blue-600 font-semibold hover:underline"
                    >
                      Preset 1
                    </button>
                    <span className="text-slate-300">•</span>
                    <button
                      type="button"
                      onClick={() => setQuickActionNote('WhatsApp message sent with floorplan details. Follow-up meeting scheduled.')}
                      className="text-[10px] text-blue-600 font-semibold hover:underline"
                    >
                      Preset 2
                    </button>
                  </div>
                </div>
                <textarea
                  required
                  value={quickActionNote}
                  onChange={(e) => setQuickActionNote(e.target.value)}
                  rows={3}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-blue-600"
                  placeholder="Summarize the discussion, feedback or next action items..."
                />
              </div>

              {/* Next Scheduled Follow-up Date */}
              <div>
                <label className="font-bold text-slate-700 block mb-1">Next Follow-up Due Date</label>
                <input
                  type="date"
                  value={quickNextDate}
                  onChange={(e) => setQuickNextDate(e.target.value)}
                  className="w-full p-2.5 rounded-xl border border-slate-200 text-xs focus:outline-none focus:border-blue-600"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setQuickFollowUpLead(null)}
                  className="px-4 py-2 rounded-xl bg-slate-100 text-slate-700 font-bold hover:bg-slate-200 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 rounded-xl bg-blue-600 text-white font-bold hover:bg-blue-500 shadow-md shadow-blue-600/20 transition flex items-center gap-1.5"
                >
                  <Check className="w-4 h-4" />
                  Save &amp; Reset 48h Timer
                </button>
              </div>

            </form>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* AUTOMATED REMINDERS DISPATCHED CONFIRMATION MODAL */}
      {/* ========================================================================= */}
      {showAutoNotificationToast && autoNotificationSummary && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl border border-slate-200 text-center space-y-4 animate-in zoom-in-95 duration-200">
            <div className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center mx-auto shadow-inner">
              <CheckCircle2 className="w-6 h-6" />
            </div>
            
            <div>
              <h3 className="text-base font-extrabold text-slate-900">Auto-Reminders Dispatched!</h3>
              <p className="text-xs text-slate-500 mt-1">
                Automated push notifications and system tasks were issued for <strong className="text-slate-800">{autoNotificationSummary.count} overdue leads</strong>.
              </p>
            </div>

            <div className="bg-slate-50 p-3.5 rounded-2xl border border-slate-200 text-left text-xs space-y-2">
              <div className="flex justify-between">
                <span className="text-slate-500">Alerted Executives:</span>
                <span className="font-bold text-slate-800">{autoNotificationSummary.agents.join(', ')}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Dispatch Time:</span>
                <span className="font-semibold text-slate-700">{autoNotificationSummary.time}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Status:</span>
                <span className="font-bold text-emerald-600">Logged to CRM Timeline</span>
              </div>
            </div>

            <button
              onClick={() => setShowAutoNotificationToast(false)}
              className="w-full py-2.5 bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs rounded-xl shadow-md transition"
            >
              Acknowledge &amp; Return
            </button>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* AI MATCHMAKER MODAL */}
      {/* ========================================================================= */}
      {selectedLeadForAI && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 space-y-4 shadow-2xl border border-slate-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div className="flex items-center gap-2">
                <div className="p-2 rounded-xl bg-purple-100 text-purple-700">
                  <Sparkles className="w-5 h-5" />
                </div>
                <div>
                  <h3 className="font-bold text-base text-slate-900">AI Buyer-Property Matchmaker</h3>
                  <p className="text-xs text-slate-500">Matching lead requirements with active inventory</p>
                </div>
              </div>
              <button onClick={() => setSelectedLeadForAI(null)} className="p-1 rounded-lg hover:bg-slate-100">
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            {isMatching ? (
              <div className="py-12 text-center space-y-3">
                <div className="w-8 h-8 border-3 border-purple-600 border-t-transparent rounded-full animate-spin mx-auto" />
                <p className="text-xs font-semibold text-slate-600">Scanning inventory database &amp; analyzing match score...</p>
              </div>
            ) : aiMatchResult ? (
              <div className="space-y-4 text-xs">
                <div className="p-3 bg-purple-50 rounded-2xl border border-purple-100 text-purple-900 font-medium">
                  {aiMatchResult.recommendationReason}
                </div>
                
                <h4 className="font-bold text-slate-800 text-xs">Top Matched Assets</h4>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {aiMatchResult.matchedProperties?.map((mp: any) => (
                    <div key={mp.property.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                      <div>
                        <div className="font-bold text-slate-900">{mp.property.title}</div>
                        <div className="text-[10px] text-slate-500">{mp.property.city} • {symbol}{(mp.property.price || 0).toLocaleString()}</div>
                      </div>
                      <span className="px-2.5 py-1 rounded-full bg-emerald-100 text-emerald-800 font-extrabold text-[10px]">
                        {mp.matchPercentage}% Match
                      </span>
                    </div>
                  ))}
                </div>
              </div>
            ) : null}

            <div className="pt-2 flex justify-end">
              <button onClick={() => setSelectedLeadForAI(null)} className="px-4 py-2 bg-slate-900 text-white rounded-xl text-xs font-semibold">
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* ========================================================================= */}
      {/* LEAD DETAIL & ACTIVITY DRAWER */}
      {/* ========================================================================= */}
      {selectedLeadForDetail && (() => {
        const sla = getFollowUpStatus(selectedLeadForDetail);

        return (
          <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex justify-end">
            <div className="bg-white w-full max-w-xl h-full shadow-2xl p-6 overflow-y-auto space-y-6 flex flex-col justify-between custom-scrollbar">
              <div className="space-y-6">
                
                {/* Header */}
                <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="px-2.5 py-0.5 rounded bg-blue-50 text-blue-700 font-bold text-[10px]">
                        {selectedLeadForDetail.stage} Stage
                      </span>
                      {sla.isOverdue ? (
                        <span className="px-2.5 py-0.5 rounded bg-rose-100 text-rose-800 font-extrabold text-[10px] border border-rose-200 flex items-center gap-1">
                          <AlertTriangle className="w-3 h-3" />
                          &gt;48h Overdue
                        </span>
                      ) : (
                        <span className="px-2.5 py-0.5 rounded bg-emerald-50 text-emerald-700 font-bold text-[10px] border border-emerald-200">
                          SLA On Track
                        </span>
                      )}
                    </div>
                    <h2 className="text-lg font-bold text-slate-900 mt-1">{selectedLeadForDetail.clientName}</h2>
                    <p className="text-xs text-slate-500">{selectedLeadForDetail.company || 'Private Buyer'}</p>
                  </div>
                  <button onClick={() => setSelectedLeadForDetail(null)} className="p-1.5 rounded-xl hover:bg-slate-100 text-slate-400">
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Follow-up SLA Banner in Drawer */}
                <div className={`p-4 rounded-2xl border text-xs space-y-2 ${
                  sla.isOverdue 
                    ? 'bg-rose-50 border-rose-200 text-rose-900' 
                    : sla.isDueSoon
                    ? 'bg-amber-50 border-amber-200 text-amber-900'
                    : 'bg-emerald-50 border-emerald-200 text-emerald-900'
                }`}>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 font-extrabold text-xs">
                      <Clock className="w-4 h-4" />
                      {sla.isOverdue 
                        ? `🚨 SLA OVERDUE BY ${sla.overdueHours} HOURS` 
                        : sla.isDueSoon
                        ? `⚠️ FOLLOW-UP DUE IN ${sla.hoursRemaining} HOURS`
                        : '✅ 48-HOUR SLA SATISFIED & ON TRACK'}
                    </div>
                    <span className="text-[10px] font-bold opacity-80">
                      Policy: {thresholdHours}h limit
                    </span>
                  </div>
                  <div className="text-[11px] opacity-90">
                    Last recorded contact: <strong>{sla.lastContactText}</strong> ({sla.lastContactDate.toLocaleString()})
                  </div>

                  <div className="pt-2 flex items-center justify-between border-t border-black/10">
                    <span className="text-[10px] font-semibold">Assigned: {selectedLeadForDetail.assignedAgent || 'Sarah Jenkins'}</span>
                    <button
                      onClick={() => setQuickFollowUpLead(selectedLeadForDetail)}
                      className="px-3 py-1 bg-white text-slate-900 font-bold rounded-lg shadow-sm hover:bg-slate-100 transition text-[10px] flex items-center gap-1"
                    >
                      <Zap className="w-3 h-3 fill-current text-amber-500" />
                      Mark Contacted (Reset Clock)
                    </button>
                  </div>
                </div>

                {/* Stage Progression Selector */}
                <div>
                  <label className="text-[11px] font-bold text-slate-700 block mb-1.5">Advance Pipeline Stage</label>
                  <div className="flex gap-1 overflow-x-auto pb-1">
                    {stages.map((st) => (
                      <button
                        key={st}
                        onClick={() => handleUpdateStage(st)}
                        className={`px-2.5 py-1 rounded-lg text-[10px] font-bold whitespace-nowrap transition ${
                          selectedLeadForDetail.stage === st
                            ? 'bg-blue-600 text-white'
                            : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Lead Information Card */}
                <div className="grid grid-cols-2 gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-200 text-xs">
                  <div>
                    <span className="text-slate-400 text-[10px] block font-medium">Email</span>
                    <span className="font-bold text-slate-800">{selectedLeadForDetail.email}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] block font-medium">Phone</span>
                    <span className="font-bold text-slate-800">{selectedLeadForDetail.phone}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] block font-medium">Budget</span>
                    <span className="font-bold text-blue-700">{formatBudget(selectedLeadForDetail.budget)}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] block font-medium">Area Required</span>
                    <span className="font-bold text-slate-800">{selectedLeadForDetail.areaRequiredSqFt?.toLocaleString() || 15000} sqft</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] block font-medium">Asset Preference</span>
                    <span className="font-bold text-slate-800">{selectedLeadForDetail.interestedType}</span>
                  </div>
                  <div>
                    <span className="text-slate-400 text-[10px] block font-medium">Target City / Hub</span>
                    <span className="font-bold text-slate-800">{selectedLeadForDetail.preferredLocation}</span>
                  </div>
                </div>

                {/* Log Activity Form */}
                <form onSubmit={handleAddActivity} className="space-y-3 bg-slate-900 text-white p-4 rounded-2xl">
                  <div className="flex items-center justify-between">
                    <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                      <FileText className="w-3.5 h-3.5 text-blue-400" /> Log Contact / Activity
                    </span>
                    <div className="flex gap-1">
                      {(['Call', 'Email', 'WhatsApp', 'Task'] as const).map(t => (
                        <button
                          type="button"
                          key={t}
                          onClick={() => setActivityType(t)}
                          className={`px-2 py-0.5 rounded text-[10px] font-bold ${activityType === t ? 'bg-blue-600 text-white' : 'bg-slate-800 text-slate-400'}`}
                        >
                          {t}
                        </button>
                      ))}
                    </div>
                  </div>

                  <textarea
                    value={activityNote}
                    onChange={(e) => setActivityNote(e.target.value)}
                    placeholder={`Write details of ${activityType} with client (submitting updates contact timestamp)...`}
                    className="w-full bg-slate-800 text-xs p-2.5 rounded-xl border border-slate-700 text-white focus:outline-none focus:border-blue-500"
                    rows={3}
                  />

                  <div className="flex justify-between items-center">
                    <span className="text-[10px] text-slate-400">Resets the 48h automated alert counter</span>
                    <button type="submit" className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-1">
                      <Send className="w-3 h-3" /> Log Activity
                    </button>
                  </div>
                </form>

                {/* Activity Timeline History */}
                <div className="space-y-3">
                  <h4 className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
                    <Clock className="w-3.5 h-3.5 text-slate-500" /> Activity Timeline &amp; SLA Logs
                  </h4>
                  
                  <div className="space-y-2 max-h-64 overflow-y-auto pr-1 custom-scrollbar">
                    {(leadActivities[selectedLeadForDetail.id] || []).map((act) => {
                      const isAuto = act.title.includes('🤖') || act.user === 'System Automation Bot';

                      return (
                        <div 
                          key={act.id} 
                          className={`p-3 rounded-xl border text-xs space-y-1 ${
                            isAuto 
                              ? 'bg-rose-50/70 border-rose-200' 
                              : 'bg-slate-50 border-slate-200'
                          }`}
                        >
                          <div className="flex items-center justify-between">
                            <span className={`px-2 py-0.5 rounded font-bold text-[9px] ${
                              isAuto ? 'bg-rose-600 text-white' : 'bg-blue-100 text-blue-800'
                            }`}>
                              {act.type}
                            </span>
                            <span className="text-[10px] text-slate-400">{act.date || act.timestamp}</span>
                          </div>
                          <p className="text-slate-800 text-xs font-semibold">{act.title}</p>
                          <p className="text-slate-600 text-xs font-normal">{act.details || act.description}</p>
                          <div className="text-[10px] text-slate-400">By {act.user || act.executive}</div>
                        </div>
                      );
                    })}
                    {(!leadActivities[selectedLeadForDetail.id] || leadActivities[selectedLeadForDetail.id].length === 0) && (
                      <p className="text-xs text-slate-400 italic">No communication logged yet.</p>
                    )}
                  </div>
                </div>

              </div>

              <button onClick={() => setSelectedLeadForDetail(null)} className="w-full py-2.5 bg-slate-900 text-white font-bold text-xs rounded-xl hover:bg-slate-800 transition mt-4">
                Close Panel
              </button>
            </div>
          </div>
        );
      })()}

      {/* ========================================================================= */}
      {/* ADD NEW LEAD MODAL */}
      {/* ========================================================================= */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in zoom-in-95 duration-200">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <div>
                <h3 className="font-bold text-base text-slate-900">Add New CRM Enterprise Lead</h3>
                <p className="text-xs text-slate-500">Registers lead and starts 48-hour follow-up SLA monitoring</p>
              </div>
              <button onClick={() => setShowAddModal(false)}>
                <X className="w-5 h-5 text-slate-400" />
              </button>
            </div>

            <form onSubmit={handleCreateLead} className="space-y-3 text-xs">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Client Name *</label>
                  <input
                    type="text"
                    required
                    value={newLeadForm.clientName}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, clientName: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200"
                    placeholder="e.g. Anand Mahindra"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Company</label>
                  <input
                    type="text"
                    value={newLeadForm.company}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, company: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200"
                    placeholder="e.g. Apex Tech Ltd"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Email *</label>
                  <input
                    type="email"
                    required
                    value={newLeadForm.email}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, email: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200"
                    placeholder="client@company.com"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Phone *</label>
                  <input
                    type="text"
                    required
                    value={newLeadForm.phone}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, phone: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200"
                    placeholder="+91 98490 12345"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Property Type</label>
                  <select
                    value={newLeadForm.interestedType}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, interestedType: e.target.value as any })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-white"
                  >
                    <option value="Commercial">Commercial</option>
                    <option value="Warehouse">Warehouse</option>
                    <option value="Retail">Retail</option>
                    <option value="Residential">Residential</option>
                    <option value="Land">Land</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Budget ({symbol})</label>
                  <input
                    type="number"
                    value={newLeadForm.budget}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, budget: Number(e.target.value) })}
                    className="w-full p-2.5 rounded-xl border border-slate-200"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Area (sqft)</label>
                  <input
                    type="number"
                    value={newLeadForm.areaRequiredSqFt}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, areaRequiredSqFt: Number(e.target.value) })}
                    className="w-full p-2.5 rounded-xl border border-slate-200"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Target Location</label>
                  <input
                    type="text"
                    value={newLeadForm.preferredLocation}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, preferredLocation: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200"
                    placeholder="e.g. Hyderabad, Financial District"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Assigned Executive</label>
                  <select
                    value={newLeadForm.assignedAgent}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, assignedAgent: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-white"
                  >
                    <option value="Sarah Jenkins">Sarah Jenkins</option>
                    <option value="Marcus Thorne">Marcus Thorne</option>
                    <option value="Elena Rostova">Elena Rostova</option>
                    <option value="Kalyan">Kalyan</option>
                  </select>
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-bold">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 bg-blue-600 text-white rounded-xl font-bold shadow-md hover:bg-blue-500">
                  Save &amp; Start Tracking
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
