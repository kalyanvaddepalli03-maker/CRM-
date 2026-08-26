import React, { useState } from 'react';
import { 
  Users, 
  UserCheck, 
  Briefcase, 
  Plus, 
  Search, 
  Mail, 
  Phone, 
  Building2, 
  IndianRupee, 
  ShieldCheck, 
  Tag,
  Download,
  FileSpreadsheet,
  FileText,
  ChevronDown,
  CheckCircle2
} from 'lucide-react';
import { Client } from '../../types';
import { exportClientsToCSV, exportClientsToPDF } from '../../utils/exportUtils';

interface ClientsListProps {
  clients: Client[];
  onAddClient: (newClient: Client) => void;
  currency: string;
}

export const ClientsList: React.FC<ClientsListProps> = ({
  clients,
  onAddClient,
  currency
}) => {
  const [activeTab, setActiveTab] = useState<'All' | 'Owner' | 'Developer' | 'Buyer' | 'Tenant' | 'Investor'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showExportDropdown, setShowExportDropdown] = useState(false);
  const [exportNotification, setExportNotification] = useState<{ message: string; format: 'CSV' | 'PDF' } | null>(null);

  const [newClientForm, setNewClientForm] = useState({
    name: '',
    email: '',
    phone: '',
    type: 'Tenant' as any,
    company: '',
    city: 'Hyderabad',
    budgetMin: 10000000,
    budgetMax: 50000000
  });

  const filteredClients = clients.filter(c => {
    if (activeTab !== 'All' && c.type !== activeTab) return false;
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      return (c.name || '').toLowerCase().includes(q) || (c.email || '').toLowerCase().includes(q) || (c.company || '').toLowerCase().includes(q);
    }
    return true;
  });

  const handleExportCSV = (scope: 'filtered' | 'all') => {
    const list = scope === 'filtered' ? filteredClients : clients;
    const label = scope === 'filtered' ? `${activeTab} Stakeholders` : 'All Stakeholders';
    exportClientsToCSV(list, label);
    setShowExportDropdown(false);
    setExportNotification({
      message: `Exported ${list.length} clients to CSV spreadsheet.`,
      format: 'CSV'
    });
    setTimeout(() => setExportNotification(null), 4000);
  };

  const handleExportPDF = (scope: 'filtered' | 'all') => {
    const list = scope === 'filtered' ? filteredClients : clients;
    const label = scope === 'filtered' ? `${activeTab} Stakeholders` : 'All Stakeholders';
    exportClientsToPDF(list, label);
    setShowExportDropdown(false);
    setExportNotification({
      message: `Generated official PDF audit report for ${list.length} stakeholders.`,
      format: 'PDF'
    });
    setTimeout(() => setExportNotification(null), 4000);
  };

  const handleCreateClient = (e: React.FormEvent) => {
    e.preventDefault();
    const created: Client = {
      id: `cli-${Date.now()}`,
      ...newClientForm,
      preferredTypes: ['Commercial'],
      status: 'Active',
      totalDealsCount: 0,
      totalVolume: 0,
      createdAt: new Date().toISOString().split('T')[0]
    };
    onAddClient(created);
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300 relative">
      
      {/* Export Notification Toast */}
      {exportNotification && (
        <div className="fixed top-5 right-5 z-50 bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-xl border border-slate-700 flex items-center gap-3 animate-in slide-in-from-top-4 duration-300">
          <div className={`p-2 rounded-xl ${exportNotification.format === 'PDF' ? 'bg-purple-500/20 text-purple-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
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

      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-md bg-purple-50 text-purple-700 text-xs font-bold border border-purple-200">
              CRM Stakeholders
            </span>
            <span className="text-xs text-slate-500 font-medium">
              Showing {filteredClients.length} of {clients.length} Accounts Registered
            </span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Clients, Owners &amp; Developers Directory</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Export Dropdown Menu */}
          <div className="relative">
            <button
              onClick={() => setShowExportDropdown(!showExportDropdown)}
              className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-2 transition border border-slate-200/80"
              id="export-clients-menu-btn"
            >
              <Download className="w-4 h-4 text-purple-600" />
              Export Directory
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showExportDropdown ? 'rotate-180' : ''}`} />
            </button>

            {showExportDropdown && (
              <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-slate-200 p-2 z-40 animate-in fade-in zoom-in-95 duration-150">
                <div className="px-3 py-2 border-b border-slate-100">
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">CRM Audit &amp; Offline Logs</span>
                  <span className="text-xs font-bold text-slate-800">Export Stakeholder Directory</span>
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
                      Filtered ({filteredClients.length})
                    </span>
                    <span className="text-[10px] bg-slate-100 group-hover:bg-emerald-100 text-slate-600 px-1.5 py-0.5 rounded font-mono">.csv</span>
                  </button>

                  <button
                    onClick={() => handleExportCSV('all')}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-emerald-50 text-slate-700 hover:text-emerald-900 text-xs font-semibold flex items-center justify-between transition group"
                  >
                    <span className="flex items-center gap-2">
                      <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                      All Directory ({clients.length})
                    </span>
                    <span className="text-[10px] bg-slate-100 group-hover:bg-emerald-100 text-slate-600 px-1.5 py-0.5 rounded font-mono">.csv</span>
                  </button>

                  {/* PDF Options */}
                  <div className="px-2 pt-2 pb-0.5 text-[10px] font-bold text-slate-500 uppercase border-t border-slate-100">Executive PDF Audit Report</div>
                  <button
                    onClick={() => handleExportPDF('filtered')}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-purple-50 text-slate-700 hover:text-purple-900 text-xs font-semibold flex items-center justify-between transition group"
                  >
                    <span className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-purple-600" />
                      Filtered Audit ({filteredClients.length})
                    </span>
                    <span className="text-[10px] bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded font-bold">PDF</span>
                  </button>

                  <button
                    onClick={() => handleExportPDF('all')}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-purple-50 text-slate-700 hover:text-purple-900 text-xs font-semibold flex items-center justify-between transition group"
                  >
                    <span className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-purple-600" />
                      Full Master Audit ({clients.length})
                    </span>
                    <span className="text-[10px] bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded font-bold">PDF</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs flex items-center gap-2 shadow-md shadow-blue-600/20 transition active:scale-95"
            id="clients-add-btn"
          >
            <Plus className="w-4 h-4" />
            Add Client / Owner
          </button>
        </div>
      </div>

      {/* Tabs & Search */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm space-y-4">
        
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 custom-scrollbar">
          {(['All', 'Tenant', 'Owner', 'Developer', 'Buyer', 'Investor'] as const).map(tab => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                activeTab === tab ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {tab === 'All' ? 'All Accounts' : tab}
            </button>
          ))}
        </div>

        <div className="relative">
          <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
          <input 
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search Client Name, Company, Email..."
            className="w-full bg-slate-50 text-slate-800 text-xs pl-9 pr-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500"
            id="clients-search-input"
          />
        </div>

      </div>

      {/* Clients Cards Grid */}
      {filteredClients.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredClients.map(cli => (
            <div key={cli.id} className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-lg transition space-y-3">
              <div className="flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-2xl bg-gradient-to-br from-blue-600 to-indigo-700 text-white font-extrabold flex items-center justify-center text-sm shadow-md">
                    {cli.name.charAt(0)}
                  </div>
                  <div>
                    <h3 className="font-bold text-sm text-slate-900">{cli.name}</h3>
                    <p className="text-xs text-slate-500">{cli.company || 'Private Principal'}</p>
                  </div>
                </div>
                <span className={`px-2.5 py-1 rounded-full text-[10px] font-bold ${
                  cli.type === 'Owner' ? 'bg-amber-100 text-amber-800' :
                  cli.type === 'Developer' ? 'bg-blue-100 text-blue-800' : 'bg-emerald-100 text-emerald-800'
                }`}>
                  {cli.type}
                </span>
              </div>

              <div className="space-y-1.5 text-xs text-slate-600 pt-2 border-t border-slate-100">
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-slate-400" />
                  <span>{cli.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  <span className="font-mono">{cli.phone}</span>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-50 border border-slate-100 flex items-center justify-between text-xs">
                <div>
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Deal Volume</span>
                  <span className="font-extrabold text-slate-900">
                    {cli.totalVolume >= 10000000 
                      ? `₹${(cli.totalVolume / 10000000).toFixed(2)} Cr` 
                      : cli.totalVolume >= 100000 
                      ? `₹${(cli.totalVolume / 100000).toFixed(2)} Lakh` 
                      : `₹${cli.totalVolume.toLocaleString('en-IN')}`}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-[10px] text-slate-400 font-bold uppercase block">Contracts</span>
                  <span className="font-bold text-blue-600">{cli.totalDealsCount} Closed</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
          <div className="w-14 h-14 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
            <Users className="w-7 h-7" />
          </div>
          <h3 className="text-base font-bold text-slate-800">
            {searchQuery || activeTab !== 'All' ? 'No stakeholders found matching filter' : 'No Stakeholder Accounts Yet'}
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
            {searchQuery || activeTab !== 'All'
              ? 'Try clearing your search term or switching to "All" account types.'
              : 'Add your clients, tenants, developers, investors, or property owners to maintain organized CRM records.'}
          </p>
          <div className="pt-2">
            <button
              onClick={() => setShowAddModal(true)}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs inline-flex items-center gap-2 shadow-lg shadow-blue-600/20 transition active:scale-95"
            >
              <Plus className="w-4 h-4" /> Add Stakeholder Account
            </button>
          </div>
        </div>
      )}

      {/* Add Client Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl p-6 shadow-2xl space-y-4">
            <div className="flex justify-between items-center border-b pb-2">
              <h3 className="font-bold text-sm text-slate-900">Add New Stakeholder Account</h3>
              <button onClick={() => setShowAddModal(false)}><Search className="w-4 h-4 text-slate-400" /></button>
            </div>
            <form onSubmit={handleCreateClient} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Full Name *</label>
                <input required type="text" value={newClientForm.name} onChange={e => setNewClientForm({...newClientForm, name: e.target.value})} className="w-full p-2 border rounded-xl" />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Email *</label>
                <input required type="email" value={newClientForm.email} onChange={e => setNewClientForm({...newClientForm, email: e.target.value})} className="w-full p-2 border rounded-xl" />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Phone *</label>
                <input required type="text" value={newClientForm.phone} onChange={e => setNewClientForm({...newClientForm, phone: e.target.value})} className="w-full p-2 border rounded-xl" />
              </div>
              <div>
                <label className="font-bold text-slate-700 block mb-1">Account Type</label>
                <select value={newClientForm.type} onChange={e => setNewClientForm({...newClientForm, type: e.target.value as any})} className="w-full p-2 border rounded-xl font-bold">
                  <option value="Tenant">Tenant</option>
                  <option value="Owner">Owner</option>
                  <option value="Developer">Developer</option>
                  <option value="Buyer">Buyer</option>
                  <option value="Investor">Investor</option>
                </select>
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setShowAddModal(false)} className="px-3 py-2 bg-slate-100 rounded-xl font-bold">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-xl font-bold">Save Account</button>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
