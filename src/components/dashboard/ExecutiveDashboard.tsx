import React, { useState } from 'react';
import { 
  Building2, 
  Warehouse, 
  Store, 
  Home, 
  LandPlot, 
  Users, 
  Target, 
  Kanban, 
  IndianRupee, 
  TrendingUp, 
  CalendarCheck, 
  Plus, 
  FileText, 
  UserPlus, 
  Clock, 
  Sparkles, 
  ArrowUpRight, 
  Activity, 
  ChevronRight,
  ShieldCheck,
  CheckCircle2,
  MapPin,
  Zap,
  BarChart3,
  Layers
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  PieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  Legend 
} from 'recharts';
import { 
  BaseProperty, 
  Lead, 
  Client, 
  Deal, 
  SiteVisit, 
  ActivityItem, 
  NotificationItem 
} from '../../types';
import { resolveDealPipelineValue } from '../../utils/propertyFinancials';
import { PerformanceSubsection } from './PerformanceSubsection';

interface ExecutiveDashboardProps {
  properties?: BaseProperty[];
  leads?: Lead[];
  clients?: Client[];
  deals?: Deal[];
  siteVisits?: SiteVisit[];
  activities?: ActivityItem[];
  notifications?: NotificationItem[];
  currency?: string;
  onOpenQuickAction?: (action: 'add-property' | 'add-client' | 'add-proposal' | 'schedule-visit') => void;
  onSelectProperty?: (property: BaseProperty) => void;
  onNavigateTab?: (tab: any) => void;
  onNavigate?: (tab: any) => void;
}

