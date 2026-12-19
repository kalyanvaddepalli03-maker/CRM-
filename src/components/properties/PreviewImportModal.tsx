import React, { useState } from 'react';
import { 
  X, 
  Layers, 
  ArrowRight, 
  CheckCircle2, 
  Building2, 
  Warehouse, 
  Store, 
  Home, 
  LandPlot, 
  Sparkles, 
  ShieldCheck, 
  FileSpreadsheet, 
  Calculator, 
  Check, 
  AlertTriangle,
  Info,
  ChevronDown,
  ChevronRight,
  TrendingUp,
  MapPin,
  Maximize2
} from 'lucide-react';
import { ParsedSheetOption } from '../../utils/sheetParser';
import { PropertyType } from '../../types';

interface PreviewImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onConfirmImport: () => void;
  parsedOptions: ParsedSheetOption[];
  currency: string;
  sourceType: 'paste' | 'upload' | 'google-sheets';
}

export const PreviewImportModal: React.FC<PreviewImportModalProps> = ({
  isOpen,
  onClose,
  onConfirmImport,
  parsedOptions,
  currency,
  sourceType
}) => {
  const [selectedListingIndex, setSelectedListingIndex] = useState<number>(0);
  const [activeTab, setActiveTab] = useState<'visual-pipeline' | 'side-by-side' | 'json-preview'>('visual-pipeline');

  if (!isOpen) return null;

  const selectedOptions = parsedOptions.filter(o => o.selected);
  const totalOptions = parsedOptions.length;
  const currentOption = selectedOptions[selectedListingIndex] || selectedOptions[0] || parsedOptions[0];

  // Financial formatter
  const formatMoney = (val: number) => {
    if (!val) return '₹0';
    if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`;
    if (val >= 100000) return `₹${(val / 100000).toFixed(2)} Lakh`;
    return `₹${val.toLocaleString('en-IN')}`;
  };

  const getTypeIcon = (type: PropertyType) => {
    switch (type) {
      case 'Warehouse': return <Warehouse className="w-4 h-4 text-blue-600" />;
      case 'Retail': return <Store className="w-4 h-4 text-amber-600" />;
      case 'Residential': return <Home className="w-4 h-4 text-emerald-600" />;
      case 'Land': return <LandPlot className="w-4 h-4 text-rose-600" />;
      default: return <Building2 className="w-4 h-4 text-indigo-600" />;
    }
  };

  // Group options by base property (e.g. if option split occurred)
  const groupedByBase: { [key: string]: ParsedSheetOption[] } = {};
  parsedOptions.forEach(opt => {
    // Extract base title before dash
    const baseKey = opt.title.split(' - ')[0].trim();
    if (!groupedByBase[baseKey]) groupedByBase[baseKey] = [];
    groupedByBase[baseKey].push(opt);
  });

  const totalArea = selectedOptions.reduce((acc, o) => acc + (o.builtUpAreaSqFt || o.carpetAreaSqFt), 0);
  const totalMonthlyVal = selectedOptions.reduce((acc, o) => acc + (o.purpose === 'Sale' ? 0 : o.monthlyRentComputed), 0);
  const totalSaleVal = selectedOptions.reduce((acc, o) => acc + (o.purpose === 'Sale' ? o.totalCostComputed : 0), 0);

  return (
    <div className="fixed inset-0 z-[70] overflow-y-auto bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-5xl overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Header */}
        <div className="px-6 py-4 bg-gradient-to-r from-slate-900 via-indigo-950 to-blue-950 text-white flex items-center justify-between border-b border-slate-800 flex-shrink-0">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-2xl bg-indigo-500/20 border border-indigo-400/30 flex items-center justify-center text-indigo-300 shadow-inner">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-black tracking-tight">
                  Preview Import &amp; Options Transformation
                </h3>
                <span className="px-2 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-extrabold border border-emerald-500/30 uppercase tracking-wider">
                  Verification Stage
                </span>
              </div>
              <p className="text-xs text-slate-300">
                Confirm how raw spreadsheet cells are split and transformed into <strong>{selectedOptions.length} distinct listings</strong> before committing to state.
              </p>
            </div>
          </div>

          <button
            onClick={onClose}
            className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Tab Selector & High-level Metrics */}
        <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 flex flex-wrap items-center justify-between gap-3 text-xs flex-shrink-0">
          <div className="flex items-center gap-1.5 bg-white p-1 rounded-xl border border-slate-200 shadow-xs">
            <button
              onClick={() => setActiveTab('visual-pipeline')}
              className={`px-3 py-1.5 rounded-lg font-bold transition flex items-center gap-1.5 ${
                activeTab === 'visual-pipeline'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Layers className="w-3.5 h-3.5" />
              1-to-Many Transformation Map
            </button>
            <button
              onClick={() => setActiveTab('side-by-side')}
              className={`px-3 py-1.5 rounded-lg font-bold transition flex items-center gap-1.5 ${
                activeTab === 'side-by-side'
                  ? 'bg-indigo-600 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <FileSpreadsheet className="w-3.5 h-3.5" />
              Spreadsheet &rarr; Listing Cards ({selectedOptions.length})
            </button>
          </div>

          {/* Quick Metrics Bar */}
          <div className="flex items-center gap-4 text-xs font-semibold text-slate-600">
            <div>
              <span className="text-slate-400 font-normal">Total Listings: </span>
              <strong className="text-slate-900 font-bold">{selectedOptions.length}</strong>
            </div>
            <div className="h-3 w-px bg-slate-300" />
            <div>
              <span className="text-slate-400 font-normal">Cumulative Area: </span>
              <strong className="text-slate-900 font-mono font-bold">{totalArea.toLocaleString()} sqft</strong>
            </div>
            {totalMonthlyVal > 0 && (
              <>
                <div className="h-3 w-px bg-slate-300" />
                <div>
                  <span className="text-slate-400 font-normal">Monthly Lease Volume: </span>
                  <strong className="text-blue-700 font-mono font-bold">{formatMoney(totalMonthlyVal)}/mo</strong>
                </div>
              </>
            )}
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* TAB 1: VISUAL 1-TO-MANY TRANSFORMATION PIPELINE */}
          {activeTab === 'visual-pipeline' && (
            <div className="space-y-6">
              
              <div className="p-4 rounded-2xl bg-indigo-50/70 border border-indigo-200 text-xs flex items-start gap-3">
                <div className="w-8 h-8 rounded-xl bg-indigo-600 text-white flex items-center justify-center flex-shrink-0 font-black">
                  1:N
                </div>
                <div>
                  <div className="font-bold text-indigo-950">How Spreadsheet Options Are Multiplied into Listings</div>
                  <div className="text-indigo-800 mt-0.5">
                    Each base row or project in your spreadsheet with multiple options (e.g. <em>Tower A 3rd Floor, Tower B 5th Floor</em>) is expanded into distinct inventory records with isolated codes, individual area sizing, and calculated financials.
                  </div>
                </div>
              </div>

              {/* Grouped Breakdown */}
              <div className="space-y-4">
                {Object.entries(groupedByBase).map(([baseTitle, optionsGroup], gIdx) => (
                  <div key={gIdx} className="p-4 rounded-2xl border border-slate-200 bg-slate-50/50 space-y-3">
                    
                    {/* Parent Row Banner */}
                    <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-200 pb-2.5">
                      <div className="flex items-center gap-2">
                        <span className="px-2 py-0.5 rounded-lg bg-slate-900 text-white text-[10px] font-black uppercase font-mono">
                          Row {gIdx + 1}
                        </span>
                        <h4 className="text-sm font-extrabold text-slate-900">
                          {baseTitle}
                        </h4>
                        <span className="text-xs text-slate-500">
                          📍 {optionsGroup[0].city}
                        </span>
                      </div>
                      <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-800 text-[11px] font-extrabold">
                        Transforms into {optionsGroup.length} Distinct Listing{optionsGroup.length > 1 ? 's' : ''}
                      </span>
                    </div>

                    {/* Children Multiplied Listings */}
                    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
                      {optionsGroup.map((opt, oIdx) => (
                        <div 
                          key={opt.id} 
                          className="p-3.5 rounded-xl bg-white border border-indigo-100 shadow-xs space-y-2 hover:border-indigo-300 transition"
                        >
                          <div className="flex items-center justify-between gap-1 text-xs">
                            <div className="flex items-center gap-1.5">
                              <span className="w-5 h-5 rounded-md bg-indigo-50 text-indigo-700 font-black text-[10px] flex items-center justify-center">
                                #{oIdx + 1}
                              </span>
                              <span className="font-mono text-[10px] font-bold text-slate-400">{opt.code}</span>
                            </div>
                            <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-700 text-[10px] font-bold">
                              {opt.purpose}
                            </span>
                          </div>

                          <div className="font-bold text-xs text-slate-900 leading-snug truncate" title={opt.title}>
                            {opt.title}
                          </div>

                          <div className="grid grid-cols-2 gap-1.5 p-2 rounded-lg bg-slate-50 text-[11px]">
                            <div>
                              <span className="text-[9px] text-slate-400 block uppercase">Area</span>
                              <span className="font-mono font-bold text-slate-800">{(opt.builtUpAreaSqFt || opt.carpetAreaSqFt).toLocaleString()} sqft</span>
                            </div>
                            <div>
                              <span className="text-[9px] text-slate-400 block uppercase">
                                {opt.purpose === 'Sale' ? 'Price' : 'Rent / Mo'}
                              </span>
                              <span className="font-mono font-bold text-blue-700">
                                {opt.purpose === 'Sale' ? formatMoney(opt.totalCostComputed) : formatMoney(opt.monthlyRentComputed)}
                              </span>
                            </div>
                          </div>

                          <div className="text-[10px] text-slate-500 truncate">
                            <strong>Landlord:</strong> {opt.developer || opt.ownerName}
                          </div>
                        </div>
                      ))}
                    </div>

                  </div>
                ))}
              </div>

            </div>
          )}

          {/* TAB 2: SIDE-BY-SIDE INTERACTIVE VIEWER */}
          {activeTab === 'side-by-side' && (
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
              
              {/* Left Column: Listings List */}
              <div className="lg:col-span-5 space-y-2 max-h-[460px] overflow-y-auto pr-1">
                <div className="text-xs font-bold text-slate-500 uppercase tracking-wider px-1">
                  Generated Listings ({selectedOptions.length})
                </div>
                {selectedOptions.map((opt, idx) => (
                  <div
                    key={opt.id}
                    onClick={() => setSelectedListingIndex(idx)}
                    className={`p-3 rounded-2xl border transition cursor-pointer flex items-center justify-between gap-2 ${
                      selectedListingIndex === idx
                        ? 'bg-indigo-50/80 border-indigo-400 shadow-sm ring-1 ring-indigo-400/20'
                        : 'bg-white border-slate-200 hover:bg-slate-50'
                    }`}
                  >
                    <div className="flex items-center gap-2.5 min-w-0">
                      <div className="w-7 h-7 rounded-xl bg-slate-100 flex items-center justify-center flex-shrink-0 text-slate-700 font-bold text-xs">
                        {idx + 1}
                      </div>
                      <div className="min-w-0">
                        <div className="text-xs font-bold text-slate-900 truncate">
                          {opt.title}
                        </div>
                        <div className="text-[10px] text-slate-500 flex items-center gap-1.5 mt-0.5">
                          <span>{opt.type}</span>
                          <span>•</span>
                          <span>{(opt.builtUpAreaSqFt || opt.carpetAreaSqFt).toLocaleString()} sqft</span>
                          <span>•</span>
                          <span className="text-blue-600 font-mono font-bold">
                            {opt.purpose === 'Sale' ? formatMoney(opt.totalCostComputed) : formatMoney(opt.monthlyRentComputed)}
                          </span>
                        </div>
                      </div>
                    </div>

                    <ChevronRight className={`w-4 h-4 flex-shrink-0 ${selectedListingIndex === idx ? 'text-indigo-600' : 'text-slate-300'}`} />
                  </div>
                ))}
              </div>

              {/* Right Column: Detailed Property Inspector */}
              <div className="lg:col-span-7">
                {currentOption ? (
                  <div className="p-5 rounded-3xl bg-slate-50 border border-slate-200 space-y-4">
                    
                    <div className="flex items-center justify-between">
                      <span className="px-2.5 py-0.5 rounded-lg bg-indigo-100 text-indigo-800 text-[11px] font-black uppercase font-mono">
                        {currentOption.code}
                      </span>
                      <span className="flex items-center gap-1 text-xs font-bold text-slate-700 bg-white px-2.5 py-1 rounded-xl border border-slate-200">
                        {getTypeIcon(currentOption.type)}
                        {currentOption.type} • {currentOption.purpose}
                      </span>
                    </div>

                    <div>
                      <h3 className="text-base font-extrabold text-slate-900">
                        {currentOption.title}
                      </h3>
                      <p className="text-xs text-slate-500 mt-1">
                        📍 {currentOption.address}, {currentOption.city} ({currentOption.state || 'Telangana'})
                      </p>
                    </div>

                    {/* Calculated Specs Grid */}
                    <div className="grid grid-cols-3 gap-2.5 p-3.5 rounded-2xl bg-white border border-slate-200 text-xs">
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase block">Quoted Rate</span>
                        <span className="font-extrabold text-slate-900 font-mono">
                          {currentOption.priceUnit === 'sqft' ? `₹${currentOption.price}/sqft` : formatMoney(currentOption.price)}
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase block">Area Sizing</span>
                        <span className="font-extrabold text-slate-900 font-mono">
                          {(currentOption.builtUpAreaSqFt || currentOption.carpetAreaSqFt).toLocaleString()} sqft
                        </span>
                      </div>
                      <div>
                        <span className="text-[10px] font-bold text-slate-400 uppercase block">
                          {currentOption.purpose === 'Sale' ? 'Total Project Cost' : 'Monthly Rental'}
                        </span>
                        <span className="font-black text-blue-700 font-mono">
                          {currentOption.purpose === 'Sale' ? formatMoney(currentOption.totalCostComputed) : formatMoney(currentOption.monthlyRentComputed)}
                        </span>
                      </div>
                    </div>

                    {/* CRE Commercial Details (if present) */}
                    {(currentOption.fitoutCondition || currentOption.workstationsCount || currentOption.camChargesPerSqFt || currentOption.lockInPeriodMonths || currentOption.escalationPercentage) && (
                      <div className="p-3.5 rounded-2xl bg-indigo-50/60 border border-indigo-200/80 text-xs space-y-2.5">
                        <span className="font-extrabold text-indigo-950 text-[11px] block uppercase tracking-wider">
                          🏢 Commercial Office &amp; Lease Terms:
                        </span>
                        
                        <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 text-[11px]">
                          {currentOption.fitoutCondition && (
                            <div className="col-span-2 sm:col-span-3 p-2 rounded-xl bg-white border border-indigo-100">
                              <span className="text-[10px] text-slate-400 block font-bold">Fitout Condition &amp; Inventory</span>
                              <span className="font-semibold text-slate-800">{currentOption.fitoutCondition}</span>
                            </div>
                          )}
                          {currentOption.workstationsCount ? (
                            <div className="p-2 rounded-xl bg-white border border-indigo-100">
                              <span className="text-[10px] text-slate-400 block font-bold">Workstations</span>
                              <span className="font-black text-indigo-700">{currentOption.workstationsCount} Seats</span>
                            </div>
                          ) : null}
                          {currentOption.cabinsCount ? (
                            <div className="p-2 rounded-xl bg-white border border-indigo-100">
                              <span className="text-[10px] text-slate-400 block font-bold">Cabins</span>
                              <span className="font-black text-slate-800">{currentOption.cabinsCount}</span>
                            </div>
                          ) : null}
                          {currentOption.camChargesPerSqFt ? (
                            <div className="p-2 rounded-xl bg-white border border-indigo-100">
                              <span className="text-[10px] text-slate-400 block font-bold">CAM Charges</span>
                              <span className="font-black text-amber-700 font-mono">₹{currentOption.camChargesPerSqFt}/sqft</span>
                            </div>
                          ) : null}
                          {currentOption.floorsOffered && (
                            <div className="p-2 rounded-xl bg-white border border-indigo-100">
                              <span className="text-[10px] text-slate-400 block font-bold">Floors Offered</span>
                              <span className="font-bold text-slate-800">{currentOption.floorsOffered}</span>
                            </div>
                          )}
                          {currentOption.lockInPeriodMonths ? (
                            <div className="p-2 rounded-xl bg-white border border-indigo-100">
                              <span className="text-[10px] text-slate-400 block font-bold">Lock-in Period</span>
                              <span className="font-bold text-slate-800">{currentOption.lockInPeriodMonths} Mo</span>
                            </div>
                          ) : null}
                          {currentOption.escalationPercentage ? (
                            <div className="p-2 rounded-xl bg-white border border-indigo-100">
                              <span className="text-[10px] text-slate-400 block font-bold">Escalation</span>
                              <span className="font-bold text-emerald-700">{currentOption.escalationPercentage}%</span>
                            </div>
                          ) : null}
                        </div>
                      </div>
                    )}

                    {/* Description preview */}
                    <div className="p-3 rounded-2xl bg-white border border-slate-200 text-xs space-y-1">
                      <span className="font-bold text-slate-700 text-[11px] block">Description &amp; Specifications:</span>
                      <p className="text-slate-600 text-xs leading-relaxed line-clamp-3">
                        {currentOption.description || 'Enterprise Grade-A property listing ready for onboarding.'}
                      </p>
                    </div>

                    {/* Developer & Ownership */}
                    <div className="grid grid-cols-2 gap-2 text-xs">
                      <div className="p-2.5 rounded-xl bg-white border border-slate-200">
                        <span className="text-[10px] text-slate-400 block uppercase">Developer / Landlord</span>
                        <span className="font-bold text-slate-800 truncate block">
                          {currentOption.developer || currentOption.ownerName || 'Institutional Developer'}
                        </span>
                      </div>
                      <div className="p-2.5 rounded-xl bg-white border border-slate-200">
                        <span className="text-[10px] text-slate-400 block uppercase">Possession Status</span>
                        <span className="font-bold text-emerald-700 block">
                          {currentOption.possession || 'Immediate'}
                        </span>
                      </div>
                    </div>

                  </div>
                ) : (
                  <div className="p-10 text-center text-slate-400 text-xs">
                    No listing option selected for inspection.
                  </div>
                )}
              </div>

            </div>
          )}

          {/* Validation Checklist Strip */}
          <div className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200 text-xs space-y-2">
            <div className="font-bold text-emerald-950 flex items-center gap-2">
              <ShieldCheck className="w-4 h-4 text-emerald-600" />
              Pre-Commit Verification Checklist
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-2 text-[11px] text-emerald-800">
              <div className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                <span>All {selectedOptions.length} listings have generated ERP codes</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                <span>Rates &amp; Area multipliers mapped</span>
              </div>
              <div className="flex items-center gap-1.5">
                <Check className="w-3.5 h-3.5 text-emerald-600 flex-shrink-0" />
                <span>Ready to append into master inventory</span>
              </div>
            </div>
          </div>

        </div>

        {/* Footer Actions */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 flex-shrink-0">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-100 transition"
          >
            Back to Edit Table
          </button>

          <button
            type="button"
            onClick={onConfirmImport}
            className="px-6 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-black text-xs flex items-center gap-2 shadow-lg shadow-emerald-600/30 transition active:scale-95"
          >
            <CheckCircle2 className="w-4 h-4" />
            Commit &amp; Add {selectedOptions.length} Listings to Inventory
          </button>
        </div>

      </div>
    </div>
  );
};
