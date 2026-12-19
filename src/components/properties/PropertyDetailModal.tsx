import React, { useState } from 'react';
import { 
  X, 
  Building2, 
  MapPin, 
  Download, 
  FileText, 
  CalendarCheck, 
  User, 
  Phone, 
  CheckCircle2, 
  Warehouse, 
  Store, 
  LandPlot, 
  Home,
  Zap, 
  ShieldCheck, 
  Flame, 
  Truck, 
  Ruler, 
  Layers, 
  Sparkles, 
  ExternalLink,
  ChevronLeft,
  ChevronRight,
  Pencil,
  Trash2,
  AlertTriangle,
  TrendingUp,
  DollarSign,
  UserCheck
} from 'lucide-react';
import { BaseProperty, PropertyStatus } from '../../types';
import { calculatePropertyFinancials, formatINR, formatINRCompact } from '../../utils/propertyFinancials';

interface PropertyDetailModalProps {
  property: BaseProperty | null;
  onClose: () => void;
  onScheduleVisit: (property: BaseProperty) => void;
  onGenerateProposal: (property: BaseProperty) => void;
  currency: string;
  onUpdateStatus?: (propertyId: string, status: PropertyStatus) => void;
  onEditProperty?: (property: BaseProperty) => void;
  onDeleteProperty?: (propertyId: string) => void;
}

