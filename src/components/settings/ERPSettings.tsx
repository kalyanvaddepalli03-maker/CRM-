import React, { useState } from 'react';
import { 
  Settings, 
  ShieldCheck, 
  Database, 
  Key, 
  Globe, 
  Building2, 
  Mail, 
  MapPin, 
  Cloud, 
  FileCheck, 
  Save, 
  Lock,
  CheckCircle2,
  Sliders,
  Server
} from 'lucide-react';

interface ERPSettingsProps {
  currency: string;
  setCurrency: (c: string) => void;
  userRole: string;
}

export const ERPSettings: React.FC<ERPSettingsProps> = ({
  currency,
  setCurrency,
  userRole
}) => {
  const [activeTab, setActiveTab] = useState<'Company' | 'Integrations' | 'Roles' | 'Invoicing'>('Company');

  // Company Profile Form State
  const [companyProfile, setCompanyProfile] = useState({
    name: 'Apex Realty Advisors Group',
    logoUrl: 'https://images.unsplash.com/photo-1560179707-f14e90ef3623?auto=format&fit=crop&w=200&q=80',
    gstNumber: '06AAACA1234A1Z5',
    panNumber: 'AAACA1234A',
    corporateEmail: 'contact@apexrealtyadvisors.com',
    phone: '+1 (800) 555-APEX',
    address: 'Suite 4200, Salesforce Tower, 415 Mission St, San Francisco, CA 94105'
  });

  // Integration Form State
  const [integrations, setIntegrations] = useState({
    smtpHost: 'smtp.mailgun.org',
    smtpPort: '587',
    smtpUser: 'postmaster@apexrealty.com',
    googleMapsApiKey: 'AIzaSyA_REAL_ESTATE_MAPS_KEY_2026',
    cloudStorageBucket: 's3://apex-erp-media-assets-prod',
    firebaseProjectId: 'apex-realty-erp'
  });

  // Invoicing & Template Defaults
  const [invoicing, setInvoicing] = useState({
    taxGstRate: 18,
    paymentTermsDays: 15,
    proposalHeader: 'APEX REALTY ENTERPRISE LEASE PROPOSAL',
    proposalFooterTerms: 'This proposal is valid for 30 days from date of issue. Subject to board approval and executed lease deed.'
  });

  const [savedSuccess, setSavedSuccess] = useState(false);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setSavedSuccess(true);
    setTimeout(() => setSavedSuccess(false), 3000);
  };

  const rolesList = [
    { role: 'Super Admin', desc: 'Full System Control, Financial Overrides, API Keys, Database Backups', users: 2 },
    { role: 'Admin', desc: 'User Management, Inventory Publishing, Client Approvals', users: 5 },
    { role: 'Sales Manager', desc: 'Pipeline Management, Commission Reports, Discount Overrides', users: 8 },
    { role: 'Executive', desc: 'Lead Logging, Site Visit Scheduling, Proposal Drafting', users: 24 },
    { role: 'Marketing', desc: 'Campaign Management, Portal Listing Exports', users: 4 },
    { role: 'Viewer', desc: 'Read-only access to property inventory and spec sheets', users: 12 },
  ];

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 bg-white rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 text-xs font-bold border border-blue-200">
              ERP System Configuration
            </span>
            <span className="text-xs text-slate-500 font-medium">Enterprise RBAC & Corporate Settings</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Company Profile, APIs & Roles</h1>
        </div>

        {savedSuccess && (
          <div className="px-3 py-1.5 rounded-xl bg-emerald-100 text-emerald-800 text-xs font-bold flex items-center gap-1.5 animate-bounce">
            <CheckCircle2 className="w-4 h-4 text-emerald-600" /> Settings Saved Successfully
          </div>
        )}
      </div>

      {/* Tabs */}
      <div className="flex items-center gap-2 border-b border-slate-200 pb-1">
        {[
          { id: 'Company', label: 'Company Profile & Tax', icon: Building2 },
          { id: 'Integrations', label: 'SMTP, Maps & Cloud Storage', icon: Server },
          { id: 'Invoicing', label: 'Proposal & Tax Templates', icon: FileCheck },
          { id: 'Roles', label: 'Roles & RBAC Permissions', icon: ShieldCheck },
        ].map(t => {
          const Icon = t.icon;
          const isActive = activeTab === t.id;
          return (
            <button
              key={t.id}
              onClick={() => setActiveTab(t.id as any)}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition ${
                isActive ? 'bg-slate-900 text-white shadow-md' : 'bg-white text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-4 h-4" />
              {t.label}
            </button>
          );
        })}
      </div>

      {/* Company Tab */}
      {activeTab === 'Company' && (
        <form onSubmit={handleSaveSettings} className="p-6 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-4 text-xs">
          <h2 className="font-bold text-sm text-slate-900 border-b pb-2 flex items-center gap-2">
            <Building2 className="w-4 h-4 text-blue-600" /> Corporate Entity & Regional Currency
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
                <option value="USD">USD ($ - US Dollar)</option>
                <option value="INR">INR (₹ - Indian Rupee / Lakhs & Crores)</option>
                <option value="EUR">EUR (€ - Euro Area)</option>
              </select>
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">GST Registration Number</label>
              <input
                type="text"
                value={companyProfile.gstNumber}
                onChange={e => setCompanyProfile({ ...companyProfile, gstNumber: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-200"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">PAN Tax Identification</label>
              <input
                type="text"
                value={companyProfile.panNumber}
                onChange={e => setCompanyProfile({ ...companyProfile, panNumber: e.target.value })}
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
              <label className="font-bold text-slate-700 block mb-1">Corporate Logo URL</label>
              <input
                type="text"
                value={companyProfile.logoUrl}
                onChange={e => setCompanyProfile({ ...companyProfile, logoUrl: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-200"
              />
            </div>
          </div>

          <div className="flex justify-end pt-3">
            <button type="submit" className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-md flex items-center gap-2">
              <Save className="w-4 h-4" /> Save Company Profile
            </button>
          </div>
        </form>
      )}

      {/* Integrations Tab */}
      {activeTab === 'Integrations' && (
        <form onSubmit={handleSaveSettings} className="p-6 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-4 text-xs">
          <h2 className="font-bold text-sm text-slate-900 border-b pb-2 flex items-center gap-2">
            <Server className="w-4 h-4 text-purple-600" /> Infrastructure APIs & External Services
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="font-bold text-slate-700 block mb-1">SMTP Mail Server Host</label>
              <input
                type="text"
                value={integrations.smtpHost}
                onChange={e => setIntegrations({ ...integrations, smtpHost: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-200 font-mono"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">SMTP Port</label>
              <input
                type="text"
                value={integrations.smtpPort}
                onChange={e => setIntegrations({ ...integrations, smtpPort: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-200 font-mono"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">Google Maps Platform API Key</label>
              <input
                type="password"
                value={integrations.googleMapsApiKey}
                onChange={e => setIntegrations({ ...integrations, googleMapsApiKey: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-200 font-mono"
              />
            </div>

            <div>
              <label className="font-bold text-slate-700 block mb-1">S3 / Cloud Storage Bucket URI</label>
              <input
                type="text"
                value={integrations.cloudStorageBucket}
                onChange={e => setIntegrations({ ...integrations, cloudStorageBucket: e.target.value })}
                className="w-full p-2.5 rounded-xl border border-slate-200 font-mono"
              />
            </div>
          </div>

          <div className="p-4 bg-purple-50 rounded-2xl border border-purple-200 text-purple-900 space-y-1">
            <span className="font-bold text-xs flex items-center gap-1.5">
              <Cloud className="w-4 h-4 text-purple-600" /> Google Cloud Run & Supabase Connected
            </span>
            <p className="text-[11px] text-purple-800">API keys and secrets are securely encrypted with environment variable substitution.</p>
          </div>

          <div className="flex justify-end pt-3">
            <button type="submit" className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-md flex items-center gap-2">
              <Save className="w-4 h-4" /> Save Integration Keys
            </button>
          </div>
        </form>
      )}

      {/* Invoicing Tab */}
      {activeTab === 'Invoicing' && (
        <form onSubmit={handleSaveSettings} className="p-6 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-4 text-xs">
          <h2 className="font-bold text-sm text-slate-900 border-b pb-2 flex items-center gap-2">
            <FileCheck className="w-4 h-4 text-emerald-600" /> Proposal Template & Tax Rates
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
            <label className="font-bold text-slate-700 block mb-1">Default Proposal Terms & Disclaimer</label>
            <textarea
              rows={3}
              value={invoicing.proposalFooterTerms}
              onChange={e => setInvoicing({ ...invoicing, proposalFooterTerms: e.target.value })}
              className="w-full p-2.5 rounded-xl border border-slate-200"
            />
          </div>

          <div className="flex justify-end pt-3">
            <button type="submit" className="px-5 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-md flex items-center gap-2">
              <Save className="w-4 h-4" /> Save Template Defaults
            </button>
          </div>
        </form>
      )}

      {/* Roles Tab */}
      {activeTab === 'Roles' && (
        <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-4 text-xs">
          <h2 className="font-bold text-sm text-slate-900 border-b pb-2 flex items-center gap-2">
            <ShieldCheck className="w-4 h-4 text-blue-600" /> Role-Based Access Control (RBAC) Matrix
          </h2>

          <div className="space-y-3">
            {rolesList.map(r => (
              <div key={r.role} className="p-4 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-extrabold text-sm text-slate-900">{r.role}</span>
                    <span className="px-2 py-0.5 rounded-full bg-blue-100 text-blue-800 font-bold text-[10px]">
                      {r.users} Active Members
                    </span>
                  </div>
                  <p className="text-slate-600 mt-1 text-xs">{r.desc}</p>
                </div>

                <span className="text-emerald-700 font-bold flex items-center gap-1 bg-emerald-50 px-3 py-1 rounded-xl border border-emerald-200">
                  <CheckCircle2 className="w-3.5 h-3.5" /> Active
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

    </div>
  );
};
