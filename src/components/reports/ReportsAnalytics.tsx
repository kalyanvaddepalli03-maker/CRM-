import React, { useState } from 'react';
import { 
  BarChart3, 
  TrendingUp, 
  PieChart as PieIcon, 
  Building2, 
  Download, 
  FileSpreadsheet, 
  Printer, 
  Users, 
  IndianRupee, 
  Target, 
  Calendar, 
  Layers,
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

interface ReportsAnalyticsProps {
  currency: string;
}

export const ReportsAnalytics: React.FC<ReportsAnalyticsProps> = ({ currency }) => {
  const [activeReportTab, setActiveReportTab] = useState<
    'Inventory' | 'Client' | 'Revenue' | 'Lead' | 'Broker' | 'PropertyType' | 'Monthly' | 'Yearly'
  >('Revenue');

  const symbol = currency === 'INR' ? '₹' : currency === 'EUR' ? '€' : '₹';

  // Sample Datasets for Analytics
  const revenueData = [
    { month: 'Jan', revenue: 1450000, commission: 145000, deals: 12 },
    { month: 'Feb', revenue: 1820000, commission: 182000, deals: 16 },
    { month: 'Mar', revenue: 2100000, commission: 210000, deals: 19 },
    { month: 'Apr', revenue: 1950000, commission: 195000, deals: 15 },
    { month: 'May', revenue: 2600000, commission: 260000, deals: 22 },
    { month: 'Jun', revenue: 3100000, commission: 310000, deals: 28 },
  ];

  const propertyTypeData = [
    { name: 'Commercial', value: 42, color: '#2563EB' },
    { name: 'Warehouse', value: 28, color: '#F59E0B' },
    { name: 'Retail', value: 15, color: '#16A34A' },
    { name: 'Residential', value: 10, color: '#8B5CF6' },
    { name: 'Land', value: 5, color: '#EC4899' },
  ];

  const brokerPerformance = [
    { name: 'Sarah Jenkins', closedDeals: 14, volume: 12400000, commission: 372000 },
    { name: 'Michael Vance', closedDeals: 11, volume: 9800000, commission: 294000 },
    { name: 'Elena Rostova', closedDeals: 9, volume: 8200000, commission: 246000 },
    { name: 'David Kumar', closedDeals: 7, volume: 6100000, commission: 183000 },
  ];

  const leadSourceData = [
    { source: 'Website', leads: 142, converted: 28 },
    { source: 'LinkedIn', leads: 98, converted: 19 },
    { source: 'Direct Referral', leads: 64, converted: 22 },
    { source: 'Cold Outreach', leads: 52, converted: 8 },
  ];

  const handleExportCSV = () => {
    let csvData = 'Category,Value,Metrics\n';
    if (activeReportTab === 'Revenue') {
      csvData += revenueData.map(r => `${r.month},${r.revenue},${r.commission}`).join('\n');
    } else if (activeReportTab === 'Broker') {
      csvData += brokerPerformance.map(b => `${b.name},${b.closedDeals},${b.volume}`).join('\n');
    } else {
      csvData += propertyTypeData.map(p => `${p.name},${p.value}%`).join('\n');
    }

    const encodedUri = encodeURI('data:text/csv;charset=utf-8,' + csvData);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `ERP_${activeReportTab}_Report_${new Date().toISOString().split('T')[0]}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const handlePrintPDF = () => {
    window.print();
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 bg-white rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 text-xs font-bold border border-blue-200">
              ERP Business Intelligence
            </span>
            <span className="text-xs text-slate-500 font-medium">8 Report Analytics Modules</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Enterprise Reporting & Executive BI</h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handleExportCSV}
            className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl flex items-center gap-1.5 transition"
            id="export-report-excel-btn"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
            Export Excel (CSV)
          </button>
          <button
            onClick={handlePrintPDF}
            className="px-3 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-md transition"
            id="export-report-pdf-btn"
          >
            <Download className="w-4 h-4" />
            Export PDF Report
          </button>
        </div>
      </div>

      {/* Tabs Row */}
      <div className="p-3 bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-x-auto flex items-center gap-1.5 custom-scrollbar">
        {[
          { id: 'Revenue', label: 'Revenue & Commission', icon: IndianRupee },
          { id: 'Inventory', label: 'Inventory Spec Summary', icon: Building2 },
          { id: 'PropertyType', label: 'Property Type Distribution', icon: PieIcon },
          { id: 'Lead', label: 'Lead Source Conversion', icon: Target },
          { id: 'Broker', label: 'Executive Performance', icon: Award },
          { id: 'Client', label: 'Client Requirement BI', icon: Users },
          { id: 'Monthly', label: 'Monthly Growth', icon: TrendingUp },
          { id: 'Yearly', label: 'Yearly Strategic Forecast', icon: Calendar },
        ].map((tab) => {
          const Icon = tab.icon;
          const isActive = activeReportTab === tab.id;
          return (
            <button
              key={tab.id}
              onClick={() => setActiveReportTab(tab.id as any)}
              className={`px-3 py-2 rounded-xl text-xs font-bold whitespace-nowrap flex items-center gap-1.5 transition ${
                isActive ? 'bg-slate-900 text-white shadow-md' : 'bg-slate-50 text-slate-600 hover:bg-slate-100'
              }`}
            >
              <Icon className="w-3.5 h-3.5" />
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Dynamic Content Views */}
      {activeReportTab === 'Revenue' && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 p-6 bg-white rounded-2xl border border-slate-200 shadow-sm space-y-4">
            <h3 className="font-bold text-sm text-slate-900 flex items-center justify-between">
              <span>Gross Booking Revenue vs Agent Commission ({symbol})</span>
              <span className="text-xs font-bold text-emerald-600">+24.5% YoY</span>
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
              <span className="text-xs font-bold text-blue-400 uppercase tracking-wide">YTD Enterprise Summary</span>
              <h2 className="text-3xl font-black mt-2">{symbol}13,020,000</h2>
              <p className="text-xs text-slate-400 mt-1">Total Transaction Value Closed across 111 properties</p>
            </div>

            <div className="space-y-3 pt-4 border-t border-slate-800 text-xs">
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Broker Payouts:</span>
                <span className="font-bold text-emerald-400">{symbol}1,302,000</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Net Corporate Margin:</span>
                <span className="font-bold text-blue-300">88.5%</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-slate-400">Avg Deal Size:</span>
                <span className="font-bold text-white">{symbol}117,297</span>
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
                  <Pie data={propertyTypeData} cx="50%" cy="50%" innerRadius={60} outerRadius={90} paddingAngle={5} dataKey="value">
                    {propertyTypeData.map((entry, index) => (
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
            <h3 className="font-bold text-sm text-slate-900 border-b pb-2">Asset Yield Benchmarks</h3>
            {propertyTypeData.map((pt) => (
              <div key={pt.name} className="p-3 bg-slate-50 rounded-xl border border-slate-100 flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <span className="w-3 h-3 rounded-full" style={{ backgroundColor: pt.color }} />
                  <span className="font-bold text-slate-800">{pt.name}</span>
                </div>
                <span className="font-mono font-bold text-blue-700">{pt.value}% Portfolio</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {activeReportTab === 'Broker' && (
        <div className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 space-y-4">
          <h3 className="font-bold text-sm text-slate-900">Executive & Broker Leaderboard Performance</h3>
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
                {brokerPerformance.map((bp) => (
                  <tr key={bp.name}>
                    <td className="p-3 font-bold text-slate-900">{bp.name}</td>
                    <td className="p-3 font-bold text-blue-600">{bp.closedDeals} Deals</td>
                    <td className="p-3 font-mono">{symbol}{bp.volume.toLocaleString()}</td>
                    <td className="p-3 font-bold text-emerald-600">{symbol}{bp.commission.toLocaleString()}</td>
                    <td className="p-3 text-right">
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                        Top Performer
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {(activeReportTab === 'Inventory' || activeReportTab === 'Client' || activeReportTab === 'Lead' || activeReportTab === 'Monthly' || activeReportTab === 'Yearly') && (
        <div className="p-8 bg-white rounded-2xl border border-slate-200 text-center space-y-3">
          <BarChart3 className="w-12 h-12 text-blue-600 mx-auto" />
          <h3 className="font-bold text-base text-slate-900">{activeReportTab} Analytics View</h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto">
            Detailed breakdown report generated. Click "Export Excel (CSV)" or "Export PDF Report" above to download full raw data tables.
          </p>
        </div>
      )}

    </div>
  );
};
