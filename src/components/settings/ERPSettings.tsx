import React, { useState } from 'react';
import {
  ShieldCheck,
  Building2,
  Cloud,
  FileCheck,
  Save,
  CheckCircle2,
  Server
} from 'lucide-react';

interface ERPSettingsProps {
  currency: string;
  setCurrency: (c: string) => void;
  userRole: string;
  currentUserEmail?: string;
}

const SETTINGS_STORAGE_KEY = 'vassetraa_erp_settings_v1';

interface StoredSettings {
  companyProfile: {
    name: string;
    logoUrl: string;
    gstNumber: string;
    panNumber: string;
    corporateEmail: string;
    phone: string;
    address: string;
  };
  invoicing: {
    taxGstRate: number;
    paymentTermsDays: number;
    proposalHeader: string;
    proposalFooterTerms: string;
  };
}

function loadSettings(defaultEmail: string): StoredSettings {
  const defaults: StoredSettings = {
    companyProfile: {
      name: 'V ASSETRAA',
      logoUrl: '',
      gstNumber: '',
      panNumber: '',
      corporateEmail: defaultEmail,
      phone: '',
      address: 'Hyderabad, Telangana'
    },
    invoicing: {
      taxGstRate: 18,
      paymentTermsDays: 15,
      proposalHeader: 'V ASSETRAA LEASE PROPOSAL',
      proposalFooterTerms: 'This proposal is valid for 30 days from date of issue. Subject to board approval and executed lease deed.'
    }
  };
  try {
    const raw = localStorage.getItem(SETTINGS_STORAGE_KEY);
    if (!raw) return defaults;
    const parsed = JSON.parse(raw);
    return {
      companyProfile: { ...defaults.companyProfile, ...(parsed.companyProfile || {}) },
      invoicing: { ...defaults.invoicing, ...(parsed.invoicing || {}) }
    };
  } catch {
    return defaults;
  }
}