export const ExecutiveDashboard: React.FC<ExecutiveDashboardProps> = (props) => {
  const properties = props.properties || [];
  const leads = props.leads || [];
  const clients = props.clients || [];
  const deals = props.deals || [];
  const siteVisits = props.siteVisits || [];
  const activities = props.activities || [];
  const notifications = props.notifications || [];
  const currency = props.currency || 'INR';
  const onOpenQuickAction = props.onOpenQuickAction || (() => {});
  const onSelectProperty = props.onSelectProperty || (() => {});
  const onNavigateTab = props.onNavigateTab || props.onNavigate || (() => {});

  const [dashboardView, setDashboardView] = useState<'all' | 'performance' | 'portfolio'>('all');

  const totalProps = properties.length;
  const commercialCount = properties.filter(p => p.type === 'Commercial').length;
  const warehouseCount = properties.filter(p => p.type === 'Warehouse').length;
  const retailCount = properties.filter(p => p.type === 'Retail').length;
  const residentialCount = properties.filter(p => p.type === 'Residential').length;
  const landCount = properties.filter(p => p.type === 'Land').length;

  const availablePropsCount = properties.filter(p => p.status === 'Available').length;
  const avgLeadScore = leads.length > 0 
    ? Math.round(leads.reduce((sum, l) => sum + (l.score || 0), 0) / leads.length) 
    : 0;

  const rawPropertyDistribution = [
    { name: 'Commercial', value: totalProps > 0 ? Math.round((commercialCount / totalProps) * 100) : 0, color: '#0F172A' },
    { name: 'Warehouse', value: totalProps > 0 ? Math.round((warehouseCount / totalProps) * 100) : 0, color: '#2563EB' },
    { name: 'Retail', value: totalProps > 0 ? Math.round((retailCount / totalProps) * 100) : 0, color: '#F59E0B' },
    { name: 'Residential', value: totalProps > 0 ? Math.round((residentialCount / totalProps) * 100) : 0, color: '#16A34A' },
    { name: 'Land', value: totalProps > 0 ? Math.round((landCount / totalProps) * 100) : 0, color: '#DC2626' }
  ];

  const pieChartData = totalProps > 0 
    ? rawPropertyDistribution.filter(d => d.value > 0)
    : [{ name: 'No Inventory Yet', value: 100, color: '#CBD5E1' }];

  const activeLeadFunnel = [
    { stage: 'Inbound Leads', count: leads.length, fill: '#2563EB' },
    { stage: 'Requirement', count: leads.filter(l => l.stage === 'Requirement Gathering' || l.stage === 'Contacted').length, fill: '#3B82F6' },
    { stage: 'Site Visited', count: leads.filter(l => l.stage === 'Site Visit Scheduled' || l.stage === 'Site Visited').length, fill: '#60A5FA' },
    { stage: 'Negotiation', count: leads.filter(l => l.stage === 'Negotiation').length, fill: '#F59E0B' },
    { stage: 'Closed Won', count: leads.filter(l => l.stage === 'Closed Won').length, fill: '#16A34A' }
  ];

  const totalRevenueNumber = deals.reduce((sum, d) => sum + resolveDealPipelineValue(d).totalValue, 0);

  const monthNames = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec'];
  const currentMonthIdx = new Date().getMonth();
  const monthlyBuckets: Array<{ month: string; revenue: number; leases: number }> = Array.from({ length: 6 }, (_, offset) => {
    const idx = (currentMonthIdx - 5 + offset + 12) % 12;
    return { month: monthNames[idx], revenue: 0, leases: 0 };
  });

  deals.forEach((deal) => {
    const valCr = resolveDealPipelineValue(deal).totalValue / 10000000;
    const rawDate = (deal as any).expectedCloseDate || (deal as any).createdAt;
    const parsed = rawDate ? new Date(rawDate) : null;
    const targetMonth = parsed && !Number.isNaN(parsed.getTime()) ? monthNames[parsed.getMonth()] : monthNames[currentMonthIdx];
    const bucket = monthlyBuckets.find(b => b.month === targetMonth) || monthlyBuckets[monthlyBuckets.length - 1];
    bucket.revenue = Number((bucket.revenue + valCr).toFixed(2));
    bucket.leases += 1;
  });

  const monthlyRevenueData = monthlyBuckets;

  const getVisitDateParts = (rawDate?: string) => {
    if (!rawDate) return { month: 'TBD', day: '--' };
    const isoMatch = /^(\d{4})-(\d{2})-(\d{2})/.exec(rawDate);
    if (isoMatch) return { month: isoMatch[2], day: isoMatch[3] };
    const parsed = new Date(rawDate);
    if (!Number.isNaN(parsed.getTime())) {
      return {
        month: String(parsed.getMonth() + 1).padStart(2, '0'),
        day: String(parsed.getDate()).padStart(2, '0')
      };
    }
    return { month: 'TBD', day: '--' };
  };

  const formatCurrency = (val: number) => {
    if (val >= 10000000) {
      return `₹${(val / 10000000).toFixed(2)} Cr`;
    }
    if (val >= 100000) {
      return `₹${(val / 100000).toFixed(2)} Lakh`;
    }
    return `₹${val.toLocaleString('en-IN')}`;
  };

  const upcomingVisits = siteVisits.filter(v => v.status === 'Scheduled').slice(0, 4);
  const latestPropertiesList = properties.slice(-4).reverse();

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      
      {/* Top Banner & Quick Actions Bar */}
      <div className="p-6 rounded-3xl bg-gradient-to-r from-[#0F172A] via-slate-900 to-blue-950 border border-slate-800 text-white shadow-xl relative overflow-hidden">
        <div className="absolute right-0 top-0 bottom-0 w-1/3 bg-blue-500/10 blur-3xl rounded-full pointer-events-none" />
        
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full bg-amber-400/10 border border-amber-400/30 text-amber-400 font-bold text-[10px] tracking-wide uppercase flex items-center gap-1">
                <Sparkles className="w-3 h-3 text-amber-400" />
                Executive Portfolio Overview
              </span>
              <span className="text-slate-400 text-xs font-medium">Updated Real-Time</span>
            </div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-white tracking-tight">
              V ASSETRAA Control Tower
            </h1>
            <p className="text-xs sm:text-sm text-slate-300 mt-1 max-w-2xl leading-relaxed">
              <span className="text-amber-400 font-bold">Property. Intelligence. Growth.</span> — Managing commercial floor plates, logistics parks, retail anchors, and land developments with live deal flow and AI lead matchmaking.
            </p>
          </div>

          {/* Quick Action Buttons */}
          <div className="flex flex-wrap items-center gap-2.5">
            <button
              onClick={() => onOpenQuickAction('add-property')}
              className="px-3.5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs flex items-center gap-2 shadow-lg shadow-blue-600/30 transition active:scale-95"
              id="dash-quick-add-property"
            >
              <Plus className="w-4 h-4" />
              Add Property
            </button>
            <button
              onClick={() => onOpenQuickAction('add-client')}
              className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 font-semibold text-xs flex items-center gap-2 transition active:scale-95"
              id="dash-quick-add-client"
            >
              <UserPlus className="w-4 h-4 text-emerald-400" />
              Add Client
            </button>
            <button
              onClick={() => onOpenQuickAction('add-proposal')}
              className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 font-semibold text-xs flex items-center gap-2 transition active:scale-95"
              id="dash-quick-generate-proposal"
            >
              <FileText className="w-4 h-4 text-amber-400" />
              Generate Proposal
            </button>
            <button
              onClick={() => onOpenQuickAction('schedule-visit')}
              className="px-3.5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-100 border border-slate-700 font-semibold text-xs flex items-center gap-2 transition active:scale-95"
              id="dash-quick-schedule-visit"
            >
              <CalendarCheck className="w-4 h-4 text-indigo-400" />
              Schedule Visit
            </button>
          </div>
        </div>
      </div>

      {/* Dashboard Sub-navigation / View Switcher */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 p-3.5 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
        <div className="flex flex-wrap items-center gap-1.5 p-1 bg-slate-100 rounded-xl">
          <button
            onClick={() => setDashboardView('all')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-2 ${
              dashboardView === 'all'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
            id="dash-view-all"
          >
            <Layers className="w-3.5 h-3.5" />
            Executive Cockpit (All)
          </button>
          <button
            onClick={() => setDashboardView('performance')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-2 ${
              dashboardView === 'performance'
                ? 'bg-blue-600 text-white shadow-sm shadow-blue-600/30'
                : 'text-blue-700 bg-blue-50/70 hover:bg-blue-100/80'
            }`}
            id="dash-view-performance"
          >
            <Zap className="w-3.5 h-3.5 text-blue-400" />
            Performance & Forecasts
            <span className="px-1.5 py-0.5 rounded-full bg-blue-500/20 text-[10px] font-extrabold uppercase">
              New
            </span>
          </button>
          <button
            onClick={() => setDashboardView('portfolio')}
            className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition flex items-center gap-2 ${
              dashboardView === 'portfolio'
                ? 'bg-slate-900 text-white shadow-sm'
                : 'text-slate-600 hover:text-slate-900 hover:bg-slate-200/60'
            }`}
            id="dash-view-portfolio"
          >
            <Building2 className="w-3.5 h-3.5" />
            Portfolio & Tours
          </button>
        </div>

        <div className="flex items-center gap-2 text-xs text-slate-500 font-medium">
          <span className="inline-block w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
          <span className="hidden sm:inline">Active Telemetry:</span> {deals.length} Live Deals • {leads.length} Leads • {properties.length} Properties
        </div>
      </div>

      {/* KPI Cards Grid (10 Requested Metrics) */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3.5">
        
        {/* Total Properties */}
        <div 
          onClick={() => onNavigateTab('properties')}
          className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-slate-300 transition-all duration-300 ease-out cursor-pointer group active:scale-[0.98]"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Total Properties</span>
            <div className="p-2 rounded-xl bg-slate-100 text-slate-800 group-hover:bg-blue-50 group-hover:text-blue-600 transition duration-200 group-hover:scale-110">
              <Building2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900">{totalProps}</div>
          <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1 mt-1">
            {totalProps > 0 ? (
              <>
                <TrendingUp className="w-3 h-3" /> {availablePropsCount} Available
              </>
            ) : (
              <span className="text-slate-400 font-normal">0 Properties Listed</span>
            )}
          </span>
        </div>

        {/* Commercial */}
        <div 
          onClick={() => onNavigateTab('properties')}
          className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-sky-300 transition-all duration-300 ease-out cursor-pointer group active:scale-[0.98]"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Commercial</span>
            <div className="p-2 rounded-xl bg-sky-50 text-sky-600 group-hover:bg-sky-100 transition duration-200 group-hover:scale-110">
              <Building2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900">{commercialCount}</div>
          <span className="text-[10px] text-slate-500 font-medium mt-1 inline-block">Grade A IT Parks & Towers</span>
        </div>

        {/* Warehouse */}
        <div 
          onClick={() => onNavigateTab('properties')}
          className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-amber-300 transition-all duration-300 ease-out cursor-pointer group active:scale-[0.98]"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Warehouse</span>
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600 group-hover:bg-amber-100 transition duration-200 group-hover:scale-110">
              <Warehouse className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900">{warehouseCount}</div>
          <span className="text-[10px] text-slate-500 font-medium mt-1 inline-block">FM2 High-Bay Parks</span>
        </div>

        {/* Retail */}
        <div 
          onClick={() => onNavigateTab('properties')}
          className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-emerald-300 transition-all duration-300 ease-out cursor-pointer group active:scale-[0.98]"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Retail</span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600 group-hover:bg-emerald-100 transition duration-200 group-hover:scale-110">
              <Store className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900">{retailCount}</div>
          <span className="text-[10px] text-slate-500 font-medium mt-1 inline-block">Mall Anchors & Highstreet</span>
        </div>

        {/* Residential */}
        <div 
          onClick={() => onNavigateTab('properties')}
          className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-indigo-300 transition-all duration-300 ease-out cursor-pointer group active:scale-[0.98]"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Residential</span>
            <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600 group-hover:bg-indigo-100 transition duration-200 group-hover:scale-110">
              <Home className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900">{residentialCount}</div>
          <span className="text-[10px] text-slate-500 font-medium mt-1 inline-block">Luxury Towers & Penthouses</span>
        </div>

        {/* Land */}
        <div 
          onClick={() => onNavigateTab('properties')}
          className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-green-300 transition-all duration-300 ease-out cursor-pointer group active:scale-[0.98]"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Land</span>
            <div className="p-2 rounded-xl bg-green-50 text-green-600 group-hover:bg-green-100 transition duration-200 group-hover:scale-110">
              <LandPlot className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900">{landCount}</div>
          <span className="text-[10px] text-slate-500 font-medium mt-1 inline-block">High FSI Parcels</span>
        </div>

        {/* Leads */}
        <div 
          onClick={() => onNavigateTab('leads')}
          className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-blue-300 transition-all duration-300 ease-out cursor-pointer group active:scale-[0.98]"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Leads Pipeline</span>
            <div className="p-2 rounded-xl bg-blue-50 text-blue-600 group-hover:bg-blue-100 transition duration-200 group-hover:scale-110">
              <Target className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900">{leads.length}</div>
          <span className="text-[10px] text-emerald-600 font-semibold flex items-center gap-1 mt-1">
            {leads.length > 0 ? (
              <>
                <TrendingUp className="w-3 h-3" /> {avgLeadScore > 0 ? `${avgLeadScore} Avg Score` : `${leads.length} Active Leads`}
              </>
            ) : (
              <span className="text-slate-400 font-normal">0 Active Leads</span>
            )}
          </span>
        </div>

        {/* Clients */}
        <div 
          onClick={() => onNavigateTab('clients')}
          className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-purple-300 transition-all duration-300 ease-out cursor-pointer group active:scale-[0.98]"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Clients & REITs</span>
            <div className="p-2 rounded-xl bg-purple-50 text-purple-600 group-hover:bg-purple-100 transition duration-200 group-hover:scale-110">
              <Users className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900">{clients.length}</div>
          <span className="text-[10px] text-slate-500 font-medium mt-1 inline-block">
            {clients.length > 0 ? `${clients.length} Total Accounts` : '0 Clients Registered'}
          </span>
        </div>

        {/* Deals */}
        <div 
          onClick={() => onNavigateTab('deals')}
          className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-xl hover:-translate-y-1 hover:border-amber-300 transition-all duration-300 ease-out cursor-pointer group active:scale-[0.98]"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-slate-500 uppercase tracking-wider">Active Deals</span>
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600 group-hover:bg-amber-100 transition duration-200 group-hover:scale-110">
              <Kanban className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-slate-900">{deals.length}</div>
          <span className="text-[10px] text-amber-600 font-semibold mt-1 inline-block">
            {deals.length > 0 ? `${deals.filter(d => d.stage === 'Term Sheet' || d.stage === 'Negotiation').length} Term Sheets Active` : '0 Deals in Progress'}
          </span>
        </div>

        {/* Revenue */}
        <div 
          onClick={() => onNavigateTab('deals')}
          className="p-4 rounded-2xl bg-gradient-to-br from-blue-900 via-slate-900 to-slate-950 border border-blue-800 text-white shadow-md hover:shadow-2xl hover:shadow-blue-950/50 hover:-translate-y-1 hover:border-blue-400/60 transition-all duration-300 ease-out cursor-pointer group active:scale-[0.98]"
        >
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-blue-200 uppercase tracking-wider">Pipeline Value</span>
            <div className="p-2 rounded-xl bg-blue-600/40 text-blue-300 group-hover:bg-blue-500/50 transition duration-200 group-hover:scale-110">
              <IndianRupee className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-black text-white">{formatCurrency(totalRevenueNumber)}</div>
          <span className="text-[10px] text-emerald-400 font-medium flex items-center gap-1 mt-1">
            {totalRevenueNumber > 0 ? (
              <>
                <ArrowUpRight className="w-3 h-3" /> Active Deal Flow
              </>
            ) : (
              <span className="text-slate-400 font-normal">0 Revenue Value</span>
            )}
          </span>
        </div>

      </div>

      {/* NEW PERFORMANCE SUBSECTION: Lead Conversion Rates, Agent Productivity & Revenue Forecasts */}
      {(dashboardView === 'all' || dashboardView === 'performance') && (
        <PerformanceSubsection 
          deals={deals}
          leads={leads}
          siteVisits={siteVisits}
          properties={properties}
          currency={currency}
          onNavigateTab={onNavigateTab}
        />
      )}

      {/* Analytics Charts Row: Monthly Revenue & Property Mix */}
      {(dashboardView === 'all' || dashboardView === 'portfolio') && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Monthly Revenue & Lease Volume Chart */}
            <div className="lg:col-span-2 p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-xl hover:border-slate-300 transition-all duration-300 ease-out">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Activity className="w-4 h-4 text-blue-600" />
                    Monthly Revenue & Transaction Velocity
                  </h2>
                  <p className="text-xs text-slate-500">Commercial lease deal flow (₹ Cr) and total lease signoffs</p>
                </div>
                <span className="px-2.5 py-1 rounded-lg bg-slate-100 text-slate-600 font-semibold text-xs">2026 YTD</span>
              </div>

              <div className="h-64 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={monthlyRevenueData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                    <defs>
                      <linearGradient id="colorRev" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#2563EB" stopOpacity={0.4}/>
                        <stop offset="95%" stopColor="#2563EB" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" />
                    <XAxis dataKey="month" stroke="#94A3B8" fontSize={11} tickLine={false} />
                    <YAxis stroke="#94A3B8" fontSize={11} tickLine={false} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0F172A', borderRadius: '12px', borderColor: '#334155', color: '#fff', fontSize: '12px' }}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px' }} />
                    <Area type="monotone" dataKey="revenue" name="Revenue (₹ Cr)" stroke="#2563EB" strokeWidth={3} fillOpacity={1} fill="url(#colorRev)" />
                    <Area type="monotone" dataKey="leases" name="Lease Contracts" stroke="#16A34A" strokeWidth={2} fillOpacity={0.1} fill="#16A34A" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Property Type Distribution Pie Chart */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-xl hover:border-slate-300 transition-all duration-300 ease-out flex flex-col justify-between">
              <div>
                <h2 className="text-sm font-bold text-slate-900 mb-1">Property Mix Allocation</h2>
                <p className="text-xs text-slate-500 mb-4">Inventory weightage across key verticals</p>
                
                <div className="h-48 w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <PieChart>
                      <Pie
                        data={pieChartData}
                        cx="50%"
                        cy="50%"
                        innerRadius={50}
                        outerRadius={75}
                        paddingAngle={totalProps > 0 ? 5 : 0}
                        dataKey="value"
                      >
                        {pieChartData.map((entry, index) => (
                          <Cell key={`pie-cell-${entry.name}-${index}`} fill={entry.color} />
                        ))}
                      </Pie>
                      <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderRadius: '8px', color: '#fff', fontSize: '11px' }} />
                    </PieChart>
                  </ResponsiveContainer>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-2 text-xs pt-2 border-t border-slate-100">
                {rawPropertyDistribution.map((item) => (
                  <div key={item.name} className="flex items-center gap-2">
                    <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                    <span className="text-slate-600 font-medium text-[11px]">{item.name} ({item.value}%)</span>
                  </div>
                ))}
              </div>
            </div>

          </div>
        </>
      )}

      {/* Middle Row & Bottom Feeds: Lead Funnel, Upcoming Site Visits, Latest Properties, Audit Log */}
      {(dashboardView === 'all' || dashboardView === 'portfolio') && (
        <>
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            
            {/* Lead Funnel Bar Chart */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-xl hover:border-slate-300 transition-all duration-300 ease-out">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-sm font-bold text-slate-900">CRM Lead Conversion Funnel</h2>
                  <p className="text-xs text-slate-500">Inbound to Closed Deals pipeline stage drop-off</p>
                </div>
                <button 
                  onClick={() => onNavigateTab('leads')}
                  className="text-xs font-semibold text-blue-600 hover:underline flex items-center gap-1"
                >
                  Pipeline Board <ChevronRight className="w-3.5 h-3.5" />
                </button>
              </div>

              <div className="h-56 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={activeLeadFunnel} layout="vertical" margin={{ top: 5, right: 30, left: 40, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" horizontal={false} />
                    <XAxis type="number" stroke="#94A3B8" fontSize={11} allowDecimals={false} />
                    <YAxis dataKey="stage" type="category" stroke="#475569" fontSize={11} width={100} />
                    <Tooltip contentStyle={{ backgroundColor: '#0F172A', borderRadius: '8px', color: '#fff', fontSize: '12px' }} />
                    <Bar dataKey="count" radius={[0, 8, 8, 0]}>
                      {activeLeadFunnel.map((entry, index) => (
                        <Cell key={`funnel-cell-${entry.stage}-${index}`} fill={entry.fill} />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            {/* Upcoming Site Visits Widget */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-xl hover:border-slate-300 transition-all duration-300 ease-out flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between mb-4">
                  <div>
                    <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                      <CalendarCheck className="w-4 h-4 text-indigo-600" />
                      Upcoming Site Visits
                    </h2>
                    <p className="text-xs text-slate-500">Scheduled property walkthroughs & client tours</p>
                  </div>
                  <button 
                    onClick={() => onNavigateTab('site-visits')}
                    className="text-xs font-semibold text-indigo-600 hover:underline flex items-center gap-1"
                  >
                    View Calendar <ChevronRight className="w-3.5 h-3.5" />
                  </button>
                </div>

                {upcomingVisits.length > 0 ? (
                  <div className="space-y-3">
                    {upcomingVisits.map((visit) => {
                      const dp = getVisitDateParts(visit.date);
                      return (
                      <div key={visit.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200/70 hover:border-indigo-300 hover:bg-white hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 ease-out flex items-center justify-between gap-3">
                        <div className="flex items-start gap-3">
                          <div className="p-2.5 rounded-xl bg-indigo-100 text-indigo-700 font-bold text-xs flex flex-col items-center min-w-[50px]">
                            <span className="text-[10px] uppercase font-bold tracking-wider">{dp.month}</span>
                            <span className="text-base leading-none">{dp.day}</span>
                          </div>
                          <div>
                            <h3 className="text-xs font-bold text-slate-900 line-clamp-1">{visit.propertyTitle}</h3>
                            <p className="text-[11px] text-slate-600 font-medium">{visit.clientName} ({visit.time})</p>
                            <p className="text-[10px] text-slate-400 mt-0.5">Assigned Agent: {visit.agentName}</p>
                          </div>
                        </div>
                        <span className="px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 text-[10px] font-bold whitespace-nowrap">
                          {visit.status}
                        </span>
                      </div>
                      );
                    })}
                  </div>
                ) : (
                  <div className="py-8 text-center bg-slate-50/50 rounded-xl border border-dashed border-slate-200 text-slate-400 text-xs">
                    <CalendarCheck className="w-8 h-8 mx-auto mb-2 text-slate-300" />
                    <p className="font-semibold text-slate-600">No Upcoming Tours Scheduled</p>
                    <p className="text-[11px] text-slate-400 mt-0.5">Schedule property walkthroughs from the Site Visits tab.</p>
                  </div>
                )}
              </div>
            </div>

          </div>

          {/* Bottom Feeds: Latest Properties & Recent ERP Activities */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Latest Properties Grid */}
            <div className="lg:col-span-2 p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-xl hover:border-slate-300 transition-all duration-300 ease-out">
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h2 className="text-sm font-bold text-slate-900">Latest Property Inventory Added</h2>
                  <p className="text-xs text-slate-500">Recently published Grade A floors, warehouses, and land</p>
                </div>
                <button 
                  onClick={() => onNavigateTab('properties')}
                  className="text-xs font-semibold text-blue-600 hover:underline"
                >
                  Full Inventory ({properties.length}) →
                </button>
              </div>

              {latestPropertiesList.length > 0 ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {latestPropertiesList.map((prop) => (
                    <div 
                      key={prop.id}
                      onClick={() => onSelectProperty(prop)}
                      className="p-3.5 rounded-2xl border border-slate-200/80 bg-slate-50/50 hover:bg-white hover:border-blue-400 hover:shadow-xl hover:-translate-y-1 transition-all duration-300 ease-out cursor-pointer group active:scale-[0.98]"
                    >
                      <div className="relative h-32 rounded-xl overflow-hidden mb-3 bg-slate-200">
                        {prop.images && prop.images[0] ? (
                          <img
                            src={prop.images[0]}
                            alt={prop.title}
                            className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                          />
                        ) : (
                          <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-slate-200 to-slate-300 text-slate-500">
                            <Building2 className="w-8 h-8" />
                          </div>
                        )}
                        <div className="absolute top-2 left-2 flex gap-1.5">
                          <span className="px-2 py-0.5 rounded-md bg-slate-900/80 backdrop-blur-md text-white text-[10px] font-bold">
                            {prop.type}
                          </span>
                          <span className="px-2 py-0.5 rounded-md bg-blue-600 text-white text-[10px] font-bold">
                            {prop.purpose}
                          </span>
                        </div>
                        <div className="absolute bottom-2 right-2 px-2.5 py-1 rounded-lg bg-slate-900/90 text-amber-400 font-extrabold text-xs">
                          {prop.priceUnit === 'sqft' ? `₹${prop.price}/sqft` : formatCurrency(prop.price)}
                        </div>
                      </div>

                      <h3 className="font-bold text-xs text-slate-900 line-clamp-1 group-hover:text-blue-600 transition">
                        {prop.title}
                      </h3>
                      <p className="text-[11px] text-slate-500 flex items-center gap-1 mt-1 line-clamp-1">
                        <MapPin className="w-3 h-3 text-slate-400 shrink-0" />
                        {prop.city}, {prop.state}
                      </p>

                      <div className="mt-2 pt-2 border-t border-slate-200/60 flex items-center justify-between text-[10px] text-slate-500 font-medium">
                        <span>Area: {(prop.carpetAreaSqFt || 0).toLocaleString()} sqft</span>
                        <span className="text-emerald-600 font-bold">{prop.status}</span>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="py-10 px-4 text-center bg-slate-50/60 rounded-2xl border border-dashed border-slate-200/80">
                  <div className="w-12 h-12 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto mb-3">
                    <Building2 className="w-6 h-6" />
                  </div>
                  <h3 className="text-sm font-bold text-slate-800">No Properties in ERP Inventory Yet</h3>
                  <p className="text-xs text-slate-500 mt-1 max-w-sm mx-auto">
                    Your enterprise inventory is currently clean and ready for real property listings.
                  </p>
                  <button
                    onClick={() => onOpenQuickAction('add-property')}
                    className="mt-4 px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs inline-flex items-center gap-1.5 shadow-md shadow-blue-600/20 transition active:scale-95"
                  >
                    <Plus className="w-4 h-4" /> Add First Property
                  </button>
                </div>
              )}
            </div>

            {/* Live Activity Stream */}
            <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm hover:shadow-xl hover:border-slate-300 transition-all duration-300 ease-out">
              <div className="flex items-center justify-between mb-4">
                <h2 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Clock className="w-4 h-4 text-blue-600" />
                  Recent Audit Log
                </h2>
                <span className="text-[10px] text-slate-400 font-semibold uppercase">System Live</span>
              </div>

              {activities.length > 0 ? (
                <div className="space-y-3.5 relative before:absolute before:left-3 before:top-2 before:bottom-2 before:w-0.5 before:bg-slate-200">
                  {activities.map((act) => (
                    <div key={act.id} className="relative pl-7 text-xs p-1.5 rounded-lg hover:bg-slate-50 transition-colors">
                      <div className="absolute left-1.5 top-2.5 w-3 h-3 rounded-full bg-blue-600 ring-4 ring-white" />
                      <p className="text-slate-800 font-medium">
                        <span className="font-bold text-slate-900">{act.user}</span> {act.action} <span className="font-semibold text-blue-600">{act.target}</span>
                      </p>
                      <span className="text-[10px] text-slate-400 font-normal mt-0.5 block">{act.time}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="text-center py-6 text-xs text-slate-400 font-medium">
                  No recent audit log activities logged yet.
                </div>
              )}
            </div>

          </div>
        </>
      )}

    </div>
  );
};
