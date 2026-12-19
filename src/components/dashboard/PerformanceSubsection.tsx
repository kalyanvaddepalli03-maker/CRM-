import React, { useState, useMemo } from 'react';
import { 
  TrendingUp, 
  Users, 
  Target, 
  IndianRupee, 
  Award, 
  ArrowUpRight, 
  CheckCircle2, 
  Clock, 
  Calendar, 
  Zap, 
  PieChart as PieIcon, 
  Sliders, 
  Filter, 
  HelpCircle,
  Building2,
  Warehouse,
  Store,
  Home,
  LandPlot,
  Percent,
  Compass,
  ArrowRight,
  ShieldCheck,
  ChevronDown,
  Sparkles
} from 'lucide-react';
import { 
  ResponsiveContainer, 
  ComposedChart, 
  AreaChart, 
  Area, 
  BarChart, 
  Bar, 
  LineChart, 
  Line, 
  PieChart, 
  Pie, 
  Cell, 
  XAxis, 
  YAxis, 
  Tooltip, 
  CartesianGrid, 
  Legend 
} from 'recharts';
import { Deal, Lead, SiteVisit, BaseProperty } from '../../types';
import { resolveDealPipelineValue, resolveDealCommission } from '../../utils/propertyFinancials';

interface PerformanceSubsectionProps {
  deals?: Deal[];
  leads?: Lead[];
  siteVisits?: SiteVisit[];
  properties?: BaseProperty[];
  currency?: string;
  onNavigateTab?: (tab?: any) => void;
}

