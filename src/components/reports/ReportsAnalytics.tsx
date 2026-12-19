import React, { useState } from 'react';
import {
  TrendingUp,
  PieChart as PieIcon,
  Building2,
  Download,
  FileSpreadsheet,
  Users,
  IndianRupee,
  Target,
  Calendar,
  Award
} from 'lucide-react';
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  Legend
} from 'recharts';

import { BaseProperty, Deal, Lead, Client, SiteVisit } from '../../types';
import {
  resolveDealPipelineValue,
  resolveDealCommission
} from '../../utils/propertyFinancials';

interface ReportsAnalyticsProps {
  currency: string;
  properties?: BaseProperty[];
  deals?: Deal[];
  leads?: Lead[];
  clients?: Client[];
  siteVisits?: SiteVisit[];
}

function escapeCsvCell(val: unknown): string {
  const str = String(val ?? '');
  if (/[",\n\r]/.test(str)) {
    return `"${str.replace(/"/g, '""')}"`;
  }
  return str;
}

export const ReportsAnalytics: React.FC<ReportsAnalyticsProps> = ({
  currency,
  properties = [],
  deals = [],
  leads = [],
  clients = [],
  siteVisits = []
}) => {
  const [activeReportTab, setActiveReportTab] = useState<
    'Inventory' | 'Client' | 'Revenue' | 'Lead' | 'Broker' | 'PropertyType' | 'Monthly' | 'Yearly'
  >('Revenue');

  const currencySymbols: Record<string, string> = {
    INR: '₹',
    USD: '$',
    EUR: '€',
    GBP: '£',
    AED: 'AED '
  };
  const symbol = currencySymbols[currency] || '₹';

  const totalRevenue = deals.reduce((sum, d) => sum + resolveDealPipelineValue(d).totalValue, 0);
  const totalCommission = deals.reduce((sum, d) => sum + resolveDealCommission(d, properties).commission, 0);
  const avgDealSize = deals.length > 0 ? Math.round(totalRevenue / deals.length) : 0;

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const currentMonthIdx = new Date().getMonth();
  const revenueData = Array.from({ length: 6 }, (_, offset) => {
    const idx = (currentMonthIdx - 5 + offset + 12) % 12;
    return { month: monthNames[idx], revenue: 0, commission: 0, deals: 0 };
  });

  deals.forEach((deal) => {
    const val = resolveDealPipelineValue(deal).totalValue;
    const comm = resolveDealCommission(deal, properties).commission;
    const rawDate = (deal as any).expectedCloseDate || (deal as any).createdAt;
    const parsed = rawDate ? new Date(rawDate) : null;
    const targetMonth = parsed && !Number.isNaN(parsed.getTime()) ? monthNames[parsed.getMonth()] : monthNames[currentMonthIdx];
    const bucket = revenueData.find(r => r.month === targetMonth) || revenueData[revenueData.length - 1];
    bucket.revenue += val;
    bucket.commission += comm;
    bucket.deals += 1;
  });

  const totalProps = properties.length;
  const propertyTypeCounts = ['Commercial', 'Warehouse', 'Retail', 'Residential', 'Land'].map((type, idx) => {
    const colors = ['#2563EB', '#F59E0B', '#16A34A', '#8B5CF6', '#EC4899'];
    const count = properties.filter(p => p.type === type).length;
    return {
      name: type,
      count,
      value: totalProps > 0 ? Math.round((count / totalProps) * 100) : 0,
      color: colors[idx]
    };
  });

  const brokerNames = ['Sarah Jenkins', 'Marcus Thorne', 'Ananya Deshmukh', 'Vikram Rao', 'Priya Sharma'];
  const brokerPerformance = brokerNames.map(name => {
    const bDeals = deals.filter(d =>
      d.agentName &&
      (d.agentName.toLowerCase().includes(name.toLowerCase().split(' ')[0]) ||
        name.toLowerCase().includes(d.agentName.toLowerCase()))
    );
    const vol = bDeals.reduce((sum, d) => sum + resolveDealPipelineValue(d).totalValue, 0);
    const comm = bDeals.reduce((sum, d) => sum + resolveDealCommission(d, properties).commission, 0);
    return {
      name,
      closedDeals: bDeals.filter(d => d.stage === 'Closed Deal' || d.stage === 'Term Sheet Signed').length,
      volume: vol,
      commission: comm
    };
  }).sort((a, b) => b.volume - a.volume);

  const leadSources = ['Website', 'Referral', 'Google Ads', 'MagicBricks', 'Direct Agent', 'LinkedIn'];
  const leadSourceData = leadSources.map(source => {
    const sLeads = leads.filter(l => (l.source || '').toLowerCase() === source.toLowerCase());
    const converted = sLeads.filter(l => l.stage === 'Closed Won').length;
    return {
      source,
      leads: sLeads.length,
      converted,
      rate: sLeads.length > 0 ? Math.round((converted / sLeads.length) * 100) : 0
    };
  });

  const handleExportCSV = () => {
    let rows: string[][] = [];
    if (activeReportTab === 'Revenue' || activeReportTab === 'Monthly' || activeReportTab === 'Yearly') {
      rows = [
        ['Month', 'Revenue', 'Commission', 'Deals'],
        ...revenueData.map(r => [r.month, String(r.revenue), String(r.commission), String(r.deals)])
      ];
    } else if (activeReportTab === 'Broker') {
      rows = [
        ['Executive', 'Closed Deals', 'Volume', 'Commission'],
        ...brokerPerformance.map(b => [b.name, String(b.closedDeals), String(b.volume), String(b.commission)])
      ];
    } else if (activeReportTab === 'Inventory') {
      rows = [
        ['Code', 'Title', 'Type', 'City', 'Status', 'Price'],
        ...properties.map(p => [p.code || '', p.title || '', p.type || '', p.city || '', p.status || '', String(p.price || 0)])
      ];
    } else if (activeReportTab === 'Client') {
      rows = [
        ['Name', 'Type', 'Company', 'Email', 'Phone', 'City'],
        ...clients.map(c => [c.name || '', c.type || '', c.company || '', c.email || '', c.phone || '', c.city || ''])
      ];
    } else if (activeReportTab === 'Lead') {
      rows = [
        ['Source', 'Leads', 'Converted', 'Conversion Rate %'],
        ...leadSourceData.map(l => [l.source, String(l.leads), String(l.converted), String(l.rate)])
      ];
    } else {
      rows = [
        ['Property Type', 'Count', 'Share %'],
        ...propertyTypeCounts.map(p => [p.name, String(p.count), String(p.value)])
      ];
    }

    const csv = rows.map(row => row.map(escapeCsvCell).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `V_ASSETRAA_${activeReportTab}_Report_${new Date().toISOString().split('T')[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    URL.revokeObjectURL(url);
  };

  const handlePrintPDF = () => {
    window.print();
  };

  const topVolume = brokerPerformance[0]?.volume || 0;

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 bg-white rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 text-xs font-bold border border-blue-200">
              ERP Business Intelligence
            </span>
            <span className="text-xs text-slate-500 font-medium">8 Live Analytics Modules</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Enterprise Reporting &amp; Executive BI</h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl flex items-center gap-1.5 transition cursor-pointer"
            id="export-report-excel-btn"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            Export CSV
          </button>
          <button
            onClick={handlePrintPDF}
            className="px-3 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-md transition cursor-pointer"
            id="export-report-pdf-btn"
          >
            <Download className="w-4 h-4" />
            Print / PDF Report
          </button>
        </div>
      </div>

      <div className="p-3 bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-x-auto flex items-center gap-1.5 custom-scrollbar">
        {[
          { id: 'Revenue', label: 'Revenue & Commission', icon: IndianRupee },
          { id: 'Inventory', label: 'Inventory Summary', icon: Building2 },
          { id: 'PropertyType', label: 'Property Mix', icon: PieIcon },
          { id: 'Lead', label: 'Lead Channels', icon: Target },
          { id: 'Broker', label: 'Executive Performance', icon: Award },
          { id: 'Client', label: 'Client Directory BI', icon: Users },
          { id: 'Monthly', label: 'Monthly Pipeline', icon: TrendingUp },
          { id: 'Yearly', label: 'Annual Summary', icon: Calendar },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeReportTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveReportTab(tab.id as any)}
              className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-1.5 transition cursor-pointer ${
                isActive ? 'bg-slate-900 text-white shadow-md' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {(activeReportTab === 'Revenue' || activeReportTab === 'Monthly' || activeReportTab === 'Yearly') && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 p-6 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="font-bold text-sm text-slate-900 flex items-center justify-between">
              <span>Gross Pipeline Revenue vs Commission ({symbol})</span>
              <span className="text-xs font-bold text-slate-500">{deals.length} Active Deals</span>
            </h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={revenueData}>
                  <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#F1F5F9" />
                  <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                  <YAxis tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Area type="monotone" dataKey="revenue" stroke="#2563EB" fill="#3B82F6" fillOpacity={0.15} name="Revenue" />
                  <Area type="monotone" dataKey="commission" stroke="#16A34A" fill="#22C55E" fillOpacity={0.2} name="Commission" />
                </AreaChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="p-6 bg-slate-900 text-white rounded-2xl shadow-xl space-y-4 flex flex-col justify-between">
            <div>
              <span className="text-xs font-bold text-blue-400 uppercase tracking-wide">Enterprise Summary</span>
              <h2 className="text-3xl font-black mt-2">{symbol}{totalRevenue.toLocaleString('en-IN')}</h2>
              <p className="text-xs text-slate-400 mt-1">Total Transaction Value across {totalProps} properties &amp; {siteVisits.length} site visits</p>
            </div>

            <div className="space-y-3 pt-4 border-t border-slate-800 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Est. Brokerage Pool:</span>
                <span className="font-bold text-emerald-400">{symbol}{totalCommission.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Avg Deal Size:</span>
                <span className="font-bold text-white">{symbol}{avgDealSize.toLocaleString('en-IN')}</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Registered Clients:</span>
                <span className="font-bold text-blue-300">{clients.length}</span>
              </div>
            </div>
          </div>
        </div>
      )}

      {activeReportTab === 'PropertyType' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="font-bold text-sm text-slate-900">Inventory Allocation by Property Subtype</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie data={propertyTypeCounts} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={5} dataKey="value">
                    {propertyTypeCounts.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend />
                </PieChart>
              </ResponsiveContainer>
            </div>
          </div>

          <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-3 text-xs">
            <h3 className="font-bold text-sm text-slate-900 border-b pb-2">Portfolio Share</h3>
            {propertyTypeCounts.map((pt) => (
              <div key={pt.name} className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: pt.color }} />
                  <span className="font-bold text-slate-800">{pt.name}</span>
                </div>
                <span className="font-mono font-bold text-blue-700">{pt.count} listings ({pt.value}%)</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeReportTab === 'Lead' && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="font-bold text-sm text-slate-900">Leads by Acquisition Channel</h3>
            <div className="h-72">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={leadSourceData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                  <XAxis dataKey="source" tick={{ fontSize: 11 }} />
                  <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                  <Tooltip />
                  <Bar dataKey="leads" name="Total Leads" fill="#2563EB" radius={[6, 6, 0, 0]} />
                  <Bar dataKey="converted" name="Closed Won" fill="#10B981" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>
          <div className="p-6 bg-white rounded-2xl border border-slate-200 shadow-sm overflow-x-auto">
            <h3 className="font-bold text-sm text-slate-900 mb-3">Channel Conversion Table</h3>
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 font-bold text-slate-600">
                  <th className="p-3">Source</th>
                  <th className="p-3">Leads</th>
                  <th className="p-3">Converted</th>
                  <th className="p-3 text-right">Win Rate</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {leadSourceData.map(row => (
                  <tr key={row.source}>
                    <td className="p-3 font-bold text-slate-900">{row.source}</td>
                    <td className="p-3">{row.leads}</td>
                    <td className="p-3 text-emerald-600 font-bold">{row.converted}</td>
                    <td className="p-3 text-right font-mono">{row.rate}%</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeReportTab === 'Broker' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <h3 className="font-bold text-sm text-slate-900">Executive &amp; Broker Leaderboard Performance</h3>
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 font-bold text-slate-600">
                  <th className="p-3">Executive Name</th>
                  <th className="p-3">Closed Deals</th>
                  <th className="p-3">Gross Deal Volume</th>
                  <th className="p-3">Commission Earned</th>
                  <th className="p-3 text-right">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 font-medium text-slate-800">
                {brokerPerformance.map((bp, idx) => {
                  const isTop = idx === 0 && bp.volume > 0 && bp.volume === topVolume;
                  return (
                    <tr key={bp.name}>
                      <td className="p-3 font-bold text-slate-900">{bp.name}</td>
                      <td className="p-3 font-bold text-blue-600">{bp.closedDeals} Deals</td>
                      <td className="p-3 font-mono">{symbol}{bp.volume.toLocaleString('en-IN')}</td>
                      <td className="p-3 font-bold text-emerald-600">{symbol}{bp.commission.toLocaleString('en-IN')}</td>
                      <td className="p-3 text-right">
                        <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                          isTop
                            ? 'bg-emerald-100 text-emerald-800'
                            : bp.volume > 0
                              ? 'bg-blue-100 text-blue-800'
                              : 'bg-slate-100 text-slate-500'
                        }`}>
                          {isTop ? 'Top Performer' : bp.volume > 0 ? 'Active' : 'No Deals Yet'}
                        </span>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {activeReportTab === 'Inventory' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <h3 className="font-bold text-sm text-slate-900">Inventory Summary ({properties.length} Listings)</h3>
          {properties.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 font-bold text-slate-600">
                    <th className="p-3">Code</th>
                    <th className="p-3">Property</th>
                    <th className="p-3">Type</th>
                    <th className="p-3">City</th>
                    <th className="p-3">Status</th>
                    <th className="p-3 text-right">Rate / Price</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {properties.map(p => (
                    <tr key={p.id}>
                      <td className="p-3 font-mono text-[11px] text-slate-500">{p.code || '—'}</td>
                      <td className="p-3 font-bold text-slate-900">{p.title}</td>
                      <td className="p-3">{p.type}</td>
                      <td className="p-3">{p.city || '—'}</td>
                      <td className="p-3">{p.status}</td>
                      <td className="p-3 text-right font-mono">{symbol}{(p.price || 0).toLocaleString('en-IN')}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-xs text-slate-500 py-8 text-center">No properties in inventory yet.</p>
          )}
        </div>
      )}

      {activeReportTab === 'Client' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <h3 className="font-bold text-sm text-slate-900">Client Directory Summary ({clients.length} Accounts)</h3>
          {clients.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full text-left text-xs border-collapse">
                <thead>
                  <tr className="bg-slate-50 border-b border-slate-200 font-bold text-slate-600">
                    <th className="p-3">Name</th>
                    <th className="p-3">Type</th>
                    <th className="p-3">Company</th>
                    <th className="p-3">Email</th>
                    <th className="p-3">Locality</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {clients.map(c => (
                    <tr key={c.id}>
                      <td className="p-3 font-bold text-slate-900">{c.name}</td>
                      <td className="p-3">{c.type}</td>
                      <td className="p-3">{c.company || '—'}</td>
                      <td className="p-3 font-mono text-[11px]">{c.email || '—'}</td>
                      <td className="p-3">{c.city || '—'}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          ) : (
            <p className="text-xs text-slate-500 py-8 text-center">No client records yet.</p>
          )}
        </div>
      )}
    </div>
  );
};
