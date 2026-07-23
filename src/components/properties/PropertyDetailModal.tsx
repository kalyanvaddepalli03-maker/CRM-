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
  AlertTriangle
} from 'lucide-react';
import { BaseProperty, PropertyStatus } from '../../types';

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
  if (!property) return null;

  const [activeImageIdx, setActiveImageIdx] = useState(0);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);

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
                <div>
                  <span className="text-slate-500 block text-[11px]">Availability Status</span>
                  <span className="font-bold text-emerald-700">{property.availability || property.commercialDetails.availability || 'Immediate Possession'}</span>
                </div>
              </div>
            </div>
          )}

          {/* WAREHOUSE SPEC SHEET */}
          {property.type === 'Warehouse' && property.warehouseDetails && (
            <div className="p-5 rounded-2xl bg-amber-50/60 border border-amber-200 space-y-4">
              <div className="flex items-center justify-between border-b border-amber-200/80 pb-2">
                <div className="flex items-center gap-2">
                  <Warehouse className="w-5 h-5 text-amber-600" />
                  <h3 className="text-sm font-bold text-slate-900">Warehouse Technical & Property Specifications</h3>
                </div>
                <span className="text-[10px] font-bold bg-amber-200 text-amber-900 px-2 py-0.5 rounded">12 Core Parameters</span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5 text-xs">
                <div className="bg-white p-2.5 rounded-xl border border-amber-100">
                  <span className="text-slate-500 block text-[11px] font-bold">1. Warehouse Dimensions</span>
                  <span className="font-extrabold text-slate-900">{property.warehouseDetails.dimensionsFt || '250 x 300 Ft'}</span>
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-amber-100">
                  <span className="text-slate-500 block text-[11px] font-bold">2. Floor to Ceiling Height</span>
                  <span className="font-extrabold text-amber-900">{property.warehouseDetails.clearHeightFt} Feet</span>
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-amber-100">
                  <span className="text-slate-500 block text-[11px] font-bold">3. Floor Type & Load Capacity</span>
                  <span className="font-extrabold text-slate-900">{property.warehouseDetails.floorTypeAndLoad || `FM2 Laser Screed (${property.warehouseDetails.floorCapacityTonsPerSqM || 8} Tons / SqM)`}</span>
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-amber-100">
                  <span className="text-slate-500 block text-[11px] font-bold">4. Dock Openings & Dock Height</span>
                  <span className="font-extrabold text-slate-900">{property.warehouseDetails.dockOpeningsAndHeight || `${property.warehouseDetails.dockDoors || 10} Docks (Height: ${property.warehouseDetails.dockHeightFt || 4} Ft)`}</span>
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-amber-100">
                  <span className="text-slate-500 block text-[11px] font-bold">5. Air Circulation & Ventilation</span>
                  <span className="font-extrabold text-slate-900">{property.warehouseDetails.airCirculation || 'Ridge Ventilators & Louvre Vents (6 Air Changes/hr)'}</span>
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-amber-100">
                  <span className="text-slate-500 block text-[11px] font-bold">6. Setbacks</span>
                  <span className="font-extrabold text-slate-900">{property.warehouseDetails.setbacksFt || 'Front: 50 Ft, Side: 30 Ft, Rear: 30 Ft'}</span>
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-amber-100">
                  <span className="text-slate-500 block text-[11px] font-bold">7. Apron Road</span>
                  <span className="font-extrabold text-slate-900">{property.warehouseDetails.apronRoad || '60 Ft Heavy-Duty Concrete Apron Road'}</span>
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-amber-100">
                  <span className="text-slate-500 block text-[11px] font-bold">8. Power Availability & Backup</span>
                  <span className="font-extrabold text-slate-900">{property.warehouseDetails.powerAndBackup || `${property.warehouseDetails.powerCapacityKVA || 1000} KVA Transformer with 100% DG Backup`}</span>
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-amber-100">
                  <span className="text-slate-500 block text-[11px] font-bold">9. Land Area & Parking</span>
                  <span className="font-extrabold text-slate-900">{property.warehouseDetails.landAreaAndParking || `${property.warehouseDetails.landAreaAcres || 5} Acres | ${property.warehouseDetails.truckParkingSlots || 20} Truck Bays`}</span>
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-amber-100">
                  <span className="text-slate-500 block text-[11px] font-bold">10. Land Conversion & Approvals</span>
                  <span className="font-extrabold text-slate-900">{property.warehouseDetails.landConversionAndApprovals || 'Industrial CLU Converted, Zoning NOC & PCB Approved'}</span>
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-amber-100">
                  <span className="text-slate-500 block text-[11px] font-bold">11. Labor Quarters & Washrooms</span>
                  <span className="font-extrabold text-slate-900">{property.warehouseDetails.laborQuartersAndWashrooms || 'Onsite Labor Quarters & 6 Washroom Blocks'}</span>
                </div>
                <div className="bg-white p-2.5 rounded-xl border border-amber-100">
                  <span className="text-slate-500 block text-[11px] font-bold">12. Fire Infrastructure & NOC</span>
                  <span className="font-extrabold text-emerald-700">{property.warehouseDetails.fireInfraAndNOC || 'ESFR Sprinklers, Hydrants, State Fire NOC Approved'}</span>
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