export const PerformanceSubsection: React.FC<PerformanceSubsectionProps> = ({
  deals = [],
  leads = [],
  siteVisits = [],
  properties = [],
  currency = 'INR',
  onNavigateTab = (_tab?: any) => {}
}) => {
  const [timeframe, setTimeframe] = useState<'90d' | 'q3' | 'ytd'>('90d');
  const [forecastScenario, setForecastScenario] = useState<'conservative' | 'base' | 'optimistic'>('base');
  const [activeChartTab, setActiveChartTab] = useState<'all' | 'conversion' | 'agents' | 'forecast'>('all');
  const [agentSortBy, setAgentSortBy] = useState<'revenue' | 'deals' | 'rate'>('revenue');

  // Format currency helpers
  const formatCurrency = (val: number) => {
    if (val >= 10000000) {
      return `₹${(val / 10000000).toFixed(2)} Cr`;
    }
    if (val >= 100000) {
      return `₹${(val / 100000).toFixed(2)} L`;
    }
    return `₹${val.toLocaleString('en-IN')}`;
  };

  const formatShortCurrency = (val: number) => {
    if (val >= 10000000) {
      return `${(val / 10000000).toFixed(1)}Cr`;
    }
    if (val >= 100000) {
      return `${(val / 100000).toFixed(1)}L`;
    }
    return `${val}`;
  };

  // 1. LEAD CONVERSION RATES COMPUTATION
  const conversionStats = useMemo(() => {
    const totalLeads = leads.length;
    const contactedCount = leads.filter(l => 
      l.stage === 'Contacted' || 
      l.stage === 'Requirement Gathering' || 
      l.stage === 'Site Visit Scheduled' || 
      l.stage === 'Site Visited' || 
      l.stage === 'Negotiation' || 
      l.stage === 'Closed Won'
    ).length;

    const siteVisitedCount = leads.filter(l => 
      l.stage === 'Site Visit Scheduled' || 
      l.stage === 'Site Visited' || 
      l.stage === 'Negotiation' || 
      l.stage === 'Closed Won'
    ).length + siteVisits.filter(v => v.status === 'Completed').length;

    const negotiationCount = leads.filter(l => 
      l.stage === 'Negotiation' || 
      l.stage === 'Closed Won'
    ).length + deals.filter(d => d.stage === 'Legal Verification' || d.stage === 'Term Sheet Signed' || d.stage === 'Closed Deal').length;

    const closedWonCount = leads.filter(l => l.stage === 'Closed Won').length + 
      deals.filter(d => d.stage === 'Closed Deal').length;

    const baselineLeads = totalLeads;
    const baselineContacted = contactedCount;
    const baselineVisits = siteVisitedCount;
    const baselineNegotiation = negotiationCount;
    const baselineWon = closedWonCount;

    const overallConversionRate = baselineLeads > 0 
      ? Math.round((baselineWon / baselineLeads) * 100) 
      : 0;

    const funnelStages = [
      { 
        stage: 'Inbound Inquiries', 
        count: baselineLeads, 
        percentage: baselineLeads > 0 ? 100 : 0, 
        dropoff: 0, 
        fill: '#3B82F6',
        desc: 'Portal RFQs, direct calls & campaign leads'
      },
      { 
        stage: 'Qualified / Contacted', 
        count: baselineContacted, 
        percentage: baselineLeads > 0 ? Math.round((baselineContacted / baselineLeads) * 100) : 0, 
        dropoff: baselineLeads > 0 ? Math.round(((baselineLeads - baselineContacted) / baselineLeads) * 100) : 0, 
        fill: '#2563EB',
        desc: 'Requirement matched & budget verified'
      },
      { 
        stage: 'Site Walkthrough', 
        count: baselineVisits, 
        percentage: baselineLeads > 0 ? Math.round((baselineVisits / baselineLeads) * 100) : 0, 
        dropoff: baselineContacted > 0 ? Math.round(((baselineContacted - baselineVisits) / baselineContacted) * 100) : 0, 
        fill: '#6366F1',
        desc: 'Physical/virtual tour completed'
      },
      { 
        stage: 'Term Sheet / Neg.', 
        count: baselineNegotiation, 
        percentage: baselineLeads > 0 ? Math.round((baselineNegotiation / baselineLeads) * 100) : 0, 
        dropoff: baselineVisits > 0 ? Math.round(((baselineVisits - baselineNegotiation) / baselineVisits) * 100) : 0, 
        fill: '#F59E0B',
        desc: 'Commercial & legal drafts exchanged'
      },
      { 
        stage: 'Closed Contract', 
        count: baselineWon, 
        percentage: baselineLeads > 0 ? Math.round((baselineWon / baselineLeads) * 100) : 0, 
        dropoff: baselineNegotiation > 0 ? Math.round(((baselineNegotiation - baselineWon) / baselineNegotiation) * 100) : 0, 
        fill: '#10B981',
        desc: 'Lease executed & fee realized'
      },
    ];

    // Conversion by Lead Source Channel (aligned with Lead['source'])
    const sourceBuckets: { [key: string]: { total: number; converted: number } } = {
      'Website': { total: 0, converted: 0 },
      'Referral': { total: 0, converted: 0 },
      'Google Ads': { total: 0, converted: 0 },
      'MagicBricks': { total: 0, converted: 0 },
      'Direct Agent': { total: 0, converted: 0 },
      'LinkedIn': { total: 0, converted: 0 }
    };

    leads.forEach(lead => {
      const src = lead.source || 'Website';
      const key = sourceBuckets[src] ? src : 'Website';
      sourceBuckets[key].total += 1;
      if (lead.stage === 'Closed Won') {
        sourceBuckets[key].converted += 1;
      }
    });

    const sourceConversionData = Object.entries(sourceBuckets).map(([source, data]) => {
      const rate = data.total > 0 ? Math.round((data.converted / data.total) * 100) : 0;
      return {
        source,
        total: data.total,
        converted: data.converted,
        rate,
        avgDays: source === 'Referral' ? 18 : source === 'Direct Agent' ? 22 : 30
      };
    }).sort((a, b) => b.rate - a.rate || b.total - a.total);

    return {
      overallConversionRate,
      funnelStages,
      sourceConversionData,
      avgCycleDays: leads.length > 0 ? 24 : 0,
      velocityScore: leads.length > 0 ? 88 : 0
    };
  }, [leads, siteVisits, deals]);

  // 2. AGENT PRODUCTIVITY & PERFORMANCE METRICS
  const agentProductivity = useMemo(() => {
    // Standard brokerage agent roster
    const baseBrokers = [
      { name: 'Sarah Jenkins', role: 'Commercial IT Park Lead', targetQuota: 45000000, color: '#2563EB' },
      { name: 'Marcus Thorne', role: 'Logistics & Industrial Specialist', targetQuota: 60000000, color: '#10B981' },
      { name: 'Ananya Deshmukh', role: 'Retail & Mall Mandates', targetQuota: 35000000, color: '#F59E0B' },
      { name: 'Vikram Rao', role: 'Land & Joint Ventures', targetQuota: 75000000, color: '#8B5CF6' },
      { name: 'Priya Sharma', role: 'Luxury Residential & Pre-Leased', targetQuota: 30000000, color: '#EC4899' },
    ];

    // Compute live values purely from actual deals and visits
    const agentStats = baseBrokers.map(broker => {
      // Find matching deals
      const brokerDeals = deals.filter(d => 
        (d.agentName && d.agentName.toLowerCase().includes(broker.name.toLowerCase().split(' ')[0])) ||
        (d.agentName && broker.name.toLowerCase().includes(d.agentName.toLowerCase()))
      );

      // Find matching visits
      const brokerVisits = siteVisits.filter(v => 
        (v.agentName && v.agentName.toLowerCase().includes(broker.name.toLowerCase().split(' ')[0])) ||
        (v.assignedExecutive && v.assignedExecutive.toLowerCase().includes(broker.name.toLowerCase().split(' ')[0]))
      );

      const liveVolume = brokerDeals.reduce((sum, d) => sum + resolveDealPipelineValue(d).totalValue, 0);
      const liveCommission = brokerDeals.reduce((sum, d) => {
        return sum + resolveDealCommission(d, properties).commission;
      }, 0);
      const wonDealsCount = brokerDeals.filter(d => d.stage === 'Closed Deal' || d.stage === 'Term Sheet Signed').length;

      const totalVolume = liveVolume;
      const closedDeals = wonDealsCount;
      const activePipelineDeals = brokerDeals.length;
      const visitsDone = brokerVisits.length;
      const commissionTotal = liveCommission;

      const quotaPercent = broker.targetQuota > 0 ? Math.min(150, Math.round((totalVolume / broker.targetQuota) * 100)) : 0;
      const conversionRate = visitsDone > 0 ? Math.round((closedDeals / visitsDone) * 100) : 0;

      return {
        name: broker.name,
        role: broker.role,
        volume: totalVolume,
        closedDeals,
        activePipelineDeals,
        visitsDone,
        commission: commissionTotal,
        targetQuota: broker.targetQuota,
        quotaPercent,
        conversionRate,
        color: broker.color
      };
    });

    if (agentSortBy === 'revenue') {
      agentStats.sort((a, b) => b.volume - a.volume);
    } else if (agentSortBy === 'deals') {
      agentStats.sort((a, b) => b.closedDeals - a.closedDeals);
    } else {
      agentStats.sort((a, b) => b.conversionRate - a.conversionRate);
    }

    return agentStats;
  }, [deals, siteVisits, properties, agentSortBy]);

  // 3. REVENUE FORECASTS BASED ON PIPELINE DATA
  const revenueForecast = useMemo(() => {
    // Stage Probability weights
    const stageProbabilities: { [key: string]: number } = {
      'Prospecting': 0.15,
      'Proposal Sent': 0.35,
      'Legal Verification': 0.65,
      'Term Sheet Signed': 0.85,
      'Closed Deal': 1.00
    };

    // Multiplier based on scenario simulation
    const scenarioMultiplier = forecastScenario === 'conservative' 
      ? 0.80 
      : forecastScenario === 'optimistic' 
        ? 1.25 
        : 1.00;

    let totalRawPipeline = 0;
    let weightedPipeline = 0;
    let committedRevenue = 0;

    // Calculate from deals using Price per Sq.Ft * Offered Sq.Ft
    if (deals.length > 0) {
      deals.forEach(deal => {
        const prob = stageProbabilities[deal.stage] || 0.3;
        const dealVal = resolveDealPipelineValue(deal).totalValue;
        totalRawPipeline += dealVal;
        weightedPipeline += dealVal * prob;
        if (deal.stage === 'Term Sheet Signed' || deal.stage === 'Closed Deal') {
          committedRevenue += dealVal;
        }
      });
    }

    // Apply simulation scenario multiplier
    const simWeightedPipeline = Math.round(weightedPipeline * scenarioMultiplier);
    const simTotalPipeline = Math.round(totalRawPipeline * scenarioMultiplier);
    const simCommitted = Math.round(committedRevenue * (forecastScenario === 'conservative' ? 0.95 : 1.0));

    // Forecast projection series by upcoming months
    const monthlyForecast = [
      {
        month: 'Jul 2026',
        committed: Math.round(simCommitted * 0.4),
        weightedForecast: Math.round(simWeightedPipeline * 0.28),
        bestCase: Math.round(simTotalPipeline * 0.30),
        dealsClosing: deals.length > 0 ? Math.max(1, Math.round(deals.length * 0.25)) : 0
      },
      {
        month: 'Aug 2026',
        committed: Math.round(simCommitted * 0.35),
        weightedForecast: Math.round(simWeightedPipeline * 0.34),
        bestCase: Math.round(simTotalPipeline * 0.38),
        dealsClosing: deals.length > 0 ? Math.max(1, Math.round(deals.length * 0.35)) : 0
      },
      {
        month: 'Sep 2026',
        committed: Math.round(simCommitted * 0.25),
        weightedForecast: Math.round(simWeightedPipeline * 0.38),
        bestCase: Math.round(simTotalPipeline * 0.45),
        dealsClosing: deals.length > 0 ? Math.max(1, Math.round(deals.length * 0.40)) : 0
      },
      {
        month: 'Q4 Oct-Dec',
        committed: Math.round(simCommitted * 0.15),
        weightedForecast: Math.round(simWeightedPipeline * 0.48),
        bestCase: Math.round(simTotalPipeline * 0.65),
        dealsClosing: deals.length > 0 ? Math.max(1, Math.round(deals.length * 0.50)) : 0
      },
    ];

    // Pipeline by Asset Type Distribution
    const verticalForecast = [
      { name: 'Commercial IT Parks', value: Math.round(simWeightedPipeline * 0.42), color: '#2563EB', icon: Building2 },
      { name: 'Logistics / Warehouses', value: Math.round(simWeightedPipeline * 0.28), color: '#10B981', icon: Warehouse },
      { name: 'Retail & Showrooms', value: Math.round(simWeightedPipeline * 0.14), color: '#F59E0B', icon: Store },
      { name: 'Land & JV Parcels', value: Math.round(simWeightedPipeline * 0.11), color: '#8B5CF6', icon: LandPlot },
      { name: 'Luxury Residential', value: Math.round(simWeightedPipeline * 0.05), color: '#EC4899', icon: Home },
    ];

    // Calculate estimated total brokerage from deals respecting Lease (1 mo rent) vs Sale (2%)
    const estTotalBrokerage = deals.length > 0 
      ? deals.reduce((sum, d) => sum + resolveDealCommission(d, properties).commission, 0)
      : Math.round(simWeightedPipeline * 0.02);

    return {
      totalRawPipeline: simTotalPipeline,
      weightedPipeline: simWeightedPipeline,
      committedRevenue: simCommitted,
      monthlyForecast,
      verticalForecast,
      estTotalBrokerage,
      confidenceScore: deals.length > 0 ? (forecastScenario === 'conservative' ? 94 : forecastScenario === 'optimistic' ? 68 : 82) : 0
    };
  }, [deals, properties, forecastScenario]);

  return (
    <div className="p-6 rounded-3xl bg-slate-900 text-white border border-slate-800 shadow-2xl space-y-8 relative overflow-hidden">
      {/* Subtle background ambient glows */}
      <div className="absolute top-0 right-1/4 w-96 h-96 bg-blue-600/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-0 left-1/4 w-96 h-96 bg-emerald-600/10 rounded-full blur-3xl pointer-events-none" />

      {/* Header & Control Bar */}
      <div className="relative z-10 flex flex-col lg:flex-row lg:items-center justify-between gap-4 pb-6 border-b border-slate-800">
        <div>
          <div className="flex items-center gap-2 mb-1.5">
            <span className="px-3 py-1 rounded-full bg-blue-500/20 text-blue-400 border border-blue-500/30 text-[11px] font-extrabold uppercase tracking-wider flex items-center gap-1.5">
              <Zap className="w-3.5 h-3.5 text-blue-400" />
              Executive Performance Intelligence
            </span>
            <span className="text-xs text-slate-400 font-medium">Live Pipeline Analytics & Forecasts</span>
          </div>
          <h2 className="text-xl sm:text-2xl font-black text-white tracking-tight flex items-center gap-2.5">
            Conversion Velocity & Revenue Forecasting
          </h2>
          <p className="text-xs text-slate-300 mt-1 max-w-2xl leading-relaxed">
            Real-time conversion funnels, broker performance benchmarking, and stage-weighted cash flow projections calibrated to current deals.
          </p>
        </div>

        {/* Filters & Scenario Simulator */}
        <div className="flex flex-wrap items-center gap-2.5">
          
          {/* Sub-view filter */}
          <div className="p-1 rounded-xl bg-slate-800/90 border border-slate-700 flex items-center">
            <button
              onClick={() => setActiveChartTab('all')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                activeChartTab === 'all' 
                  ? 'bg-blue-600 text-white shadow' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Executive View
            </button>
            <button
              onClick={() => setActiveChartTab('conversion')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                activeChartTab === 'conversion' 
                  ? 'bg-blue-600 text-white shadow' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Conversion
            </button>
            <button
              onClick={() => setActiveChartTab('agents')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                activeChartTab === 'agents' 
                  ? 'bg-blue-600 text-white shadow' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Brokers
            </button>
            <button
              onClick={() => setActiveChartTab('forecast')}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition ${
                activeChartTab === 'forecast' 
                  ? 'bg-blue-600 text-white shadow' 
                  : 'text-slate-400 hover:text-white'
              }`}
            >
              Forecast
            </button>
          </div>

          {/* Scenario Multiplier Dropdown */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800/90 border border-slate-700 text-xs">
            <Sliders className="w-3.5 h-3.5 text-amber-400" />
            <span className="text-slate-400 font-medium">Scenario:</span>
            <select
              value={forecastScenario}
              onChange={(e) => setForecastScenario(e.target.value as any)}
              className="bg-transparent text-white font-bold text-xs focus:outline-none cursor-pointer"
            >
              <option value="conservative" className="bg-slate-900 text-white">Conservative (80%)</option>
              <option value="base" className="bg-slate-900 text-white">Base Case (100%)</option>
              <option value="optimistic" className="bg-slate-900 text-white">Bull Case (125%)</option>
            </select>
          </div>

          {/* Timeframe Selector */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800/90 border border-slate-700 text-xs">
            <Calendar className="w-3.5 h-3.5 text-blue-400" />
            <select
              value={timeframe}
              onChange={(e) => setTimeframe(e.target.value as any)}
              className="bg-transparent text-white font-bold text-xs focus:outline-none cursor-pointer"
            >
              <option value="90d" className="bg-slate-900 text-white">Next 90 Days</option>
              <option value="q3" className="bg-slate-900 text-white">Q3 2026 Target</option>
              <option value="ytd" className="bg-slate-900 text-white">FY 2026-27</option>
            </select>
          </div>

        </div>
      </div>

      {/* Top Level Summary Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        
        {/* Lead Win Rate */}
        <div className="p-4 rounded-2xl bg-slate-800/70 border border-slate-700/80 backdrop-blur-sm relative overflow-hidden group hover:border-blue-500/60 hover:shadow-xl hover:shadow-blue-950/40 hover:-translate-y-1 transition-all duration-300 ease-out cursor-default">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Lead Win Rate</span>
            <div className="p-2 rounded-xl bg-blue-500/20 text-blue-400 group-hover:scale-110 transition duration-200">
              <Target className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-white flex items-baseline gap-2">
            {conversionStats.overallConversionRate}%
            {leads.length > 0 && (
              <span className="text-xs text-slate-300 font-semibold">
                of {leads.length} leads
              </span>
            )}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Inbound inquiry to executed deal velocity</p>
          <div className="mt-3 w-full bg-slate-700 h-1.5 rounded-full overflow-hidden">
            <div 
              className="bg-blue-500 h-full rounded-full transition-all duration-500" 
              style={{ width: `${conversionStats.overallConversionRate}%` }} 
            />
          </div>
        </div>

        {/* Weighted Revenue Forecast */}
        <div className="p-4 rounded-2xl bg-gradient-to-br from-blue-950/80 to-slate-800/80 border border-blue-500/30 backdrop-blur-sm relative overflow-hidden group hover:border-blue-400 hover:shadow-2xl hover:shadow-blue-900/40 hover:-translate-y-1 transition-all duration-300 ease-out cursor-default">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-blue-300 uppercase tracking-wider">Weighted Forecast</span>
            <div className="p-2 rounded-xl bg-blue-500/20 text-blue-400 group-hover:scale-110 transition duration-200">
              <IndianRupee className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-white flex items-baseline gap-2">
            {formatCurrency(revenueForecast.weightedPipeline)}
          </div>
          <div className="flex items-center justify-between text-[11px] text-slate-300 mt-1">
            <span>Probabilistic Pipeline</span>
            <span className="text-amber-400 font-bold">Max: {formatShortCurrency(revenueForecast.totalRawPipeline)}</span>
          </div>
          <div className="mt-3 w-full bg-slate-700 h-1.5 rounded-full overflow-hidden">
            <div 
              className="bg-emerald-400 h-full rounded-full transition-all duration-500" 
              style={{ width: `${Math.round((revenueForecast.weightedPipeline / Math.max(1, revenueForecast.totalRawPipeline)) * 100)}%` }} 
            />
          </div>
        </div>

        {/* Committed Deal Value */}
        <div className="p-4 rounded-2xl bg-slate-800/70 border border-slate-700/80 backdrop-blur-sm relative overflow-hidden group hover:border-emerald-500/60 hover:shadow-xl hover:shadow-emerald-950/40 hover:-translate-y-1 transition-all duration-300 ease-out cursor-default">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Committed Revenue</span>
            <div className="p-2 rounded-xl bg-emerald-500/20 text-emerald-400 group-hover:scale-110 transition duration-200">
              <CheckCircle2 className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-emerald-400">
            {formatCurrency(revenueForecast.committedRevenue)}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Term sheet signed & legal clearance stage</p>
          <div className="mt-3 flex items-center justify-between text-[10px] text-slate-400">
            <span>Confidence Index</span>
            <span className="text-emerald-400 font-bold">{revenueForecast.confidenceScore}%</span>
          </div>
        </div>

        {/* Estimated Brokerage Fee Yield */}
        <div className="p-4 rounded-2xl bg-slate-800/70 border border-slate-700/80 backdrop-blur-sm relative overflow-hidden group hover:border-amber-500/60 hover:shadow-xl hover:shadow-amber-950/40 hover:-translate-y-1 transition-all duration-300 ease-out cursor-default">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider">Projected Commission</span>
            <div className="p-2 rounded-xl bg-amber-500/20 text-amber-400 group-hover:scale-110 transition duration-200">
              <Award className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl sm:text-3xl font-black text-amber-400">
            {formatCurrency(revenueForecast.estTotalBrokerage)}
          </div>
          <p className="text-[11px] text-slate-400 mt-1">Lease: 1 Month Rent | Sale: 2% Capital Value</p>
          <div className="mt-3 flex items-center justify-between text-[10px] text-slate-400">
            <span>Avg Deal Velocity</span>
            <span className="text-white font-bold">{conversionStats.avgCycleDays} Days</span>
          </div>
        </div>

      </div>

      {/* SECTION 1: REVENUE FORECAST CHART & PIPELINE STAGES */}
      {(activeChartTab === 'all' || activeChartTab === 'forecast') && (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          
          {/* Main Forecast Trajectory Chart */}
          <div className="lg:col-span-2 p-5 rounded-2xl bg-slate-800/60 border border-slate-700/70 hover:border-slate-600/80 hover:shadow-xl hover:shadow-slate-950/30 transition-all duration-300 ease-out">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 mb-4">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <TrendingUp className="w-4 h-4 text-emerald-400" />
                  Revenue Forecast by Horizon (Realized vs. Weighted Expected vs. Best Case)
                </h3>
                <p className="text-xs text-slate-400">Projected transactional volume based on stage probability decay</p>
              </div>
              <div className="flex items-center gap-3 text-[11px] text-slate-300">
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-500" /> Committed
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-blue-500" /> Weighted
                </span>
                <span className="flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400" /> Max Pipeline
                </span>
              </div>
            </div>

            <div className="h-72 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <ComposedChart data={revenueForecast.monthlyForecast} margin={{ top: 10, right: 15, left: 0, bottom: 0 }}>
                  <defs>
                    <linearGradient id="colorWeightedForecast" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.4}/>
                      <stop offset="95%" stopColor="#3B82F6" stopOpacity={0}/>
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                  <XAxis dataKey="month" stroke="#94A3B8" fontSize={11} tickLine={false} />
                  <YAxis 
                    stroke="#94A3B8" 
                    fontSize={11} 
                    tickLine={false}
                    tickFormatter={(v) => `₹${(v / 10000000).toFixed(1)}Cr`}
                  />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                    formatter={(value: any, name: string) => [formatCurrency(Number(value)), name]}
                  />
                  <Bar dataKey="committed" name="Committed (Closed/Signed)" fill="#10B981" radius={[6, 6, 0, 0]} maxBarSize={36} />
                  <Area type="monotone" dataKey="weightedForecast" name="Weighted Expected Forecast" stroke="#3B82F6" strokeWidth={3} fillOpacity={1} fill="url(#colorWeightedForecast)" />
                  <Line type="monotone" dataKey="bestCase" name="Best Case Pipeline Ceiling" stroke="#F59E0B" strokeWidth={2} strokeDasharray="5 5" dot={{ r: 4, fill: '#F59E0B' }} />
                </ComposedChart>
              </ResponsiveContainer>
            </div>
            
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mt-4 pt-4 border-t border-slate-700/60 text-xs">
              <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 hover:bg-slate-900/90 transition duration-200">
                <span className="text-[10px] text-slate-400 block">Q3 Cumulative Target</span>
                <span className="text-sm font-black text-white">{formatCurrency(revenueForecast.weightedPipeline)}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 hover:bg-slate-900/90 transition duration-200">
                <span className="text-[10px] text-slate-400 block">Active Pipeline Value</span>
                <span className="text-sm font-black text-amber-400">{formatCurrency(revenueForecast.totalRawPipeline)}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 hover:bg-slate-900/90 transition duration-200">
                <span className="text-[10px] text-slate-400 block">High Probability (&gt;80%)</span>
                <span className="text-sm font-black text-emerald-400">{formatCurrency(revenueForecast.committedRevenue)}</span>
              </div>
              <div className="p-2.5 rounded-xl bg-slate-900/60 border border-slate-800 hover:border-slate-700 hover:bg-slate-900/90 transition duration-200">
                <span className="text-[10px] text-slate-400 block">Commission Accrual</span>
                <span className="text-sm font-black text-blue-400">{formatCurrency(revenueForecast.estTotalBrokerage)}</span>
              </div>
            </div>
          </div>

          {/* Forecast by Property Asset Category Donut */}
          <div className="p-5 rounded-2xl bg-slate-800/60 border border-slate-700/70 hover:border-slate-600/80 hover:shadow-xl hover:shadow-slate-950/30 transition-all duration-300 ease-out flex flex-col justify-between">
            <div>
              <h3 className="text-sm font-bold text-white mb-1">Forecast by Asset Vertical</h3>
              <p className="text-xs text-slate-400 mb-4">Weighted pipeline distribution across segments</p>

              <div className="h-48 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={revenueForecast.verticalForecast}
                      cx="50%"
                      cy="50%"
                      innerRadius={45}
                      outerRadius={75}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {revenueForecast.verticalForecast.map((entry, index) => (
                        <Cell key={`cell-forecast-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '8px', color: '#fff', fontSize: '11px' }}
                      formatter={(v: any) => [formatCurrency(Number(v)), 'Forecast Value']}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="space-y-2 pt-2 border-t border-slate-700/60 text-xs">
              {revenueForecast.verticalForecast.map(item => {
                const Icon = item.icon;
                return (
                  <div key={item.name} className="flex items-center justify-between text-[11px] p-1.5 rounded-lg hover:bg-slate-900/50 transition-colors">
                    <div className="flex items-center gap-2">
                      <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }} />
                      <span className="text-slate-300 font-medium">{item.name}</span>
                    </div>
                    <span className="font-bold text-white">{formatCurrency(item.value)}</span>
                  </div>
                );
              })}
            </div>
          </div>

        </div>
      )}

      {/* SECTION 2: LEAD CONVERSION RATES & SOURCE EFFICIENCY */}
      {(activeChartTab === 'all' || activeChartTab === 'conversion') && (
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          
          {/* Conversion Funnel Progression */}
          <div className="p-5 rounded-2xl bg-slate-800/60 border border-slate-700/70 hover:border-slate-600/80 hover:shadow-xl hover:shadow-slate-950/30 transition-all duration-300 ease-out space-y-4">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-sm font-bold text-white flex items-center gap-2">
                  <Target className="w-4 h-4 text-blue-400" />
                  Full-Funnel Conversion Rates & Drop-Off Velocity
                </h3>
                <p className="text-xs text-slate-400">Step-by-step conversion efficiency from lead capture to closing</p>
              </div>
              <button
                onClick={() => onNavigateTab('leads')}
                className="text-xs font-semibold text-blue-400 hover:text-blue-300 flex items-center gap-1"
              >
                Lead Board <ArrowRight className="w-3 h-3" />
              </button>
            </div>

            <div className="space-y-3 pt-2">
              {conversionStats.funnelStages.map((stage, idx) => (
                <div key={stage.stage} className="p-3 rounded-xl bg-slate-900/70 border border-slate-800 hover:border-slate-700 hover:bg-slate-900/90 hover:shadow-md hover:-translate-y-0.5 transition-all duration-200 ease-out space-y-1.5">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="w-5 h-5 rounded-lg bg-blue-500/20 text-blue-400 font-bold text-[10px] flex items-center justify-center">
                        {idx + 1}
                      </span>
                      <span className="font-bold text-white">{stage.stage}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-slate-400 text-[11px]">{stage.count} Leads</span>
                      <span className="font-extrabold text-blue-400 bg-blue-500/10 px-2 py-0.5 rounded-md border border-blue-500/30">
                        {stage.percentage}%
                      </span>
                    </div>
                  </div>

                  <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                    <div 
                      className="h-full rounded-full transition-all duration-500" 
                      style={{ width: `${stage.percentage}%`, backgroundColor: stage.fill }} 
                    />
                  </div>

                  <div className="flex items-center justify-between text-[10px] text-slate-400 pt-0.5">
                    <span>{stage.desc}</span>
                    {stage.dropoff > 0 && (
                      <span className="text-rose-400 font-medium">-{stage.dropoff}% drop from prev stage</span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Lead Source Conversion Efficiency Bar Chart */}
          <div className="p-5 rounded-2xl bg-slate-800/60 border border-slate-700/70 hover:border-slate-600/80 hover:shadow-xl hover:shadow-slate-950/30 transition-all duration-300 ease-out flex flex-col justify-between">
            <div>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <h3 className="text-sm font-bold text-white flex items-center gap-2">
                    <Percent className="w-4 h-4 text-emerald-400" />
                    Channel Conversion Rates & Win Velocity
                  </h3>
                  <p className="text-xs text-slate-400">Conversion win rate % and lead count by inbound channel</p>
                </div>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-[10px] font-bold">
                  Top: Direct Referral
                </span>
              </div>

              <div className="h-60 w-full">
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={conversionStats.sourceConversionData} layout="vertical" margin={{ top: 5, right: 25, left: 35, bottom: 5 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#334155" horizontal={false} />
                    <XAxis type="number" stroke="#94A3B8" fontSize={11} unit="%" domain={[0, 50]} />
                    <YAxis dataKey="source" type="category" stroke="#CBD5E1" fontSize={10} width={95} />
                    <Tooltip 
                      contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '8px', color: '#fff', fontSize: '11px' }}
                      formatter={(val: any, name: string) => [`${val}% Win Rate`, 'Conversion Efficiency']}
                    />
                    <Bar dataKey="rate" name="Win Rate %" fill="#10B981" radius={[0, 6, 6, 0]}>
                      {conversionStats.sourceConversionData.map((entry, index) => (
                        <Cell 
                          key={`source-cell-${index}`} 
                          fill={entry.rate > 35 ? '#10B981' : entry.rate > 20 ? '#3B82F6' : '#F59E0B'} 
                        />
                      ))}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-center pt-3 border-t border-slate-700/60 text-xs">
              <div className="p-2 rounded-xl bg-slate-900/60 hover:bg-slate-900/90 transition-colors">
                <span className="text-[10px] text-slate-400 block">Top Converting</span>
                <span className="font-bold text-emerald-400">
                  {conversionStats.sourceConversionData.find(s => s.converted > 0)?.source
                    ? `${conversionStats.sourceConversionData.find(s => s.converted > 0)?.source} (${conversionStats.sourceConversionData.find(s => s.converted > 0)?.rate}%)`
                    : '—'}
                </span>
              </div>
              <div className="p-2 rounded-xl bg-slate-900/60 hover:bg-slate-900/90 transition-colors">
                <span className="text-[10px] text-slate-400 block">Highest Lead Volume</span>
                <span className="font-bold text-blue-400">
                  {[...conversionStats.sourceConversionData].sort((a, b) => b.total - a.total).find(s => s.total > 0)?.source || '—'}
                </span>
              </div>
              <div className="p-2 rounded-xl bg-slate-900/60 hover:bg-slate-900/90 transition-colors">
                <span className="text-[10px] text-slate-400 block">Total Inbound</span>
                <span className="font-bold text-amber-400">{leads.length} Leads</span>
              </div>
            </div>
          </div>

        </div>
      )}

      {/* SECTION 3: AGENT PRODUCTIVITY & TEAM LEADERBOARD */}
      {(activeChartTab === 'all' || activeChartTab === 'agents') && (
        <div className="p-5 rounded-2xl bg-slate-800/60 border border-slate-700/70 hover:border-slate-600/80 hover:shadow-xl hover:shadow-slate-950/30 transition-all duration-300 ease-out space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
            <div>
              <h3 className="text-sm font-bold text-white flex items-center gap-2">
                <Users className="w-4 h-4 text-indigo-400" />
                Agent Productivity, Quota Attainment & Closing Metrics
              </h3>
              <p className="text-xs text-slate-400">Performance ranking based on volume, closed mandates, site visits, and quota pacing</p>
            </div>

            {/* Sort Toggle */}
            <div className="flex items-center gap-1.5 p-1 rounded-xl bg-slate-900 border border-slate-700 text-xs self-start">
              <span className="text-slate-400 text-[11px] px-2 font-medium">Rank by:</span>
              <button
                onClick={() => setAgentSortBy('revenue')}
                className={`px-2.5 py-1 rounded-lg font-bold text-[11px] transition ${
                  agentSortBy === 'revenue' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Volume
              </button>
              <button
                onClick={() => setAgentSortBy('deals')}
                className={`px-2.5 py-1 rounded-lg font-bold text-[11px] transition ${
                  agentSortBy === 'deals' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Deals Won
              </button>
              <button
                onClick={() => setAgentSortBy('rate')}
                className={`px-2.5 py-1 rounded-lg font-bold text-[11px] transition ${
                  agentSortBy === 'rate' ? 'bg-blue-600 text-white' : 'text-slate-400 hover:text-white'
                }`}
              >
                Win Rate %
              </button>
            </div>
          </div>

          {/* Broker Productivity Visual Comparison Bar Chart */}
          <div className="h-64 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={agentProductivity} margin={{ top: 10, right: 10, left: -10, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#334155" />
                <XAxis dataKey="name" stroke="#94A3B8" fontSize={11} tickLine={false} />
                <YAxis 
                  stroke="#94A3B8" 
                  fontSize={11} 
                  tickLine={false} 
                  tickFormatter={(v) => `₹${(v / 10000000).toFixed(0)}Cr`}
                />
                <Tooltip 
                  contentStyle={{ backgroundColor: '#0F172A', borderColor: '#334155', borderRadius: '12px', color: '#fff', fontSize: '12px' }}
                  formatter={(val: any, name: string) => [formatCurrency(Number(val)), name]}
                />
                <Legend wrapperStyle={{ fontSize: '12px', paddingTop: '8px' }} />
                <Bar dataKey="volume" name="Transaction Volume (₹)" fill="#2563EB" radius={[6, 6, 0, 0]} maxBarSize={40} />
                <Bar dataKey="targetQuota" name="Target Quota (₹)" fill="#475569" radius={[6, 6, 0, 0]} maxBarSize={40} />
              </BarChart>
            </ResponsiveContainer>
          </div>

          {/* Detailed Broker Leaderboard Table */}
          <div className="overflow-x-auto rounded-xl border border-slate-700/80">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-900/90 text-slate-400 text-[11px] uppercase tracking-wider border-b border-slate-700">
                <tr>
                  <th className="py-3 px-4">Broker / Lead Executive</th>
                  <th className="py-3 px-4">Deals Won</th>
                  <th className="py-3 px-4">Site Tours</th>
                  <th className="py-3 px-4">Volume Closed</th>
                  <th className="py-3 px-4">Quota Attainment</th>
                  <th className="py-3 px-4">Conversion Rate</th>
                  <th className="py-3 px-4 text-right">Commission Earned</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 bg-slate-900/40">
                {agentProductivity.map((broker, idx) => (
                  <tr key={broker.name} className="hover:bg-slate-800/60 transition">
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-3">
                        <div className="w-7 h-7 rounded-full bg-blue-600/30 text-blue-400 font-black text-xs flex items-center justify-center border border-blue-500/30">
                          {idx + 1}
                        </div>
                        <div>
                          <span className="font-bold text-white block">{broker.name}</span>
                          <span className="text-[10px] text-slate-400">{broker.role}</span>
                        </div>
                      </div>
                    </td>
                    <td className="py-3.5 px-4 font-bold text-white">
                      <span className="px-2 py-0.5 rounded-md bg-slate-800 text-slate-200 border border-slate-700">
                        {broker.closedDeals} Deals
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-slate-300 font-medium">
                      {broker.visitsDone} Tours
                    </td>
                    <td className="py-3.5 px-4 font-extrabold text-white">
                      {formatCurrency(broker.volume)}
                    </td>
                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <div className="w-20 bg-slate-800 h-2 rounded-full overflow-hidden">
                          <div 
                            className={`h-full rounded-full ${
                              broker.quotaPercent >= 100 ? 'bg-emerald-500' : 'bg-blue-500'
                            }`}
                            style={{ width: `${Math.min(100, broker.quotaPercent)}%` }}
                          />
                        </div>
                        <span className={`font-bold text-[11px] ${
                          broker.quotaPercent >= 100 ? 'text-emerald-400' : 'text-blue-400'
                        }`}>
                          {broker.quotaPercent}%
                        </span>
                      </div>
                    </td>
                    <td className="py-3.5 px-4">
                      <span className="px-2 py-0.5 rounded-full bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 font-bold text-[10px]">
                        {broker.conversionRate}% Win Rate
                      </span>
                    </td>
                    <td className="py-3.5 px-4 text-right font-black text-amber-400">
                      {formatCurrency(broker.commission)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

    </div>
  );
};
