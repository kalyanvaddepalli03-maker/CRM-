import React, { useState } from 'react';
import { 
  Target, 
  Plus, 
  Sparkles, 
  TrendingUp, 
  Mail, 
  Phone, 
  MapPin, 
  Building2, 
  CheckCircle2, 
  ArrowRight,
  UserCheck,
  Kanban,
  ListFilter,
  MessageSquare,
  Calendar,
  Clock,
  Send,
  X,
  User,
  Tag,
  AlertCircle,
  FileText,
  PhoneCall
} from 'lucide-react';
import { Lead, BaseProperty, CRMActivity } from '../../types';
import { runAIMatchmaker } from '../../services/aiService';

interface LeadsPipelineProps {
  leads: Lead[];
  properties: BaseProperty[];
  onAddLead: (lead: Lead) => void;
  currency: string;
}

export const LeadsPipeline: React.FC<LeadsPipelineProps> = ({
  leads,
  properties,
  onAddLead,
  currency
}) => {
  const [selectedLeadForAI, setSelectedLeadForAI] = useState<Lead | null>(null);
  const [selectedLeadForDetail, setSelectedLeadForDetail] = useState<Lead | null>(null);
  const [aiMatchResult, setAiMatchResult] = useState<any>(null);
  const [isMatching, setIsMatching] = useState(false);
  const [showAddModal, setShowAddModal] = useState(false);
  const [viewMode, setViewMode] = useState<'kanban' | 'table'>('kanban');

  // Activity Log State for Selected Lead
  const [activityNote, setActivityNote] = useState('');
  const [activityType, setActivityType] = useState<'Call' | 'Email' | 'WhatsApp' | 'Task'>('Call');
  const [leadActivities, setLeadActivities] = useState<Record<string, CRMActivity[]>>({
    'lead-1': [
      { id: 'act-1', type: 'Call', title: 'Initial Requirement Call', description: 'Discussed 15k sqft IT park office requirement. Budget around $5M.', date: '2025-05-10 10:30 AM', executive: 'Sarah Jenkins' },
      { id: 'act-2', type: 'WhatsApp', title: 'Shared TechPark One Brochure', description: 'Sent PDF layout via WhatsApp.', date: '2025-05-11 02:15 PM', executive: 'Sarah Jenkins' }
    ]
  });

  const [newLeadForm, setNewLeadForm] = useState({
    clientName: '',
    email: '',
    phone: '',
    company: '',
    source: 'Website' as any,
    interestedType: 'Commercial' as any,
    requirement: '',
    budget: 5000000,
    areaRequiredSqFt: 10000,
    preferredLocation: 'San Francisco, CA',
    assignedAgent: 'Sarah Jenkins',
    priority: 'High' as 'High' | 'Medium' | 'Low',
    followUpDate: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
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

  const handleRunMatchmaker = async (lead: Lead) => {
    setSelectedLeadForAI(lead);
    setIsMatching(true);
    setAiMatchResult(null);

    const res = await runAIMatchmaker(lead, properties);
    setAiMatchResult(res);
    setIsMatching(false);
  };

  const handleCreateLead = (e: React.FormEvent) => {
    e.preventDefault();
    const created: Lead = {
      id: `lead-${Date.now()}`,
      ...newLeadForm,
      stage: 'New',
      score: 85,
      createdAt: new Date().toISOString().split('T')[0]
    };
    onAddLead(created);
    setShowAddModal(false);
    setNewLeadForm({
      clientName: '',
      email: '',
      phone: '',
      company: '',
      source: 'Website',
      interestedType: 'Commercial',
      requirement: '',
      budget: 5000000,
      areaRequiredSqFt: 10000,
      preferredLocation: 'San Francisco, CA',
      assignedAgent: 'Sarah Jenkins',
      priority: 'High',
      followUpDate: new Date(Date.now() + 86400000 * 3).toISOString().split('T')[0],
      notes: ''
    });
  };

  const handleAddActivity = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLeadForDetail || !activityNote.trim()) return;

    const newAct: CRMActivity = {
      id: `act-${Date.now()}`,
      type: activityType,
      title: `${activityType} Logged`,
      details: activityNote,
      description: activityNote,
      timestamp: new Date().toLocaleString(),
      date: new Date().toLocaleString(),
      user: selectedLeadForDetail.assignedAgent || 'Sarah Jenkins',
      executive: selectedLeadForDetail.assignedAgent || 'Sarah Jenkins'
    };

    const currentList = leadActivities[selectedLeadForDetail.id] || [];
    setLeadActivities({
      ...leadActivities,
      [selectedLeadForDetail.id]: [newAct, ...currentList]
    });

    setActivityNote('');
  };

  const symbol = currency === 'INR' ? '₹' : currency === 'EUR' ? '€' : '$';

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-md bg-amber-50 text-amber-700 text-xs font-bold border border-amber-200">
              CRM Enterprise Pipeline
            </span>
            <span className="text-xs text-slate-500 font-medium">
              {leads.length} Active Leads across 7 Stages
            </span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Sales Pipeline, Kanban & Activities</h1>
        </div>

        <div className="flex items-center gap-2.5">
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

          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs flex items-center gap-2 shadow-md transition"
            id="add-lead-btn"
          >
            <Plus className="w-4 h-4" />
            New CRM Lead
          </button>
        </div>
      </div>

      {/* Kanban View */}
      {viewMode === 'kanban' ? (
        <div className="flex gap-4 overflow-x-auto pb-4 custom-scrollbar">
          {stages.map((stage) => {
            const stageLeads = leads.filter((l) => l.stage === stage);
            return (
              <div
                key={stage}
                className="w-80 shrink-0 bg-slate-100/80 p-3 rounded-2xl border border-slate-200/80 flex flex-col max-h-[75vh]"
              >
                {/* Column Header */}
                <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-3 px-1">
                  <div className="flex items-center gap-2">
                    <span className={`w-2.5 h-2.5 rounded-full ${
                      stage === 'Closed Won' ? 'bg-emerald-500' :
                      stage === 'Closed Lost' ? 'bg-rose-500' :
                      stage === 'Negotiation' ? 'bg-purple-500' : 'bg-blue-500'
                    }`} />
                    <h3 className="font-bold text-xs text-slate-800">{stage}</h3>
                  </div>
                  <span className="text-[10px] font-extrabold bg-slate-200 text-slate-700 px-2 py-0.5 rounded-full">
                    {stageLeads.length}
                  </span>
                </div>

                {/* Cards List */}
                <div className="space-y-3 overflow-y-auto custom-scrollbar flex-1 pr-1">
                  {stageLeads.map((lead) => (
                    <div
                      key={lead.id}
                      onClick={() => setSelectedLeadForDetail(lead)}
                      className="bg-white p-3.5 rounded-xl border border-slate-200 shadow-sm hover:shadow-md hover:border-blue-300 transition cursor-pointer space-y-2.5 group"
                    >
                      <div className="flex items-start justify-between">
                        <div>
                          <h4 className="font-bold text-xs text-slate-900 group-hover:text-blue-600 transition">
                            {lead.clientName}
                          </h4>
                          <span className="text-[10px] text-slate-500 font-medium">{lead.company || 'Private Buyer'}</span>
                        </div>
                        <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-50 text-amber-800 border border-amber-200">
                          Score {lead.score}
                        </span>
                      </div>

                      <div className="space-y-1 text-[11px] text-slate-600 bg-slate-50 p-2 rounded-lg border border-slate-100">
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">Type:</span>
                          <span className="font-bold text-slate-800">{lead.interestedType}</span>
                        </div>
                        <div className="flex items-center justify-between">
                          <span className="text-slate-400">Budget:</span>
                          <span className="font-bold text-blue-700">{symbol}{(lead.budget / 1000000).toFixed(1)}M</span>
                        </div>
                        {lead.areaRequiredSqFt && (
                          <div className="flex items-center justify-between">
                            <span className="text-slate-400">Area:</span>
                            <span className="font-bold text-slate-800">{lead.areaRequiredSqFt.toLocaleString()} sqft</span>
                          </div>
                        )}
                      </div>

                      <div className="flex items-center justify-between text-[10px] text-slate-400 pt-1">
                        <span className="flex items-center gap-1">
                          <User className="w-3 h-3" />
                          {lead.assignedAgent}
                        </span>
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            handleRunMatchmaker(lead);
                          }}
                          className="text-purple-600 font-bold hover:underline flex items-center gap-1 bg-purple-50 px-2 py-0.5 rounded"
                        >
                          <Sparkles className="w-3 h-3" />
                          Match
                        </button>
                      </div>

                    </div>
                  ))}

                  {stageLeads.length === 0 && (
                    <div className="text-center py-8 text-slate-400 text-xs border border-dashed border-slate-200 rounded-xl">
                      No leads in {stage}
                    </div>
                  )}
                </div>

              </div>
            );
          })}
        </div>
      ) : (
        /* Table View */
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 font-bold text-slate-500 uppercase tracking-wider">
                  <th className="p-3.5 pl-5">Client & Company</th>
                  <th className="p-3.5">Contact Details</th>
                  <th className="p-3.5">Requirement</th>
                  <th className="p-3.5">Budget</th>
                  <th className="p-3.5">Assigned Agent</th>
                  <th className="p-3.5">Stage</th>
                  <th className="p-3.5 text-right pr-5">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {leads.map((lead) => (
                  <tr key={lead.id} className="hover:bg-slate-50 cursor-pointer" onClick={() => setSelectedLeadForDetail(lead)}>
                    <td className="p-3.5 pl-5">
                      <div className="font-bold text-slate-900">{lead.clientName}</div>
                      <div className="text-[10px] text-slate-500">{lead.company || 'Individual'}</div>
                    </td>
                    <td className="p-3.5 space-y-0.5">
                      <div className="flex items-center gap-1 text-slate-600"><Mail className="w-3 h-3 text-slate-400" /> {lead.email}</div>
                      <div className="flex items-center gap-1 text-slate-600"><Phone className="w-3 h-3 text-slate-400" /> {lead.phone}</div>
                    </td>
                    <td className="p-3.5 font-medium text-slate-800">
                      {lead.interestedType} ({lead.preferredLocation})
                    </td>
                    <td className="p-3.5 font-bold text-blue-700">
                      {symbol}{(lead.budget / 1000000).toFixed(2)}M
                    </td>
                    <td className="p-3.5 text-slate-700 font-medium">
                      {lead.assignedAgent}
                    </td>
                    <td className="p-3.5">
                      <span className="px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-blue-50 text-blue-700 border border-blue-200">
                        {lead.stage}
                      </span>
                    </td>
                    <td className="p-3.5 text-right pr-5">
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
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* AI Matchmaker Modal */}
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
                <p className="text-xs font-semibold text-slate-600">Scanning inventory database & analyzing match score...</p>
              </div>
            ) : aiMatchResult ? (
              <div className="space-y-4 text-xs">
                <div className="p-3 bg-purple-50 rounded-2xl border border-purple-100 text-purple-900 font-medium">
                  {aiMatchResult.recommendationReason}
                </div>
                
                <h4 className="font-bold text-slate-800 text-xs">Top Matched Assets</h4>
                <div className="space-y-2 max-h-60 overflow-y-auto">
                  {aiMatchResult.matchedProperties.map((mp: any) => (
                    <div key={mp.property.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 flex items-center justify-between">
                      <div>
                        <div className="font-bold text-slate-900">{mp.property.title}</div>
                        <div className="text-[10px] text-slate-500">{mp.property.city} • {symbol}{mp.property.price.toLocaleString()}</div>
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

      {/* Lead Activity & Detail Drawer */}
      {selectedLeadForDetail && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex justify-end">
          <div className="bg-white w-full max-w-xl h-full shadow-2xl p-6 overflow-y-auto space-y-6 flex flex-col justify-between">
            <div className="space-y-6">
              
              {/* Header */}
              <div className="flex items-center justify-between border-b border-slate-100 pb-4">
                <div>
                  <span className="px-2.5 py-0.5 rounded bg-blue-50 text-blue-700 font-bold text-[10px]">
                    {selectedLeadForDetail.stage} Stage
                  </span>
                  <h2 className="text-lg font-bold text-slate-900 mt-1">{selectedLeadForDetail.clientName}</h2>
                  <p className="text-xs text-slate-500">{selectedLeadForDetail.company || 'Private Buyer'}</p>
                </div>
                <button onClick={() => setSelectedLeadForDetail(null)} className="p-1.5 rounded-xl hover:bg-slate-100">
                  <X className="w-5 h-5 text-slate-400" />
                </button>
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
                  <span className="font-bold text-blue-700">{symbol}{(selectedLeadForDetail.budget / 1000000).toFixed(2)}M</span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] block font-medium">Assigned Executive</span>
                  <span className="font-bold text-slate-800">{selectedLeadForDetail.assignedAgent}</span>
                </div>
              </div>

              {/* Log Activity Form */}
              <form onSubmit={handleAddActivity} className="space-y-3 bg-slate-900 text-white p-4 rounded-2xl">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
                    <FileText className="w-3.5 h-3.5 text-blue-400" /> Log Activity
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
                  placeholder={`Write details of ${activityType} with client...`}
                  className="w-full bg-slate-800 text-xs p-2.5 rounded-xl border border-slate-700 text-white focus:outline-none focus:border-blue-500"
                  rows={3}
                />

                <div className="flex justify-end">
                  <button type="submit" className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-1">
                    <Send className="w-3 h-3" /> Log Activity
                  </button>
                </div>
              </form>

              {/* Activity Timeline History */}
              <div className="space-y-3">
                <h4 className="font-bold text-xs text-slate-800 flex items-center gap-1.5">
                  <Clock className="w-3.5 h-3.5 text-slate-500" /> Activity Timeline
                </h4>
                
                <div className="space-y-2 max-h-64 overflow-y-auto">
                  {(leadActivities[selectedLeadForDetail.id] || []).map((act) => (
                    <div key={act.id} className="p-3 bg-slate-50 rounded-xl border border-slate-200 text-xs space-y-1">
                      <div className="flex items-center justify-between">
                        <span className="px-2 py-0.5 rounded bg-blue-100 text-blue-800 font-bold text-[9px]">
                          {act.type}
                        </span>
                        <span className="text-[10px] text-slate-400">{act.date}</span>
                      </div>
                      <p className="text-slate-700 text-xs font-medium">{act.description}</p>
                      <div className="text-[10px] text-slate-400">By {act.executive}</div>
                    </div>
                  ))}
                  {(!leadActivities[selectedLeadForDetail.id] || leadActivities[selectedLeadForDetail.id].length === 0) && (
                    <p className="text-xs text-slate-400 italic">No activity logged yet.</p>
                  )}
                </div>
              </div>

            </div>

            <button onClick={() => setSelectedLeadForDetail(null)} className="w-full py-2.5 bg-slate-900 text-white font-bold text-xs rounded-xl">
              Close Panel
            </button>
          </div>
        </div>
      )}

      {/* Add Lead Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 pb-3">
              <h3 className="font-bold text-base text-slate-900">Add New CRM Lead</h3>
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
                    placeholder="e.g. Robert Smith"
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
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Property Type</label>
                  <select
                    value={newLeadForm.interestedType}
                    onChange={(e) => setNewLeadForm({ ...newLeadForm, interestedType: e.target.value as any })}
                    className="w-full p-2.5 rounded-xl border border-slate-200"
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

              <div>
                <label className="font-bold text-slate-700 block mb-1">Assigned Executive</label>
                <input
                  type="text"
                  value={newLeadForm.assignedAgent}
                  onChange={(e) => setNewLeadForm({ ...newLeadForm, assignedAgent: e.target.value })}
                  className="w-full p-2.5 rounded-xl border border-slate-200"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-100">
                <button type="button" onClick={() => setShowAddModal(false)} className="px-4 py-2 bg-slate-100 text-slate-700 rounded-xl font-bold">
                  Cancel
                </button>
                <button type="submit" className="px-5 py-2 bg-blue-600 text-white rounded-xl font-bold shadow-md">
                  Save Lead
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
