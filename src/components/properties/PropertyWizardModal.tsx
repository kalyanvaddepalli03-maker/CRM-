import React, { useState, useEffect, useRef } from 'react';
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
  Home,
  MapPin, 
  DollarSign, 
  Image as ImageIcon, 
  FileText, 
  Eye, 
  Send,
  Plus,
  Trash2,
  Pencil,
  ExternalLink,
  Upload,
  UploadCloud,
  Camera,
  Star,
  FileUp
} from 'lucide-react';
import { BaseProperty, PropertyType, PropertyPurpose, PropertyStatus } from '../../types';
import { generateAIDescription } from '../../services/aiService';

interface PropertyWizardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveProperty: (prop: BaseProperty) => void;
  currency: string;
  propertyToEdit?: BaseProperty | null;
}

export const PropertyWizardModal: React.FC<PropertyWizardModalProps> = ({
  isOpen,
  onClose,
  onSaveProperty,
  currency,
  propertyToEdit
}) => {
  if (!isOpen) return null;

  const [currentStep, setCurrentStep] = useState(1);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);

  // File Upload Refs & Helpers
  const fileInputRef = useRef<HTMLInputElement>(null);
  const docInputRef = useRef<HTMLInputElement>(null);
  const [imageUrlInput, setImageUrlInput] = useState('');

  const handleDeviceImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const fileList: File[] = Array.from(files);
    const newImages: string[] = [];
    let loadedCount = 0;

    fileList.forEach((file: File) => {
      const reader = new FileReader();
      reader.onload = (event) => {
        if (event.target?.result) {
          newImages.push(event.target.result as string);
        }
        loadedCount++;
        if (loadedCount === fileList.length) {
          setFormData(prev => ({
            ...prev,
            images: [...(prev.images || []), ...newImages]
          }));
        }
      };
      reader.readAsDataURL(file);
    });

    if (e.target) {
      e.target.value = '';
    }
  };

  const handleAddImageUrl = () => {
    if (!imageUrlInput.trim()) return;
    setFormData(prev => ({
      ...prev,
      images: [...(prev.images || []), imageUrlInput.trim()]
    }));
    setImageUrlInput('');
  };

  const handleRemoveImage = (indexToRemove: number) => {
    setFormData(prev => ({
      ...prev,
      images: (prev.images || []).filter((_, idx) => idx !== indexToRemove)
    }));
  };

  const handleSetCoverImage = (indexToMakeCover: number) => {
    setFormData(prev => {
      const images = [...(prev.images || [])];
      if (indexToMakeCover <= 0 || indexToMakeCover >= images.length) return prev;
      const [selected] = images.splice(indexToMakeCover, 1);
      images.unshift(selected);
      return { ...prev, images };
    });
  };

  const handleDeviceDocUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;

    const fileList: File[] = Array.from(files);
    const newDocs: string[] = [];
    fileList.forEach((f: File) => newDocs.push(f.name));

    setFormData(prev => ({
      ...prev,
      documents: [...(prev.documents || []), ...newDocs]
    }));

    if (e.target) {
      e.target.value = '';
    }
  };

  // Form State
  const [formData, setFormData] = useState<Partial<BaseProperty>>({
    code: '',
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
    googleMapLocation: '',
    googleMapsUrl: '',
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
    premisesType: 'Fully Furnished / Plug and Play' as string,
    otherDetails: '',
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
    maintenancePerSqFt: 15, // Maintenance Charges (INR / Sq. ft. / Month)
    carParkingCharges: 3500, // Car Parking Charges (INR / Slot / Month)
    rentEscalation: '15% Every 3 Years', // Rent Escalation
    interestFreeSecurityDepositMonths: 6, // Interest Free Refundable Security Deposit
    leaseTermYears: 5, // Lease Term (Years)
    lockInYears: 3, // Lock-in Period (Years)
    availability: 'Immediate Possession', // Availability
    gstPercent: 18,
    escalationPercent: 5,
    lockInMonths: 36,
    leasePeriodMonths: 60,
    noticePeriodMonths: 6
  });

  // Warehouse Specific
  const [warehouseForm, setWarehouseForm] = useState({
    dimensionsFt: '250 x 300 Ft',
    clearHeightFt: 36,
    floorTypeAndLoad: 'FM2 Laser Screed Floor (8 Tons / SqM Load)',
    dockOpeningsAndHeight: '10 Dock Openings (Height: 4 Ft) with Hydraulic Levelers',
    airCirculation: 'Ridge Ventilators & Louvre Vents (6 Air Changes per hour)',
    setbacksFt: 'Front: 50 Ft, Side: 30 Ft, Rear: 30 Ft',
    apronRoad: '60 Ft Heavy-Duty Concrete Apron Road with 90 Ft Turning Radius',
    powerAndBackup: '1000 KVA Transformer with 100% DG Power Backup',
    landAreaAndParking: '5.0 Acres Total Land | 20 Truck Bays & 40 Car Slots',
    landConversionAndApprovals: 'Industrial CLU Converted, Zoning NOC & PCB Approved',
    laborQuartersAndWashrooms: 'Onsite Labor Quarters (Capacity 50) & 6 Washroom Blocks',
    fireInfraAndNOC: 'ESFR Sprinkler System, Hydrant Network, State Fire NOC Approved',
    floorCapacityTonsPerSqM: 8,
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
    approvals: ['Zoning Approved', 'Fire NOC', 'Industrial CLU'],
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

  // Residential Specific
  const [residentialForm, setResidentialForm] = useState({
    subType: 'Apartment' as string,
    floors: 'G+1 Floors' as string,
    totalFloors: 25 as number | string,
    facing: 'East' as string,
    bedrooms: '3 BHK' as string,
    bathrooms: 3,
    balconies: 2,
    propertyTypeOption: 'Villa' as string,
    ageOfConstruction: '0-1 Years (Brand New)' as string,
    approvedBy: 'GHMC / Municipal Corporation' as string,
    layoutApprovedBy: 'HMDA Approved Layout' as string,
    possession: '' as string,
    water: '24/7 Borewell & Municipal Water' as string,
    gatedCommunity: 'Gated Community' as string,
    furnishing: 'Semi Furnished' as string,
    reraRegNumber: 'P02400001234',
    builderName: 'Prestige Group',
    otherDetails: ''
  });

  useEffect(() => {
    if (isOpen) {
      setCurrentStep(1);
      if (propertyToEdit) {
        setFormData({
          id: propertyToEdit.id,
          code: propertyToEdit.code,
          title: propertyToEdit.title,
          type: propertyToEdit.type,
          purpose: propertyToEdit.purpose,
          status: propertyToEdit.status,
          developer: propertyToEdit.developer || '',
          owner: propertyToEdit.owner || '',
          ownerContact: propertyToEdit.ownerContact || '',
          price: propertyToEdit.price,
          priceUnit: propertyToEdit.priceUnit,
          currency: propertyToEdit.currency || (currency as any) || 'USD',
          address: propertyToEdit.address,
          city: propertyToEdit.city,
          state: propertyToEdit.state,
          pincode: propertyToEdit.pincode,
          country: propertyToEdit.country || 'USA',
          latitude: propertyToEdit.latitude || 37.7749,
          longitude: propertyToEdit.longitude || -122.4194,
          landmark: propertyToEdit.landmark || '',
          googleMapLocation: propertyToEdit.googleMapLocation || propertyToEdit.googleMapsUrl || '',
          googleMapsUrl: propertyToEdit.googleMapsUrl || propertyToEdit.googleMapLocation || '',
          carpetAreaSqFt: propertyToEdit.carpetAreaSqFt,
          builtUpAreaSqFt: propertyToEdit.builtUpAreaSqFt,
          superBuiltUpAreaSqFt: propertyToEdit.superBuiltUpAreaSqFt,
          images: propertyToEdit.images && propertyToEdit.images.length > 0 ? propertyToEdit.images : ['https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80'],
          documents: propertyToEdit.documents || [],
          description: propertyToEdit.description || '',
          remarks: propertyToEdit.remarks || '',
          createdBy: propertyToEdit.createdBy || 'Sarah Jenkins (Broker)',
          createdAt: propertyToEdit.createdAt || new Date().toISOString().split('T')[0]
        });

        if (propertyToEdit.commercialDetails) {
          setCommercialForm(prev => ({
            ...prev,
            ...propertyToEdit.commercialDetails,
            maintenancePerSqFt: propertyToEdit.maintenancePerSqFt || propertyToEdit.commercialDetails?.maintenancePerSqFt || 15,
            carParkingCharges: propertyToEdit.carParkingCharges || propertyToEdit.commercialDetails?.carParkingCharges || 3500,
            rentEscalation: propertyToEdit.rentEscalation || propertyToEdit.commercialDetails?.rentEscalation || '15% Every 3 Years',
            interestFreeSecurityDepositMonths: propertyToEdit.interestFreeSecurityDepositMonths || propertyToEdit.commercialDetails?.interestFreeSecurityDepositMonths || 6,
            leaseTermYears: propertyToEdit.leaseTermYears || (propertyToEdit.commercialDetails?.leasePeriodMonths ? Math.round(propertyToEdit.commercialDetails.leasePeriodMonths / 12) : 5),
            lockInYears: propertyToEdit.lockInYears || (propertyToEdit.commercialDetails?.lockInMonths ? Math.round(propertyToEdit.commercialDetails.lockInMonths / 12) : 3),
            availability: propertyToEdit.availability || propertyToEdit.commercialDetails?.availability || 'Immediate Possession'
          }));
        }

        if (propertyToEdit.warehouseDetails) {
          setWarehouseForm(prev => ({
            ...prev,
            ...propertyToEdit.warehouseDetails,
            dimensionsFt: propertyToEdit.warehouseDetails?.dimensionsFt || '250 x 300 Ft',
            clearHeightFt: propertyToEdit.warehouseDetails?.clearHeightFt || 36,
            floorTypeAndLoad: propertyToEdit.warehouseDetails?.floorTypeAndLoad || 'FM2 Laser Screed Floor (8 Tons / SqM Load)',
            dockOpeningsAndHeight: propertyToEdit.warehouseDetails?.dockOpeningsAndHeight || '10 Dock Openings (Height: 4 Ft) with Hydraulic Levelers',
            airCirculation: propertyToEdit.warehouseDetails?.airCirculation || 'Ridge Ventilators & Louvre Vents (6 Air Changes per hour)',
            setbacksFt: propertyToEdit.warehouseDetails?.setbacksFt || 'Front: 50 Ft, Side: 30 Ft, Rear: 30 Ft',
            apronRoad: propertyToEdit.warehouseDetails?.apronRoad || '60 Ft Heavy-Duty Concrete Apron Road with 90 Ft Turning Radius',
            powerAndBackup: propertyToEdit.warehouseDetails?.powerAndBackup || '1000 KVA Transformer with 100% DG Power Backup',
            landAreaAndParking: propertyToEdit.warehouseDetails?.landAreaAndParking || '5.0 Acres Total Land | 20 Truck Bays & 40 Car Slots',
            landConversionAndApprovals: propertyToEdit.warehouseDetails?.landConversionAndApprovals || 'Industrial CLU Converted, Zoning NOC & PCB Approved',
            laborQuartersAndWashrooms: propertyToEdit.warehouseDetails?.laborQuartersAndWashrooms || 'Onsite Labor Quarters (Capacity 50) & 6 Washroom Blocks',
            fireInfraAndNOC: propertyToEdit.warehouseDetails?.fireInfraAndNOC || 'ESFR Sprinkler System, Hydrant Network, State Fire NOC Approved'
          }));
        }

        if (propertyToEdit.retailDetails) {
          setRetailForm(prev => ({ ...prev, ...propertyToEdit.retailDetails }));
        }

        if (propertyToEdit.landDetails) {
          setLandForm(prev => ({ ...prev, ...propertyToEdit.landDetails }));
        }

        if (propertyToEdit.residentialDetails) {
          setResidentialForm(prev => ({
            ...prev,
            ...propertyToEdit.residentialDetails,
            subType: propertyToEdit.residentialDetails.subType || 'Apartment',
            floors: propertyToEdit.residentialDetails.floors || (propertyToEdit.residentialDetails.floorNumber ? `${propertyToEdit.residentialDetails.floorNumber} Floor` : 'G+1 Floors'),
            facing: propertyToEdit.residentialDetails.facing || 'East',
            bedrooms: String(propertyToEdit.residentialDetails.bedrooms || '3 BHK').includes('BHK') ? String(propertyToEdit.residentialDetails.bedrooms) : `${propertyToEdit.residentialDetails.bedrooms} BHK`,
            ageOfConstruction: propertyToEdit.residentialDetails.ageOfConstruction || '0-1 Years (Brand New)',
            approvedBy: propertyToEdit.residentialDetails.approvedBy || 'GHMC / Municipal Corporation',
            layoutApprovedBy: propertyToEdit.residentialDetails.layoutApprovedBy || 'HMDA Approved Layout',
            possession: propertyToEdit.residentialDetails.possession || '',
            water: propertyToEdit.residentialDetails.water || '24/7 Borewell & Municipal Water',
            gatedCommunity: propertyToEdit.residentialDetails.gatedCommunity || 'Gated Community'
          }));
        }
      } else {
        setFormData({
          code: '',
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
          googleMapLocation: '',
          googleMapsUrl: '',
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
      }
    }
  }, [isOpen, propertyToEdit, currency]);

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
      code: formData.code?.trim() || `PROP-${Math.floor(1000 + Math.random() * 9000)}`,
      id: propertyToEdit ? propertyToEdit.id : (formData.id || `prop-${Date.now()}`),
      maintenancePerSqFt: commercialForm.maintenancePerSqFt,
      carParkingCharges: commercialForm.carParkingCharges,
      rentEscalation: commercialForm.rentEscalation,
      interestFreeSecurityDepositMonths: commercialForm.interestFreeSecurityDepositMonths,
      leaseTermYears: commercialForm.leaseTermYears,
      lockInYears: commercialForm.lockInYears,
      availability: commercialForm.availability || formData.availability || 'Immediate Possession',
      commercialDetails: formData.type === 'Commercial' ? commercialForm : undefined,
      warehouseDetails: formData.type === 'Warehouse' ? warehouseForm : undefined,
      retailDetails: formData.type === 'Retail' ? retailForm : undefined,
      landDetails: formData.type === 'Land' ? landForm : undefined,
      residentialDetails: formData.type === 'Residential' ? residentialForm : undefined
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
            <h2 className="text-base sm:text-lg font-bold text-white flex items-center gap-2">
              {propertyToEdit ? (
                <>
                  <Pencil className="w-5 h-5 text-amber-400" />
                  Edit Property Listing ({propertyToEdit.code})
                </>
              ) : (
                'Create Enterprise Property Listing'
              )}
            </h2>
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
                    value={formData.code || ''}
                    onChange={(e) => setFormData({...formData, code: e.target.value})}
                    placeholder="e.g. COMM-8012, RES-101, or custom ID"
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-mono bg-white focus:border-blue-500 focus:ring-2 focus:ring-blue-500/20 outline-none"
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
                  <label className="font-bold text-slate-700 block mb-1">Listing Status *</label>
                  <select
                    value={formData.status}
                    onChange={(e) => setFormData({...formData, status: e.target.value as PropertyStatus})}
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-semibold"
                  >
                    <option value="Available">Available</option>
                    <option value="Reserved">Reserved</option>
                    <option value="Negotiation">Negotiation</option>
                    <option value="Sold">Sold</option>
                    <option value="Leased">Leased</option>
                    <option value="Sold Out">Sold Out</option>
                    <option value="Leased Out">Leased Out</option>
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

                {/* Google Map Location Option */}
                <div className="sm:col-span-2 bg-slate-50 p-4 rounded-2xl border border-slate-200/80 space-y-2">
                  <div className="flex items-center justify-between">
                    <label className="font-bold text-slate-800 text-xs flex items-center gap-2">
                      <MapPin className="w-4 h-4 text-red-500" /> Google Map Location
                    </label>
                    <span className="text-[10px] font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-100">
                      Google Maps Link / URL / Plus Code
                    </span>
                  </div>
                  <div className="relative">
                    <input 
                      type="text"
                      value={formData.googleMapLocation || formData.googleMapsUrl || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        let lat = formData.latitude;
                        let lng = formData.longitude;
                        // Auto-parse lat/lng if format like @37.7749,-122.4194 or q=37.7749,-122.4194 or 37.7749,-122.4194
                        const match = val.match(/@?(-?\d+\.\d+),\s*(-?\d+\.\d+)/) || val.match(/q=(-?\d+\.\d+),\s*(-?\d+\.\d+)/);
                        if (match) {
                          lat = parseFloat(match[1]);
                          lng = parseFloat(match[2]);
                        }
                        setFormData({
                          ...formData, 
                          googleMapLocation: val, 
                          googleMapsUrl: val,
                          latitude: lat,
                          longitude: lng
                        });
                      }}
                      placeholder="e.g. https://maps.google.com/?q=37.7749,-122.4194 or 37.7749, -122.4194"
                      className="w-full p-2.5 pr-24 rounded-xl border border-slate-300 bg-white focus:border-blue-500 font-sans text-xs"
                    />
                    {(formData.googleMapLocation || formData.googleMapsUrl) && (
                      <a
                        href={(formData.googleMapLocation || formData.googleMapsUrl)?.startsWith('http') 
                          ? (formData.googleMapLocation || formData.googleMapsUrl) 
                          : `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(formData.googleMapLocation || formData.googleMapsUrl || '')}`}
                        target="_blank"
                        rel="noreferrer"
                        className="absolute right-2 top-2 px-2.5 py-1 rounded-lg bg-blue-50 hover:bg-blue-100 text-blue-700 font-bold text-[11px] flex items-center gap-1 transition"
                      >
                        <ExternalLink className="w-3 h-3" /> Test Link
                      </a>
                    )}
                  </div>
                  <p className="text-[10px] text-slate-500">
                    Paste a Google Maps location link or share URL to allow direct map navigation on property sheets.
                  </p>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Latitude</label>
                  <input 
                    type="number"
                    step="0.0001"
                    value={formData.latitude}
                    onChange={(e) => setFormData({...formData, latitude: parseFloat(e.target.value) || 0})}
                    placeholder="37.7749"
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-mono"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Longitude</label>
                  <input 
                    type="number"
                    step="0.0001"
                    value={formData.longitude}
                    onChange={(e) => setFormData({...formData, longitude: parseFloat(e.target.value) || 0})}
                    placeholder="-122.4194"
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-mono"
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
                <div className="space-y-3 bg-sky-50/50 p-4 rounded-2xl border border-sky-100 text-xs">
                  {/* Premises Type with Sub Columns */}
                  <div className="bg-white p-3 rounded-xl border border-sky-200/80 space-y-2">
                    <label className="font-bold text-slate-800 text-xs flex items-center justify-between">
                      <span>Premises Type</span>
                      <span className="text-[10px] text-blue-600 font-semibold bg-blue-50 px-2 py-0.5 rounded">Commercial Fit-out Specification</span>
                    </label>
                    <div className="grid grid-cols-1 sm:grid-cols-3 gap-2">
                      {[
                        'Fully Furnished / Plug and Play',
                        'Warm Shell',
                        'Bare Shell'
                      ].map((typeOption) => (
                        <button
                          key={typeOption}
                          type="button"
                          onClick={() => setCommercialForm({...commercialForm, premisesType: typeOption})}
                          className={`px-3 py-2 rounded-xl text-xs font-bold border transition text-center flex items-center justify-center gap-1.5 ${
                            commercialForm.premisesType === typeOption
                              ? 'bg-blue-600 text-white border-blue-600 shadow-sm ring-2 ring-blue-500/20'
                              : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {typeOption}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Office Grade</label>
                      <select
                        value={commercialForm.officeGrade}
                        onChange={(e) => setCommercialForm({...commercialForm, officeGrade: e.target.value as any})}
                        className="w-full p-2 rounded-xl border border-slate-300 font-bold text-sky-900 bg-white"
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
                      <input type="number" value={commercialForm.floor} onChange={(e) => setCommercialForm({...commercialForm, floor: Number(e.target.value)})} className="w-full p-2 rounded-xl border bg-white" />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Workstations Count</label>
                      <input type="number" value={commercialForm.workstations} onChange={(e) => setCommercialForm({...commercialForm, workstations: Number(e.target.value)})} className="w-full p-2 rounded-xl border bg-white" />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Meeting Rooms</label>
                      <input type="number" value={commercialForm.meetingRooms} onChange={(e) => setCommercialForm({...commercialForm, meetingRooms: Number(e.target.value)})} className="w-full p-2 rounded-xl border bg-white" />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Cabins</label>
                      <input type="number" value={commercialForm.cabins} onChange={(e) => setCommercialForm({...commercialForm, cabins: Number(e.target.value)})} className="w-full p-2 rounded-xl border bg-white" />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Power Backup</label>
                      <input type="text" value={commercialForm.powerBackup} onChange={(e) => setCommercialForm({...commercialForm, powerBackup: e.target.value})} className="w-full p-2 rounded-xl border bg-white" />
                    </div>
                  </div>
                </div>
              )}

              {formData.type === 'Warehouse' && (
                <div className="space-y-3 bg-amber-50/60 p-4 rounded-2xl border border-amber-200">
                  <div className="flex items-center justify-between border-b border-amber-200 pb-2">
                    <span className="font-bold text-slate-800 text-xs uppercase tracking-wide">Warehouse Technical & Property Specifications</span>
                    <span className="text-[10px] font-bold bg-amber-200 text-amber-900 px-2 py-0.5 rounded">12 Core Parameters</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                    {/* 1. Warehouse Dimensions (in Ft) */}
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">1. Warehouse Dimensions (in Ft)</label>
                      <input 
                        type="text" 
                        value={warehouseForm.dimensionsFt} 
                        onChange={(e) => setWarehouseForm({...warehouseForm, dimensionsFt: e.target.value})} 
                        placeholder="e.g. 250 x 300 Ft" 
                        className="w-full p-2 rounded-xl border border-slate-300 bg-white font-semibold text-slate-900" 
                      />
                    </div>

                    {/* 2. Floor to Ceiling Height (in Ft) */}
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">2. Floor to Ceiling Height (in Ft)</label>
                      <input 
                        type="number" 
                        value={warehouseForm.clearHeightFt} 
                        onChange={(e) => setWarehouseForm({...warehouseForm, clearHeightFt: Number(e.target.value)})} 
                        placeholder="e.g. 36" 
                        className="w-full p-2 rounded-xl border border-slate-300 bg-white font-bold text-amber-900" 
                      />
                    </div>

                    {/* 3. Floor Type & Load Capacity (Ton/Sqm) */}
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">3. Floor Type & Load Capacity (Ton/Sqm)</label>
                      <input 
                        type="text" 
                        value={warehouseForm.floorTypeAndLoad} 
                        onChange={(e) => setWarehouseForm({...warehouseForm, floorTypeAndLoad: e.target.value})} 
                        placeholder="e.g. FM2 Laser Screed (8 Tons / SqM Load)" 
                        className="w-full p-2 rounded-xl border border-slate-300 bg-white font-semibold text-slate-900" 
                      />
                    </div>

                    {/* 4. Dock Openings & Dock Height */}
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">4. Dock Openings & Dock Height</label>
                      <input 
                        type="text" 
                        value={warehouseForm.dockOpeningsAndHeight} 
                        onChange={(e) => setWarehouseForm({...warehouseForm, dockOpeningsAndHeight: e.target.value})} 
                        placeholder="e.g. 10 Docks (Height: 4 Ft) with Hydraulic Levelers" 
                        className="w-full p-2 rounded-xl border border-slate-300 bg-white font-semibold text-slate-900" 
                      />
                    </div>

                    {/* 5. Air Circulation & Ventilation */}
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">5. Air Circulation & Ventilation</label>
                      <input 
                        type="text" 
                        value={warehouseForm.airCirculation} 
                        onChange={(e) => setWarehouseForm({...warehouseForm, airCirculation: e.target.value})} 
                        placeholder="e.g. Ridge Ventilators & Louvre Vents (6 Air Changes/hr)" 
                        className="w-full p-2 rounded-xl border border-slate-300 bg-white font-semibold text-slate-900" 
                      />
                    </div>

                    {/* 6. Setbacks (in ft) */}
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">6. Setbacks (in Ft)</label>
                      <input 
                        type="text" 
                        value={warehouseForm.setbacksFt} 
                        onChange={(e) => setWarehouseForm({...warehouseForm, setbacksFt: e.target.value})} 
                        placeholder="e.g. Front: 50 Ft, Side: 30 Ft, Rear: 30 Ft" 
                        className="w-full p-2 rounded-xl border border-slate-300 bg-white font-semibold text-slate-900" 
                      />
                    </div>

                    {/* 7. Apron Road */}
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">7. Apron Road</label>
                      <input 
                        type="text" 
                        value={warehouseForm.apronRoad} 
                        onChange={(e) => setWarehouseForm({...warehouseForm, apronRoad: e.target.value})} 
                        placeholder="e.g. 60 Ft Heavy-Duty Concrete Apron Road with 90 Ft Turning Radius" 
                        className="w-full p-2 rounded-xl border border-slate-300 bg-white font-semibold text-slate-900" 
                      />
                    </div>

                    {/* 8. Power Availability & Backup */}
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">8. Power Availability & Backup</label>
                      <input 
                        type="text" 
                        value={warehouseForm.powerAndBackup} 
                        onChange={(e) => setWarehouseForm({...warehouseForm, powerAndBackup: e.target.value})} 
                        placeholder="e.g. 1000 KVA Dedicated Transformer + 100% DG Backup" 
                        className="w-full p-2 rounded-xl border border-slate-300 bg-white font-semibold text-slate-900" 
                      />
                    </div>

                    {/* 9. Land Area & Parking */}
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">9. Land Area & Parking</label>
                      <input 
                        type="text" 
                        value={warehouseForm.landAreaAndParking} 
                        onChange={(e) => setWarehouseForm({...warehouseForm, landAreaAndParking: e.target.value})} 
                        placeholder="e.g. 5.0 Acres Land, 20 Truck Bays, 40 Car Slots" 
                        className="w-full p-2 rounded-xl border border-slate-300 bg-white font-semibold text-slate-900" 
                      />
                    </div>

                    {/* 10. Land Conversion & Approvals */}
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">10. Land Conversion & Approvals</label>
                      <input 
                        type="text" 
                        value={warehouseForm.landConversionAndApprovals} 
                        onChange={(e) => setWarehouseForm({...warehouseForm, landConversionAndApprovals: e.target.value})} 
                        placeholder="e.g. Industrial CLU Converted, Zoning NOC & PCB Approved" 
                        className="w-full p-2 rounded-xl border border-slate-300 bg-white font-semibold text-slate-900" 
                      />
                    </div>

                    {/* 11. Labor Quarters & Washrooms */}
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">11. Labor Quarters & Washrooms</label>
                      <input 
                        type="text" 
                        value={warehouseForm.laborQuartersAndWashrooms} 
                        onChange={(e) => setWarehouseForm({...warehouseForm, laborQuartersAndWashrooms: e.target.value})} 
                        placeholder="e.g. Onsite Labor Quarters (Capacity 50) & 6 Washroom Blocks" 
                        className="w-full p-2 rounded-xl border border-slate-300 bg-white font-semibold text-slate-900" 
                      />
                    </div>

                    {/* 12. Fire Infrastructure & NOC */}
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">12. Fire Infrastructure & NOC</label>
                      <input 
                        type="text" 
                        value={warehouseForm.fireInfraAndNOC} 
                        onChange={(e) => setWarehouseForm({...warehouseForm, fireInfraAndNOC: e.target.value})} 
                        placeholder="e.g. ESFR Sprinklers, Hydrant Network, Fire NOC Approved" 
                        className="w-full p-2 rounded-xl border border-slate-300 bg-white font-semibold text-slate-900" 
                      />
                    </div>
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

              {formData.type === 'Residential' && (
                <div className="space-y-4 bg-purple-50/50 p-4.5 rounded-2xl border border-purple-100 text-xs">
                  <div className="flex items-center justify-between border-b border-purple-200/60 pb-2">
                    <label className="font-bold text-slate-800 text-xs flex items-center gap-2">
                      <Home className="w-4 h-4 text-purple-600" /> Residential Type Details & Specifications
                    </label>
                    <span className="text-[10px] font-bold text-purple-700 bg-purple-100 px-2 py-0.5 rounded border border-purple-200">
                      10 Residential Parameters
                    </span>
                  </div>

                  {/* 1. Villa / Indp House / Category Options */}
                  <div className="bg-white p-3 rounded-xl border border-purple-200/80 space-y-2">
                    <label className="font-bold text-slate-800 text-xs block">
                      1. Villa / Indp House / Property Sub-Type
                    </label>
                    <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
                      {[
                        'Villa',
                        'Independent House',
                        'Apartment / Flat',
                        'Builder Floor / Penthouse'
                      ].map((subOpt) => (
                        <button
                          key={subOpt}
                          type="button"
                          onClick={() => setResidentialForm({...residentialForm, subType: subOpt, propertyTypeOption: subOpt})}
                          className={`px-3 py-2 rounded-xl text-xs font-bold border transition text-center flex items-center justify-center ${
                            (residentialForm.subType === subOpt || residentialForm.propertyTypeOption === subOpt)
                              ? 'bg-purple-600 text-white border-purple-600 shadow-sm ring-2 ring-purple-500/20'
                              : 'bg-slate-50 text-slate-700 border-slate-200 hover:bg-slate-100'
                          }`}
                        >
                          {subOpt}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Grid for the other 9 fields */}
                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                    {/* 2. Floors */}
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">2. Floors</label>
                      <input 
                        type="text" 
                        value={residentialForm.floors} 
                        onChange={(e) => setResidentialForm({...residentialForm, floors: e.target.value})} 
                        placeholder="e.g. G+1 Floors, 12th Floor (Out of 25)" 
                        className="w-full p-2.5 rounded-xl border border-slate-300 bg-white font-semibold text-slate-900" 
                      />
                    </div>

                    {/* 3. Facing */}
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">3. Facing</label>
                      <select 
                        value={residentialForm.facing} 
                        onChange={(e) => setResidentialForm({...residentialForm, facing: e.target.value})} 
                        className="w-full p-2.5 rounded-xl border border-slate-300 bg-white font-bold text-slate-900"
                      >
                        <option value="East">East Facing</option>
                        <option value="West">West Facing</option>
                        <option value="North">North Facing</option>
                        <option value="South">South Facing</option>
                        <option value="North-East">North-East Facing</option>
                        <option value="South-East">South-East Facing</option>
                        <option value="North-West">North-West Facing</option>
                        <option value="South-West">South-West Facing</option>
                      </select>
                    </div>

                    {/* 4. Bedrooms */}
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">4. Bedrooms</label>
                      <select 
                        value={residentialForm.bedrooms} 
                        onChange={(e) => setResidentialForm({...residentialForm, bedrooms: e.target.value})} 
                        className="w-full p-2.5 rounded-xl border border-slate-300 bg-white font-bold text-slate-900"
                      >
                        <option value="1 BHK">1 BHK</option>
                        <option value="2 BHK">2 BHK</option>
                        <option value="3 BHK">3 BHK</option>
                        <option value="4 BHK">4 BHK</option>
                        <option value="5+ BHK / Duplex">5+ BHK / Duplex</option>
                        <option value="Studio Apartment">Studio Apartment</option>
                      </select>
                    </div>

                    {/* 5. Age of construction */}
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">5. Age of Construction</label>
                      <select 
                        value={residentialForm.ageOfConstruction} 
                        onChange={(e) => setResidentialForm({...residentialForm, ageOfConstruction: e.target.value})} 
                        className="w-full p-2.5 rounded-xl border border-slate-300 bg-white font-semibold text-slate-900"
                      >
                        <option value="Under Construction">Under Construction</option>
                        <option value="New Launch / Off-Plan">New Launch / Off-Plan</option>
                        <option value="0-1 Years (Brand New)">0-1 Years (Brand New)</option>
                        <option value="1-5 Years">1-5 Years</option>
                        <option value="5-10 Years">5-10 Years</option>
                        <option value="10+ Years">10+ Years</option>
                      </select>
                    </div>

                    {/* 6. Approved By */}
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">6. Approved By</label>
                      <input 
                        type="text" 
                        value={residentialForm.approvedBy} 
                        onChange={(e) => setResidentialForm({...residentialForm, approvedBy: e.target.value})} 
                        placeholder="e.g. GHMC, HMDA, Municipal Corp, BDA" 
                        className="w-full p-2.5 rounded-xl border border-slate-300 bg-white font-semibold text-slate-900" 
                      />
                    </div>

                    {/* 7. Layout Approved By */}
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">7. Layout Approved By</label>
                      <input 
                        type="text" 
                        value={residentialForm.layoutApprovedBy} 
                        onChange={(e) => setResidentialForm({...residentialForm, layoutApprovedBy: e.target.value})} 
                        placeholder="e.g. HMDA Approved, DTCP Approved, RERA" 
                        className="w-full p-2.5 rounded-xl border border-slate-300 bg-white font-semibold text-slate-900" 
                      />
                    </div>

                    {/* 8. Possession */}
                    <div>
                      <div className="flex items-center justify-between mb-1">
                        <label className="font-bold text-slate-700 block">8. Possession</label>
                        {residentialForm.possession && (
                          <button
                            type="button"
                            onClick={() => setResidentialForm({...residentialForm, possession: ''})}
                            className="text-[10px] text-red-600 hover:underline font-bold"
                          >
                            Clear
                          </button>
                        )}
                      </div>
                      <input 
                        type="text" 
                        value={residentialForm.possession} 
                        onChange={(e) => setResidentialForm({...residentialForm, possession: e.target.value})} 
                        placeholder="e.g. Ready to Move, Immediate, Dec 2026, 3 Months" 
                        className="w-full p-2.5 rounded-xl border border-slate-300 bg-white font-semibold text-slate-900 focus:ring-2 focus:ring-purple-500/20 focus:border-purple-500 outline-none" 
                      />
                      <div className="mt-1.5 flex flex-wrap gap-1 text-[10px]">
                        {[
                          'Ready to Move',
                          'Immediate Possession',
                          'Under Construction',
                          'Within 3 Months',
                          'Within 6 Months',
                          'By Dec 2026',
                          'By Dec 2027'
                        ].map((opt) => (
                          <button
                            key={opt}
                            type="button"
                            onClick={() => setResidentialForm({...residentialForm, possession: opt})}
                            className={`px-2 py-0.5 rounded-md font-medium transition border ${
                              residentialForm.possession === opt
                                ? 'bg-purple-600 text-white border-purple-600 font-bold'
                                : 'bg-white text-slate-600 border-slate-200 hover:bg-purple-50 hover:text-purple-700'
                            }`}
                          >
                            {opt}
                          </button>
                        ))}
                      </div>
                    </div>

                    {/* 9. Water */}
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">9. Water Supply</label>
                      <select 
                        value={residentialForm.water} 
                        onChange={(e) => setResidentialForm({...residentialForm, water: e.target.value})} 
                        className="w-full p-2.5 rounded-xl border border-slate-300 bg-white font-semibold text-slate-900"
                      >
                        <option value="24/7 Borewell & Municipal Water">24/7 Borewell & Municipal Water</option>
                        <option value="Corporation / Manjeera Water">Corporation Water</option>
                        <option value="24/7 Water Supply">24/7 Water Supply</option>
                        <option value="Tanker Water & Borewell">Tanker Water & Borewell</option>
                      </select>
                    </div>

                    {/* 10. Gated / Non Gated */}
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">10. Gated / Non Gated</label>
                      <select 
                        value={residentialForm.gatedCommunity} 
                        onChange={(e) => setResidentialForm({...residentialForm, gatedCommunity: e.target.value})} 
                        className="w-full p-2.5 rounded-xl border border-slate-300 bg-white font-bold text-purple-900"
                      >
                        <option value="Gated Community">Gated Community</option>
                        <option value="Non-Gated / Standalone">Non-Gated / Standalone Building</option>
                        <option value="Semi-Gated Complex">Semi-Gated Complex</option>
                      </select>
                    </div>
                  </div>
                </div>
              )}

              {['Industrial', 'Hospitality', 'Healthcare', 'Educational', 'Mixed-use'].includes(formData.type || '') && (
                <p className="text-xs text-slate-500 italic">Standard floor plate and area specs configured for {formData.type}.</p>
              )}

              {/* Type Details - Other Details Column */}
              <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200/90 space-y-2 mt-4">
                <div className="flex items-center justify-between">
                  <label className="font-bold text-slate-800 text-xs flex items-center gap-2">
                    <FileText className="w-4 h-4 text-indigo-600" /> Type Details — Other Details
                  </label>
                  <span className="text-[10px] font-bold text-indigo-700 bg-indigo-50 px-2 py-0.5 rounded border border-indigo-100">
                    Custom Type Specs & Notes
                  </span>
                </div>
                <textarea
                  rows={2}
                  value={
                    formData.type === 'Commercial' ? (commercialForm.otherDetails || '') :
                    formData.type === 'Warehouse' ? (warehouseForm.otherDetails || '') :
                    formData.type === 'Retail' ? (retailForm.otherDetails || '') :
                    formData.type === 'Land' ? (landForm.otherDetails || '') :
                    formData.type === 'Residential' ? (residentialForm.otherDetails || '') :
                    (formData.otherDetails || '')
                  }
                  onChange={(e) => {
                    const val = e.target.value;
                    if (formData.type === 'Commercial') {
                      setCommercialForm({...commercialForm, otherDetails: val});
                    } else if (formData.type === 'Warehouse') {
                      setWarehouseForm({...warehouseForm, otherDetails: val});
                    } else if (formData.type === 'Retail') {
                      setRetailForm({...retailForm, otherDetails: val});
                    } else if (formData.type === 'Land') {
                      setLandForm({...landForm, otherDetails: val});
                    } else if (formData.type === 'Residential') {
                      setResidentialForm({...residentialForm, otherDetails: val});
                    }
                    setFormData({...formData, otherDetails: val});
                  }}
                  placeholder="Enter any additional specs, fit-out nuances, tenant guidelines, power allocation, or custom type details..."
                  className="w-full p-2.5 rounded-xl border border-slate-300 bg-white font-sans text-xs focus:border-indigo-500 focus:ring-1 focus:ring-indigo-500"
                />
                <p className="text-[10px] text-slate-500">
                  Provide supplemental type specifications to feature on property flyers, term sheets, and executive PDFs.
                </p>
              </div>
            </div>
          )}

          {/* STEP 5: FINANCIALS */}
          {currentStep === 5 && (
            <div className="space-y-4">
              <div className="border-b pb-2 flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">Step 5: Commercial Financial Terms & Term Sheet Data</h3>
                <span className="text-[10px] font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">ERP Financials</span>
              </div>
              
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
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
                    <option value="sqft">Per SqFt Rate ($ / INR / sqft)</option>
                    <option value="total">Total Lump Sum Price</option>
                    <option value="monthly">Monthly Lease Amount</option>
                  </select>
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Maintenance Charges (INR / Sq. ft. / Month)</label>
                  <input 
                    type="number"
                    value={commercialForm.maintenancePerSqFt}
                    onChange={(e) => setCommercialForm({...commercialForm, maintenancePerSqFt: Number(e.target.value)})}
                    placeholder="e.g. 15"
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-bold"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">
                    {formData.purpose === 'Sale' ? 'Car Parking Charges (INR)' : 'Car Parking Charges (INR / Slot / Month)'}
                  </label>
                  <input 
                    type="number"
                    value={commercialForm.carParkingCharges}
                    onChange={(e) => setCommercialForm({...commercialForm, carParkingCharges: Number(e.target.value)})}
                    placeholder={formData.purpose === 'Sale' ? 'e.g. 350000' : 'e.g. 3500'}
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-bold"
                  />
                </div>

                {formData.purpose !== 'Sale' && (
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Rent Escalation</label>
                    <input 
                      type="text"
                      value={commercialForm.rentEscalation}
                      onChange={(e) => setCommercialForm({...commercialForm, rentEscalation: e.target.value})}
                      placeholder="e.g. 15% Every 3 Years"
                      className="w-full p-2.5 rounded-xl border border-slate-300"
                    />
                  </div>
                )}

                {formData.purpose !== 'Sale' && (
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Interest Free Refundable Security Deposit (Months)</label>
                    <input 
                      type="number"
                      value={commercialForm.interestFreeSecurityDepositMonths}
                      onChange={(e) => setCommercialForm({...commercialForm, interestFreeSecurityDepositMonths: Number(e.target.value)})}
                      placeholder="e.g. 6"
                      className="w-full p-2.5 rounded-xl border border-slate-300 font-bold"
                    />
                  </div>
                )}

                {formData.purpose !== 'Sale' && (
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Lease Term (Years)</label>
                    <input 
                      type="number"
                      value={commercialForm.leaseTermYears}
                      onChange={(e) => setCommercialForm({
                        ...commercialForm, 
                        leaseTermYears: Number(e.target.value),
                        leasePeriodMonths: Number(e.target.value) * 12
                      })}
                      placeholder="e.g. 5"
                      className="w-full p-2.5 rounded-xl border border-slate-300"
                    />
                  </div>
                )}

                {formData.purpose !== 'Sale' && (
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Lock-in Period (Years)</label>
                    <input 
                      type="number"
                      value={commercialForm.lockInYears}
                      onChange={(e) => setCommercialForm({
                        ...commercialForm, 
                        lockInYears: Number(e.target.value),
                        lockInMonths: Number(e.target.value) * 12
                      })}
                      placeholder="e.g. 3"
                      className="w-full p-2.5 rounded-xl border border-slate-300"
                    />
                  </div>
                )}

                <div className="sm:col-span-2">
                  <label className="font-bold text-slate-700 block mb-1">Availability</label>
                  <input 
                    type="text"
                    value={commercialForm.availability}
                    onChange={(e) => setCommercialForm({...commercialForm, availability: e.target.value})}
                    placeholder="e.g. Immediate Possession / Available from Oct 2026"
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-medium"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 6: IMAGES */}
          {currentStep === 6 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b pb-2">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Camera className="w-4 h-4 text-blue-600" /> Step 6: Property Images & Photo Gallery
                </h3>
                <span className="text-[10px] font-bold text-blue-700 bg-blue-50 px-2.5 py-0.5 rounded border border-blue-200">
                  {formData.images?.length || 0} Photos Added
                </span>
              </div>

              {/* Upload from Device Box */}
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="p-6 border-2 border-dashed border-blue-300 hover:border-blue-600 rounded-2xl bg-blue-50/40 hover:bg-blue-50/80 cursor-pointer text-center space-y-2.5 transition group"
              >
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  accept="image/*" 
                  multiple 
                  onChange={handleDeviceImageUpload} 
                  className="hidden" 
                  id="device-image-upload-input"
                />
                
                <div className="w-12 h-12 rounded-2xl bg-white shadow-md text-blue-600 flex items-center justify-center mx-auto group-hover:scale-110 transition">
                  <UploadCloud className="w-6 h-6" />
                </div>
                
                <div>
                  <h4 className="text-xs font-extrabold text-slate-800">Upload Images from Device</h4>
                  <p className="text-[11px] text-slate-500 mt-0.5">Click to browse or drop photos (JPG, PNG, WEBP) from your phone or computer</p>
                </div>

                <div>
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      fileInputRef.current?.click();
                    }}
                    className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-blue-600/20 transition active:scale-95 mx-auto"
                  >
                    <Upload className="w-3.5 h-3.5" /> Select Device Files
                  </button>
                </div>
              </div>

              {/* URL Input Section */}
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200/80 space-y-2">
                <label className="text-xs font-bold text-slate-700 block">Or Add Image via Web URL Link</label>
                <div className="flex gap-2">
                  <input 
                    type="text" 
                    value={imageUrlInput} 
                    onChange={(e) => setImageUrlInput(e.target.value)} 
                    placeholder="e.g. https://images.unsplash.com/photo-..." 
                    className="flex-1 p-2 rounded-xl border border-slate-300 bg-white text-xs font-sans" 
                  />
                  <button 
                    type="button" 
                    onClick={handleAddImageUrl} 
                    className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-900 text-white font-bold text-xs flex items-center gap-1"
                  >
                    <Plus className="w-3.5 h-3.5" /> Add URL
                  </button>
                </div>
              </div>

              {/* Thumbnail Gallery Grid */}
              <div className="space-y-2">
                <div className="flex items-center justify-between">
                  <h4 className="text-xs font-bold text-slate-800">Uploaded Property Photos ({formData.images?.length || 0})</h4>
                  <span className="text-[10px] text-slate-500">First image will serve as primary listing cover</span>
                </div>

                {formData.images && formData.images.length > 0 ? (
                  <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 gap-3">
                    {formData.images.map((imgUrl, idx) => (
                      <div key={idx} className="relative group rounded-xl overflow-hidden border border-slate-200 bg-slate-900 aspect-video shadow-sm">
                        <img src={imgUrl} alt={`property-img-${idx}`} className="w-full h-full object-cover" />
                        
                        {idx === 0 ? (
                          <span className="absolute top-1.5 left-1.5 bg-blue-600 text-white text-[9px] font-extrabold px-2 py-0.5 rounded-md shadow-md">
                            ★ Primary Cover
                          </span>
                        ) : (
                          <span className="absolute top-1.5 left-1.5 bg-slate-900/80 text-white text-[9px] font-medium px-1.5 py-0.5 rounded-md">
                            Photo #{idx + 1}
                          </span>
                        )}

                        <div className="absolute inset-0 bg-slate-900/70 opacity-0 group-hover:opacity-100 transition flex items-center justify-center gap-1.5 p-1">
                          {idx !== 0 && (
                            <button
                              type="button"
                              onClick={() => handleSetCoverImage(idx)}
                              title="Set as Cover Image"
                              className="p-1.5 rounded-lg bg-blue-600 hover:bg-blue-500 text-white font-bold text-[10px] flex items-center gap-1 shadow"
                            >
                              <Star className="w-3 h-3" /> Cover
                            </button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleRemoveImage(idx)}
                            title="Remove Photo"
                            className="p-1.5 rounded-lg bg-rose-600 hover:bg-rose-500 text-white font-bold text-[10px] flex items-center gap-1 shadow"
                          >
                            <Trash2 className="w-3 h-3" /> Remove
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-6 text-center text-xs text-slate-400 bg-slate-50 rounded-2xl border border-dashed border-slate-200">
                    No images added yet. Click "Select Device Files" above to upload photos from your device.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 7: DOCUMENTS */}
          {currentStep === 7 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b pb-2">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-blue-600" /> Step 7: Attach Documents & Title Deeds
                </h3>
                <span className="text-[10px] font-bold text-slate-600 bg-slate-100 px-2 py-0.5 rounded">
                  {formData.documents?.length || 0} Docs Attached
                </span>
              </div>

              <div 
                onClick={() => docInputRef.current?.click()}
                className="p-5 border-2 border-dashed border-slate-300 hover:border-slate-500 rounded-2xl bg-slate-50 cursor-pointer text-center space-y-2 transition"
              >
                <input 
                  type="file" 
                  ref={docInputRef} 
                  multiple 
                  onChange={handleDeviceDocUpload} 
                  className="hidden" 
                  id="device-doc-upload-input"
                />
                <FileUp className="w-8 h-8 text-slate-400 mx-auto" />
                <h4 className="text-xs font-bold text-slate-800">Upload Documents from Device</h4>
                <p className="text-[11px] text-slate-500">Sanctioned Plans, Title Clearances, Occupancy Certificates (PDF, DOCX)</p>
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    docInputRef.current?.click();
                  }}
                  className="px-3 py-1.5 rounded-xl bg-slate-800 text-white font-bold text-xs inline-flex items-center gap-1.5 mt-1"
                >
                  <Upload className="w-3 h-3" /> Upload Files
                </button>
              </div>

              <div className="space-y-2">
                <h4 className="text-xs font-bold text-slate-800">Attached Documents</h4>
                {formData.documents && formData.documents.length > 0 ? (
                  <div className="space-y-1.5">
                    {formData.documents.map((docName, idx) => (
                      <div key={idx} className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-xs text-emerald-900 font-medium flex items-center justify-between">
                        <span className="flex items-center gap-2">
                          <Check className="w-4 h-4 text-emerald-600" /> {docName}
                        </span>
                        <button
                          type="button"
                          onClick={() => {
                            setFormData(prev => ({
                              ...prev,
                              documents: (prev.documents || []).filter((_, i) => i !== idx)
                            }));
                          }}
                          className="text-slate-400 hover:text-rose-600 p-1"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500 italic">
                    No documents uploaded yet.
                  </div>
                )}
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

          {/* STEP 9: PUBLISH / UPDATE */}
          {currentStep === 9 && (
            <div className="p-8 text-center space-y-4">
              <div className="w-16 h-16 rounded-full bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-lg">
                <Check className="w-8 h-8" />
              </div>
              <h3 className="text-lg font-bold text-slate-900">
                {propertyToEdit ? `Update Changes for ${propertyToEdit.code}` : 'Ready to Publish Property to ERP Inventory'}
              </h3>
              <p className="text-xs text-slate-600 max-w-md mx-auto">
                {propertyToEdit 
                  ? 'Updated specifications and financial terms will be reflected across all active client proposals and matching leads.' 
                  : 'Property will immediately be indexed for AI lead matchmaking, site visit schedules, and formal proposal generation.'}
              </p>
              <button
                onClick={handlePublish}
                className="px-8 py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs shadow-xl shadow-blue-600/30 transition active:scale-95 flex items-center gap-2 mx-auto"
              >
                {propertyToEdit ? (
                  <>
                    <Pencil className="w-4 h-4" /> Save Property Changes
                  </>
                ) : (
                  'Publish Listing Now'
                )}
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
