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
  Upload,
  FileSpreadsheet, 
  FileText, 
  ChevronDown, 
  CheckCircle2,
  X,
  Sparkles
} from 'lucide-react';
import { Client, Lead, BaseProperty } from '../../types';
import { exportClientsToCSV, exportClientsToPDF } from '../../utils/exportUtils';
import { ImportDirectoryModal } from './ImportDirectoryModal';

interface ClientsListProps {
  clients: Client[];
  onAddClient: (newClient: Client) => void;
  onBulkImportClients?: (newClients: Client[], newLeads?: Lead[]) => void;
  inventory?: BaseProperty[];
  currency: string;
}

export const ClientsList: React.FC<ClientsListProps> = ({
  clients,
  onAddClient,
  onBulkImportClients,
  inventory = [],
  currency
}) => {
  const [activeTab, setActiveTab] = useState<'All' | 'Owner' | 'Developer' | 'Buyer' | 'Tenant' | 'Investor'>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [showImportModal, setShowImportModal] = useState(false);
  const [importModalTab, setImportModalTab] = useState<'upload' | 'textIntake' | 'magicbricks'>('upload');
  const [showExportDropdown, setShowExportDropdown] = useState(false);
  const [notification, setNotification] = useState<{ message: string; format: 'CSV' | 'PDF' | 'IMPORT' } | null>(null);

  const [newClientForm, setNewClientForm] = useState({
    name: '',
    email: '',
    phone: '',
    type: 'Tenant' as any,
    company: '',
    city: '',
    budgetMin: 0,
    budgetMax: 0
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
    setNotification({
      message: `Exported ${list.length} clients to CSV spreadsheet.`,
      format: 'CSV'
    });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleExportPDF = (scope: 'filtered' | 'all') => {
    const list = scope === 'filtered' ? filteredClients : clients;
    const label = scope === 'filtered' ? `${activeTab} Stakeholders` : 'All Stakeholders';
    exportClientsToPDF(list, label);
    setShowExportDropdown(false);
    setNotification({
      message: `Generated official PDF audit report for ${list.length} stakeholders.`,
      format: 'PDF'
    });
    setTimeout(() => setNotification(null), 4000);
  };

  const handleCommitImport = (newClients: Client[], newLeads: Lead[]) => {
    if (onBulkImportClients) {
      onBulkImportClients(newClients, newLeads);
    } else {
      newClients.forEach(c => onAddClient(c));
    }
    setNotification({
      message: `Successfully imported ${newClients.length} directory records into CRM & Leads with 16-field normalization.`,
      format: 'IMPORT'
    });
    setTimeout(() => setNotification(null), 5000);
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
    setNewClientForm({
      name: '',
      email: '',
      phone: '',
      type: 'Tenant' as any,
      company: '',
      city: '',
      budgetMin: 0,
      budgetMax: 0
    });
    setShowAddModal(false);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300 relative">
      
      {/* Toast Notification */}
      {notification && (
        <div className="fixed top-5 right-5 z-50 bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-xl border border-slate-700 flex items-center gap-3 animate-in slide-in-from-top-4 duration-300">
          <div className={`p-2 rounded-xl ${
            notification.format === 'PDF' ? 'bg-purple-500/20 text-purple-400' 
            : notification.format === 'IMPORT' ? 'bg-blue-500/20 text-blue-400'
            : 'bg-emerald-500/20 text-emerald-400'
          }`}>
            {notification.format === 'PDF' ? <FileText className="w-5 h-5" /> 
              : notification.format === 'IMPORT' ? <Upload className="w-5 h-5" />
              : <FileSpreadsheet className="w-5 h-5" />}
          </div>
          <div>
            <div className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              {notification.format === 'IMPORT' ? 'Directory Import Complete' : `${notification.format} Export Downloaded`}
            </div>
            <div className="text-[11px] text-slate-400">{notification.message}</div>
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
          
          {/* Import Directory Button */}
          <button
            onClick={() => {
              setImportModalTab('upload');
              setShowImportModal(true);
            }}
            className="px-3.5 py-2 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 text-xs font-bold flex items-center gap-2 transition border border-blue-200 shadow-sm active:scale-95 cursor-pointer"
            id="import-clients-directory-btn"
            title="Import directory from Google Sheet, Excel (.xlsx), CSV (.csv), PDF, or chat into the 16-field CRM schema"
          >
            <Upload className="w-4 h-4 text-blue-600" />
            <span>Import Directory</span>
          </button>

          {/* MagicBricks & Inbound Gmail Leads Button */}
          <button
            onClick={() => {
              setImportModalTab('magicbricks');
              setShowImportModal(true);
            }}
            className="px-3.5 py-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold flex items-center gap-2 transition border border-rose-200 shadow-sm active:scale-95 cursor-pointer"
            id="magicbricks-clients-sync-btn"
            title="Sync buyer responses & inbound alert emails from MagicBricks"
          >
            <Sparkles className="w-4 h-4 text-rose-600" />
            <span>MagicBricks Leads</span>
            <span className="w-2 h-2 rounded-full bg-rose-500 animate-pulse"></span>
          </button>

          {/* Export Dropdown Menu */}
          <div className="relative">
            <button
              onClick={() => setShowExportDropdown(!showExportDropdown)}
              className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-2 transition border border-slate-200/80"
              id="export-clients-menu-btn"
            >
              <Download className="w-4 h-4 text-purple-600" />
              <span>Export Directory</span>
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
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-emerald-50 text-slate-700 hover:text-emerald-900 text-xs font-semibold flex items-center justify-between transition group cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                      Filtered ({filteredClients.length})
                    </span>
                    <span className="text-[10px] bg-slate-100 group-hover:bg-emerald-100 text-slate-600 px-1.5 py-0.5 rounded font-mono">.csv</span>
                  </button>

                  <button
                    onClick={() => handleExportCSV('all')}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-emerald-50 text-slate-700 hover:text-emerald-900 text-xs font-semibold flex items-center justify-between transition group cursor-pointer"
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
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-purple-50 text-slate-700 hover:text-purple-900 text-xs font-semibold flex items-center justify-between transition group cursor-pointer"
                  >
                    <span className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-purple-600" />
                      Filtered Audit ({filteredClients.length})
                    </span>
                    <span className="text-[10px] bg-purple-100 text-purple-700 px-1.5 py-0.5 rounded font-bold">PDF</span>
                  </button>

                  <button
                    onClick={() => handleExportPDF('all')}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-purple-50 text-slate-700 hover:text-purple-900 text-xs font-semibold flex items-center justify-between transition group cursor-pointer"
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

          {/* Add Client Button */}
          <button
            onClick={() => setShowAddModal(true)}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs flex items-center gap-2 shadow-md shadow-blue-600/20 transition active:scale-95 cursor-pointer"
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
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${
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
            placeholder="Search Client Name, Company, Email, Locality..."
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
                    {(cli.name || '?').charAt(0).toUpperCase()}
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
                  <span className="truncate">{cli.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-slate-400" />
                  <span className="font-mono">{cli.phone}</span>
                </div>
                {cli.city && (
                  <div className="flex items-center gap-2 text-[11px] text-slate-500">
                    <Building2 className="w-3.5 h-3.5 text-slate-400" />
                    <span>{cli.city}</span>
                  </div>
                )}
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
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200/80 shadow-sm space-y-4">
          <div className="w-14 h-14 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
            <Users className="w-7 h-7" />
          </div>
          <div className="space-y-1">
            <h3 className="text-base font-bold text-slate-800">
              {searchQuery || activeTab !== 'All' ? 'No stakeholders found matching filter' : 'No Stakeholder Accounts Yet'}
            </h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
              {searchQuery || activeTab !== 'All'
                ? 'Try clearing your search term or switching to "All" account types.'
                : 'Import your client directory spreadsheet (Excel, CSV, PDF) or add individual stakeholders manually.'}
            </p>
          </div>
          <div className="pt-2 flex items-center justify-center gap-3">
            <button
              onClick={() => setShowImportModal(true)}
              className="px-4 py-2.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-xs inline-flex items-center gap-2 border border-blue-200 transition"
            >
              <Upload className="w-4 h-4 text-blue-600" />
              Import Directory (16-Field)
            </button>
            <button
              onClick={() => setShowAddModal(true)}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs inline-flex items-center gap-2 shadow-lg shadow-blue-600/20 transition active:scale-95"
            >
              <Plus className="w-4 h-4" /> Add Stakeholder
            </button>
          </div>
        </div>
      )}

      {/* Import Directory Modal (16-Field Unified CRM Schema) */}
      <ImportDirectoryModal 
        isOpen={showImportModal}
        onClose={() => setShowImportModal(false)}
        existingClients={clients}
        inventory={inventory}
        onCommitImport={handleCommitImport}
        initialTab={importModalTab}
      />

      {/* Add Client Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-2xl p-6 shadow-2xl space-y-4 animate-in fade-in zoom-in-95 duration-150">
            <div className="flex justify-between items-center border-b pb-2">
              <div>
                <h3 className="font-bold text-sm text-slate-900">Add New Stakeholder Account</h3>
                <span className="text-[11px] text-slate-500">Manual Registration or 16-Field Directory Import</span>
              </div>
              <button onClick={() => setShowAddModal(false)} className="text-slate-400 hover:text-slate-600"><X className="w-4 h-4" /></button>
            </div>

            {/* Quick Bulk Import Directory / MagicBricks trigger */}
            <div className="p-3 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl flex items-center justify-between gap-3">
              <div className="flex items-center gap-2">
                <FileSpreadsheet className="w-4 h-4 text-blue-600 shrink-0" />
                <span className="text-[11px] text-blue-900 font-medium leading-tight">
                  Have a spreadsheet, PDF list, or MagicBricks leads?
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setShowAddModal(false);
                  setImportModalTab('upload');
                  setShowImportModal(true);
                }}
                className="px-2.5 py-1.5 bg-blue-600 hover:bg-blue-500 text-white rounded-lg text-[11px] font-bold shrink-0 transition shadow-sm active:scale-95"
              >
                Import Directory (16-Field)
              </button>
            </div>

            <form onSubmit={handleCreateClient} className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Full Name *</label>
                <input required type="text" value={newClientForm.name} onChange={e => setNewClientForm({...newClientForm, name: e.target.value})} className="w-full p-2.5 border rounded-xl" placeholder="e.g. Vikram Malhotra" />
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Email *</label>
                  <input required type="email" value={newClientForm.email} onChange={e => setNewClientForm({...newClientForm, email: e.target.value})} className="w-full p-2.5 border rounded-xl" placeholder="vikram@corp.in" />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Mobile / Phone *</label>
                  <input required type="text" value={newClientForm.phone} onChange={e => setNewClientForm({...newClientForm, phone: e.target.value})} className="w-full p-2.5 border rounded-xl" placeholder="+91 98490 12345" />
                </div>
              </div>
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Account Type</label>
                  <select value={newClientForm.type} onChange={e => setNewClientForm({...newClientForm, type: e.target.value as any})} className="w-full p-2.5 border rounded-xl font-bold">
                    <option value="Tenant">Tenant</option>
                    <option value="Owner">Owner</option>
                    <option value="Developer">Developer</option>
                    <option value="Buyer">Buyer</option>
                    <option value="Investor">Investor</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Preferred Locality</label>
                  <input
                    type="text"
                    value={newClientForm.city}
                    onChange={e => setNewClientForm({ ...newClientForm, city: e.target.value })}
                    placeholder="e.g. Hitec City, Hyderabad"
                    className="w-full p-2.5 border rounded-xl"
                  />
                </div>
              </div>
              <div className="pt-2 flex items-center justify-between border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => {
                    setShowAddModal(false);
                    setImportModalTab('magicbricks');
                    setShowImportModal(true);
                  }}
                  className="text-rose-600 hover:text-rose-700 font-bold text-[11px] flex items-center gap-1"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Import from MagicBricks
                </button>
                <div className="flex items-center gap-2">
                  <button type="button" onClick={() => setShowAddModal(false)} className="px-3 py-2 bg-slate-100 rounded-xl font-bold">Cancel</button>
                  <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-xl font-bold">Save Account</button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}

    </div>
  );
};
