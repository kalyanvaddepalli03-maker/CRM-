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
  Zap, 
  ShieldCheck, 
  Flame, 
  Truck, 
  Ruler, 
  Layers, 
  Sparkles, 
  ExternalLink,
  ChevronLeft,
  ChevronRight
} from 'lucide-react';
import { BaseProperty } from '../../types';

interface PropertyDetailModalProps {
  property: BaseProperty | null;
  onClose: () => void;
  onScheduleVisit: (property: BaseProperty) => void;
  onGenerateProposal: (property: BaseProperty) => void;
  currency: string;
}

export const PropertyDetailModal: React.FC<PropertyDetailModalProps> = ({
  property,
  onClose,
  onScheduleVisit,
  onGenerateProposal,
  currency
}) => {
  if (!property) return null;

  const [activeImageIdx, setActiveImageIdx] = useState(0);

  const formatPrice = (val: number, unit: string) => {
    const symbol = currency === 'INR' ? '₹' : currency === 'EUR' ? '€' : '$';
    if (unit === 'sqft') return `${symbol}${val}/sqft`;
    if (val >= 1000000) return `${symbol}${(val / 1000000).toFixed(2)}M`;
    return `${symbol}${val.toLocaleString()}`;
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

          <button 
            onClick={onClose}
            className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white transition"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Modal Scrollable Content */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-8 space-y-6 custom-scrollbar">
          
          {/* Top Gallery & Quick Pricing Bar */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            
            {/* Image Gallery */}
            <div className="lg:col-span-2 space-y-3">
              <div className="relative h-64 sm:h-80 rounded-2xl overflow-hidden bg-slate-900 border border-slate-200">
                <img 
                  src={property.images[activeImageIdx]} 
                  alt={property.title}
                  className="w-full h-full object-cover transition-all"
                />
                
                {property.images.length > 1 && (
                  <div className="absolute bottom-3 left-3 right-3 flex justify-center gap-2">
                    {property.images.map((img, idx) => (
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
              {property.images.length > 1 && (
                <div className="flex gap-2">
                  {property.images.map((img, idx) => (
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
                <p className="text-xs text-slate-500 mt-1">Carpet Area: <span className="font-bold text-slate-800">{property.carpetAreaSqFt.toLocaleString()} sqft</span></p>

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
                  <div className="flex justify-between">
                    <span className="text-slate-500">Status:</span>
                    <span className="px-2 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold text-[10px]">
                      {property.status}
                    </span>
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

          {/* DYNAMIC CATEGORY-SPECIFIC SPECIFICATIONS SHEET */}
          
          {/* COMMERCIAL SPEC SHEET */}
          {property.type === 'Commercial' && property.commercialDetails && (
            <div className="p-5 rounded-2xl bg-sky-50/60 border border-sky-200 space-y-4">
              <div className="flex items-center gap-2 border-b border-sky-200/80 pb-2">
                <Building2 className="w-5 h-5 text-sky-600" />
                <h3 className="text-sm font-bold text-slate-900">Commercial & Office Technical Specifications</h3>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                <div>
                  <span className="text-slate-500 block text-[11px]">Office Grade</span>
                  <span className="font-extrabold text-sky-900">{property.commercialDetails.officeGrade}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[11px]">Floor Level</span>
                  <span className="font-bold text-slate-900">Floor {property.commercialDetails.floor} / {property.commercialDetails.totalFloors}</span>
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
                  <span className="text-slate-500 block text-[11px]">Maintenance Rate</span>
                  <span className="font-bold text-slate-900">${property.commercialDetails.maintenancePerSqFt}/sqft/mo</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[11px]">Lock-in / Lease Period</span>
                  <span className="font-bold text-slate-900">{property.commercialDetails.lockInMonths} Mo Lock-in / {property.commercialDetails.leasePeriodMonths} Mo Lease</span>
                </div>
              </div>
            </div>
          )}

          {/* WAREHOUSE SPEC SHEET */}
          {property.type === 'Warehouse' && property.warehouseDetails && (
            <div className="p-5 rounded-2xl bg-amber-50/60 border border-amber-200 space-y-4">
              <div className="flex items-center gap-2 border-b border-amber-200/80 pb-2">
                <Warehouse className="w-5 h-5 text-amber-600" />
                <h3 className="text-sm font-bold text-slate-900">Warehouse & Logistics Technical Specifications</h3>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                <div>
                  <span className="text-slate-500 block text-[11px]">Clear Height</span>
                  <span className="font-extrabold text-amber-900">{property.warehouseDetails.clearHeightFt} Feet</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[11px]">Floor Capacity</span>
                  <span className="font-bold text-slate-900">{property.warehouseDetails.floorCapacityTonsPerSqM} Tons / SqM</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[11px]">FM2 Laser Flooring</span>
                  <span className="font-bold text-slate-900">{property.warehouseDetails.fm2Flooring ? 'Certified FM2 Compliant' : 'Standard'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[11px]">Dock Doors & Levelers</span>
                  <span className="font-bold text-slate-900">{property.warehouseDetails.dockDoors} Doors ({property.warehouseDetails.dockLevelers} Levelers)</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[11px]">Turning Radius / Apron Road</span>
                  <span className="font-bold text-slate-900">{property.warehouseDetails.turningRadiusFt} ft / {property.warehouseDetails.apronRoadWidthFt} ft Wide</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[11px]">Power Supply & Transformer</span>
                  <span className="font-bold text-slate-900">{property.warehouseDetails.powerCapacityKVA} KVA Onsite</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[11px]">Fire NOC & Sprinklers</span>
                  <span className="font-bold text-emerald-700">{property.warehouseDetails.fireNocApproved ? 'Approved ESFR Installed' : 'Pending'}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[11px]">Mezzanine & Office Area</span>
                  <span className="font-bold text-slate-900">{property.warehouseDetails.mezzanineAreaSqFt} sqft / {property.warehouseDetails.officeAreaSqFt} sqft</span>
                </div>
              </div>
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
          {property.type === 'Land' && property.landDetails && (
            <div className="p-5 rounded-2xl bg-green-50/60 border border-green-200 space-y-4">
              <div className="flex items-center gap-2 border-b border-green-200/80 pb-2">
                <LandPlot className="w-5 h-5 text-green-600" />
                <h3 className="text-sm font-bold text-slate-900">Land Zoning & FSI Technical Sheet</h3>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 text-xs">
                <div>
                  <span className="text-slate-500 block text-[11px]">Survey Number</span>
                  <span className="font-mono font-bold text-slate-900">{property.landDetails.surveyNumber}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[11px]">Zone Classification</span>
                  <span className="font-extrabold text-green-900">{property.landDetails.zone}</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[11px]">FSI Ratio & Coverage</span>
                  <span className="font-bold text-slate-900">{property.landDetails.fsiRatio} FSI ({property.landDetails.groundCoveragePercent}% Coverage)</span>
                </div>
                <div>
                  <span className="text-slate-500 block text-[11px]">Frontage Road Width</span>
                  <span className="font-bold text-slate-900">{property.landDetails.roadWidthFt} ft Wide</span>
                </div>
              </div>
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
                  href={`https://www.google.com/maps/search/?api=1&query=${property.latitude},${property.longitude}`}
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
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {property.documents.map((doc) => (
                <div key={doc.id} className="p-3 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <FileText className="w-5 h-5 text-blue-600" />
                    <div>
                      <p className="text-xs font-bold text-slate-900 line-clamp-1">{doc.name}</p>
                      <p className="text-[10px] text-slate-500">{doc.size} • {doc.type}</p>
                    </div>
                  </div>
                  <button 
                    onClick={() => alert(`Downloading ${doc.name}...`)}
                    className="p-2 rounded-lg bg-white border border-slate-200 hover:bg-blue-50 hover:text-blue-600 transition"
                  >
                    <Download className="w-4 h-4" />
                  </button>
                </div>
              ))}
            </div>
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
    </div>
  );
};