export const PropertyDetailModal: React.FC<PropertyDetailModalProps> = ({
  property,
  onClose,
  onScheduleVisit,
  onGenerateProposal,
  currency,
  onUpdateStatus,
  onEditProperty,
  onDeleteProperty
}) => {
  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [downloadNotice, setDownloadNotice] = useState<string | null>(null);

  if (!property) return null;

  const handleDownloadDoc = (doc: { name: string; size: string; type: string; url?: string }) => {
    try {
      const a = document.createElement('a');
      if (doc.url && /^(https?:|data:|blob:)/i.test(doc.url)) {
        a.href = doc.url;
        a.download = doc.name;
        a.rel = 'noopener noreferrer';
        document.body.appendChild(a);
        a.click();
        a.remove();
      } else {
        const blob = new Blob(
          [`Property: ${property.title} (${property.code})\nDocument: ${doc.name}\nType: ${doc.type}\nSize: ${doc.size}\n`],
          { type: 'text/plain;charset=utf-8' }
        );
        const objectUrl = URL.createObjectURL(blob);
        a.href = objectUrl;
        a.download = `${doc.name.replace(/[^a-zA-Z0-9._-]/g, '_')}.txt`;
        document.body.appendChild(a);
        a.click();
        a.remove();
        URL.revokeObjectURL(objectUrl);
      }
      setDownloadNotice(`Downloaded ${doc.name}`);
      setTimeout(() => setDownloadNotice(null), 3000);
    } catch {
      setDownloadNotice(`Unable to download ${doc.name}`);
      setTimeout(() => setDownloadNotice(null), 3000);
    }
  };

  const images = property.images && property.images.length > 0
    ? property.images
    : ['https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80'];
  const documents = property.documents || [];

  const formatPrice = (val: number, unit: string) => {
    const numericVal = Number(val) || 0;
    if (unit === 'sqft') return `₹${numericVal.toLocaleString('en-IN')}/sqft`;
    if (numericVal >= 10000000) return `₹${(numericVal / 10000000).toFixed(2)} Cr`;
    if (numericVal >= 100000) return `₹${(numericVal / 100000).toFixed(2)} Lakh`;
    return `₹${numericVal.toLocaleString('en-IN')}`;
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-200">
      
      <div className="bg-white w-full max-w-5xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col">
        
        {/* Header Bar */}
        <div className="p-5 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div className="flex items-center gap-3">
            <span className="px-2.5 py-1 rounded-md bg-blue-600 font-mono text-xs font-bold">
              {property.code}
            </span>
            <div>
              <span className="text-[10px] text-amber-400 font-bold uppercase tracking-wider block">
                {property.type} • {property.purpose}
              </span>
              <h2 className="text-base sm:text-lg font-bold text-white line-clamp-1">{property.title}</h2>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {onEditProperty && (
              <button 
                onClick={() => {
                  onClose();
                  onEditProperty(property);
                }}
                className="px-3.5 py-1.5 rounded-xl bg-amber-500 hover:bg-amber-400 text-slate-950 font-extrabold text-xs flex items-center gap-1.5 shadow-md transition active:scale-95"
              >
                <Pencil className="w-3.5 h-3.5" /> Edit Property
              </button>
            )}

            {onDeleteProperty && (
              <button 
                onClick={() => setShowDeleteConfirm(true)}
                className="px-3.5 py-1.5 rounded-xl bg-rose-600/90 hover:bg-rose-600 text-white font-extrabold text-xs flex items-center gap-1.5 shadow-md transition active:scale-95"
              >
                <Trash2 className="w-3.5 h-3.5" /> Delete
              </button>
            )}

            <button 
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Modal Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-8 space-y-6 custom-scrollbar">
          
          {/* Top Gallery & Quick Pricing Bar */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Image Gallery */}
            <div className="lg:col-span-2 space-y-3">
              <div className="relative h-64 sm:h-80 rounded-2xl overflow-hidden bg-slate-900 border border-slate-200">
                <img 
                  src={images[activeImageIdx] || images[0]} 
                  alt={property.title}
                  className="w-full h-full object-cover transition-all"
                />
                
                {images.length > 1 && (
                  <div className="absolute bottom-3 left-3 right-3 flex justify-center gap-2">
                    {images.map((_, idx) => (
                      <button
                        key={idx}
                        onClick={() => setActiveImageIdx(idx)}
                        className={`w-3 h-3 rounded-full transition ${activeImageIdx === idx ? 'bg-blue-600 scale-125' : 'bg-white/60'}`}
                      />
                    ))}
                  </div>
                )}
              </div>

              {/* Thumbnails */}
              {images.length > 1 && (
                <div className="flex gap-2">
                  {images.map((img, idx) => (
                    <button
                      key={idx}
                      onClick={() => setActiveImageIdx(idx)}
                      className={`w-20 h-14 rounded-xl overflow-hidden border-2 transition ${activeImageIdx === idx ? 'border-blue-600 ring-2 ring-blue-500/30' : 'border-slate-200 opacity-60'}`}
                    >
                      <img src={img} alt="thumb" className="w-full h-full object-cover" />
                    </button>
                  ))}
                </div>
              )}
            </div>

            {/* Price & Primary Call to Actions */}
            <div className="p-5 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col justify-between space-y-4">
              <div>
                <span className="text-xs font-bold text-slate-500 uppercase tracking-wider block mb-1">Asking Commercial Rate</span>
                <div className="text-3xl font-extrabold text-slate-900">
                  {formatPrice(property.price, property.priceUnit)}
                </div>
                <p className="text-xs text-slate-500 mt-1">
                  {property.type === 'Commercial' ? (
                    <>Super Built Up Offered: <span className="font-bold text-slate-800">{(property.superBuiltUpOfferedBuildingSqFt || property.commercialDetails?.superBuiltUpOfferedBuildingSqFt || property.superBuiltUpAreaSqFt || property.carpetAreaSqFt).toLocaleString()} sqft</span></>
                  ) : (
                    <>Carpet Area: <span className="font-bold text-slate-800">{property.carpetAreaSqFt.toLocaleString()} sqft</span></>
                  )}
                </p>

                <div className="mt-4 pt-4 border-t border-slate-200 space-y-2 text-xs">
                  <div className="flex justify-between">
                    <span className="text-slate-500">Developer:</span>
                    <span className="font-bold text-slate-900">{property.developer}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-slate-500">Owner:</span>
                    <span className="font-bold text-slate-900">{property.owner}</span>
                  </div>
                  {property.ownerContact && (
                    <div className="flex justify-between">
                      <span className="text-slate-500">Owner Phone:</span>
                      <span className="font-mono font-semibold text-blue-600">{property.ownerContact}</span>
                    </div>
                  )}
                  <div className="flex justify-between items-center pt-1 border-t border-slate-100">
                    <span className="text-slate-500 font-semibold">Listing Status:</span>
                    {onUpdateStatus ? (
                      <select
                        value={property.status}
                        onChange={(e) => onUpdateStatus(property.id, e.target.value as PropertyStatus)}
                        className="px-2.5 py-1 rounded-lg text-xs font-bold border border-slate-300 bg-white shadow-sm focus:ring-2 focus:ring-blue-500 focus:outline-none cursor-pointer"
                        id="property-modal-status-select"
                      >
                        <option value="Available">Available</option>
                        <option value="Reserved">Reserved</option>
                        <option value="Negotiation">Negotiation</option>
                        <option value="Sold">Sold</option>
                        <option value="Leased">Leased</option>
                        <option value="Sold Out">Sold Out</option>
                        <option value="Leased Out">Leased Out</option>
                      </select>
                    ) : (
                      <span className={`px-2.5 py-1 rounded-lg text-xs font-bold ${
                        property.status === 'Available' ? 'bg-emerald-100 text-emerald-800' :
                        property.status === 'Sold' || property.status === 'Sold Out' ? 'bg-rose-100 text-rose-800' :
                        property.status === 'Leased' || property.status === 'Leased Out' ? 'bg-blue-100 text-blue-800' :
                        property.status === 'Negotiation' ? 'bg-amber-100 text-amber-800' :
                        'bg-purple-100 text-purple-800'
                      }`}>
                        {property.status}
                      </span>
                    )}
                  </div>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="space-y-2.5 pt-2">
                <button
                  onClick={() => { onClose(); onGenerateProposal(property); }}
                  className="w-full py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md transition"
                >
                  <FileText className="w-4 h-4" />
                  Generate Lease Proposal
                </button>

                <button
                  onClick={() => { onClose(); onScheduleVisit(property); }}
                  className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-2 transition"
                >
                  <CalendarCheck className="w-4 h-4 text-indigo-400" />
                  Schedule Site Visit
                </button>
              </div>
            </div>

          </div>

          {/* Description & Remarks */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm space-y-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Sparkles className="w-4 h-4 text-amber-500" />
              Executive Overview & Pitch
            </h3>
            <p className="text-xs text-slate-600 leading-relaxed">{property.description}</p>
            {property.remarks && (
              <div className="p-3 rounded-xl bg-amber-50 border border-amber-200/60 text-amber-900 text-xs">
                <span className="font-bold">Broker Notes: </span>
                {property.remarks}
              </div>
            )}
          </div>

          {/* FINANCIAL & COMMERCIAL TERMS BREAKDOWN (TOTAL RENT / MO, ANNUAL RENT, MAINTENANCE SEPARATE) */}
          {(() => {
            const financials = calculatePropertyFinancials(property);
            return (
              <div className="p-5 rounded-2xl bg-gradient-to-br from-slate-900 via-slate-900 to-blue-950 border border-slate-800 text-white space-y-4 shadow-xl">
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
                  <div className="flex items-center gap-2">
                    <div className="p-2 rounded-xl bg-blue-500/20 text-blue-400 border border-blue-400/30">
                      <DollarSign className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-white">Commercial Financials &amp; Outflow Breakdown</h3>
                      <p className="text-[11px] text-slate-400">Total rent per month, annual rent, and separately itemized maintenance charges</p>
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full bg-emerald-500/20 text-emerald-300 font-extrabold text-[10px] border border-emerald-500/30 font-mono">
                    {financials.isLease ? 'Commercial Lease Outflow' : 'Capital Sale'}
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3 text-xs">
                  {/* Total Rent Per Month */}
                  <div className="p-3.5 bg-slate-800/90 rounded-xl border border-slate-700/80 space-y-1">
                    <span className="text-[10px] font-bold text-blue-400 uppercase tracking-wider block">Total Rent / Month</span>
                    <div className="text-lg font-black text-white font-mono">{financials.formattedMonthlyRent}</div>
                    <div className="text-[10px] text-slate-400 flex justify-between">
                      <span>Base Rate:</span>
                      <span className="font-mono text-slate-300 font-bold">₹{financials.ratePerSqFt}/sqft/mo</span>
                    </div>
                  </div>

                  {/* Total Annual Rent */}
                  <div className="p-3.5 bg-slate-800/90 rounded-xl border border-slate-700/80 space-y-1">
                    <span className="text-[10px] font-bold text-emerald-400 uppercase tracking-wider block">Total Annual Rent</span>
                    <div className="text-lg font-black text-emerald-300 font-mono">{financials.formattedAnnualRent}</div>
                    <div className="text-[10px] text-slate-400 flex justify-between">
                      <span>Calculated As:</span>
                      <span className="font-mono text-slate-300 font-bold">12 Months Base</span>
                    </div>
                  </div>

                  {/* Maintenance Charges (Shown Separately) */}
                  <div className="p-3.5 bg-amber-950/40 rounded-xl border border-amber-500/40 space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="text-[10px] font-bold text-amber-400 uppercase tracking-wider block">Maintenance (Separate)</span>
                      <span className="text-[9px] bg-amber-400/20 text-amber-300 px-1.5 py-0.5 rounded font-bold">Itemized</span>
                    </div>
                    <div className="text-lg font-black text-amber-300 font-mono">
                      {financials.hasMaintenance ? financials.formattedMonthlyMaintenance : '₹0 / mo'}
                    </div>
                    <div className="text-[10px] text-amber-200/70 flex justify-between">
                      <span>Annual CAM:</span>
                      <span className="font-mono text-amber-300 font-bold">{financials.formattedAnnualMaintenance}/yr</span>
                    </div>
                    <div className="text-[9px] text-amber-400/80 font-mono pt-0.5">
                      Rate: ₹{financials.maintenancePerSqFt}/sqft/mo
                    </div>
                  </div>

                  {/* Gross Monthly Outflow */}
                  <div className="p-3.5 bg-blue-900/40 rounded-xl border border-blue-500/40 space-y-1">
                    <span className="text-[10px] font-bold text-blue-300 uppercase tracking-wider block">Gross Total Monthly</span>
                    <div className="text-lg font-black text-blue-200 font-mono">{financials.formattedTotalMonthlyOutflow}</div>
                    <div className="text-[10px] text-slate-400 flex justify-between">
                      <span>Gross Annual:</span>
                      <span className="font-mono text-blue-200 font-bold">{financials.formattedTotalAnnualOutflow}</span>
                    </div>
                    <div className="text-[9px] text-blue-300/80">Rent + Maintenance</div>
                  </div>
                </div>

                <div className="flex flex-wrap items-center justify-between text-[11px] text-slate-400 pt-2 border-t border-slate-800">
                  <div className="flex items-center gap-2">
                    <span className="text-slate-500">Effective Area:</span>
                    <span className="font-bold text-white font-mono">{financials.areaSqFt.toLocaleString()} sqft</span>
                    <span className="text-slate-500">({financials.areaLabel})</span>
                  </div>
                  <div className="text-slate-400">
                    * Maintenance charges are billed separately per building association rules.
                  </div>
                </div>
              </div>
            );
          })()}

          {/* DYNAMIC CATEGORY-SPECIFIC SPECIFICATIONS SHEET */}
          
          {/* COMMERCIAL SPEC SHEET */}
          {property.type === 'Commercial' && (
            <div className="p-5 rounded-2xl bg-sky-50/60 border border-sky-200 space-y-4">
              <div className="flex items-center justify-between border-b border-sky-200/80 pb-2">
                <div className="flex items-center gap-2">
                  <Building2 className="w-5 h-5 text-sky-600" />
                  <h3 className="text-sm font-bold text-slate-900">Commercial Building & Space Specifications</h3>
                </div>
                <span className="text-[10px] font-bold text-blue-700 bg-blue-100/80 px-2.5 py-0.5 rounded-md border border-blue-200">
                  Property Specs Commercial
                </span>
              </div>

              {/* Core 5 Commercial Specs Highlight Box */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 p-3.5 bg-white rounded-xl border border-sky-200/80 shadow-sm text-xs">
                <div>
                  <span className="text-slate-500 block text-[11px] font-medium">Super Built Up (sft) of Offered Building</span>
                  <span className="font-extrabold text-blue-900 text-sm">
                    {(property.superBuiltUpOfferedBuildingSqFt || property.commercialDetails?.superBuiltUpOfferedBuildingSqFt || property.superBuiltUpAreaSqFt || property.carpetAreaSqFt)?.toLocaleString()} sqft
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[11px] font-medium">Floor Plate Size (Sq. ft.)</span>
                  <span className="font-extrabold text-blue-900 text-sm">
                    {(property.floorPlateSizeSqFt || property.commercialDetails?.floorPlateSizeSqFt || property.carpetAreaSqFt)?.toLocaleString()} sqft
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[11px] font-medium">No. of Basements & Floors</span>
                  <span className="font-bold text-slate-900">
                    {property.basementsAndFloors || property.commercialDetails?.basementsAndFloors || `${property.commercialDetails?.totalFloors ? property.commercialDetails.totalFloors + ' Floors' : 'Standard Building'}`}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[11px] font-medium">Floors Offered</span>
                  <span className="font-bold text-slate-900">
                    {property.floorsOffered || property.commercialDetails?.floorsOffered || `Floor ${property.commercialDetails?.floor || 'N/A'}`}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[11px] font-medium">Date of Availability</span>
                  <span className="font-bold text-emerald-700">
                    {property.dateOfAvailability || property.commercialDetails?.dateOfAvailability || property.availability || 'Immediate'}
                  </span>
                </div>
              </div>

              {property.commercialDetails && (
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs pt-1">
                  <div>
                    <span className="text-slate-500 block text-[11px]">Premises Type</span>
                    <span className="font-extrabold text-blue-700 bg-blue-100/80 px-2 py-0.5 rounded border border-blue-200 inline-block mt-0.5">
                      {property.commercialDetails.premisesType || 'Fully Furnished / Plug and Play'}
                    </span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[11px]">Office Grade</span>
                    <span className="font-extrabold text-sky-900">{property.commercialDetails.officeGrade}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[11px]">Workstations</span>
                    <span className="font-bold text-slate-900">{property.commercialDetails.workstations} Desks</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[11px]">Cabins & Meeting Rooms</span>
                    <span className="font-bold text-slate-900">{property.commercialDetails.cabins} Cabins / {property.commercialDetails.meetingRooms} Meeting</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[11px]">Power Backup</span>
                    <span className="font-bold text-slate-900">{property.commercialDetails.powerBackup}</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[11px]">Parking Slots</span>
                    <span className="font-bold text-slate-900">{property.commercialDetails.parkingSpots} Bay Slots</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[11px]">Maintenance Charges</span>
                    <span className="font-bold text-slate-900">INR {property.maintenancePerSqFt || property.commercialDetails.maintenancePerSqFt || 15} / Sq. ft. / Month</span>
                  </div>
                  <div>
                    <span className="text-slate-500 block text-[11px]">Car Parking Charges</span>
                    <span className="font-bold text-slate-900">
                      INR {(property.carParkingCharges || property.commercialDetails.carParkingCharges || 3500).toLocaleString()}{property.purpose === 'Sale' ? '' : ' / Slot / Month'}
                    </span>
                  </div>
                  {property.purpose !== 'Sale' && (
                    <div>
                      <span className="text-slate-500 block text-[11px]">Rent Escalation</span>
                      <span className="font-bold text-slate-900">{property.rentEscalation || property.commercialDetails.rentEscalation || '15% Every 3 Years'}</span>
                    </div>
                  )}
                  {property.purpose !== 'Sale' && (
                    <div>
                      <span className="text-slate-500 block text-[11px]">Security Deposit</span>
                      <span className="font-bold text-slate-900">{property.interestFreeSecurityDepositMonths || property.commercialDetails.interestFreeSecurityDepositMonths || 6} Months Rent</span>
                    </div>
                  )}
                  {property.purpose !== 'Sale' && (
                    <div>
                      <span className="text-slate-500 block text-[11px]">Lease Term & Lock-in</span>
                      <span className="font-bold text-slate-900">
                        {property.leaseTermYears || Math.round(property.commercialDetails.leasePeriodMonths / 12) || 5} Yrs Lease / {property.lockInYears || Math.round(property.commercialDetails.lockInMonths / 12) || 3} Yrs Lock-in
                      </span>
                    </div>
                  )}
                </div>
              )}
            </div>
          )}

          {/* WAREHOUSE SPEC SHEET */}
          {property.type === 'Warehouse' && property.warehouseDetails && (
            <div className="p-5 rounded-2xl bg-amber-50/70 border border-amber-200 space-y-4">
              <div className="flex items-center justify-between border-b border-amber-200 pb-2">
                <div className="flex items-center gap-2">
                  <Warehouse className="w-5 h-5 text-amber-700" />
                  <h3 className="text-sm font-bold text-slate-900">🏭 Warehouse Specifications & Details</h3>
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-[10px] font-extrabold bg-amber-200 text-amber-900 px-2.5 py-0.5 rounded-full uppercase">
                    {property.warehouseDetails.warehouseGrade || 'Grade A'}
                  </span>
                  <span className="text-[10px] font-bold bg-slate-900 text-white px-2.5 py-0.5 rounded-full">
                    {property.warehouseDetails.warehouseStatus || 'Ready to Occupy'}
                  </span>
                </div>
              </div>

              {/* Top Key Metrics */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-white p-3.5 rounded-xl border border-amber-200/80 text-xs">
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold block">Proposed / Total Area</span>
                  <span className="font-extrabold text-slate-900 text-sm">
                    {(property.warehouseDetails.totalAreaSqFt || property.carpetAreaSqFt || 0).toLocaleString()} sqft
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold block">Clear Height</span>
                  <span className="font-extrabold text-amber-900 text-sm">
                    {property.warehouseDetails.clearHeightFt || 36} Ft
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold block">Dock Doors</span>
                  <span className="font-extrabold text-slate-900 text-sm">
                    {property.warehouseDetails.dockOpenings || property.warehouseDetails.dockDoors || 10} Doors
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 text-[10px] uppercase font-bold block">Power Capacity</span>
                  <span className="font-extrabold text-emerald-800 text-sm">
                    {property.warehouseDetails.powerCapacityKVA || 1000} KVA
                  </span>
                </div>
              </div>

              {/* Technical Specifications Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <div className="bg-white p-3 rounded-xl border border-amber-100 space-y-1">
                  <span className="text-slate-500 block text-[11px] font-bold">1. Warehouse Dimensions & Area</span>
                  <p className="font-extrabold text-slate-900">
                    {property.warehouseDetails.dimensionsFt || (property.warehouseDetails.lengthFt ? `${property.warehouseDetails.lengthFt} x ${property.warehouseDetails.widthFt} Ft` : '250 x 300 Ft')}
                  </p>
                  <p className="text-[11px] text-slate-500">Offered Floors: {property.warehouseDetails.offeredFloors || 'Ground Floor'}</p>
                </div>

                <div className="bg-white p-3 rounded-xl border border-amber-100 space-y-1">
                  <span className="text-slate-500 block text-[11px] font-bold">2. Flooring & Load Capacity</span>
                  <p className="font-extrabold text-slate-900">
                    {property.warehouseDetails.floorTypeAndLoad || `${property.warehouseDetails.fm2Fm3Flooring || 'FM2 Laser Screed'} (${property.warehouseDetails.floorLoadCapacityTonPerSqM || property.warehouseDetails.floorCapacityTonsPerSqM || 8} Ton/Sqm)`}
                  </p>
                  <p className="text-[11px] text-slate-500">Floor Type: {property.warehouseDetails.floorType || 'Industrial Grade Concrete'}</p>
                </div>

                <div className="bg-white p-3 rounded-xl border border-amber-100 space-y-1">
                  <span className="text-slate-500 block text-[11px] font-bold">3. Dock & Loading Bays</span>
                  <p className="font-extrabold text-slate-900">
                    {property.warehouseDetails.dockOpeningsAndHeight || `${property.warehouseDetails.dockOpenings || property.warehouseDetails.dockDoors || 10} Docks (${property.warehouseDetails.dockHeightFt || 4} Ft Height)`}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Dock Levelers: {property.warehouseDetails.dockLevelersCount || property.warehouseDetails.dockLevelers || 6} | Type: {property.warehouseDetails.dockType || 'Hydraulic'}
                  </p>
                </div>

                <div className="bg-white p-3 rounded-xl border border-amber-100 space-y-1">
                  <span className="text-slate-500 block text-[11px] font-bold">4. Apron Road & Logistics</span>
                  <p className="font-extrabold text-slate-900">
                    {property.warehouseDetails.apronRoad || `${property.warehouseDetails.apronRoadWidthFt || 60} Ft Concrete Apron Road`}
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Turning Radius: {property.warehouseDetails.truckTurningRadiusFt || property.warehouseDetails.turningRadiusFt || 90} Ft | Truck Parking: {property.warehouseDetails.truckParkingSlots || 20} Slots
                  </p>
                </div>

                <div className="bg-white p-3 rounded-xl border border-amber-100 space-y-1">
                  <span className="text-slate-500 block text-[11px] font-bold">5. Power & Transformer</span>
                  <p className="font-extrabold text-slate-900">
                    {property.warehouseDetails.powerAndBackup || `${property.warehouseDetails.powerCapacityKVA || 1000} KVA Transformer with ${property.warehouseDetails.dgBackup || '100% DG Backup'}`}
                  </p>
                  <p className="text-[11px] text-slate-500">Transformer: {property.warehouseDetails.transformerCapacity || 'Dedicated Substation'}</p>
                </div>

                <div className="bg-white p-3 rounded-xl border border-amber-100 space-y-1">
                  <span className="text-slate-500 block text-[11px] font-bold">6. Fire Safety Infrastructure</span>
                  <p className="font-extrabold text-emerald-700">
                    {property.warehouseDetails.fireInfraAndNOC || 'ESFR Sprinklers, Hydrant Network, Fire NOC Approved'}
                  </p>
                  <div className="flex gap-2 text-[10px] font-bold pt-0.5">
                    <span className={property.warehouseDetails.fireHydrantSystem ? 'text-emerald-700' : 'text-slate-400'}>✓ Hydrants</span>
                    <span className={property.warehouseDetails.fireSprinklers || property.warehouseDetails.sprinklersInstalled ? 'text-emerald-700' : 'text-slate-400'}>✓ Sprinklers</span>
                    <span className={property.warehouseDetails.fireNocApproved ? 'text-emerald-700' : 'text-slate-400'}>✓ Fire NOC</span>
                  </div>
                </div>

                <div className="bg-white p-3 rounded-xl border border-amber-100 space-y-1">
                  <span className="text-slate-500 block text-[11px] font-bold">7. Onsite Amenities & Ancillary</span>
                  <p className="font-bold text-slate-800">
                    Office: {property.warehouseDetails.officeAreaSqFt || 5000} sqft | Mezzanine: {property.warehouseDetails.mezzanineAreaSqFt || 0} sqft
                  </p>
                  <p className="text-[11px] text-slate-500">
                    Labour Quarters: {property.warehouseDetails.labourQuarters ? 'Yes (Onsite)' : 'No'} | Driver Rest Area: {property.warehouseDetails.driverRestArea ? 'Yes' : 'No'}
                  </p>
                </div>

                <div className="bg-white p-3 rounded-xl border border-amber-100 space-y-1">
                  <span className="text-slate-500 block text-[11px] font-bold">8. Land Area & Clearances</span>
                  <p className="font-extrabold text-slate-900">
                    Land Area: {property.warehouseDetails.landAreaAcres || 5} Acres
                  </p>
                  <p className="text-[11px] text-slate-500">
                    {property.warehouseDetails.landConversionAndApprovals || 'Industrial Zone, PCB & CLU Converted'}
                  </p>
                </div>
              </div>

              {/* Commercial Terms Box */}
              {(property.warehouseDetails.expectedRentPerSqFt || property.warehouseDetails.securityDepositMonths || property.warehouseDetails.lockInPeriodYears) && (
                <div className="bg-amber-100/60 p-3.5 rounded-xl border border-amber-200 text-xs space-y-2">
                  <span className="font-bold text-amber-900 text-xs block uppercase">Commercial Terms & Lease Conditions</span>
                  <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                    <div>
                      <span className="text-slate-500 block text-[10px]">Expected Rent</span>
                      <span className="font-extrabold text-emerald-800">₹{property.warehouseDetails.expectedRentPerSqFt || 25} / Sq.ft</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">Security Deposit</span>
                      <span className="font-bold text-slate-900">{property.warehouseDetails.securityDepositMonths || 6} Months</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">Lock-in / Lease Period</span>
                      <span className="font-bold text-slate-900">{property.warehouseDetails.lockInPeriodYears || 3} Yrs Lock-in / {property.warehouseDetails.leasePeriodYears || 9} Yrs Lease</span>
                    </div>
                    <div>
                      <span className="text-slate-500 block text-[10px]">Rent Escalation</span>
                      <span className="font-bold text-slate-900">{property.warehouseDetails.rentEscalationPercent || 15}% Escalation</span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          )}

          {/* RETAIL SPEC SHEET */}
          {property.type === 'Retail' && property.retailDetails && (
            <div className="p-5 rounded-2xl bg-emerald-50/60 border border-emerald-200 space-y-4">
              <div className="flex items-center gap-2 border-b border-emerald-200/80 pb-2">
                <Store className="w-5 h-5 text-emerald-600" />
                <h3 className="text-sm font-bold text-slate-900">Retail & Mall Anchor Specifications</h3>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                <div>
                  <span className="text-slate-500 block text-[11px]">Shop Number & Mall</span>
                  <span className="font-bold text-slate-900">{property.retailDetails.shopNumber} ({property.retailDetails.mallOrComplexName})</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[11px]">Frontage & Visibility</span>
                  <span className="font-extrabold text-emerald-900">{property.retailDetails.frontageFt} ft Frontage ({property.retailDetails.visibilityRating})</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[11px]">Expected Daily Footfall</span>
                  <span className="font-bold text-slate-900">{property.retailDetails.expectedFootfallDaily.toLocaleString()} Shoppers</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[11px]">CAM Charges</span>
                  <span className="font-bold text-slate-900">${property.retailDetails.camChargesPerSqFt}/sqft</span>
                </div>
              </div>
            </div>
          )}

          {/* LAND SPEC SHEET */}
          {property.type === 'Land' && (
            <div className="p-5 rounded-2xl bg-green-50/70 border border-green-200/90 space-y-4 shadow-sm text-xs">
              <div className="flex flex-wrap items-center justify-between border-b border-green-200/90 pb-3 gap-2">
                <div className="flex items-center gap-2.5">
                  <div className="p-2 bg-green-600 text-white rounded-xl shadow-sm">
                    <LandPlot className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="text-sm font-extrabold text-slate-900">
                      {property.landDetails?.landType || 'Land'} Technical & Legal Specifications
                    </h3>
                    <p className="text-[11px] text-slate-500 font-medium">
                      Survey Number: <span className="font-mono font-bold text-slate-800">{property.landDetails?.surveyNumber || '102/3B'}</span> | Mandal: {property.landDetails?.mandal || property.city}
                    </p>
                  </div>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-extrabold text-green-900 bg-green-200/80 px-2.5 py-1 rounded-xl border border-green-300">
                    Carpet: {property.carpetAreaSqFt ? property.carpetAreaSqFt.toLocaleString() : 'N/A'} SqFt
                  </span>
                  <span className="text-xs font-bold text-blue-800 bg-blue-100 px-2.5 py-1 rounded-xl border border-blue-200">
                    Super Built-Up: {property.superBuiltUpAreaSqFt ? property.superBuiltUpAreaSqFt.toLocaleString() : 'N/A'} SqFt
                  </span>
                  <span className="text-xs font-bold text-slate-800 bg-slate-200 px-2.5 py-1 rounded-xl border border-slate-300">
                    Built-Up: {property.builtUpAreaSqFt ? property.builtUpAreaSqFt.toLocaleString() : 'N/A'} SqFt
                  </span>
                </div>
              </div>

              {/* Core Extent & Pricing Highlights Box */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 p-3.5 bg-white rounded-xl border border-green-200/90 shadow-sm text-xs">
                <div>
                  <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider">Proposed Acres</span>
                  <span className="font-black text-green-950 text-base">
                    {property.landDetails?.proposedAcres ? `${property.landDetails.proposedAcres} Acres` : 'N/A'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider">Available Acres</span>
                  <span className="font-extrabold text-emerald-700 text-sm">
                    {property.landDetails?.availableAcres ? `${property.landDetails.availableAcres} Acres` : (property.landDetails?.totalArea ? `${property.landDetails.totalArea} Acres` : 'N/A')}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider">Land Zone</span>
                  <span className="font-extrabold text-green-900 text-sm">
                    {property.landDetails?.zone || property.landDetails?.currentZoning || 'N/A'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-400 block text-[10px] font-bold uppercase tracking-wider">Carpet Area</span>
                  <span className="font-extrabold text-slate-900 text-sm">
                    {property.carpetAreaSqFt ? property.carpetAreaSqFt.toLocaleString() + ' SqFt' : 'N/A'}
                  </span>
                </div>
              </div>

              {/* Section A: Measurements & Survey */}
              <div className="space-y-2">
                <h4 className="font-bold text-green-950 text-xs uppercase tracking-wider flex items-center gap-1.5 border-b border-green-200/60 pb-1">
                  <LandPlot className="w-3.5 h-3.5 text-green-600" /> Area & Space Measurements
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5 text-xs">
                  <div className="bg-white p-2.5 rounded-xl border border-green-100">
                    <span className="text-slate-500 block text-[10px]">Carpet Area</span>
                    <span className="font-bold text-green-950">{property.carpetAreaSqFt ? property.carpetAreaSqFt.toLocaleString() : 'N/A'} SqFt</span>
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-green-100">
                    <span className="text-slate-500 block text-[10px]">Super Built-Up</span>
                    <span className="font-bold text-blue-950">{property.superBuiltUpAreaSqFt ? property.superBuiltUpAreaSqFt.toLocaleString() : 'N/A'} SqFt</span>
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-green-100">
                    <span className="text-slate-500 block text-[10px]">Built-Up Area</span>
                    <span className="font-bold text-slate-900">{property.builtUpAreaSqFt ? property.builtUpAreaSqFt.toLocaleString() : 'N/A'} SqFt</span>
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-green-100">
                    <span className="text-slate-500 block text-[11px]">Dimensions</span>
                    <span className="font-bold text-slate-900">{property.landDetails?.dimensionsFt || '200 x 400 Ft'}</span>
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-green-100">
                    <span className="text-slate-500 block text-[11px]">Frontage Width</span>
                    <span className="font-bold text-slate-900">{property.landDetails?.frontageFt || 200} Ft</span>
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-green-100">
                    <span className="text-slate-500 block text-[11px]">Corner Plot & Frontages</span>
                    <span className="font-bold text-amber-900">{property.landDetails?.cornerPlot ? `Corner Plot (${property.landDetails.roadFrontagesCount || 2} Frontages)` : 'Standard Plot'}</span>
                  </div>
                </div>
              </div>

              {/* Section B: Legal Details & Governance Clearances */}
              <div className="space-y-2">
                <h4 className="font-bold text-green-950 text-xs uppercase tracking-wider flex items-center gap-1.5 border-b border-green-200/60 pb-1">
                  <FileText className="w-3.5 h-3.5 text-green-600" /> Legal Details & Governance Status
                </h4>
                <div className="flex flex-wrap gap-1.5 text-xs">
                  {property.landDetails?.titleClear && <span className="bg-emerald-100 text-emerald-900 border border-emerald-300 font-extrabold px-2.5 py-1 rounded-lg">✓ Title Clear</span>}
                  {property.landDetails?.patta && <span className="bg-emerald-100 text-emerald-900 border border-emerald-300 font-extrabold px-2.5 py-1 rounded-lg">✓ Patta</span>}
                  {property.landDetails?.khata && <span className="bg-emerald-100 text-emerald-900 border border-emerald-300 font-extrabold px-2.5 py-1 rounded-lg">✓ Khata</span>}
                  {property.landDetails?.ror && <span className="bg-emerald-100 text-emerald-900 border border-emerald-300 font-extrabold px-2.5 py-1 rounded-lg">✓ ROR</span>}
                  {property.landDetails?.mutation && <span className="bg-emerald-100 text-emerald-900 border border-emerald-300 font-extrabold px-2.5 py-1 rounded-lg">✓ Mutation</span>}
                  {property.landDetails?.saleDeed && <span className="bg-emerald-100 text-emerald-900 border border-emerald-300 font-extrabold px-2.5 py-1 rounded-lg">✓ Sale Deed</span>}
                  {property.landDetails?.motherDeed && <span className="bg-emerald-100 text-emerald-900 border border-emerald-300 font-extrabold px-2.5 py-1 rounded-lg">✓ Mother Deed</span>}
                  {property.landDetails?.linkDocuments && <span className="bg-emerald-100 text-emerald-900 border border-emerald-300 font-extrabold px-2.5 py-1 rounded-lg">✓ Link Documents</span>}
                  {property.landDetails?.taxPaid && <span className="bg-emerald-100 text-emerald-900 border border-emerald-300 font-extrabold px-2.5 py-1 rounded-lg">✓ Tax Paid</span>}
                  {property.landDetails?.encumbranceCertificate && <span className="bg-emerald-100 text-emerald-900 border border-emerald-300 font-extrabold px-2.5 py-1 rounded-lg">✓ Encumbrance Certificate</span>}
                  {property.landDetails?.litigation && <span className="bg-rose-100 text-rose-900 border border-rose-300 font-extrabold px-2.5 py-1 rounded-lg">⚠️ Litigation Pending</span>}
                  {property.landDetails?.courtCase && <span className="bg-rose-100 text-rose-900 border border-rose-300 font-extrabold px-2.5 py-1 rounded-lg">⚠️ Court Case Active</span>}
                  {property.landDetails?.dtcpApproval && <span className="bg-teal-100 text-teal-900 border border-teal-300 font-extrabold px-2.5 py-1 rounded-lg">★ DTCP Approval</span>}
                  {property.landDetails?.hmdaApproval && <span className="bg-teal-100 text-teal-900 border border-teal-300 font-extrabold px-2.5 py-1 rounded-lg">★ HMDA Approval</span>}
                  {property.landDetails?.reraApproval && <span className="bg-blue-100 text-blue-900 border border-blue-300 font-extrabold px-2.5 py-1 rounded-lg">★ RERA Approval</span>}
                  {property.landDetails?.municipalityApproval && <span className="bg-teal-100 text-teal-900 border border-teal-300 font-extrabold px-2.5 py-1 rounded-lg">✓ Municipality Approval</span>}
                  {property.landDetails?.gramPanchayatApproval && <span className="bg-teal-100 text-teal-900 border border-teal-300 font-extrabold px-2.5 py-1 rounded-lg">✓ Gram Panchayat Approval</span>}
                  {property.landDetails?.environmentalClearance && <span className="bg-green-100 text-green-900 border border-green-300 font-extrabold px-2.5 py-1 rounded-lg">✓ Environmental Clearance</span>}
                  {property.landDetails?.fireNoc && <span className="bg-green-100 text-green-900 border border-green-300 font-extrabold px-2.5 py-1 rounded-lg">✓ Fire NOC</span>}
                  {property.landDetails?.landConversion && <span className="bg-green-100 text-green-900 border border-green-300 font-extrabold px-2.5 py-1 rounded-lg">✓ Land Conversion</span>}
                  {property.landDetails?.nalaConversion && <span className="bg-green-100 text-green-900 border border-green-300 font-extrabold px-2.5 py-1 rounded-lg">✓ NALA Conversion</span>}
                </div>
              </div>

              {/* Section C: Development Potential */}
              <div className="space-y-2">
                <h4 className="font-bold text-green-950 text-xs uppercase tracking-wider flex items-center gap-1.5 border-b border-green-200/60 pb-1">
                  <TrendingUp className="w-3.5 h-3.5 text-blue-600" /> Development Potential
                </h4>
                {property.landDetails?.developmentPotentialTypes && property.landDetails.developmentPotentialTypes.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 pb-1">
                    {property.landDetails.developmentPotentialTypes.map((cat) => (
                      <span key={cat} className="bg-blue-100 text-blue-950 font-bold px-2 py-0.5 rounded text-[10px] border border-blue-200">
                        • {cat}
                      </span>
                    ))}
                  </div>
                )}
                <div className="grid grid-cols-2 gap-2.5 text-xs">
                  <div className="bg-white p-2.5 rounded-xl border border-green-100">
                    <span className="text-slate-500 block text-[10px]">FSI / FAR</span>
                    <span className="font-bold text-slate-900">{property.landDetails?.fsiRatio || property.landDetails?.far ? `${property.landDetails.fsiRatio || property.landDetails.far}` : 'N/A'}</span>
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-green-100">
                    <span className="text-slate-500 block text-[10px]">Ground Coverage / Max Floors</span>
                    <span className="font-bold text-slate-900">{property.landDetails?.groundCoveragePercent ? `${property.landDetails.groundCoveragePercent}%` : ''} {property.landDetails?.maximumFloors ? `(${property.landDetails.maximumFloors} Floors)` : ''}</span>
                  </div>
                </div>
              </div>

              {/* Section D: Commercial Details */}
              <div className="space-y-2">
                <h4 className="font-bold text-green-950 text-xs uppercase tracking-wider flex items-center gap-1.5 border-b border-green-200/60 pb-1">
                  <DollarSign className="w-3.5 h-3.5 text-green-600" /> Commercial & Pricing Terms
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                  <div className="bg-white p-2.5 rounded-xl border border-green-100">
                    <span className="text-slate-500 block text-[10px]">Expected Price</span>
                    <span className="font-bold text-slate-900">{property.landDetails?.expectedPrice ? `${currency} ${property.landDetails.expectedPrice.toLocaleString()}` : 'N/A'}</span>
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-green-100">
                    <span className="text-slate-500 block text-[10px]">Quoted Price</span>
                    <span className="font-bold text-slate-900">{property.landDetails?.quotedPrice ? `${currency} ${property.landDetails.quotedPrice.toLocaleString()}` : 'N/A'}</span>
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-green-100">
                    <span className="text-slate-500 block text-[10px]">Negotiated Price</span>
                    <span className="font-bold text-slate-900">{property.landDetails?.negotiatedPrice ? `${currency} ${property.landDetails.negotiatedPrice.toLocaleString()}` : 'N/A'}</span>
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-green-100">
                    <span className="text-slate-500 block text-[10px]">Price / Sq Yard</span>
                    <span className="font-bold text-green-900">{property.landDetails?.pricePerSqYard ? `${currency} ${property.landDetails.pricePerSqYard.toLocaleString()}` : 'N/A'}</span>
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-green-100">
                    <span className="text-slate-500 block text-[10px]">Price / Acre</span>
                    <span className="font-bold text-green-900">{property.landDetails?.pricePerAcre ? `${currency} ${property.landDetails.pricePerAcre.toLocaleString()}` : 'N/A'}</span>
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-green-100">
                    <span className="text-slate-500 block text-[10px]">Lease Rental (Mo)</span>
                    <span className="font-bold text-slate-900">{property.landDetails?.leaseRentalMonthly ? `${currency} ${property.landDetails.leaseRentalMonthly.toLocaleString()}` : 'N/A'}</span>
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-green-100">
                    <span className="text-slate-500 block text-[10px]">Brokerage / GST</span>
                    <span className="font-bold text-slate-900">{property.landDetails?.brokeragePercent ? `${property.landDetails.brokeragePercent}%` : ''} {property.landDetails?.gstPercent ? `+ ${property.landDetails.gstPercent}% GST` : ''}</span>
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-green-100">
                    <span className="text-slate-500 block text-[10px]">Possession & Advance</span>
                    <span className="font-bold text-slate-900">{property.landDetails?.possessionDate || 'Immediate'} {property.landDetails?.advanceAmount ? `(${currency} ${property.landDetails.advanceAmount.toLocaleString()} Adv)` : ''}</span>
                  </div>
                </div>
              </div>

              {/* Section E: Owner Details (Confidential / Internal Broker View Only) */}
              <div className="bg-amber-50 p-3.5 rounded-xl border border-amber-300 space-y-2 text-xs">
                <div className="flex items-center justify-between border-b border-amber-200 pb-1.5">
                  <h4 className="font-extrabold text-amber-950 text-xs uppercase tracking-wider flex items-center gap-1.5">
                    <UserCheck className="w-4 h-4 text-amber-700" /> OWNER DETAILS (Internal Broker View Only)
                  </h4>
                  <span className="text-[10px] font-extrabold text-amber-900 bg-amber-200 px-2 py-0.5 rounded border border-amber-300">
                    🔒 Confidential / Not Listed Publicly
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 text-slate-800 font-medium">
                  <div>
                    <span className="text-amber-800 text-[10px] block font-bold">Owner Name</span>
                    <span className="font-bold text-slate-900">{property.ownerName || property.owner || property.landDetails?.ownerName || 'Confidential Owner'}</span>
                  </div>
                  <div>
                    <span className="text-amber-800 text-[10px] block font-bold">Phone Number</span>
                    <span className="font-bold text-slate-900 font-mono">{property.ownerPhone || property.ownerContact || property.landDetails?.ownerPhone || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-amber-800 text-[10px] block font-bold">Alternative Phone</span>
                    <span className="font-mono">{property.ownerAltPhone || property.landDetails?.ownerAltPhone || 'N/A'}</span>
                  </div>
                  <div>
                    <span className="text-amber-800 text-[10px] block font-bold">Email / Company</span>
                    <span>{property.ownerEmail || property.ownerCompany || property.landDetails?.ownerEmail || property.landDetails?.ownerCompany || 'N/A'}</span>
                  </div>
                </div>

                {(property.ownerNotes || property.landDetails?.ownerNotes) && (
                  <div className="bg-white/80 p-2.5 rounded-lg border border-amber-200 text-amber-950">
                    <span className="text-[10px] font-bold text-amber-900 block mb-0.5">Owner Confidential Notes:</span>
                    <p className="text-[11px] leading-relaxed">{property.ownerNotes || property.landDetails?.ownerNotes}</p>
                  </div>
                )}
              </div>

              {/* Section C: Infrastructure & Utilities */}
              <div className="space-y-2">
                <h4 className="font-bold text-green-950 text-xs uppercase tracking-wider flex items-center gap-1.5 border-b border-green-200/60 pb-1">
                  <CheckCircle2 className="w-3.5 h-3.5 text-green-600" /> Onsite Infrastructure & Development Potential
                </h4>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 text-xs">
                  <div className="bg-white p-2.5 rounded-xl border border-green-100">
                    <span className="text-slate-500 block text-[10px]">Levelled Land</span>
                    <span className="font-bold text-slate-900">{property.landDetails?.levelledLand ? 'Yes (Flat Levelled)' : 'Undulated Land'}</span>
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-green-100">
                    <span className="text-slate-500 block text-[10px]">Borewell & Water</span>
                    <span className="font-bold text-slate-900">{property.landDetails?.borewell ? 'Borewell Available' : 'Water Supply Nearby'}</span>
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-green-100">
                    <span className="text-slate-500 block text-[10px]">Electricity & Power</span>
                    <span className="font-bold text-slate-900">{property.landDetails?.electricity ? '3-Phase Power Onsite' : 'Substation Nearby'}</span>
                  </div>
                  <div className="bg-white p-2.5 rounded-xl border border-green-100">
                    <span className="text-slate-500 block text-[10px]">Compound & Boundary</span>
                    <span className="font-bold text-slate-900">{property.landDetails?.boundaryWall || property.landDetails?.fencing ? 'Boundary Fenced' : 'Open Plot'}</span>
                  </div>
                </div>
              </div>

              {/* Highlights Chips */}
              {property.landDetails?.highlights && property.landDetails.highlights.length > 0 && (
                <div className="pt-1 flex flex-wrap gap-1.5">
                  {property.landDetails.highlights.map((hl) => (
                    <span key={hl} className="bg-green-100 text-green-950 font-bold px-2.5 py-1 rounded-lg text-[10px] border border-green-200">
                      ★ {hl}
                    </span>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* RESIDENTIAL SPEC SHEET */}
          {property.type === 'Residential' && (
            <div className="p-5 rounded-2xl bg-purple-50/60 border border-purple-200 space-y-4">
              <div className="flex items-center justify-between border-b border-purple-200/80 pb-2">
                <div className="flex items-center gap-2">
                  <Home className="w-5 h-5 text-purple-600" />
                  <h3 className="text-sm font-bold text-slate-900">Residential Property Technical Specifications</h3>
                </div>
                <span className="text-[10px] font-bold bg-purple-200 text-purple-900 px-2.5 py-0.5 rounded">
                  {property.residentialDetails?.subType || property.residentialDetails?.propertyTypeOption || 'Residential Property'}
                </span>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                <div>
                  <span className="text-slate-500 block text-[11px]">Villa / Indp House / Category</span>
                  <span className="font-extrabold text-purple-900 bg-purple-100/90 px-2 py-0.5 rounded border border-purple-200 inline-block mt-0.5">
                    {property.residentialDetails?.subType || property.residentialDetails?.propertyTypeOption || 'Villa / Independent House'}
                  </span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[11px]">Bedrooms</span>
                  <span className="font-extrabold text-slate-900">{property.residentialDetails?.bedrooms || '3 BHK'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[11px]">Floors</span>
                  <span className="font-bold text-slate-900">{property.residentialDetails?.floors || 'G+1 Floors'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[11px]">Facing</span>
                  <span className="font-bold text-slate-900">{property.residentialDetails?.facing || 'East Facing'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[11px]">Age of Construction</span>
                  <span className="font-bold text-slate-900">{property.residentialDetails?.ageOfConstruction || '0-1 Years (Brand New)'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[11px]">Approved By</span>
                  <span className="font-bold text-slate-900">{property.residentialDetails?.approvedBy || 'GHMC / Municipal Corporation'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[11px]">Layout Approved By</span>
                  <span className="font-bold text-slate-900">{property.residentialDetails?.layoutApprovedBy || 'HMDA Approved Layout'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[11px]">Possession</span>
                  <span className="font-bold text-emerald-700">{property.residentialDetails?.possession || property.availability || 'Not Specified'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[11px]">Water Supply</span>
                  <span className="font-bold text-slate-900">{property.residentialDetails?.water || '24/7 Borewell & Municipal Water'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[11px]">Gated / Non Gated</span>
                  <span className="font-bold text-indigo-900 bg-indigo-100/90 px-2 py-0.5 rounded border border-indigo-200 inline-block mt-0.5">
                    {property.residentialDetails?.gatedCommunity || 'Gated Community'}
                  </span>
                </div>
                {property.residentialDetails?.furnishing && (
                  <div>
                    <span className="text-slate-500 block text-[11px]">Furnishing</span>
                    <span className="font-bold text-slate-900">{property.residentialDetails.furnishing}</span>
                  </div>
                )}
                {property.residentialDetails?.builderName && (
                  <div>
                    <span className="text-slate-500 block text-[11px]">Builder / Developer</span>
                    <span className="font-bold text-slate-900">{property.residentialDetails.builderName}</span>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* TYPE DETAILS - OTHER DETAILS SECTION */}
          {(property.otherDetails || property.commercialDetails?.otherDetails || property.warehouseDetails?.otherDetails || property.retailDetails?.otherDetails || property.landDetails?.otherDetails) && (
            <div className="p-4 rounded-2xl bg-indigo-50/60 border border-indigo-200/80 space-y-1.5">
              <div className="flex items-center justify-between">
                <span className="text-xs font-bold text-indigo-900 uppercase tracking-wide flex items-center gap-1.5">
                  <FileText className="w-4 h-4 text-indigo-600" /> Type Details — Other Details
                </span>
                <span className="text-[10px] font-bold text-indigo-700 bg-indigo-100/80 px-2.5 py-0.5 rounded border border-indigo-200">
                  Custom Property Type Specs
                </span>
              </div>
              <p className="text-xs text-slate-700 leading-relaxed font-sans font-medium pt-1">
                {property.otherDetails || property.commercialDetails?.otherDetails || property.warehouseDetails?.otherDetails || property.retailDetails?.otherDetails || property.landDetails?.otherDetails}
              </p>
            </div>
          )}

          {/* Location & Map Preview */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm space-y-3">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <MapPin className="w-4 h-4 text-red-500" />
              Geo Location & Coordinates
            </h3>
            <p className="text-xs text-slate-600">{property.address}, {property.city}, {property.state} {property.pincode} ({property.country})</p>
            
            <div className="h-44 rounded-2xl bg-slate-900 border border-slate-800 p-4 flex flex-col justify-between relative overflow-hidden">
              <div className="absolute inset-0 bg-blue-900/20 bg-[radial-gradient(#3b82f6_1px,transparent_1px)] [background-size:16px_16px]" />
              
              <div className="relative z-10 flex justify-between items-start">
                <span className="px-2.5 py-1 rounded-lg bg-black/80 text-white font-mono text-[11px]">
                  Lat: {property.latitude} | Lng: {property.longitude}
                </span>
                <span className="text-[10px] text-amber-400 font-bold bg-amber-400/10 px-2 py-0.5 rounded border border-amber-400/30">
                  Google Maps Verified
                </span>
              </div>

              <div className="relative z-10 flex items-center justify-between">
                <div className="text-xs text-slate-200">
                  <span className="font-bold">Landmark: </span>
                  {property.landmark || 'Prime Business District Corridor'}
                </div>
                <a 
                  href={
                    property.googleMapLocation?.startsWith('http') 
                      ? property.googleMapLocation 
                      : property.googleMapsUrl?.startsWith('http')
                      ? property.googleMapsUrl
                      : property.googleMapLocation
                      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(property.googleMapLocation)}`
                      : `https://www.google.com/maps/search/?api=1&query=${property.latitude},${property.longitude}`
                  }
                  target="_blank"
                  rel="noreferrer"
                  className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md"
                >
                  Open in Maps <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          </div>

          {/* Documents Section */}
          <div className="p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm space-y-3">
            <h3 className="text-sm font-bold text-slate-900">Sanctioned Files & Floor Plans</h3>
            {documents.length > 0 ? (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {documents.map((doc) => (
                  <div key={doc.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      <FileText className="w-5 h-5 text-blue-600" />
                      <div>
                        <p className="text-xs font-bold text-slate-900 line-clamp-1">{doc.name}</p>
                        <p className="text-[10px] text-slate-500">{doc.size} • {doc.type}</p>
                      </div>
                    </div>
                    <button 
                      onClick={() => handleDownloadDoc(doc)}
                      className="p-2 rounded-lg bg-white border border-slate-200 hover:bg-blue-50 hover:text-blue-600 transition"
                      title={`Download ${doc.name}`}
                    >
                      <Download className="w-4 h-4" />
                    </button>
                  </div>
                ))}
              </div>
            ) : (
              <p className="text-xs text-slate-400 italic">No sanctioned documents uploaded for this listing yet.</p>
            )}
            {downloadNotice && (
              <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold">
                {downloadNotice}
              </div>
            )}
          </div>

        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-between items-center text-xs text-slate-500">
          <span>Created By: {property.createdBy} on {property.createdAt}</span>
          <button 
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold transition"
          >
            Close Sheet
          </button>
        </div>

      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white max-w-md w-full rounded-2xl shadow-2xl border border-slate-200 p-6 space-y-4">
            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            
            <div className="text-center space-y-2">
              <h3 className="text-lg font-bold text-slate-900">Delete Property Listing?</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Are you sure you want to permanently delete property listing <strong className="text-slate-900">{property.code}</strong> — <span className="font-semibold text-slate-800">{property.title}</span>?
              </p>
              <div className="p-3 bg-amber-50 rounded-xl text-amber-800 text-[11px] text-left border border-amber-200/80">
                ⚠️ This will remove the listing from active ERP inventory, matching client proposals, and deal pipelines.
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-50 transition"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (onDeleteProperty) {
                    onDeleteProperty(property.id);
                  }
                  setShowDeleteConfirm(false);
                  onClose();
                }}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-rose-600/30 transition"
              >
                <Trash2 className="w-4 h-4" /> Delete Property
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