export const ERPSettings: React.FC<ERPSettingsProps> = ({
  currency,
  setCurrency,
  userRole,
  currentUserEmail = ''
}) => {
  const [activeTab, setActiveTab] = useState<'Company' | 'Integrations' | 'Roles' | 'Invoicing'>('Company');
  const initial = loadSettings(currentUserEmail);

  const [companyProfile, setCompanyProfile] = useState(initial.companyProfile);
  const [invoicing, setInvoicing] = useState(initial.invoicing);
  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    try {
      localStorage.setItem(SETTINGS_STORAGE_KEY, JSON.stringify({ companyProfile, invoicing }));
    } catch {
      // ignore storage quota errors
    }
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const rolesList = [
    { role: 'Super Admin', desc: 'Full System Control, User Management, and Workspace Settings' },
    { role: 'Admin', desc: 'Inventory Publishing, Client Approvals, and Team Oversight' },
    { role: 'Property Manager', desc: 'Asset Specs, Site Visit Coordination, and Document Vault' },
    { role: 'Executive', desc: 'Lead Logging, Site Visit Scheduling, and Proposal Drafting' }
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 bg-white rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 text-xs font-bold border border-blue-200">
              ERP System Configuration
            </span>
            <span className="text-xs text-slate-500 font-medium">Corporate Profile &amp; RBAC</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Company Profile, Defaults &amp; Roles</h1>
        </div>

        {savedSuccess && (
          <div className="px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center gap-1.5">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Settings Saved
          </div>
        )}
      </div>

      <div className="flex items-center gap-2 border-b border-slate-200 pb-1 overflow-x-auto">
        {[
          { id: 'Company', label: 'Company Profile & Tax', icon: Building2 },
          { id: 'Integrations', label: 'Cloud & Email Status', icon: Server },
          { id: 'Invoicing', label: 'Proposal & Tax Templates', icon: FileCheck },
          { id: 'Roles', label: 'Roles & Permissions', icon: ShieldCheck }
        ].map(t => {
          const Icon = t.icon;
          const isActive = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as any)}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition whitespace-nowrap cursor-pointer ${
                isActive ? 'bg-slate-900 text-white shadow-md' : 'bg-white text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {activeTab === 'Company' && (
        <form onSubmit={handleSaveSettings} className="p-6 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-4 text-xs">
          <h2 className="font-bold text-sm text-slate-900 border-b pb-2 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-blue-600" /> Corporate Entity &amp; Regional Currency
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="font-bold text-slate-700 block mb-1">Company Legal Name</label>
              <input
                type="text"
                value={companyProfile.name}
                onChange={e => setCompanyProfile({ ...companyProfile, name: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-200 font-medium"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Display Currency</label>
              <select
                value={currency}
                onChange={e => setCurrency(e.target.value)}
                className="w-full p-2.5 rounded-xl border border-slate-200 font-bold bg-white"
              >
                <option value="INR">INR (₹ - Indian Rupee / Lakhs &amp; Crores)</option>
                <option value="USD">USD ($ - US Dollar)</option>
                <option value="EUR">EUR (€ - Euro Area)</option>
                <option value="GBP">GBP (£ - British Pound)</option>
                <option value="AED">AED (UAE Dirham)</option>
              </select>
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">GST Registration Number</label>
              <input
                type="text"
                value={companyProfile.gstNumber}
                onChange={e => setCompanyProfile({ ...companyProfile, gstNumber: e.target.value })}
                placeholder="Enter GSTIN"
                className="w-full p-2.5 rounded-xl border border-slate-200"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">PAN Tax Identification</label>
              <input
                type="text"
                value={companyProfile.panNumber}
                onChange={e => setCompanyProfile({ ...companyProfile, panNumber: e.target.value })}
                placeholder="Enter PAN"
                className="w-full p-2.5 rounded-xl border border-slate-200"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Corporate Official Email</label>
              <input
                type="email"
                value={companyProfile.corporateEmail}
                onChange={e => setCompanyProfile({ ...companyProfile, corporateEmail: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-200"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Corporate Address</label>
              <input
                type="text"
                value={companyProfile.address}
                onChange={e => setCompanyProfile({ ...companyProfile, address: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-200"
              />
            </div>
          </div>

          <div className="flex justify-end pt-3">
            <button type="submit" className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-md flex items-center gap-2 cursor-pointer">
              <Save className="w-4 h-4" /> Save Company Profile
            </button>
          </div>
        </form>
      )}

      {activeTab === 'Integrations' && (
        <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-4 text-xs">
          <h2 className="font-bold text-sm text-slate-900 border-b pb-2 flex items-center gap-2">
            <Server className="w-4 h-4 text-purple-600" /> Server &amp; Cloud Services Configuration
          </h2>

          <div className="p-4 bg-blue-50 rounded-2xl border border-blue-200 text-blue-900 space-y-1">
            <span className="font-bold text-xs flex items-center gap-1.5">
              <Cloud className="w-4 h-4 text-blue-600" /> Firebase &amp; Server API Configured
            </span>
            <p className="text-[11px] text-blue-800">
              All external API keys, SMTP credentials, and AI keys are managed securely on the server via environment variables and are never exposed in the browser UI.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="font-bold text-slate-900">AI Advisory Engine</div>
              <p className="text-[11px] text-slate-500 mt-1">Server-side proxy endpoints handle property descriptions, matchmaker scoring, and proposal drafts.</p>
            </div>
            <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
              <div className="font-bold text-slate-900">Email &amp; Webhook Pipeline</div>
              <p className="text-[11px] text-slate-500 mt-1">Configure SMTP environment variables (<span className="font-mono">SMTP_HOST</span>, <span className="font-mono">SMTP_USER</span>, <span className="font-mono">SMTP_PASS</span>) on the server for live inbox delivery.</p>
            </div>
          </div>
        </div>
      )}

      {activeTab === 'Invoicing' && (
        <form onSubmit={handleSaveSettings} className="p-6 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-4 text-xs">
          <h2 className="font-bold text-sm text-slate-900 border-b pb-2 flex items-center gap-2">
            <FileCheck className="w-4 h-4 text-emerald-600" /> Proposal Template &amp; Tax Rates
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="font-bold text-slate-700 block mb-1">GST Tax Rate (%)</label>
              <input
                type="number"
                value={invoicing.taxGstRate}
                onChange={e => setInvoicing({ ...invoicing, taxGstRate: Number(e.target.value) })}
                className="w-full p-2.5 rounded-xl border border-slate-200"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Invoice Payment Term (Days)</label>
              <input
                type="number"
                value={invoicing.paymentTermsDays}
                onChange={e => setInvoicing({ ...invoicing, paymentTermsDays: Number(e.target.value) })}
                className="w-full p-2.5 rounded-xl border border-slate-200"
              />
            </div>
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">Default Proposal Terms &amp; Disclaimer</label>
            <textarea
              rows={3}
              value={invoicing.proposalFooterTerms}
              onChange={e => setInvoicing({ ...invoicing, proposalFooterTerms: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-slate-200"
            />
          </div>

          <div className="flex justify-end pt-3">
            <button type="submit" className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-md flex items-center gap-2 cursor-pointer">
              <Save className="w-4 h-4" /> Save Template Defaults
            </button>
          </div>
        </form>
      )}

      {activeTab === 'Roles' && (
        <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-4 text-xs">
          <h2 className="font-bold text-sm text-slate-900 border-b pb-2 flex items-center justify-between flex-wrap gap-2">
            <span className="flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-blue-600" /> Role-Based Access Control (RBAC) Matrix
            </span>
            {currentUserEmail && (
              <span className="text-[11px] font-semibold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200 flex items-center gap-1.5">
                <CheckCircle2 className="w-3.5 h-3.5" /> {currentUserEmail}
              </span>
            )}
          </h2>

          <div className="p-3.5 bg-blue-50/70 border border-blue-200 rounded-xl flex items-center justify-between flex-wrap gap-2">
            <div>
              <div className="font-bold text-slate-900">Active Role: {userRole}</div>
              <div className="text-[11px] text-slate-500 mt-0.5">
                Permissions are enforced by Firebase Authentication and Firestore Security Rules.
              </div>
            </div>
            <span className="px-2.5 py-1 rounded-lg bg-blue-600 text-white font-bold text-[11px]">
              {userRole}
            </span>
          </div>

          <div className="space-y-3">
            {rolesList.map(r => (
              <div key={r.role} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between">
                <div>
                  <span className="font-extrabold text-sm text-slate-900">{r.role}</span>
                  <p className="text-slate-600 mt-1 text-xs">{r.desc}</p>
                </div>
                <span className={`font-bold px-3 py-1 rounded-xl border text-[11px] ${
                  userRole === r.role
                    ? 'text-emerald-700 bg-emerald-50 border-emerald-200'
                    : 'text-slate-500 bg-white border-slate-200'
                }`}>
                  {userRole === r.role ? 'Current Role' : 'Defined'}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
};
