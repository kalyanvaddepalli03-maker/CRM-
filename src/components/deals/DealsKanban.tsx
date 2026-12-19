import React, { useState } from 'react';
import { 
  Kanban, 
  Plus, 
  IndianRupee, 
  Calendar, 
  User, 
  Building2, 
  Sparkles, 
  CheckCircle2, 
  ArrowRight, 
  X, 
  Calculator, 
  Percent, 
  TrendingUp, 
  Clock, 
  Layers,
  Search,
  Filter,
  Coins,
  FileCheck,
  Tag
} from 'lucide-react';
import { Deal, BaseProperty } from '../../types';
import { 
  formatINR, 
  formatINRCompact, 
  resolveDealPipelineValue, 
  calculatePipelineValue,
  calculateCommission,
  resolveDealCommission
} from '../../utils/propertyFinancials';

interface DealsKanbanProps {
  deals: Deal[];
  properties?: BaseProperty[];
  onAddDeal: (deal: Deal) => void;
  onUpdateDeal?: (deal: Deal) => void;
  currency: string;
}

export const DealsKanban: React.FC<DealsKanbanProps> = ({
  deals,
  properties = [],
  onAddDeal,
  onUpdateDeal,
  currency
}) => {
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedDealForDetail, setSelectedDealForDetail] = useState<Deal | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  // New Deal Form State
  const [newDealForm, setNewDealForm] = useState({
    title: '',
    clientName: '',
    propertyTitle: '',
    propertyId: '',
    dealType: 'Lease' as 'Lease' | 'Sale',
    pricePerSqFt: '' as any,
    offeredSqFt: '' as any,
    stage: 'Prospecting' as Deal['stage'],
    expectedCloseDate: new Date(Date.now() + 86400000 * 14).toISOString().split('T')[0],
    agentName: '',
    customCommission: 0,
    useCustomCommission: false,
    notes: ''
  });

  const stages: Deal['stage'][] = [
    'Prospecting', 
    'Proposal Sent', 
    'Legal Verification', 
    'Term Sheet Signed', 
    'Closed Deal'
  ];

  // Live calculation for the new deal form
  const liveFormPipelineValue = calculatePipelineValue(newDealForm.pricePerSqFt, newDealForm.offeredSqFt);
  const liveCommissionResult = calculateCommission({
    dealType: newDealForm.dealType,
    pricePerSqFt: newDealForm.pricePerSqFt,
    offeredSqFt: newDealForm.offeredSqFt,
    totalValue: liveFormPipelineValue,
    customCommission: newDealForm.useCustomCommission ? newDealForm.customCommission : undefined
  });

  // Pipeline aggregate metrics based on Per SqFt Price * Offered SqFt
  const totalPipelineValue = deals.reduce((sum, d) => {
    const resolved = resolveDealPipelineValue(d);
    return sum + resolved.totalValue;
  }, 0);

  const totalOfferedSqFt = deals.reduce((sum, d) => {
    const resolved = resolveDealPipelineValue(d);
    return sum + resolved.offeredSqFt;
  }, 0);

  const blendedRatePerSqFt = totalOfferedSqFt > 0 ? Math.round(totalPipelineValue / totalOfferedSqFt) : 0;
  
  // Total commissions honoring Sale (2%) and Lease (1 Month Rent)
  const totalCommissions = deals.reduce((sum, d) => {
    const comm = resolveDealCommission(d, properties);
    return sum + comm.commission;
  }, 0);

  const filteredDeals = deals.filter(d => {
    if (!searchQuery.trim()) return true;
    const q = searchQuery.toLowerCase();
    return (
      d.title.toLowerCase().includes(q) ||
      d.clientName.toLowerCase().includes(q) ||
      d.propertyTitle.toLowerCase().includes(q) ||
      (d.agentName && d.agentName.toLowerCase().includes(q))
    );
  });

  const handleCreateDeal = (e: React.FormEvent) => {
    e.preventDefault();
    const numericPricePerSqFt = Number(newDealForm.pricePerSqFt) || 0;
    const numericOfferedSqFt = Number(newDealForm.offeredSqFt) || 0;
    const finalValue = calculatePipelineValue(numericPricePerSqFt, numericOfferedSqFt);
    const commResult = calculateCommission({
      dealType: newDealForm.dealType,
      pricePerSqFt: numericPricePerSqFt,
      offeredSqFt: numericOfferedSqFt,
      totalValue: finalValue,
      customCommission: newDealForm.useCustomCommission ? Number(newDealForm.customCommission) || 0 : undefined
    });

    const dealToAdd: Deal = {
      id: `deal-${Date.now()}`,
      title: newDealForm.title || `${newDealForm.clientName} - ${numericOfferedSqFt.toLocaleString('en-IN')} sqft ${newDealForm.dealType}`,
      clientName: newDealForm.clientName,
      propertyId: newDealForm.propertyId || 'prop-custom',
      propertyTitle: newDealForm.propertyTitle || 'Prime Commercial Property',
      agentName: newDealForm.agentName,
      stage: newDealForm.stage,
      dealType: newDealForm.dealType,
      pricePerSqFt: numericPricePerSqFt,
      offeredSqFt: numericOfferedSqFt,
      value: finalValue,
      monthlyRent: newDealForm.dealType === 'Lease' ? finalValue : undefined,
      expectedCloseDate: newDealForm.expectedCloseDate,
      commission: commResult.commission,
      commissionFormula: commResult.formula,
      notes: newDealForm.notes
    };

    onAddDeal(dealToAdd);
    setShowAddModal(false);
    setNewDealForm({
      title: '',
      clientName: '',
      propertyTitle: '',
      propertyId: '',
      dealType: 'Lease',
      pricePerSqFt: '' as any,
      offeredSqFt: '' as any,
      stage: 'Prospecting',
      expectedCloseDate: new Date(Date.now() + 86400000 * 14).toISOString().split('T')[0],
      agentName: '',
      customCommission: 0,
      useCustomCommission: false,
      notes: ''
    });
  };

  const handleStageChange = (deal: Deal, newStage: Deal['stage']) => {
    const updated: Deal = { ...deal, stage: newStage };
    if (onUpdateDeal) {
      onUpdateDeal(updated);
    }
    if (selectedDealForDetail && selectedDealForDetail.id === deal.id) {
      setSelectedDealForDetail(updated);
    }
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {/* Top Banner & Valuation Engine */}
      <div className="p-6 bg-slate-900 rounded-3xl text-white shadow-xl border border-slate-800 space-y-4">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="space-y-1">
            <div className="flex items-center gap-2">
              <span className="p-2 rounded-xl bg-blue-600/30 text-blue-400 border border-blue-500/30">
                <Kanban className="w-5 h-5" />
              </span>
              <div>
                <span className="text-[10px] font-bold text-blue-400 uppercase tracking-wider block">
                  CRE Pipeline & Commission Engine
                </span>
                <h1 className="text-xl font-black text-white">Deals Pipeline</h1>
              </div>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-xs text-slate-400 pt-1">
              <span className="px-2 py-0.5 rounded-md bg-emerald-500/20 text-emerald-300 font-bold border border-emerald-500/30">
                Lease: 1 Month Rent Brokerage
              </span>
              <span className="px-2 py-0.5 rounded-md bg-purple-500/20 text-purple-300 font-bold border border-purple-500/30">
                Sale: 2% Capital Commission
              </span>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="relative">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Search deals, clients, properties..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-9 pr-3 py-2 rounded-xl bg-slate-800 border border-slate-700 text-xs text-white placeholder-slate-400 focus:outline-none focus:border-blue-500"
              />
            </div>

            <button
              onClick={() => setShowAddModal(true)}
              className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white text-xs font-bold rounded-xl flex items-center gap-2 shadow-lg shadow-blue-600/30 transition shrink-0"
            >
              <Plus className="w-4 h-4" /> Add New Deal
            </button>
          </div>
        </div>

        {/* Pipeline Aggregates Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-3 border-t border-slate-800 text-xs">
          <div className="p-3 bg-slate-800/80 rounded-2xl border border-slate-700/80">
            <span className="text-[10px] text-slate-400 block font-semibold uppercase">Total Pipeline Value</span>
            <div className="text-lg font-black text-blue-400 font-mono mt-0.5">
              {formatINRCompact(totalPipelineValue)}
            </div>
            <span className="text-[9px] text-slate-400">Σ (Per SqFt Price × Offered SqFt)</span>
          </div>

          <div className="p-3 bg-slate-800/80 rounded-2xl border border-slate-700/80">
            <span className="text-[10px] text-slate-400 block font-semibold uppercase">Total Space Offered</span>
            <div className="text-lg font-black text-emerald-400 font-mono mt-0.5">
              {totalOfferedSqFt.toLocaleString()} Sq.Ft.
            </div>
            <span className="text-[9px] text-slate-400">Across {deals.length} Active Deals</span>
          </div>

          <div className="p-3 bg-slate-800/80 rounded-2xl border border-slate-700/80">
            <span className="text-[10px] text-slate-400 block font-semibold uppercase">Blended Avg Rate</span>
            <div className="text-lg font-black text-amber-300 font-mono mt-0.5">
              ₹{blendedRatePerSqFt} / Sq.Ft.
            </div>
            <span className="text-[9px] text-slate-400">Weighted per sqft price</span>
          </div>

          <div className="p-3 bg-slate-800/80 rounded-2xl border border-slate-700/80">
            <span className="text-[10px] text-slate-400 block font-semibold uppercase">Est. Commission Pool</span>
            <div className="text-lg font-black text-purple-300 font-mono mt-0.5">
              {formatINRCompact(totalCommissions)}
            </div>
            <span className="text-[9px] text-purple-200/80">Lease: 1 Mo Rent | Sale: 2%</span>
          </div>
        </div>
      </div>

      {/* Kanban Pipeline Board */}
      <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-5 gap-4 overflow-x-auto pb-4 custom-scrollbar">
        {stages.map(stage => {
          const stageDeals = filteredDeals.filter(d => d.stage === stage);
          const stageTotal = stageDeals.reduce((sum, d) => {
            const resolved = resolveDealPipelineValue(d);
            return sum + resolved.totalValue;
          }, 0);
          const stageCommission = stageDeals.reduce((sum, d) => {
            const comm = resolveDealCommission(d, properties);
            return sum + comm.commission;
          }, 0);
          const stageSqFt = stageDeals.reduce((sum, d) => {
            const resolved = resolveDealPipelineValue(d);
            return sum + resolved.offeredSqFt;
          }, 0);

          return (
            <div key={stage} className="bg-slate-100/90 rounded-2xl border border-slate-200/80 p-3 space-y-3 min-w-[260px] flex flex-col">
              {/* Stage Header */}
              <div className="flex justify-between items-center px-1">
                <span className="font-bold text-xs text-slate-900">{stage}</span>
                <span className="px-2 py-0.5 rounded-full bg-white text-slate-700 text-[10px] font-extrabold border border-slate-200 shadow-2xs">
                  {stageDeals.length}
                </span>
              </div>

              {/* Stage Value Metric */}
              <div className="p-2.5 rounded-xl bg-white border border-slate-200/60 text-[10px] text-slate-600 space-y-1">
                <div className="flex justify-between items-center font-bold">
                  <span className="text-slate-400">Stage Value:</span>
                  <span className="text-blue-700 font-mono font-extrabold">{formatINRCompact(stageTotal)}</span>
                </div>
                <div className="flex justify-between items-center text-[9px] text-purple-700 font-medium">
                  <span className="text-slate-400">Commission:</span>
                  <span className="font-mono font-bold">{formatINRCompact(stageCommission)}</span>
                </div>
                {stageSqFt > 0 && (
                  <div className="flex justify-between items-center text-[9px] text-slate-500 pt-0.5 border-t border-slate-100">
                    <span>Offered Area:</span>
                    <span className="font-mono">{stageSqFt.toLocaleString()} sqft</span>
                  </div>
                )}
              </div>

              {/* Deals List */}
              <div className="space-y-3 flex-1">
                {stageDeals.map(deal => {
                  const resolved = resolveDealPipelineValue(deal);
                  const comm = resolveDealCommission(deal, properties);
                  const pricePerSqFt = resolved.pricePerSqFt;
                  const offeredSqFt = resolved.offeredSqFt;
                  const totalVal = resolved.totalValue;

                  return (
                    <div 
                      key={deal.id} 
                      onClick={() => setSelectedDealForDetail(deal)}
                      className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3 hover:border-blue-500 hover:shadow-md transition cursor-pointer group"
                    >
                      <div className="space-y-1.5">
                        <div className="flex items-center justify-between gap-1">
                          <span className={`px-2 py-0.5 rounded-md font-bold text-[9px] border ${
                            comm.isLease 
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200' 
                              : 'bg-purple-50 text-purple-700 border-purple-200'
                          }`}>
                            {comm.isLease ? 'Lease Deal' : 'Sale Deal'}
                          </span>
                          <span className="text-[9px] text-slate-400 flex items-center gap-1 font-mono">
                            <Clock className="w-2.5 h-2.5" />
                            {deal.expectedCloseDate || '14d'}
                          </span>
                        </div>

                        <h3 className="font-bold text-xs text-slate-900 group-hover:text-blue-600 transition leading-snug">
                          {deal.title}
                        </h3>

                        <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
                          <Building2 className="w-3 h-3 text-slate-400 shrink-0" />
                          <span className="truncate">{deal.propertyTitle}</span>
                        </div>
                        <div className="flex items-center gap-1.5 text-[10px] text-slate-500">
                          <User className="w-3 h-3 text-slate-400 shrink-0" />
                          <span className="truncate">{deal.clientName}</span>
                        </div>
                      </div>

                      {/* Formula & Calculation Box */}
                      <div className="p-2.5 rounded-xl bg-slate-50 border border-slate-100 space-y-1.5 text-[11px]">
                        <div className="flex items-center justify-between text-slate-600 text-[10px]">
                          <span className="text-slate-400 font-medium">Rate / Sq.Ft:</span>
                          <span className="font-mono font-bold text-slate-800">₹{pricePerSqFt}/sqft</span>
                        </div>

                        <div className="flex items-center justify-between text-slate-600 text-[10px]">
                          <span className="text-slate-400 font-medium">Offered Area:</span>
                          <span className="font-mono font-bold text-slate-800">{offeredSqFt > 0 ? offeredSqFt.toLocaleString() : '—'} sqft</span>
                        </div>

                        <div className="pt-1 border-t border-slate-200 flex items-center justify-between bg-blue-50/80 -mx-2.5 p-2">
                          <span className="text-[10px] font-bold text-blue-900">Total Value:</span>
                          <span className="font-mono font-black text-xs text-blue-700">{formatINR(totalVal)}</span>
                        </div>
                      </div>

                      {/* Commission / Brokerage Box */}
                      <div className={`p-2 rounded-xl border text-[10px] space-y-0.5 ${
                        comm.isLease 
                          ? 'bg-emerald-50/70 border-emerald-200/80 text-emerald-900' 
                          : 'bg-purple-50/70 border-purple-200/80 text-purple-900'
                      }`}>
                        <div className="flex items-center justify-between">
                          <span className="font-bold uppercase tracking-wider text-[9px] flex items-center gap-1">
                            <Coins className="w-3 h-3" />
                            {comm.isLease ? '1 Month Rent Brokerage' : '2% Sale Commission'}
                          </span>
                          <span className="font-mono font-black text-xs">
                            {comm.formattedCommission}
                          </span>
                        </div>
                        <div className="text-[9px] text-slate-500 font-mono">
                          {comm.formula}
                        </div>
                      </div>

                      {/* Quick Stage Mover */}
                      <div className="pt-1 border-t border-slate-100 flex items-center justify-between text-[10px]" onClick={(e) => e.stopPropagation()}>
                        <span className="text-slate-400">Stage:</span>
                        <select
                          value={deal.stage}
                          onChange={(e) => handleStageChange(deal, e.target.value as Deal['stage'])}
                          className="px-2 py-0.5 rounded-lg border border-slate-200 bg-white text-[10px] font-bold text-slate-700 focus:outline-none"
                        >
                          {stages.map(s => (
                            <option key={s} value={s}>{s}</option>
                          ))}
                        </select>
                      </div>
                    </div>
                  );
                })}

                {stageDeals.length === 0 && (
                  <div className="p-4 rounded-xl border border-dashed border-slate-300 text-center text-slate-400 text-xs py-8">
                    No deals in {stage}
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {/* Add Deal Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden animate-in zoom-in-95">
            <div className="p-5 bg-slate-900 text-white flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="p-2 rounded-xl bg-blue-600 text-white">
                  <Calculator className="w-5 h-5" />
                </span>
                <div>
                  <h3 className="font-bold text-sm text-white">Create New Deal</h3>
                  <p className="text-[10px] text-slate-400">Lease (1 Month Rent) • Sale (2% Commission)</p>
                </div>
              </div>
              <button 
                onClick={() => setShowAddModal(false)}
                className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleCreateDeal} className="p-6 space-y-4 text-xs">
              {/* Transaction Type Selector */}
              <div className="space-y-1.5">
                <label className="font-bold text-slate-700 block">Transaction Type *</label>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setNewDealForm(prev => ({ 
                        ...prev, 
                        dealType: 'Lease'
                      }));
                    }}
                    className={`p-3 rounded-2xl border text-left flex flex-col gap-1 transition ${
                      newDealForm.dealType === 'Lease'
                        ? 'bg-emerald-50 border-emerald-500 text-emerald-950 ring-2 ring-emerald-500/20'
                        : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-xs">Commercial Lease</span>
                      <span className="px-1.5 py-0.5 rounded bg-emerald-600 text-white font-bold text-[9px]">1 Month Rent</span>
                    </div>
                    <span className="text-[10px] text-slate-500">Brokerage = 1 Month Rent (₹/sqft × sqft)</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => {
                      setNewDealForm(prev => ({ 
                        ...prev, 
                        dealType: 'Sale'
                      }));
                    }}
                    className={`p-3 rounded-2xl border text-left flex flex-col gap-1 transition ${
                      newDealForm.dealType === 'Sale'
                        ? 'bg-purple-50 border-purple-500 text-purple-950 ring-2 ring-purple-500/20'
                        : 'bg-slate-50 hover:bg-slate-100 border-slate-200 text-slate-700'
                    }`}
                  >
                    <div className="flex items-center justify-between">
                      <span className="font-extrabold text-xs">Outright Sale / Purchase</span>
                      <span className="px-1.5 py-0.5 rounded bg-purple-600 text-white font-bold text-[9px]">2% Commission</span>
                    </div>
                    <span className="text-[10px] text-slate-500">Brokerage = 2% of Total Capital Value</span>
                  </button>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div className="col-span-2">
                  <label className="font-bold text-slate-700 block mb-1">Deal Title *</label>
                  <input
                    type="text"
                    required
                    placeholder={newDealForm.dealType === 'Lease' ? "e.g. Cognitive Nexus 42k sq.ft Tech Park Lease" : "e.g. FinTech Hub 15k sq.ft Commercial Floor Sale"}
                    value={newDealForm.title}
                    onChange={(e) => setNewDealForm({ ...newDealForm, title: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Client Name *</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rajesh Sharma"
                    value={newDealForm.clientName}
                    onChange={(e) => setNewDealForm({ ...newDealForm, clientName: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Property Name / Unit</label>
                  <input
                    type="text"
                    placeholder="e.g. Vassetraa Prime Tech Tower"
                    value={newDealForm.propertyTitle}
                    onChange={(e) => setNewDealForm({ ...newDealForm, propertyTitle: e.target.value })}
                    className="w-full p-2.5 rounded-xl border border-slate-200"
                  />
                </div>
              </div>

              {/* Square Footage & Per SqFt Price (Formula Calculation) */}
              <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200 space-y-3">
                <span className="text-[11px] font-bold text-blue-900 block uppercase tracking-wider flex items-center gap-1.5">
                  <Calculator className="w-3.5 h-3.5 text-blue-600" /> Valuation & Commercial Pricing
                </span>

                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      {newDealForm.dealType === 'Lease' ? 'Rent Rate (₹/sqft/mo) *' : 'Sale Price (₹/sqft) *'}
                    </label>
                    <div className="relative">
                      <span className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 font-bold">₹</span>
                      <input
                        type="number"
                        min="1"
                        required
                        placeholder={newDealForm.dealType === 'Lease' ? "e.g. 85" : "e.g. 9500"}
                        value={newDealForm.pricePerSqFt}
                        onChange={(e) => setNewDealForm({ ...newDealForm, pricePerSqFt: e.target.value === '' ? '' : Number(e.target.value) })}
                        className="w-full pl-7 pr-3 py-2 rounded-xl border border-slate-300 bg-white font-mono font-bold text-slate-900"
                      />
                    </div>
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">
                      Offered Area (Sq.Ft.) *
                    </label>
                    <input
                      type="number"
                      min="1"
                      required
                      placeholder="e.g. 25000"
                      value={newDealForm.offeredSqFt}
                      onChange={(e) => setNewDealForm({ ...newDealForm, offeredSqFt: e.target.value === '' ? '' : Number(e.target.value) })}
                      className="w-full p-2 rounded-xl border border-slate-300 bg-white font-mono font-bold text-slate-900"
                    />
                  </div>
                </div>

                {/* Auto Calculated Live Box */}
                <div className="p-3 rounded-xl bg-white border border-blue-200 shadow-sm flex items-center justify-between">
                  <div>
                    <span className="text-[10px] text-slate-500 font-bold block">
                      Computed Total Value ({newDealForm.pricePerSqFt ? `₹${newDealForm.pricePerSqFt}/sqft` : 'Rate'} × {newDealForm.offeredSqFt ? `${Number(newDealForm.offeredSqFt).toLocaleString()} sqft` : 'Area'}):
                    </span>
                    <span className="text-base font-extrabold text-blue-700 font-mono">
                      {formatINR(liveFormPipelineValue)}
                    </span>
                  </div>
                  <span className="text-[10px] font-bold bg-blue-100 text-blue-800 px-2.5 py-1 rounded-lg">
                    {formatINRCompact(liveFormPipelineValue)}
                  </span>
                </div>
              </div>

              {/* Commission Rule Summary Box */}
              <div className={`p-4 rounded-2xl border space-y-2 ${
                newDealForm.dealType === 'Lease'
                  ? 'bg-emerald-50/80 border-emerald-300 text-emerald-950'
                  : 'bg-purple-50/80 border-purple-300 text-purple-950'
              }`}>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <Coins className="w-4 h-4 text-emerald-700" />
                    <span className="font-bold text-xs">
                      {newDealForm.dealType === 'Lease' ? 'Lease Brokerage (1 Month Rent)' : 'Sale Commission (2% Consideration)'}
                    </span>
                  </div>
                  <span className="text-sm font-black font-mono">
                    {liveCommissionResult.formattedCommission}
                  </span>
                </div>
                <p className="text-[11px] text-slate-600">
                  <span className="font-bold">Calculated As:</span> {liveCommissionResult.formula}
                </p>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Pipeline Stage</label>
                  <select
                    value={newDealForm.stage}
                    onChange={(e) => setNewDealForm({ ...newDealForm, stage: e.target.value as Deal['stage'] })}
                    className="w-full p-2.5 rounded-xl border border-slate-200 bg-white"
                  >
                    {stages.map(s => (
                      <option key={s} value={s}>{s}</option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Target Close Date</label>
                  <input
                    type="date"
                    value={newDealForm.expectedCloseDate}
                    onChange={(e) => setNewDealForm({ ...newDealForm, expectedCloseDate: e.target.value })}
                    className="w-full p-2 rounded-xl border border-slate-200"
                  />
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-200">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-xl font-bold transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2 bg-blue-600 hover:bg-blue-500 text-white rounded-xl font-bold shadow-md shadow-blue-500/20 transition"
                >
                  Save Deal to Pipeline
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Deal Detail Modal */}
      {selectedDealForDetail && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-lg rounded-3xl shadow-2xl border border-slate-200 overflow-hidden animate-in zoom-in-95">
            {(() => {
              const resolved = resolveDealPipelineValue(selectedDealForDetail);
              const comm = resolveDealCommission(selectedDealForDetail, properties);
              return (
                <>
                  <div className="p-5 bg-slate-900 text-white flex items-center justify-between">
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-[10px] text-blue-400 font-bold uppercase tracking-wider block">
                          Deal Pipeline Details
                        </span>
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold ${
                          comm.isLease ? 'bg-emerald-500/20 text-emerald-300' : 'bg-purple-500/20 text-purple-300'
                        }`}>
                          {comm.isLease ? 'Lease' : 'Sale'}
                        </span>
                      </div>
                      <h3 className="font-bold text-base text-white mt-0.5">{selectedDealForDetail.title}</h3>
                    </div>
                    <button 
                      onClick={() => setSelectedDealForDetail(null)}
                      className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 transition"
                    >
                      <X className="w-4 h-4" />
                    </button>
                  </div>

                  <div className="p-6 space-y-4 text-xs">
                    <div className="grid grid-cols-2 gap-3 p-4 bg-slate-50 rounded-2xl border border-slate-200">
                      <div>
                        <span className="text-[10px] text-slate-400 block font-semibold uppercase">Client</span>
                        <span className="font-bold text-slate-900">{selectedDealForDetail.clientName}</span>
                      </div>
                      <div>
                        <span className="text-[10px] text-slate-400 block font-semibold uppercase">Property</span>
                        <span className="font-bold text-slate-900">{selectedDealForDetail.propertyTitle}</span>
                      </div>
                    </div>

                    {/* Valuation Formula Showcase */}
                    <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200 space-y-2">
                      <span className="text-[10px] font-bold text-blue-800 uppercase tracking-wider block">
                        Calculated Value Breakdown
                      </span>
                      <div className="grid grid-cols-3 gap-2 text-center pt-1">
                        <div className="p-2 bg-white rounded-xl border border-blue-100">
                          <span className="text-[9px] text-slate-400 block font-medium">Rate / Sq.Ft</span>
                          <span className="font-mono font-bold text-slate-800">₹{resolved.pricePerSqFt}/sqft</span>
                        </div>
                        <div className="p-2 bg-white rounded-xl border border-blue-100">
                          <span className="text-[9px] text-slate-400 block font-medium">Offered Area</span>
                          <span className="font-mono font-bold text-slate-800">{resolved.offeredSqFt.toLocaleString()} sqft</span>
                        </div>
                        <div className="p-2 bg-blue-600 text-white rounded-xl shadow-xs">
                          <span className="text-[9px] text-blue-200 block font-medium">Total Value</span>
                          <span className="font-mono font-extrabold">{formatINRCompact(resolved.totalValue)}</span>
                        </div>
                      </div>
                      <div className="text-center text-[10px] text-blue-700 font-mono pt-1">
                        Exact Amount: {formatINR(resolved.totalValue)}
                      </div>
                    </div>

                    {/* Commission Card in Detail Modal */}
                    <div className={`p-4 rounded-2xl border space-y-2 ${
                      comm.isLease 
                        ? 'bg-emerald-50/80 border-emerald-300 text-emerald-950' 
                        : 'bg-purple-50/80 border-purple-300 text-purple-950'
                    }`}>
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2">
                          <Coins className="w-4 h-4 text-emerald-700" />
                          <span className="font-bold text-xs">
                            {comm.isLease ? 'Brokerage Fee (1 Month Rent)' : 'Sales Commission (2% Total Value)'}
                          </span>
                        </div>
                        <span className="font-mono font-black text-sm text-emerald-900">
                          {comm.formattedCommission}
                        </span>
                      </div>
                      <div className="text-[11px] text-slate-600 font-mono">
                        Rule: {comm.formula}
                      </div>
                    </div>

                    <div className="space-y-2">
                      <label className="font-bold text-slate-700 block">Advance Pipeline Stage</label>
                      <div className="grid grid-cols-3 gap-1.5">
                        {stages.map(st => (
                          <button
                            key={st}
                            onClick={() => handleStageChange(selectedDealForDetail, st)}
                            className={`p-2 rounded-xl text-[10px] font-bold border transition ${
                              selectedDealForDetail.stage === st 
                                ? 'bg-blue-600 text-white border-blue-600 shadow-sm' 
                                : 'bg-white hover:bg-slate-100 text-slate-700 border-slate-200'
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="flex justify-end pt-2">
                      <button
                        onClick={() => setSelectedDealForDetail(null)}
                        className="px-5 py-2 bg-slate-900 hover:bg-slate-800 text-white rounded-xl font-bold"
                      >
                        Done
                      </button>
                    </div>
                  </div>
                </>
              );
            })()}
          </div>
        </div>
      )}
    </div>
  );
};

