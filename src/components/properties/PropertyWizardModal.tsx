import React, { useState } from 'react';
import { 
  X, 
  Check, 
  ChevronRight, 
  ChevronLeft, 
  Sparkles, 
  Building2, 
  Warehouse, 
  Store, 
  LandPlot, 
  MapPin, 
  DollarSign, 
  Image as ImageIcon, 
  FileText, 
  Eye, 
  Send,
  Plus,
  Trash2
} from 'lucide-react';
import { BaseProperty, PropertyType, PropertyPurpose, PropertyStatus } from '../../types';
import { generateAIDescription } from '../../services/aiService';

interface PropertyWizardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveProperty: (newProp: BaseProperty) => void;
  currency: string;
}

export const PropertyWizardModal: React.FC<PropertyWizardModalProps> = ({
  isOpen,
  onClose,
  onSaveProperty,
  currency
}) => {
  if (!isOpen) return null;

  const [currentStep, setCurrentStep] = useState(1);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);

  // Form State
  const [formData, setFormData] = useState<Partial<BaseProperty>>({
    code: `PROP-${Math.floor(1000 + Math.random() * 9000)}`,
    title: '',
    type: 'Commercial',
    purpose: 'Lease',
    status: 'Available',
    developer: '',
    owner: '',
    ownerContact: '',
    price: 0,
    priceUnit: 'sqft',
    currency: currency as any || 'USD',
    address: '',
    city: '',
    state: '',
    pincode: '',
    country: 'USA',
    latitude: 37.7749,
    longitude: -122.4194,
    landmark: '',
    carpetAreaSqFt: 10000,
    builtUpAreaSqFt: 12000,
    superBuiltUpAreaSqFt: 14000,
    images: ['https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80'],
    documents: [],
    description: '',
    remarks: '',
    createdBy: 'Sarah Jenkins (Broker)',
    createdAt: new Date().toISOString().split('T')[0]
  });

  // Commercial Specific
  const [commercialForm, setCommercialForm] = useState({
    officeGrade: 'Grade A' as any,
    floor: 12,
    totalFloors: 30,
    meetingRooms: 6,
    conferenceRooms: 2,
    cabins: 8,
    workstations: 120,
    reception: true,
    serverRoom: true,
    powerBackup: '100% DG Backup',
    parkingSpots: 30,
    lifts: 8,
    cafeteria: true,
    security24x7: true,
    rentPerSqFt: 120,
    maintenancePerSqFt: 15,
    gstPercent: 18,
    escalationPercent: 5,
    lockInMonths: 36,
    leasePeriodMonths: 108,
    noticePeriodMonths: 6
  });

  // Warehouse Specific
  const [warehouseForm, setWarehouseForm] = useState({
    clearHeightFt: 36,
    dimensionsFt: '250 x 300',
    floorCapacityTonsPerSqM: 6,
    fm2Flooring: true,
    dockDoors: 10,
    dockHeightFt: 4,
    dockLevelers: 8,
    truckParkingSlots: 20,
    turningRadiusFt: 90,
    apronRoadWidthFt: 60,
    powerCapacityKVA: 1000,
    transformerOnsite: true,
    sprinklersInstalled: true,
    fireNocApproved: true,
    labourQuarters: true,
    washroomsCount: 6,
    officeAreaSqFt: 3000,
    mezzanineAreaSqFt: 8000,
    landAreaAcres: 5.0,
    approvals: ['Zoning Approved', 'Fire NOC'],
    possessionDate: 'Immediate'
  });

  // Retail Specific
  const [retailForm, setRetailForm] = useState({
    shopNumber: 'G-08',
    mallOrComplexName: 'Grand Central Plaza',
    floor: 'Ground Floor',
    frontageFt: 45,
    visibilityRating: 'High' as any,
    cornerUnit: true,
    anchorStoresNearby: ['Zara', 'Apple', 'Starbucks'],
    foodCourtProximity: true,
    escalatorAccess: true,
    liftsAccess: true,
    parkingAvailable: true,
    camChargesPerSqFt: 25,
    maintenanceMonthly: 5000,
    expectedFootfallDaily: 25000
  });

  // Land Specific
  const [landForm, setLandForm] = useState({
    surveyNumber: '102/3B',
    roadWidthFt: 80,
    frontageFt: 200,
    depthFt: 400,
    dimensionsFt: '200 x 400',
    zone: 'Commercial Zone' as any,
    fsiRatio: 3.0,
    groundCoveragePercent: 50,
    approvalsList: ['Clear Title', 'Non-Agricultural NOC'],
    electricityConnection: true,
    waterConnection: true,
    drainageSystem: true
  });

  const stepsList = [
    { num: 1, title: 'Basic Info' },
    { num: 2, title: 'Location' },
    { num: 3, title: 'Property Specs' },
    { num: 4, title: 'Type Details' },
    { num: 5, title: 'Financials' },
    { num: 6, title: 'Images' },
    { num: 7, title: 'Documents' },
    { num: 8, title: 'Preview' },
    { num: 9, title: 'Publish' }
  ];

  const handleGenerateAIDescription = async () => {
    setIsGeneratingAI(true);
    const aiRes = await generateAIDescription({ ...formData, commercialForm, warehouseForm, retailForm });
    setFormData(prev => ({
      ...prev,
      description: aiRes.description || prev.description,
      remarks: aiRes.remarks || prev.remarks
    }));
    setIsGeneratingAI(false);
  };

  const handlePublish = () => {
    const finalProp: BaseProperty = {
      ...(formData as BaseProperty),
      id: `prop-${Date.now()}`,
      commercialDetails: formData.type === 'Commercial' ? commercialForm : undefined,
      warehouseDetails: formData.type === 'Warehouse' ? warehouseForm : undefined,
      retailDetails: formData.type === 'Retail' ? retailForm : undefined,
      landDetails: formData.type === 'Land' ? landForm : undefined
    };

    onSaveProperty(finalProp);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-200">
      <div className="bg-white w-full max-w-4xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col">
        
        {/* Wizard Header */}
        <div className="p-5 bg-slate-900 text-white flex items-center justify-between border-b border-slate-800">
          <div>
            <span className="text-[10px] text-blue-400 font-bold uppercase tracking-wider block">
              Step {currentStep} of 9
            </span>
            <h2 className="text-base sm:text-lg font-bold text-white">Create Enterprise Property Listing</h2>
          </div>
          <button onClick={onClose} className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Step Indicator Pills */}
        <div className="px-5 py-3 bg-slate-100 border-b border-slate-200 overflow-x-auto custom-scrollbar flex items-center gap-2">
          {stepsList.map(s => (
            <button
              key={s.num}
              onClick={() => setCurrentStep(s.num)}
              className={`px-3 py-1 rounded-xl text-xs font-semibold whitespace-nowrap transition flex items-center gap-1.5 ${
                currentStep === s.num 
                  ? 'bg-blue-600 text-white shadow-md' 
                  : currentStep > s.num 
                  ? 'bg-emerald-100 text-emerald-800' 
                  : 'bg-white text-slate-500 border border-slate-200'
              }`}
            >
              {currentStep > s.num ? <Check className="w-3 h-3" /> : <span>{s.num}.</span>}
              <span>{s.title}</span>
            </button>
          ))}
        </div>

        {/* Step Content Area */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5 custom-scrollbar">
          
          {/* STEP 1: BASIC INFORMATION */}
          {currentStep === 1 && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-900 border-b pb-2">Step 1: Basic Information</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Property Title *</label>
                  <input 
                    type="text"
                    value={formData.title}
                    onChange={(e) => setFormData({...formData, title: e.target.value})}
                    placeholder="e.g. Cyber Horizon Grade A IT Park Floor 12"
                    className="w-full p-2.5 rounded-xl border border-slate-300 focus:border-blue-500"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Property Code / ID</label>
                  <input 
                    type="text"
                    value={formData.code}
                    onChange={(e) => setFormData({...formData, code: e.target.value})}
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-mono bg-slate-50"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Property Category / Type *</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({...formData, type: e.target.value as PropertyType})}
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-semibold"
                  >
                    <option value="Commercial">Commercial</option>
                    <option value="Warehouse">Warehouse</option>
                    <option value="Retail">Retail</option>
                    <option value="Residential">Residential</option>
                    <option value="Land">Land</option>
                    <option value="Industrial">Industrial</option>
                    <option value="Hospitality">Hospitality</option>
                    <option value="Healthcare">Healthcare</option>
                    <option value="Educational">Educational</option>
                    <option value="Mixed-use">Mixed-use</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Purpose *</label>
                  <select
                    value={formData.purpose}
                    onChange={(e) => setFormData({...formData, purpose: e.target.value as PropertyPurpose})}
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-semibold"
                  >
                    <option value="Lease">Lease</option>
                    <option value="Sale">Sale</option>
                    <option value="Rent">Rent</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Developer Firm</label>
                  <input 
                    type="text"
                    value={formData.developer}
                    onChange={(e) => setFormData({...formData, developer: e.target.value})}
                    placeholder="e.g. DLF Cybercity Group"
                    className="w-full p-2.5 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Property Owner & Phone</label>
                  <input 
                    type="text"
                    value={formData.owner}
                    onChange={(e) => setFormData({...formData, owner: e.target.value})}
                    placeholder="e.g. Horizon Commercial REIT (+1 555-0192)"
                    className="w-full p-2.5 rounded-xl border border-slate-300"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 2: LOCATION */}
          {currentStep === 2 && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-900 border-b pb-2">Step 2: Location & Geo Coordinates</h3>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="sm:col-span-2">
                  <label className="font-bold text-slate-700 block mb-1">Full Street Address *</label>
                  <input 
                    type="text"
                    value={formData.address}
                    onChange={(e) => setFormData({...formData, address: e.target.value})}
                    placeholder="e.g. Block 4, Financial District Boulevard"
                    className="w-full p-2.5 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">City *</label>
                  <input 
                    type="text"
                    value={formData.city}
                    onChange={(e) => setFormData({...formData, city: e.target.value})}
                    placeholder="e.g. San Francisco"
                    className="w-full p-2.5 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">State / Province</label>
                  <input 
                    type="text"
                    value={formData.state}
                    onChange={(e) => setFormData({...formData, state: e.target.value})}
                    placeholder="e.g. California"
                    className="w-full p-2.5 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Pincode / Zip Code</label>
                  <input 
                    type="text"
                    value={formData.pincode}
                    onChange={(e) => setFormData({...formData, pincode: e.target.value})}
                    placeholder="e.g. 94105"
                    className="w-full p-2.5 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Landmark</label>
                  <input 
                    type="text"
                    value={formData.landmark}
                    onChange={(e) => setFormData({...formData, landmark: e.target.value})}
                    placeholder="e.g. Next to Salesforce Tower"
                    className="w-full p-2.5 rounded-xl border border-slate-300"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 3: PROPERTY DETAILS */}
          {currentStep === 3 && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-900 border-b pb-2">Step 3: Area & Floor Specifications</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Carpet Area (SqFt) *</label>
                  <input 
                    type="number"
                    value={formData.carpetAreaSqFt}
                    onChange={(e) => setFormData({...formData, carpetAreaSqFt: Number(e.target.value)})}
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-bold"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Built-up Area (SqFt)</label>
                  <input 
                    type="number"
                    value={formData.builtUpAreaSqFt}
                    onChange={(e) => setFormData({...formData, builtUpAreaSqFt: Number(e.target.value)})}
                    className="w-full p-2.5 rounded-xl border border-slate-300"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Super Built-up Area (SqFt)</label>
                  <input 
                    type="number"
                    value={formData.superBuiltUpAreaSqFt}
                    onChange={(e) => setFormData({...formData, superBuiltUpAreaSqFt: Number(e.target.value)})}
                    className="w-full p-2.5 rounded-xl border border-slate-300"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 4: CATEGORY SPECIFIC DETAILS (DYNAMIC) */}
          {currentStep === 4 && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-900 border-b pb-2">
                Step 4: Specialized {formData.type} Specifications
              </h3>

              {formData.type === 'Commercial' && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs bg-sky-50/50 p-4 rounded-2xl border border-sky-100">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Office Grade</label>
                    <select
                      value={commercialForm.officeGrade}
                      onChange={(e) => setCommercialForm({...commercialForm, officeGrade: e.target.value as any})}
                      className="w-full p-2 rounded-xl border border-slate-300 font-bold text-sky-900"
                    >
                      <option value="Grade A">Grade A</option>
                      <option value="Grade B">Grade B</option>
                      <option value="Grade C">Grade C</option>
                      <option value="IT Park">IT Park</option>
                      <option value="Business Center">Business Center</option>
                      <option value="SEZ">SEZ</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Floor Level</label>
                    <input type="number" value={commercialForm.floor} onChange={(e) => setCommercialForm({...commercialForm, floor: Number(e.target.value)})} className="w-full p-2 rounded-xl border" />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Workstations Count</label>
                    <input type="number" value={commercialForm.workstations} onChange={(e) => setCommercialForm({...commercialForm, workstations: Number(e.target.value)})} className="w-full p-2 rounded-xl border" />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Meeting Rooms</label>
                    <input type="number" value={commercialForm.meetingRooms} onChange={(e) => setCommercialForm({...commercialForm, meetingRooms: Number(e.target.value)})} className="w-full p-2 rounded-xl border" />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Cabins</label>
                    <input type="number" value={commercialForm.cabins} onChange={(e) => setCommercialForm({...commercialForm, cabins: Number(e.target.value)})} className="w-full p-2 rounded-xl border" />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Power Backup</label>
                    <input type="text" value={commercialForm.powerBackup} onChange={(e) => setCommercialForm({...commercialForm, powerBackup: e.target.value})} className="w-full p-2 rounded-xl border" />
                  </div>
                </div>
              )}

              {formData.type === 'Warehouse' && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs bg-amber-50/50 p-4 rounded-2xl border border-amber-100">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Clear Height (Ft)</label>
                    <input type="number" value={warehouseForm.clearHeightFt} onChange={(e) => setWarehouseForm({...warehouseForm, clearHeightFt: Number(e.target.value)})} className="w-full p-2 rounded-xl border font-bold" />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Floor Load (Tons/SqM)</label>
                    <input type="number" value={warehouseForm.floorCapacityTonsPerSqM} onChange={(e) => setWarehouseForm({...warehouseForm, floorCapacityTonsPerSqM: Number(e.target.value)})} className="w-full p-2 rounded-xl border" />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">FM2 Flooring</label>
                    <select value={warehouseForm.fm2Flooring ? 'yes' : 'no'} onChange={(e) => setWarehouseForm({...warehouseForm, fm2Flooring: e.target.value === 'yes'})} className="w-full p-2 rounded-xl border font-bold">
                      <option value="yes">Yes - FM2 Laser Screed</option>
                      <option value="no">Standard Concrete</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Dock Doors</label>
                    <input type="number" value={warehouseForm.dockDoors} onChange={(e) => setWarehouseForm({...warehouseForm, dockDoors: Number(e.target.value)})} className="w-full p-2 rounded-xl border" />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Power (KVA)</label>
                    <input type="number" value={warehouseForm.powerCapacityKVA} onChange={(e) => setWarehouseForm({...warehouseForm, powerCapacityKVA: Number(e.target.value)})} className="w-full p-2 rounded-xl border" />
                  </div>
                </div>
              )}

              {formData.type === 'Retail' && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs bg-emerald-50/50 p-4 rounded-2xl border border-emerald-100">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Shop / Unit Number</label>
                    <input type="text" value={retailForm.shopNumber} onChange={(e) => setRetailForm({...retailForm, shopNumber: e.target.value})} className="w-full p-2 rounded-xl border font-bold" />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Mall Name</label>
                    <input type="text" value={retailForm.mallOrComplexName} onChange={(e) => setRetailForm({...retailForm, mallOrComplexName: e.target.value})} className="w-full p-2 rounded-xl border" />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Frontage (Ft)</label>
                    <input type="number" value={retailForm.frontageFt} onChange={(e) => setRetailForm({...retailForm, frontageFt: Number(e.target.value)})} className="w-full p-2 rounded-xl border font-bold" />
                  </div>
                </div>
              )}

              {formData.type === 'Land' && (
                <div className="grid grid-cols-2 sm:grid-cols-3 gap-3 text-xs bg-green-50/50 p-4 rounded-2xl border border-green-100">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Survey Number</label>
                    <input type="text" value={landForm.surveyNumber} onChange={(e) => setLandForm({...landForm, surveyNumber: e.target.value})} className="w-full p-2 rounded-xl border font-mono font-bold" />
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Zone</label>
                    <select value={landForm.zone} onChange={(e) => setLandForm({...landForm, zone: e.target.value as any})} className="w-full p-2 rounded-xl border font-bold">
                      <option value="Commercial Zone">Commercial Zone</option>
                      <option value="Industrial Zone">Industrial Zone</option>
                      <option value="Residential Zone">Residential Zone</option>
                      <option value="Agriculture">Agriculture</option>
                    </select>
                  </div>
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">FSI Ratio</label>
                    <input type="number" step="0.1" value={landForm.fsiRatio} onChange={(e) => setLandForm({...landForm, fsiRatio: Number(e.target.value)})} className="w-full p-2 rounded-xl border font-bold" />
                  </div>
                </div>
              )}

              {['Residential', 'Industrial', 'Hospitality', 'Healthcare', 'Educational', 'Mixed-use'].includes(formData.type || '') && (
                <p className="text-xs text-slate-500 italic">Standard floor plate and area specs configured for {formData.type}. Proceed to Financials.</p>
              )}
            </div>
          )}

          {/* STEP 5: FINANCIALS */}
          {currentStep === 5 && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-900 border-b pb-2">Step 5: Commercial Financial Terms</h3>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Asking Rate / Price *</label>
                  <input 
                    type="number"
                    value={formData.price}
                    onChange={(e) => setFormData({...formData, price: Number(e.target.value)})}
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-extrabold text-blue-700"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Unit Type</label>
                  <select
                    value={formData.priceUnit}
                    onChange={(e) => setFormData({...formData, priceUnit: e.target.value as any})}
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-semibold"
                  >
                    <option value="sqft">Per SqFt Rate ($/sqft)</option>
                    <option value="total">Total Lump Sum Price</option>
                    <option value="monthly">Monthly Lease Amount</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Lock-in Period (Months)</label>
                  <input 
                    type="number"
                    value={commercialForm.lockInMonths}
                    onChange={(e) => setCommercialForm({...commercialForm, lockInMonths: Number(e.target.value)})}
                    className="w-full p-2.5 rounded-xl border border-slate-300"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 6: IMAGES */}
          {currentStep === 6 && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-900 border-b pb-2">Step 6: Images & Media URLs</h3>
              <div className="space-y-3 text-xs">
                {formData.images?.map((img, idx) => (
                  <div key={idx} className="flex gap-2">
                    <input 
                      type="text"
                      value={img}
                      onChange={(e) => {
                        const copy = [...(formData.images || [])];
                        copy[idx] = e.target.value;
                        setFormData({...formData, images: copy});
                      }}
                      className="flex-1 p-2.5 rounded-xl border border-slate-300 text-xs"
                    />
                  </div>
                ))}
              </div>
            </div>
          )}

          {/* STEP 7: DOCUMENTS */}
          {currentStep === 7 && (
            <div className="space-y-4">
              <h3 className="text-sm font-bold text-slate-900 border-b pb-2">Step 7: Attach Documents & Title Deeds</h3>
              <p className="text-xs text-slate-500">Sanctioned Building Plans, Title Clearances, and Occupancy Certificates auto-linked to Supabase document vault.</p>
              <div className="p-4 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-700">
                ✓ Sanctioned_Master_Plan.pdf (Attached)
              </div>
            </div>
          )}

          {/* STEP 8: PREVIEW & AI COPYWRITING */}
          {currentStep === 8 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b pb-2">
                <h3 className="text-sm font-bold text-slate-900">Step 8: Property Preview & AI Marketing Pitch</h3>
                <button
                  onClick={handleGenerateAIDescription}
                  disabled={isGeneratingAI}
                  className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-amber-500 to-amber-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-md hover:brightness-110 transition disabled:opacity-50"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  {isGeneratingAI ? 'Generating AI Pitch...' : 'AI Generate Description'}
                </button>
              </div>

              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3 text-xs">
                <div>
                  <span className="font-bold text-slate-900 text-sm">{formData.title || 'Untitled Property'}</span>
                  <p className="text-slate-500">{formData.type} • {formData.purpose} • {formData.city}</p>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Generated Marketing Description:</label>
                  <textarea 
                    rows={4}
                    value={formData.description}
                    onChange={(e) => setFormData({...formData, description: e.target.value})}
                    placeholder="Click 'AI Generate Description' to draft a high-converting executive summary..."
                    className="w-full p-2.5 rounded-xl border border-slate-300 text-xs leading-relaxed"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 9: PUBLISH */}
          {currentStep === 9 && (
            <div className="p-8 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-lg">
                <Check className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">Ready to Publish Property to ERP Inventory</h3>
              <p className="text-xs text-slate-600 max-w-md mx-auto">
                Property will immediately be indexed for AI lead matchmaking, site visit schedules, and formal proposal generation.
              </p>
              <button
                onClick={handlePublish}
                className="px-8 py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs shadow-xl shadow-blue-600/30 transition active:scale-95"
              >
                Publish Listing Now
              </button>
            </div>
          )}

        </div>

        {/* Wizard Footer Navigation */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-between items-center">
          <button
            onClick={() => setCurrentStep(prev => Math.max(1, prev - 1))}
            disabled={currentStep === 1}
            className="px-4 py-2 rounded-xl bg-slate-200 text-slate-800 font-bold text-xs disabled:opacity-40 flex items-center gap-1"
          >
            <ChevronLeft className="w-4 h-4" /> Previous
          </button>

          {currentStep < 9 && (
            <button
              onClick={() => setCurrentStep(prev => Math.min(9, prev + 1))}
              className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-1 shadow-md"
            >
              Next Step <ChevronRight className="w-4 h-4" />
            </button>
          )}
        </div>

      </div>
    </div>
  );
};
