import React from 'react';
import { X, Printer, Download, Check, Sparkles, MapPin, Building, ShieldCheck, Zap, Image as ImageIcon } from 'lucide-react';
import { BaseProperty } from '../../types';

interface PropertyComparisonModalProps {
  isOpen: boolean;
  onClose: () => void;
  selectedProperties: BaseProperty[];
  currency: string;
}

export const PropertyComparisonModal: React.FC<PropertyComparisonModalProps> = ({
  isOpen,
  onClose,
  selectedProperties,
  currency
}) => {
  if (!isOpen) return null;

  const symbol = '₹';

  const formatPrice = (prop: BaseProperty) => {
    if (prop.priceUnit === 'sqft') return `₹${prop.price.toLocaleString('en-IN')}/sqft`;
    if (prop.price >= 10000000) return `₹${(prop.price / 10000000).toFixed(2)} Cr`;
    if (prop.price >= 100000) return `₹${(prop.price / 100000).toFixed(2)} Lakh`;
    return `₹${prop.price.toLocaleString('en-IN')}`;
  };

  const handlePrint = () => {
    window.print();
  };

  const handleExportPDF = () => {
    alert('Exporting comparison sheet as branded PDF report...');
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-6xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col print:max-h-none print:shadow-none print:border-none">
        
        {/* Header */}
        <div className="p-5 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800 print:bg-white print:text-slate-900 print:border-b-2">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-md bg-blue-600/30 text-blue-300 border border-blue-500/30 text-[10px] font-bold">
                PROPERP Comparison Matrix
              </span>
              <span className="text-xs text-slate-400">Comparing {selectedProperties.length} Properties</span>
            </div>
            <h2 className="text-lg font-bold tracking-tight">Property Asset Comparison Report</h2>
          </div>

          <div className="flex items-center gap-2 print:hidden">
            <button
              onClick={handlePrint}
              className="px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-white text-xs font-semibold flex items-center gap-1.5 transition"
              id="compare-print-btn"
            >
              <Printer className="w-3.5 h-3.5" />
              Print Matrix
            </button>
            <button
              onClick={handleExportPDF}
              className="px-3 py-1.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white text-xs font-semibold flex items-center gap-1.5 shadow-md shadow-blue-600/20 transition"
              id="compare-export-pdf-btn"
            >
              <Download className="w-3.5 h-3.5" />
              Export PDF
            </button>
            <button
              onClick={onClose}
              className="p-1.5 rounded-xl bg-slate-800 text-slate-400 hover:text-white"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Content Matrix Table */}
        <div className="flex-1 overflow-x-auto overflow-y-auto p-6 custom-scrollbar">
          {selectedProperties.length === 0 ? (
            <div className="text-center py-12 space-y-3">
              <Sparkles className="w-10 h-10 text-slate-300 mx-auto" />
              <p className="text-sm font-semibold text-slate-600">No properties selected for comparison.</p>
              <p className="text-xs text-slate-400">Select up to 5 properties using checkboxes in the Property Inventory to view side-by-side specs.</p>
            </div>
          ) : (
            <table className="w-full text-left border-collapse text-xs">
              <thead>
                <tr>
                  <th className="p-3 bg-slate-100 border border-slate-200 font-bold text-slate-700 w-44">
                    Comparison Attributes
                  </th>
                  {selectedProperties.map(prop => (
                    <th key={prop.id} className="p-3 bg-slate-50 border border-slate-200 min-w-[200px] align-top">
                      <div className="space-y-2">
                        <img
                          src={prop.images?.[0] || 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=400&q=80'}
                          alt={prop.title}
                          className="w-full h-28 object-cover rounded-xl border border-slate-200 shadow-sm"
                        />
                        <div>
                          <span className="text-[10px] font-bold text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-100 uppercase">
                            {prop.type} • {prop.code}
                          </span>
                          <h4 className="font-bold text-slate-900 text-sm mt-1 line-clamp-1">{prop.title}</h4>
                        </div>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                
                {/* Location */}
                <tr>
                  <td className="p-3 font-bold bg-slate-50 border border-slate-200 text-slate-800">
                    <div className="flex items-center gap-1.5"><MapPin className="w-3.5 h-3.5 text-blue-600" /> Location</div>
                  </td>
                  {selectedProperties.map(p => (
                    <td key={p.id} className="p-3 border border-slate-200 font-medium text-slate-700">
                      {p.city}, {p.state} ({p.address})
                    </td>
                  ))}
                </tr>

                {/* Developer / Builder */}
                <tr>
                  <td className="p-3 font-bold bg-slate-50 border border-slate-200 text-slate-800">
                    <div className="flex items-center gap-1.5"><Building className="w-3.5 h-3.5 text-blue-600" /> Developer</div>
                  </td>
                  {selectedProperties.map(p => (
                    <td key={p.id} className="p-3 border border-slate-200 font-medium text-slate-700">
                      {p.developer || p.residentialDetails?.builderName || 'N/A'}
                    </td>
                  ))}
                </tr>

                {/* Area Specs */}
                <tr>
                  <td className="p-3 font-bold bg-slate-50 border border-slate-200 text-slate-800">
                    Area Specifications
                  </td>
                  {selectedProperties.map(p => (
                    <td key={p.id} className="p-3 border border-slate-200 font-bold text-slate-900">
                      {p.type === 'Commercial' ? (
                        <div>
                          <div className="text-blue-900 font-extrabold">
                            {((p.superBuiltUpOfferedBuildingSqFt || p.commercialDetails?.superBuiltUpOfferedBuildingSqFt || p.superBuiltUpAreaSqFt || p.carpetAreaSqFt) || 0).toLocaleString()} sqft
                          </div>
                          <span className="block text-[10px] text-blue-600 font-semibold mt-0.5">
                            Super Built Up Offered
                          </span>
                        </div>
                      ) : (
                        <div>
                          {(p.carpetAreaSqFt || 0).toLocaleString()} sqft
                          <span className="block text-[10px] text-slate-500 font-normal">
                            Built-up: {(p.builtUpAreaSqFt || 0).toLocaleString()} sqft
                          </span>
                        </div>
                      )}
                    </td>
                  ))}
                </tr>

                {/* Commercial Specs Rows */}
                <tr>
                  <td className="p-3 font-bold bg-sky-50 border border-slate-200 text-sky-900">
                    Floor Plate Size
                  </td>
                  {selectedProperties.map(p => (
                    <td key={p.id} className="p-3 border border-slate-200 text-slate-900 font-bold">
                      {(p.floorPlateSizeSqFt || p.commercialDetails?.floorPlateSizeSqFt) ? `${(p.floorPlateSizeSqFt || p.commercialDetails?.floorPlateSizeSqFt)?.toLocaleString()} sqft` : 'N/A'}
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="p-3 font-bold bg-sky-50 border border-slate-200 text-sky-900">
                    Floors Offered & Basements
                  </td>
                  {selectedProperties.map(p => (
                    <td key={p.id} className="p-3 border border-slate-200 text-slate-800">
                      <div className="font-bold">{p.floorsOffered || p.commercialDetails?.floorsOffered || 'N/A'}</div>
                      <div className="text-[10px] text-slate-500">{p.basementsAndFloors || p.commercialDetails?.basementsAndFloors || ''}</div>
                    </td>
                  ))}
                </tr>

                <tr>
                  <td className="p-3 font-bold bg-sky-50 border border-slate-200 text-sky-900">
                    Date of Availability
                  </td>
                  {selectedProperties.map(p => (
                    <td key={p.id} className="p-3 border border-slate-200 font-bold text-emerald-700">
                      {p.dateOfAvailability || p.commercialDetails?.dateOfAvailability || p.availability || 'Immediate'}
                    </td>
                  ))}
                </tr>

                {/* Height / Floors */}
                <tr>
                  <td className="p-3 font-bold bg-slate-50 border border-slate-200 text-slate-800">
                    Height / Floors
                  </td>
                  {selectedProperties.map(p => (
                    <td key={p.id} className="p-3 border border-slate-200 text-slate-700">
                      {p.warehouseDetails ? `${p.warehouseDetails.clearHeightFt} ft Clear Height` : 
                       p.commercialDetails ? `Floor ${p.commercialDetails.floor} of ${p.commercialDetails.totalFloors}` :
                       p.residentialDetails ? `Floor ${p.residentialDetails.floorNumber} of ${p.residentialDetails.totalFloors}` :
                       p.heightFt ? `${p.heightFt} ft` : 'N/A'}
                    </td>
                  ))}
                </tr>

                {/* Rent / Asking Price */}
                <tr>
                  <td className="p-3 font-bold bg-slate-50 border border-slate-200 text-slate-800">
                    Asking Rent / Price
                  </td>
                  {selectedProperties.map(p => (
                    <td key={p.id} className="p-3 border border-slate-200 font-bold text-blue-700 text-sm">
                      {formatPrice(p)}
                    </td>
                  ))}
                </tr>

                {/* Maintenance Charges */}
                <tr>
                  <td className="p-3 font-bold bg-slate-50 border border-slate-200 text-slate-800">
                    Maintenance Monthly
                  </td>
                  {selectedProperties.map(p => (
                    <td key={p.id} className="p-3 border border-slate-200 text-slate-700">
                      {p.maintenanceMonthly ? `${symbol}${p.maintenanceMonthly.toLocaleString()}/mo` :
                       p.commercialDetails ? `${symbol}${p.commercialDetails.maintenancePerSqFt}/sqft` : 'Included'}
                    </td>
                  ))}
                </tr>

                {/* GST */}
                <tr>
                  <td className="p-3 font-bold bg-slate-50 border border-slate-200 text-slate-800">
                    GST Tax Rate
                  </td>
                  {selectedProperties.map(p => (
                    <td key={p.id} className="p-3 border border-slate-200 text-slate-700">
                      {p.gstPercent ? `${p.gstPercent}%` : p.commercialDetails ? `${p.commercialDetails.gstPercent}%` : 'Standard Rate'}
                    </td>
                  ))}
                </tr>

                {/* Parking Slots */}
                <tr>
                  <td className="p-3 font-bold bg-slate-50 border border-slate-200 text-slate-800">
                    Parking Facilities
                  </td>
                  {selectedProperties.map(p => (
                    <td key={p.id} className="p-3 border border-slate-200 text-slate-700">
                      {p.commercialDetails?.parkingSpots ? `${p.commercialDetails.parkingSpots} Reserved Slots` :
                       p.warehouseDetails?.truckParkingSlots ? `${p.warehouseDetails.truckParkingSlots} Truck Slots` :
                       'Designated Parking Available'}
                    </td>
                  ))}
                </tr>

                {/* Power & Backup */}
                <tr>
                  <td className="p-3 font-bold bg-slate-50 border border-slate-200 text-slate-800">
                    <div className="flex items-center gap-1.5"><Zap className="w-3.5 h-3.5 text-amber-500" /> Power Backup</div>
                  </td>
                  {selectedProperties.map(p => (
                    <td key={p.id} className="p-3 border border-slate-200 text-slate-700">
                      {p.commercialDetails?.powerBackup || (p.warehouseDetails?.powerCapacityKVA ? `${p.warehouseDetails.powerCapacityKVA} KVA Transformer` : '100% DG Backup')}
                    </td>
                  ))}
                </tr>

                {/* Key Amenities */}
                <tr>
                  <td className="p-3 font-bold bg-slate-50 border border-slate-200 text-slate-800">
                    Key Amenities
                  </td>
                  {selectedProperties.map(p => {
                    const amenities = p.residentialDetails?.amenities || [
                      '24x7 Security', 'High Speed Lifts', 'CCTV', 'Visitor Parking'
                    ];
                    return (
                      <td key={p.id} className="p-3 border border-slate-200">
                        <div className="flex flex-wrap gap-1">
                          {amenities.slice(0, 5).map((a, idx) => (
                            <span key={idx} className="bg-slate-100 text-slate-700 px-1.5 py-0.5 rounded text-[10px]">
                              {a}
                            </span>
                          ))}
                        </div>
                      </td>
                    );
                  })}
                </tr>

                {/* Possession Date */}
                <tr>
                  <td className="p-3 font-bold bg-slate-50 border border-slate-200 text-slate-800">
                    Possession Status
                  </td>
                  {selectedProperties.map(p => (
                    <td key={p.id} className="p-3 border border-slate-200 text-emerald-700 font-semibold">
                      {p.possession || p.warehouseDetails?.possessionDate || 'Immediate Handover'}
                    </td>
                  ))}
                </tr>

              </tbody>
            </table>
          )}
        </div>

        {/* Footer */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex items-center justify-between text-xs text-slate-500 print:hidden">
          <span>PROPERP Real Estate Enterprise Intelligence System</span>
          <button
            onClick={onClose}
            className="px-4 py-2 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-semibold transition"
          >
            Close Matrix
          </button>
        </div>

      </div>
    </div>
  );
};
