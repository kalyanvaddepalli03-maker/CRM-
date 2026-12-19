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
  FileUp,
  TrendingUp,
  UserCheck,
  ChevronDown,
  ChevronUp,
  Zap,
  Flame,
  ShieldCheck,
  Truck,
  Ruler,
  Video,
  Compass,
  FileSpreadsheet,
  Layers
} from 'lucide-react';
import { BaseProperty, PropertyType, PropertyPurpose, PropertyStatus } from '../../types';
import { generateAIDescription } from '../../services/aiService';
import { calculatePropertyFinancials, formatINR, formatINRCompact } from '../../utils/propertyFinancials';
import { processRowsIntoOptions, ParsedSheetOption } from '../../utils/sheetParser';

interface PropertyWizardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onSaveProperty: (prop: BaseProperty) => void;
  currency: string;
  propertyToEdit?: BaseProperty | null;
  onViewSpecsSheet?: (property: BaseProperty) => void;
}

export const PropertyWizardModal: React.FC<PropertyWizardModalProps> = ({
  isOpen,
  onClose,
  onSaveProperty,
  currency,
  propertyToEdit,
  onViewSpecsSheet
}) => {
  // Initial Form States without pre-filled default mock data
  const initialFormData: Partial<BaseProperty> = {
    code: '',
    title: '',
    type: 'Commercial',
    purpose: 'Lease',
    status: 'Available',
    developer: '',
    owner: '',
    ownerContact: '',
    ownerName: '',
    ownerPhone: '',
    ownerAltPhone: '',
    ownerEmail: '',
    ownerCompany: '',
    ownerNotes: '',
    price: 0,
    priceUnit: 'sqft',
    currency: (currency as any) || 'INR',
    address: '',
    city: '',
    state: '',
    pincode: '',
    country: '',
    latitude: 0,
    longitude: 0,
    landmark: '',
    googleMapLocation: '',
    googleMapsUrl: '',
    carpetAreaSqFt: 0,
    builtUpAreaSqFt: 0,
    superBuiltUpAreaSqFt: 0,
    superBuiltUpOfferedBuildingSqFt: 0,
    basementsAndFloors: '',
    dateOfAvailability: '',
    floorPlateSizeSqFt: 0,
    floorsOffered: '',
    images: [],
    documents: [],
    description: '',
    remarks: '',
    createdBy: '',
    createdAt: new Date().toISOString().split('T')[0]
  };

  const initialCommercialForm = {
    officeGrade: '' as any,
    premisesType: '' as string,
    otherDetails: '',
    superBuiltUpOfferedBuildingSqFt: 0,
    basementsAndFloors: '',
    dateOfAvailability: '',
    floorPlateSizeSqFt: 0,
    floorsOffered: '',
    floor: 0 as number | string,
    totalFloors: 0,
    meetingRooms: 0,
    conferenceRooms: 0,
    cabins: 0,
    workstations: 0,
    reception: false,
    serverRoom: false,
    powerBackup: '' as string | boolean,
    parkingSpots: 0,
    lifts: 0,
    cafeteria: false,
    security24x7: false,
    rentPerSqFt: 0,
    maintenancePerSqFt: 0,
    carParkingCharges: 0,
    rentEscalation: '',
    interestFreeSecurityDepositMonths: 0,
    leaseTermYears: 0,
    lockInYears: 0,
    availability: '',
    gstPercent: 0,
    escalationPercent: 0,
    lockInMonths: 0,
    leasePeriodMonths: 0,
    noticePeriodMonths: 0
  };

  const initialWarehouseForm = {
    // Existing backward compatibility fields
    dimensionsFt: '',
    clearHeightFt: 0,
    floorTypeAndLoad: '',
    dockOpeningsAndHeight: '',
    airCirculation: '',
    setbacksFt: '',
    apronRoad: '',
    powerAndBackup: '',
    landAreaAndParking: '',
    landConversionAndApprovals: '',
    laborQuartersAndWashrooms: '',
    fireInfraAndNOC: '',
    floorCapacityTonsPerSqM: 0,
    fm2Flooring: false,
    dockDoors: 0,
    dockHeightFt: 0,
    dockLevelers: 0,
    truckParkingSlots: 0,
    turningRadiusFt: 0,
    apronRoadWidthFt: 0,
    powerCapacityKVA: 0,
    transformerOnsite: false,
    sprinklersInstalled: false,
    fireNocApproved: false,
    labourQuarters: false,
    washroomsCount: 0,
    officeAreaSqFt: 0,
    mezzanineAreaSqFt: 0,
    landAreaAcres: 0,
    approvals: [] as string[],
    possessionDate: '',

    // SECTION 1 – PROJECT DETAILS
    proposedAreaSqFt: 0,
    totalAreaSqFt: 0,
    offeredFloors: '',
    lengthFt: 0,
    widthFt: 0,
    warehouseShape: '',
    floorToCeilingHeightFt: 0,
    floorType: '',
    floorLoadCapacityTonPerSqM: 0,
    fm2Fm3Flooring: 'FM2' as string,
    dockOpenings: 0,
    dockType: '',
    dockLevelersCount: 0,
    rampAccess: false,
    airCirculationType: '',
    naturalVentilation: false,
    exhaustSystem: false,
    ventilators: false,
    setbackFrontFt: 0,
    setbackRearFt: 0,
    setbackLeftFt: 0,
    setbackRightFt: 0,
    truckTurningRadiusFt: 0,
    transformerCapacity: '',
    dgBackup: '',
    electricalLoad: '',
    waterSupply: '',
    drainage: false,
    parkingAreaSqFt: 0,
    carParkingSlots: 0,
    twoWheelerParkingSlots: 0,
    landConversionStatus: '',
    industrialApproval: false,
    factoryLicense: false,
    pollutionClearance: false,
    securityRoom: false,
    driverRestArea: false,
    cafeteria: false,

    // Fire Safety
    fireHydrantSystem: false,
    fireSprinklers: false,
    smokeDetectors: false,
    fireAlarm: false,
    fireExit: false,
    fireWaterTank: false,
    emergencyExit: false,
    lightningProtection: false,

    // SECTION 2 – COMMERCIAL DETAILS
    expectedRentPerSqFt: 0,
    advanceRentPerMonth: 0,
    quotedRent: 0,
    negotiatedRent: 0,
    refundableSecurityDeposit: 0,
    securityDepositMonths: 0,
    gstPercent: 18,
    propertyTax: 0,
    maintenanceChargesPerSqFt: 0,
    camChargesPerSqFt: 0,
    lockInPeriodYears: 0,
    leasePeriodYears: 0,
    noticePeriodMonths: 0,
    rentEscalationPercent: 0,
    escalationFrequency: '',
    fitOutPeriodDays: 0,
    rentFreePeriodDays: 0,
    stampDutyAmount: 0,
    registrationCharges: 0,
    brokeragePercent: 0,
    paymentTerms: '',
    availableFrom: '',

    // SECTION 3 – ADDITIONAL DETAILS
    warehouseGrade: 'Grade A' as string,
    warehouseStatus: 'Ready to Occupy' as string,
    yearBuilt: 0,
    lastRenovatedYear: 0,
    suitableIndustries: [] as string[],

    // SECTION 4 – MEDIA
    droneImages: [] as string[],
    virtualTour360Url: '',
    videoUrl: '',
    floorPlanUrl: '',
    sitePlanUrl: '',
    approvalDocsUrl: '',
    fireNocDocUrl: '',
    brochurePdfUrl: '',

    // SECTION 5 – PROPERTY HIGHLIGHTS
    highlights: [] as string[],
    otherDetails: ''
  };

  const initialRetailForm = {
    shopNumber: '',
    mallOrComplexName: '',
    floor: '',
    frontageFt: 0,
    visibilityRating: '' as any,
    cornerUnit: false,
    anchorStoresNearby: [] as string[],
    foodCourtProximity: false,
    escalatorAccess: false,
    liftsAccess: false,
    parkingAvailable: false,
    camChargesPerSqFt: 0,
    maintenanceMonthly: 0,
    expectedFootfallDaily: 0,
    otherDetails: ''
  };

  const initialResidentialForm = {
    subType: '',
    floors: '' as string | number,
    totalFloors: 0 as number | string,
    facing: '',
    bedrooms: '' as string | number,
    bathrooms: 0,
    balconies: 0,
    propertyTypeOption: '',
    ageOfConstruction: '',
    approvedBy: '',
    layoutApprovedBy: '',
    possession: '',
    water: '',
    gatedCommunity: '',
    furnishing: '',
    reraRegNumber: '',
    builderName: '',
    otherDetails: ''
  };

  // Land Specific Initial State
  const initialLandForm = {
    proposedAcres: 0,
    availableAcres: 0,
    zone: '',
    landType: 'Commercial Land',
    listingType: 'Sale',
    isFeatured: false,
    district: '',
    areaLocality: '',
    village: '',
    mandal: '',
    surveyNumber: '',
    subdivisionNumber: '',
    latitude: 0,
    longitude: 0,
    googleMapLocation: '',
    landmark: '',
    pincode: '',
    areaUnit: 'Acres' as any,
    totalArea: 0,
    dimensionsFt: '',
    frontageFt: 0,
    depthFt: 0,
    roadWidthFt: 0,
    facing: '',
    cornerPlot: false,
    roadFrontagesCount: 0,
    boundaryWall: false,
    fencing: false,
    levelledLand: false,
    borewell: false,
    electricity: false,
    electricityConnection: false,
    waterConnection: false,
    drainageSystem: false,
    streetLights: false,
    compoundWall: false,
    gate: false,
    trees: false,
    rockArea: false,
    soilType: '',
    floodZone: false as boolean | string,
    topography: '',
    titleClear: false,
    patta: false,
    khata: false,
    ror: false,
    mutation: false,
    saleDeed: false,
    motherDeed: false,
    linkDocuments: false,
    taxPaid: false,
    encumbranceCertificate: false,
    litigation: false,
    courtCase: false,
    dtcpApproval: false,
    hmdaApproval: false,
    reraApproval: false,
    municipalityApproval: false,
    gramPanchayatApproval: false,
    environmentalClearance: false,
    fireNoc: false,
    landConversion: false,
    nalaConversion: false,
    approvalsList: [] as string[],
    developmentPotentialTypes: [] as string[],
    currentZoning: '',
    futureZoning: '',
    fsiRatio: 0,
    far: 0,
    groundCoveragePercent: 0,
    maximumFloors: 0,
    expectedPrice: 0,
    quotedPrice: 0,
    negotiatedPrice: 0,
    pricePerSqYard: 0,
    pricePerAcre: 0,
    leaseRentalMonthly: 0,
    brokeragePercent: 0,
    registrationCharges: 0,
    gstPercent: 0,
    advanceAmount: 0,
    securityDepositAmount: 0,
    possessionDate: '',
    ownerName: '',
    ownerPhone: '',
    ownerAltPhone: '',
    ownerEmail: '',
    ownerCompany: '',
    ownerNotes: '',
    nearbyHighway: '',
    nearbyAirport: '',
    nearbyMetro: '',
    nearbyRailwayStation: '',
    nearbySchools: '',
    nearbyHospitals: '',
    nearbyShoppingMall: '',
    nearbyBanks: '',
    nearbyPetrolPump: '',
    nearbyIndustrialPark: '',
    nearbyItPark: '',
    nearbyRestaurants: '',
    nearbyBusStop: '',
    highlights: [] as string[],
    otherDetails: ''
  };

  // Top-Level State & Hook Declarations
  const [currentStep, setCurrentStep] = useState(1);
  const [isGeneratingAI, setIsGeneratingAI] = useState(false);
  const [warehouseSectionsOpen, setWarehouseSectionsOpen] = useState({
    project: true,
    commercial: true,
    additional: true,
    media: true,
    highlights: true
  });

  const fileInputRef = useRef<HTMLInputElement>(null);
  const docInputRef = useRef<HTMLInputElement>(null);
  const [imageUrlInput, setImageUrlInput] = useState('');

  const [formData, setFormData] = useState<Partial<BaseProperty>>(initialFormData);
  const [commercialForm, setCommercialForm] = useState(initialCommercialForm);
  const [warehouseForm, setWarehouseForm] = useState(initialWarehouseForm);
  const [retailForm, setRetailForm] = useState(initialRetailForm);
  const [landForm, setLandForm] = useState(initialLandForm);
  const [residentialForm, setResidentialForm] = useState(initialResidentialForm);
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishSuccess, setPublishSuccess] = useState(false);
  const [publishedProperty, setPublishedProperty] = useState<BaseProperty | null>(null);

  // Quick Excel / Sheet auto-fill modal state
  const [isSheetQuickFillOpen, setIsSheetQuickFillOpen] = useState(false);
  const [sheetQuickFillText, setSheetQuickFillText] = useState('');
  const [sheetFillSuccessMsg, setSheetFillSuccessMsg] = useState<string | null>(null);
  const [sheetFillErrorMsg, setSheetFillErrorMsg] = useState<string | null>(null);

  const handleApplySheetQuickFill = () => {
    if (!sheetQuickFillText.trim()) return;
    setSheetFillErrorMsg(null);
    try {
      const lines = sheetQuickFillText.split(/\r\n|\n|\r/).filter(l => l.trim().length > 0);
      const grid = lines.map(l => l.split('\t').length > 1 ? l.split('\t') : l.split(','));
      const options = processRowsIntoOptions(grid, currency);
      if (options.length === 0) {
        setSheetFillErrorMsg('Could not parse any option from the pasted text. Please check the columns.');
        return;
      }

      const opt = options[0];
      setFormData(prev => ({
        ...prev,
        title: opt.title,
        type: opt.type,
        purpose: opt.purpose,
        price: opt.price,
        priceUnit: opt.priceUnit,
        city: opt.city,
        address: opt.address,
        carpetAreaSqFt: opt.carpetAreaSqFt,
        builtUpAreaSqFt: opt.builtUpAreaSqFt,
        superBuiltUpAreaSqFt: opt.superBuiltUpAreaSqFt,
        developer: opt.developer,
        ownerName: opt.ownerName,
        owner: opt.ownerName,
        ownerPhone: opt.ownerPhone,
        ownerEmail: opt.ownerEmail,
        possession: opt.possession,
        description: opt.description,
        remarks: opt.remarks
      }));

      if (opt.type === 'Commercial') {
        setCommercialForm(prev => ({
          ...prev,
          rentPerSqFt: opt.priceUnit === 'sqft' ? opt.price : prev.rentPerSqFt
        }));
      } else if (opt.type === 'Warehouse') {
        setWarehouseForm(prev => ({
          ...prev,
          expectedRentPerSqFt: opt.priceUnit === 'sqft' ? opt.price : prev.expectedRentPerSqFt,
          quotedRent: opt.priceUnit === 'sqft' ? opt.price : prev.quotedRent,
          warehouseAreaSqFt: opt.builtUpAreaSqFt || opt.carpetAreaSqFt
        }));
      }

      setSheetFillSuccessMsg(`Applied "${opt.title}" with rate ₹${opt.price} and ${(opt.builtUpAreaSqFt || opt.carpetAreaSqFt).toLocaleString()} sqft area.`);
      setTimeout(() => {
        setSheetFillSuccessMsg(null);
        setIsSheetQuickFillOpen(false);
      }, 1500);
    } catch (e: any) {
      setSheetFillErrorMsg(`Error applying sheet option: ${e?.message || 'Invalid format'}`);
    }
  };

  useEffect(() => {
    if (isOpen) {
      setCurrentStep(1);
      setPublishSuccess(false);
      setPublishedProperty(null);
      if (propertyToEdit) {
        setFormData({
          id: propertyToEdit.id,
          code: propertyToEdit.code,
          title: propertyToEdit.title,
          type: propertyToEdit.type,
          purpose: propertyToEdit.purpose,
          status: propertyToEdit.status,
          developer: propertyToEdit.developer || '',
          owner: propertyToEdit.owner || propertyToEdit.ownerName || propertyToEdit.landDetails?.ownerName || '',
          ownerContact: propertyToEdit.ownerContact || propertyToEdit.ownerPhone || propertyToEdit.landDetails?.ownerPhone || '',
          ownerName: propertyToEdit.ownerName || propertyToEdit.owner || propertyToEdit.landDetails?.ownerName || '',
          ownerPhone: propertyToEdit.ownerPhone || propertyToEdit.ownerContact || propertyToEdit.landDetails?.ownerPhone || '',
          ownerAltPhone: propertyToEdit.ownerAltPhone || propertyToEdit.landDetails?.ownerAltPhone || '',
          ownerEmail: propertyToEdit.ownerEmail || propertyToEdit.landDetails?.ownerEmail || '',
          ownerCompany: propertyToEdit.ownerCompany || propertyToEdit.landDetails?.ownerCompany || '',
          ownerNotes: propertyToEdit.ownerNotes || propertyToEdit.landDetails?.ownerNotes || '',
          price: propertyToEdit.price,
          priceUnit: propertyToEdit.priceUnit,
          currency: propertyToEdit.currency || (currency as any) || 'INR',
          address: propertyToEdit.address,
          city: propertyToEdit.city,
          state: propertyToEdit.state,
          pincode: propertyToEdit.pincode,
          country: propertyToEdit.country || '',
          latitude: propertyToEdit.latitude || 0,
          longitude: propertyToEdit.longitude || 0,
          landmark: propertyToEdit.landmark || '',
          googleMapLocation: propertyToEdit.googleMapLocation || propertyToEdit.googleMapsUrl || '',
          googleMapsUrl: propertyToEdit.googleMapsUrl || propertyToEdit.googleMapLocation || '',
          carpetAreaSqFt: propertyToEdit.carpetAreaSqFt || 0,
          builtUpAreaSqFt: propertyToEdit.builtUpAreaSqFt || 0,
          superBuiltUpAreaSqFt: propertyToEdit.superBuiltUpAreaSqFt || 0,
          superBuiltUpOfferedBuildingSqFt: propertyToEdit.superBuiltUpOfferedBuildingSqFt || propertyToEdit.commercialDetails?.superBuiltUpOfferedBuildingSqFt || 0,
          basementsAndFloors: propertyToEdit.basementsAndFloors || propertyToEdit.commercialDetails?.basementsAndFloors || '',
          dateOfAvailability: propertyToEdit.dateOfAvailability || propertyToEdit.commercialDetails?.dateOfAvailability || '',
          floorPlateSizeSqFt: propertyToEdit.floorPlateSizeSqFt || propertyToEdit.commercialDetails?.floorPlateSizeSqFt || 0,
          floorsOffered: propertyToEdit.floorsOffered || propertyToEdit.commercialDetails?.floorsOffered || '',
          images: propertyToEdit.images || [],
          documents: propertyToEdit.documents || [],
          description: propertyToEdit.description || '',
          remarks: propertyToEdit.remarks || '',
          createdBy: propertyToEdit.createdBy || '',
          createdAt: propertyToEdit.createdAt || new Date().toISOString().split('T')[0]
        });

        if (propertyToEdit.commercialDetails) {
          setCommercialForm({
            ...initialCommercialForm,
            ...propertyToEdit.commercialDetails,
            maintenancePerSqFt: propertyToEdit.maintenancePerSqFt ?? propertyToEdit.commercialDetails?.maintenancePerSqFt ?? 0,
            carParkingCharges: propertyToEdit.carParkingCharges ?? propertyToEdit.commercialDetails?.carParkingCharges ?? 0,
            rentEscalation: propertyToEdit.rentEscalation ?? propertyToEdit.commercialDetails?.rentEscalation ?? '',
            interestFreeSecurityDepositMonths: propertyToEdit.interestFreeSecurityDepositMonths ?? propertyToEdit.commercialDetails?.interestFreeSecurityDepositMonths ?? 0,
            leaseTermYears: propertyToEdit.leaseTermYears ?? (propertyToEdit.commercialDetails?.leasePeriodMonths ? Math.round(propertyToEdit.commercialDetails.leasePeriodMonths / 12) : 0),
            lockInYears: propertyToEdit.lockInYears ?? (propertyToEdit.commercialDetails?.lockInMonths ? Math.round(propertyToEdit.commercialDetails.lockInMonths / 12) : 0),
            availability: propertyToEdit.availability ?? propertyToEdit.commercialDetails?.availability ?? ''
          });
        } else {
          setCommercialForm(initialCommercialForm);
        }

        if (propertyToEdit.warehouseDetails) {
          setWarehouseForm({
            ...initialWarehouseForm,
            ...propertyToEdit.warehouseDetails
          });
        } else {
          setWarehouseForm(initialWarehouseForm);
        }

        if (propertyToEdit.retailDetails) {
          setRetailForm({ ...initialRetailForm, ...propertyToEdit.retailDetails });
        } else {
          setRetailForm(initialRetailForm);
        }

        if (propertyToEdit.landDetails) {
          setLandForm({
            ...initialLandForm,
            ...propertyToEdit.landDetails
          });
        } else {
          setLandForm(initialLandForm);
        }

        if (propertyToEdit.residentialDetails) {
          setResidentialForm({
            ...initialResidentialForm,
            ...propertyToEdit.residentialDetails
          });
        } else {
          setResidentialForm(initialResidentialForm);
        }
      } else {
        setFormData(initialFormData);
        setCommercialForm(initialCommercialForm);
        setWarehouseForm(initialWarehouseForm);
        setRetailForm(initialRetailForm);
        setResidentialForm(initialResidentialForm);
        setLandForm(initialLandForm);
      }
    }
  }, [isOpen, propertyToEdit, currency]);

  // Compute live financial metrics
  const liveFinancials = calculatePropertyFinancials({
    ...formData,
    commercialDetails: commercialForm,
    warehouseDetails: warehouseForm,
    retailDetails: retailForm,
    landDetails: landForm,
    residentialDetails: residentialForm,
    superBuiltUpOfferedBuildingSqFt: formData.superBuiltUpOfferedBuildingSqFt || commercialForm.superBuiltUpOfferedBuildingSqFt,
    maintenancePerSqFt: formData.type === 'Warehouse' 
      ? warehouseForm.maintenanceChargesPerSqFt 
      : (formData.type === 'Retail' ? retailForm.camChargesPerSqFt : commercialForm.maintenancePerSqFt),
    price: formData.price || (formData.type === 'Warehouse' ? (warehouseForm.quotedRent || warehouseForm.expectedRentPerSqFt) : (formData.type === 'Commercial' ? commercialForm.rentPerSqFt : undefined))
  });

  const stepsList = [
    { num: 1, title: 'Basic Info' },
    { num: 2, title: 'Location' },
    { num: 3, title: 'Property Specs' },
    { num: 4, title: 'Financials' },
    { num: 5, title: 'Images' },
    { num: 6, title: 'Documents' },
    { num: 7, title: 'Preview' },
    { num: 8, title: 'Owner Details' },
    { num: 9, title: 'Publish' }
  ];

  // File Upload Handlers & Helpers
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
    const newDocs = fileList.map((f: File) => ({
      id: `doc-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`,
      name: f.name,
      size: `${(f.size / 1024).toFixed(1)} KB`,
      type: f.type || 'application/pdf',
      url: '#'
    }));

    setFormData(prev => ({
      ...prev,
      documents: [...(prev.documents || []), ...newDocs]
    }));

    if (e.target) {
      e.target.value = '';
    }
  };

  const handleGenerateAIDescription = async () => {
    setIsGeneratingAI(true);
    try {
      const aiRes = await generateAIDescription({ ...formData, commercialForm, warehouseForm, retailForm });
      setFormData(prev => ({
        ...prev,
        description: aiRes.description || prev.description,
        remarks: aiRes.remarks || prev.remarks
      }));
    } catch (e) {
      console.error(e);
    } finally {
      setIsGeneratingAI(false);
    }
  };

  const handlePublish = () => {
    try {
      setIsPublishing(true);

      const ownerNameVal = formData.ownerName || formData.owner || landForm.ownerName || '';
      const ownerPhoneVal = formData.ownerPhone || formData.ownerContact || landForm.ownerPhone || '';
      const ownerAltPhoneVal = formData.ownerAltPhone || landForm.ownerAltPhone || '';
      const ownerEmailVal = formData.ownerEmail || landForm.ownerEmail || '';
      const ownerCompanyVal = formData.ownerCompany || landForm.ownerCompany || '';
      const ownerNotesVal = formData.ownerNotes || landForm.ownerNotes || '';

      // Calculate derived price if not explicitly in formData
      let resolvedPrice = Number(formData.price) || 0;
      if (!resolvedPrice) {
        if (formData.type === 'Warehouse') {
          resolvedPrice = Number(warehouseForm.quotedRent) || Number(warehouseForm.expectedRentPerSqFt) || Number(warehouseForm.advanceRentPerMonth) || 0;
        } else if (formData.type === 'Land') {
          resolvedPrice = Number(landForm.pricePerSqYard) || Number(landForm.pricePerAcre) || Number(landForm.quotedPrice) || Number(landForm.expectedPrice) || 0;
        } else if (formData.type === 'Commercial') {
          resolvedPrice = Number(commercialForm.rentPerSqFt) || 0;
        } else if (formData.type === 'Retail') {
          resolvedPrice = Number(retailForm.maintenanceMonthly) || Number(retailForm.camChargesPerSqFt) || 0;
        } else if (formData.type === 'Residential') {
          resolvedPrice = 0;
        }
      }

      // Calculate derived area
      let resolvedArea = Number(formData.carpetAreaSqFt) || 0;
      if (!resolvedArea) {
        if (formData.type === 'Warehouse') {
          resolvedArea = Number(warehouseForm.totalAreaSqFt) || Number(warehouseForm.proposedAreaSqFt) || 0;
        } else if (formData.type === 'Land') {
          resolvedArea = Number(landForm.totalArea) || 0;
        } else if (formData.type === 'Commercial') {
          resolvedArea = Number(commercialForm.superBuiltUpOfferedBuildingSqFt) || Number(commercialForm.floorPlateSizeSqFt) || 0;
        } else if (formData.type === 'Retail') {
          resolvedArea = 0;
        } else if (formData.type === 'Residential') {
          resolvedArea = 0;
        }
      }

      const resolvedTitle = formData.title?.trim() || `${formData.type || 'Commercial'} Property in ${formData.city?.trim() || 'Hyderabad'}`;
      const resolvedCity = formData.city?.trim() || 'Hyderabad';
      const resolvedAddress = formData.address?.trim() || `${resolvedTitle}, ${resolvedCity}`;

      const finalProp: BaseProperty = {
        ...(formData as BaseProperty),
        title: resolvedTitle,
        city: resolvedCity,
        address: resolvedAddress,
        price: resolvedPrice,
        carpetAreaSqFt: resolvedArea,
        owner: ownerNameVal || 'Confidential Owner',
        ownerContact: ownerPhoneVal,
        ownerName: ownerNameVal,
        ownerPhone: ownerPhoneVal,
        ownerAltPhone: ownerAltPhoneVal,
        ownerEmail: ownerEmailVal,
        ownerCompany: ownerCompanyVal,
        ownerNotes: ownerNotesVal,
        superBuiltUpOfferedBuildingSqFt: formData.superBuiltUpOfferedBuildingSqFt || commercialForm.superBuiltUpOfferedBuildingSqFt || resolvedArea,
        basementsAndFloors: formData.basementsAndFloors || commercialForm.basementsAndFloors,
        dateOfAvailability: formData.dateOfAvailability || commercialForm.dateOfAvailability,
        floorPlateSizeSqFt: formData.floorPlateSizeSqFt || commercialForm.floorPlateSizeSqFt,
        floorsOffered: formData.floorsOffered || commercialForm.floorsOffered,
        code: formData.code?.trim() || (propertyToEdit ? propertyToEdit.code : `${(formData.type || 'PROP').slice(0, 4).toUpperCase()}-${Math.floor(1000 + Math.random() * 9000)}`),
        id: propertyToEdit ? propertyToEdit.id : (formData.id || `prop-${Date.now()}`),
        maintenancePerSqFt: commercialForm.maintenancePerSqFt,
        carParkingCharges: commercialForm.carParkingCharges,
        rentEscalation: commercialForm.rentEscalation,
        interestFreeSecurityDepositMonths: commercialForm.interestFreeSecurityDepositMonths,
        leaseTermYears: commercialForm.leaseTermYears,
        lockInYears: commercialForm.lockInYears,
        availability: formData.dateOfAvailability || commercialForm.dateOfAvailability || commercialForm.availability || formData.availability || 'Immediate Possession',
        commercialDetails: formData.type === 'Commercial' ? {
          ...commercialForm,
          superBuiltUpOfferedBuildingSqFt: formData.superBuiltUpOfferedBuildingSqFt || commercialForm.superBuiltUpOfferedBuildingSqFt || resolvedArea,
          basementsAndFloors: formData.basementsAndFloors || commercialForm.basementsAndFloors,
          dateOfAvailability: formData.dateOfAvailability || commercialForm.dateOfAvailability,
          floorPlateSizeSqFt: formData.floorPlateSizeSqFt || commercialForm.floorPlateSizeSqFt,
          floorsOffered: formData.floorsOffered || commercialForm.floorsOffered,
        } : undefined,
        warehouseDetails: formData.type === 'Warehouse' ? {
          ...warehouseForm,
          quotedRent: warehouseForm.quotedRent || resolvedPrice,
          expectedRentPerSqFt: warehouseForm.expectedRentPerSqFt || resolvedPrice,
          totalAreaSqFt: warehouseForm.totalAreaSqFt || resolvedArea
        } : undefined,
        retailDetails: formData.type === 'Retail' ? retailForm : undefined,
        landDetails: formData.type === 'Land' ? {
          ...landForm,
          ownerName: ownerNameVal,
          ownerPhone: ownerPhoneVal,
          ownerAltPhone: ownerAltPhoneVal,
          ownerEmail: ownerEmailVal,
          ownerCompany: ownerCompanyVal,
          ownerNotes: ownerNotesVal
        } : undefined,
        residentialDetails: formData.type === 'Residential' ? residentialForm : undefined
      };

      setPublishedProperty(finalProp);
      setPublishSuccess(true);
      onSaveProperty(finalProp);
      setIsPublishing(false);
    } catch (error) {
      console.error('Publish error:', error);
      setIsPublishing(false);
    }
  };

  if (!isOpen) return null;

  if (publishSuccess && publishedProperty) {
    const publishedFinancials = calculatePropertyFinancials(publishedProperty);

    return (
      <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto animate-in fade-in duration-200">
        <div className="bg-white w-full max-w-3xl rounded-3xl shadow-2xl border border-slate-200 overflow-hidden my-auto max-h-[92vh] flex flex-col animate-in zoom-in-95 duration-200">
          
          {/* Success Header */}
          <div className="p-6 bg-gradient-to-r from-emerald-900 via-slate-900 to-slate-900 text-white flex items-center justify-between border-b border-emerald-800/50">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500 text-white flex items-center justify-center shadow-lg shadow-emerald-500/30">
                <Check className="w-7 h-7" />
              </div>
              <div>
                <span className="text-[11px] font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5" /> Listing Completed & Synced to ERP
                </span>
                <h2 className="text-lg sm:text-xl font-bold text-white">
                  {publishedProperty.title}
                </h2>
                <div className="flex items-center gap-2 mt-0.5 text-xs text-slate-300">
                  <span className="font-mono font-bold bg-slate-800 px-2 py-0.5 rounded text-blue-300">{publishedProperty.code}</span>
                  <span>•</span>
                  <span>{publishedProperty.type}</span>
                  <span>•</span>
                  <span>{publishedProperty.purpose}</span>
                  <span>•</span>
                  <span>{publishedProperty.city}, {publishedProperty.state}</span>
                </div>
              </div>
            </div>
            <button 
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800/80 hover:bg-slate-700 text-slate-300 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          {/* Modal Body */}
          <div className="p-6 overflow-y-auto space-y-6 flex-1 custom-scrollbar">
            
            {/* Primary Financial Metric Badges */}
            <div>
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider mb-3 flex items-center justify-between">
                <span>Lease & Financial Summary</span>
                <span className="text-[10px] bg-blue-50 text-blue-700 font-bold px-2 py-0.5 rounded border border-blue-200">
                  Maintenance Separated
                </span>
              </h3>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
                {/* Total Rent / Month */}
                <div className="p-4 rounded-2xl bg-blue-50/80 border border-blue-200 space-y-1">
                  <span className="text-[10px] font-bold text-blue-700 uppercase tracking-wider block">Total Rent / Month</span>
                  <div className="text-xl font-extrabold text-blue-950 font-mono">
                    {publishedFinancials.formattedMonthlyRent}
                  </div>
                  <span className="text-[10px] text-blue-600 font-medium block">
                    ₹{publishedFinancials.ratePerSqFt}/sqft/mo ({publishedFinancials.areaSqFt.toLocaleString()} sqft)
                  </span>
                </div>

                {/* Annual Rent */}
                <div className="p-4 rounded-2xl bg-emerald-50/80 border border-emerald-200 space-y-1">
                  <span className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider block">Total Annual Rent</span>
                  <div className="text-xl font-extrabold text-emerald-950 font-mono">
                    {publishedFinancials.formattedAnnualRent}
                  </div>
                  <span className="text-[10px] text-emerald-600 font-medium block">
                    Per Annum (12 Months Base)
                  </span>
                </div>

                {/* Maintenance Charges Separately */}
                <div className="p-4 rounded-2xl bg-amber-50/80 border border-amber-200 space-y-1">
                  <span className="text-[10px] font-bold text-amber-800 uppercase tracking-wider block">Maintenance (Separate)</span>
                  <div className="text-xl font-extrabold text-amber-950 font-mono">
                    {publishedFinancials.hasMaintenance ? publishedFinancials.formattedMonthlyMaintenance : '₹0 / mo'}
                  </div>
                  <span className="text-[10px] text-amber-700 font-medium block">
                    {publishedFinancials.maintenancePerSqFt > 0 
                      ? `₹${publishedFinancials.maintenancePerSqFt}/sqft/mo (${publishedFinancials.formattedAnnualMaintenance}/yr)` 
                      : 'Included / Nil'}
                  </span>
                </div>

                {/* Combined Gross Monthly Outflow */}
                <div className="p-4 rounded-2xl bg-purple-50/80 border border-purple-200 space-y-1">
                  <span className="text-[10px] font-bold text-purple-700 uppercase tracking-wider block">Gross Monthly Outflow</span>
                  <div className="text-xl font-extrabold text-purple-950 font-mono">
                    {publishedFinancials.formattedTotalMonthlyOutflow}
                  </div>
                  <span className="text-[10px] text-purple-600 font-medium block">
                    Rent + Maintenance
                  </span>
                </div>
              </div>
            </div>

            {/* Specifications Sheet Table */}
            <div className="space-y-3">
              <h3 className="text-xs font-bold text-slate-900 uppercase tracking-wider">
                Specifications Sheet Overview
              </h3>

              <div className="border border-slate-200 rounded-2xl overflow-hidden text-xs bg-slate-50/50 shadow-sm">
                <table className="w-full text-left border-collapse">
                  <tbody className="divide-y divide-slate-200">
                    <tr className="bg-white">
                      <td className="p-3 font-bold text-slate-600 w-1/3">Offered Commercial Area</td>
                      <td className="p-3 font-extrabold text-slate-900">
                        {publishedFinancials.areaSqFt.toLocaleString()} Sq.Ft. ({publishedFinancials.areaLabel})
                      </td>
                    </tr>
                    <tr className="bg-slate-50/50">
                      <td className="p-3 font-bold text-slate-600">Base Asking Lease Rate</td>
                      <td className="p-3 font-extrabold text-blue-700">
                        ₹{publishedFinancials.ratePerSqFt} / Sq.Ft. / Month
                      </td>
                    </tr>
                    <tr className="bg-white">
                      <td className="p-3 font-bold text-slate-600">Maintenance Charges (Separate)</td>
                      <td className="p-3 font-extrabold text-amber-900">
                        {publishedFinancials.maintenancePerSqFt > 0 ? (
                          <>
                            ₹{publishedFinancials.maintenancePerSqFt} / Sq.Ft. / Month &nbsp;
                            <span className="text-slate-500 font-normal">({publishedFinancials.formattedMonthlyMaintenance}/mo • {publishedFinancials.formattedAnnualMaintenance}/yr)</span>
                          </>
                        ) : (
                          <span className="text-slate-500">Not Applicable / Nil</span>
                        )}
                      </td>
                    </tr>
                    <tr className="bg-slate-50/50">
                      <td className="p-3 font-bold text-slate-600">Interest-Free Security Deposit</td>
                      <td className="p-3 font-extrabold text-slate-900">
                        {publishedProperty.interestFreeSecurityDepositMonths || 6} Months Rent ({formatINR(publishedFinancials.monthlyRent * (publishedProperty.interestFreeSecurityDepositMonths || 6))})
                      </td>
                    </tr>
                    <tr className="bg-white">
                      <td className="p-3 font-bold text-slate-600">Rent Escalation & Lock-in</td>
                      <td className="p-3 font-extrabold text-slate-900">
                        Escalation: <span className="text-indigo-700">{publishedProperty.rentEscalation || '15% Every 3 Years'}</span> &nbsp;|&nbsp; Lock-in: <span className="text-indigo-700">{publishedProperty.lockInYears || 3} Years</span>
                      </td>
                    </tr>
                    <tr className="bg-slate-50/50">
                      <td className="p-3 font-bold text-slate-600">Availability / Handover</td>
                      <td className="p-3 font-extrabold text-emerald-700">
                        {publishedProperty.availability || 'Immediate Possession'}
                      </td>
                    </tr>
                  </tbody>
                </table>
              </div>

              <p className="text-[11px] text-slate-500 italic bg-slate-50 p-2.5 rounded-xl border border-slate-200">
                🔒 Maintenance charges are separate from base rental on client term sheets, lease proposals, and inventory specifications.
              </p>
            </div>

          </div>

          {/* Modal Footer Actions */}
          <div className="p-5 bg-slate-50 border-t border-slate-200 flex flex-col sm:flex-row items-center justify-between gap-3">
            <button
              onClick={() => {
                setPublishedProperty(null);
                setPublishSuccess(false);
                setCurrentStep(1);
                setFormData(initialFormData);
                setCommercialForm(initialCommercialForm);
                setWarehouseForm(initialWarehouseForm);
                setRetailForm(initialRetailForm);
                setLandForm(initialLandForm);
                setResidentialForm(initialResidentialForm);
              }}
              className="w-full sm:w-auto px-4 py-2.5 rounded-xl border border-slate-300 hover:bg-slate-100 text-slate-700 font-bold text-xs transition"
            >
              + Create Another Listing
            </button>

            <div className="flex items-center gap-2 w-full sm:w-auto">
              {onViewSpecsSheet && (
                <button
                  onClick={() => {
                    const prop = publishedProperty;
                    onClose();
                    onViewSpecsSheet(prop);
                  }}
                  className="flex-1 sm:flex-none px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-md shadow-blue-500/20 transition"
                >
                  <Eye className="w-4 h-4" /> View Specifications Sheet
                </button>
              )}

              <button
                onClick={onClose}
                className="flex-1 sm:flex-none px-6 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow transition"
              >
                <Check className="w-4 h-4 text-emerald-400" /> Done & Return to Inventory
              </button>
            </div>
          </div>

        </div>
      </div>
    );
  }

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
          <div className="flex items-center gap-2">
            {!propertyToEdit && (
              <button
                type="button"
                onClick={() => setIsSheetQuickFillOpen(true)}
                className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-blue-900/60 hover:bg-blue-800 text-blue-200 border border-blue-700/50 text-xs font-bold transition shadow-xs"
                title="Paste a row or option from Excel or Google Sheets to auto-fill all form fields"
              >
                <FileSpreadsheet className="w-3.5 h-3.5 text-blue-400" />
                <span>Auto-Fill from Sheet</span>
              </button>
            )}

            <button
              onClick={handlePublish}
              disabled={isPublishing}
              className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-1.5 shadow-md transition active:scale-95 disabled:opacity-50"
            >
              {isPublishing ? (
                <span className="animate-spin inline-block w-3.5 h-3.5 border-2 border-white border-t-transparent rounded-full" />
              ) : (
                <Check className="w-3.5 h-3.5" />
              )}
              {propertyToEdit ? 'Save Listing' : 'Publish Listing'}
            </button>
            <button onClick={onClose} className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300">
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Quick Sheet Auto-Fill Dialog */}
        {isSheetQuickFillOpen && (
          <div className="fixed inset-0 z-[60] bg-slate-950/80 backdrop-blur-sm flex items-center justify-center p-4">
            <div className="bg-white rounded-3xl max-w-xl w-full p-6 shadow-2xl border border-slate-200 space-y-4 animate-in fade-in">
              <div className="flex items-center justify-between border-b border-slate-100 pb-3">
                <div className="flex items-center gap-2">
                  <div className="p-2 rounded-xl bg-blue-100 text-blue-700">
                    <FileSpreadsheet className="w-5 h-5" />
                  </div>
                  <div>
                    <h3 className="font-extrabold text-slate-900 text-sm">Quick Auto-Fill from Spreadsheet</h3>
                    <p className="text-[11px] text-slate-500">Paste 1 row or option from Excel / Google Sheets</p>
                  </div>
                </div>
                <button 
                  onClick={() => setIsSheetQuickFillOpen(false)}
                  className="p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2">
                <label className="text-xs font-bold text-slate-700 block">
                  Paste Row Cells (Tab-separated or Comma-separated):
                </label>
                <textarea
                  value={sheetQuickFillText}
                  onChange={(e) => setSheetQuickFillText(e.target.value)}
                  placeholder="Option 1&#9;Cyber One Tech Park&#9;Commercial&#9;Lease&#9;115&#9;28000&#9;35000&#9;Hyderabad&#9;HITEC City"
                  rows={4}
                  className="w-full p-3 rounded-xl border border-slate-300 font-mono text-xs text-slate-800 bg-slate-50 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                <div className="text-[10px] text-slate-500 italic">
                  💡 Tip: Copy a row from Excel or Google Sheets (Ctrl+C) and paste here (Ctrl+V).
                </div>
              </div>

              {sheetFillErrorMsg && (
                <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-800 text-xs font-bold flex items-center justify-between gap-2 animate-in fade-in">
                  <span>{sheetFillErrorMsg}</span>
                  <button type="button" onClick={() => setSheetFillErrorMsg(null)} className="text-rose-500 hover:text-rose-700 font-bold">✕</button>
                </div>
              )}

              {sheetFillSuccessMsg && (
                <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-bold flex items-center gap-2 animate-in fade-in">
                  <Check className="w-4 h-4 text-emerald-600" />
                  {sheetFillSuccessMsg}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setIsSheetQuickFillOpen(false)}
                  className="px-4 py-2 rounded-xl text-xs font-bold text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="button"
                  onClick={handleApplySheetQuickFill}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs flex items-center gap-1.5 shadow-md shadow-blue-600/20"
                >
                  <Sparkles className="w-3.5 h-3.5" />
                  Auto-Fill Form
                </button>
              </div>
            </div>
          </div>
        )}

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
              {currentStep > s.num ? (
                <Check className="w-3 h-3" key="icon-check" />
              ) : (
                <span key="icon-num">{s.num}.</span>
              )}
              <span key="title">{s.title}</span>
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
              <h3 className="text-sm font-bold text-slate-900 border-b pb-2 flex items-center justify-between">
                <span>
                  Step 3: {
                    formData.type === 'Land' ? 'Land Property Specifications' :
                    formData.type === 'Commercial' ? 'Commercial Building & Floor Specifications' : 
                    formData.type === 'Warehouse' ? 'Warehouse Industrial Specifications' :
                    'Area & Floor Specifications'
                  }
                </span>
                {formData.type === 'Commercial' && (
                  <span className="text-[10px] font-bold text-blue-700 bg-blue-50 border border-blue-200 px-2.5 py-0.5 rounded-full">Commercial Property Specs</span>
                )}
                {formData.type === 'Land' && (
                  <span className="text-[10px] font-bold text-green-700 bg-green-50 border border-green-200 px-2.5 py-0.5 rounded-full">Land Specs</span>
                )}
                {formData.type === 'Warehouse' && (
                  <span className="text-[10px] font-bold text-amber-800 bg-amber-100 border border-amber-300 px-2.5 py-0.5 rounded-full">Warehouse Specs</span>
                )}
              </h3>

              {formData.type === 'Land' ? (
                <div className="space-y-4 bg-green-50/60 p-4.5 rounded-2xl border border-green-200 text-xs">
                  <div className="flex items-center gap-2 border-b border-green-200/80 pb-2">
                    <LandPlot className="w-5 h-5 text-green-700" />
                    <div>
                      <h4 className="font-bold text-slate-900 text-sm">Land Property Specifications</h4>
                      <p className="text-[10px] text-slate-500">Configure proposed extent, available extent, and land zone</p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Proposed Acres *</label>
                      <input 
                        type="number"
                        step="0.01"
                        value={landForm.proposedAcres || ''}
                        onChange={(e) => {
                          const val = e.target.value === '' ? 0 : Number(e.target.value);
                          setLandForm(prev => ({ ...prev, proposedAcres: val }));
                        }}
                        placeholder="e.g. 10.5"
                        className="w-full p-2.5 rounded-xl border border-slate-300 font-bold text-slate-900 bg-white focus:border-green-500 focus:ring-2 focus:ring-green-500/20 outline-none"
                      />
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Available Acres *</label>
                      <input 
                        type="number"
                        step="0.01"
                        value={landForm.availableAcres || ''}
                        onChange={(e) => {
                          const val = e.target.value === '' ? 0 : Number(e.target.value);
                          setLandForm(prev => ({ ...prev, availableAcres: val, totalArea: val }));
                          setFormData(prev => ({ ...prev, carpetAreaSqFt: Math.round(val * 43560) }));
                        }}
                        placeholder="e.g. 5.0"
                        className="w-full p-2.5 rounded-xl border border-slate-300 font-bold text-slate-900 bg-white focus:border-green-500 focus:ring-2 focus:ring-green-500/20 outline-none"
                      />
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Land Zone *</label>
                      <select 
                        value={landForm.zone || ''}
                        onChange={(e) => {
                          const val = e.target.value;
                          setLandForm(prev => ({ ...prev, zone: val, currentZoning: val }));
                        }}
                        className="w-full p-2.5 rounded-xl border border-slate-300 font-bold text-green-900 bg-white focus:border-green-500 focus:ring-2 focus:ring-green-500/20 outline-none"
                      >
                        <option value="">-- Select Land Zone --</option>
                        <option value="Commercial Zone">Commercial Zone</option>
                        <option value="Residential Zone">Residential Zone</option>
                        <option value="Industrial Zone">Industrial Zone</option>
                        <option value="Agricultural Zone">Agricultural Zone</option>
                        <option value="Mixed Use Zone">Mixed Use Zone</option>
                        <option value="Special Economic Zone (SEZ)">Special Economic Zone (SEZ)</option>
                        <option value="IT/ITeS Zone">IT/ITeS Zone</option>
                        <option value="Institutional Zone">Institutional Zone</option>
                        <option value="Recreational / Green Zone">Recreational / Green Zone</option>
                      </select>
                    </div>
                  </div>
                </div>
              ) : formData.type === 'Commercial' ? (
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Super Built Up (sft) of the Offered Building *</label>
                    <input 
                      type="number"
                      value={formData.superBuiltUpOfferedBuildingSqFt || commercialForm.superBuiltUpOfferedBuildingSqFt || ''}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setFormData({
                          ...formData, 
                          superBuiltUpOfferedBuildingSqFt: val,
                          superBuiltUpAreaSqFt: val,
                          carpetAreaSqFt: formData.floorPlateSizeSqFt || val
                        });
                        setCommercialForm(prev => ({ ...prev, superBuiltUpOfferedBuildingSqFt: val }));
                      }}
                      placeholder="e.g. 52000"
                      className="w-full p-2.5 rounded-xl border border-slate-300 font-bold bg-white"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Floor Plate Size (Sq. ft.) *</label>
                    <input 
                      type="number"
                      value={formData.floorPlateSizeSqFt || commercialForm.floorPlateSizeSqFt || ''}
                      onChange={(e) => {
                        const val = Number(e.target.value);
                        setFormData({
                          ...formData, 
                          floorPlateSizeSqFt: val,
                          carpetAreaSqFt: val
                        });
                        setCommercialForm(prev => ({ ...prev, floorPlateSizeSqFt: val }));
                      }}
                      placeholder="e.g. 18500"
                      className="w-full p-2.5 rounded-xl border border-slate-300 font-bold bg-white"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">No. of Basements & Floors *</label>
                    <input 
                      type="text"
                      value={formData.basementsAndFloors || commercialForm.basementsAndFloors || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFormData({ ...formData, basementsAndFloors: val });
                        setCommercialForm(prev => ({ ...prev, basementsAndFloors: val }));
                      }}
                      placeholder="e.g. 3 Basements + G + 42 Floors"
                      className="w-full p-2.5 rounded-xl border border-slate-300 font-semibold bg-white"
                    />
                  </div>

                  <div>
                    <label className="font-bold text-slate-700 block mb-1">Floors Offered *</label>
                    <input 
                      type="text"
                      value={formData.floorsOffered || commercialForm.floorsOffered || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFormData({ ...formData, floorsOffered: val });
                        setCommercialForm(prev => ({ ...prev, floorsOffered: val }));
                      }}
                      placeholder="e.g. 18th & 19th Floors"
                      className="w-full p-2.5 rounded-xl border border-slate-300 font-semibold bg-white"
                    />
                  </div>

                  <div className="sm:col-span-2">
                    <label className="font-bold text-slate-700 block mb-1">Date of Availability *</label>
                    <input 
                      type="text"
                      value={formData.dateOfAvailability || commercialForm.dateOfAvailability || ''}
                      onChange={(e) => {
                        const val = e.target.value;
                        setFormData({ ...formData, dateOfAvailability: val, availability: val });
                        setCommercialForm(prev => ({ ...prev, dateOfAvailability: val, availability: val }));
                      }}
                      placeholder="e.g. Immediate / Ready to Move / June 2026"
                      className="w-full p-2.5 rounded-xl border border-slate-300 font-semibold bg-white"
                    />
                  </div>
                </div>
              ) : formData.type === 'Warehouse' ? null : (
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
              )}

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
                      <input type="text" value={typeof commercialForm.powerBackup === 'boolean' ? (commercialForm.powerBackup ? '100% DG Backup' : 'None') : (commercialForm.powerBackup || '')} onChange={(e) => setCommercialForm({...commercialForm, powerBackup: e.target.value})} className="w-full p-2 rounded-xl border bg-white" />
                    </div>
                  </div>
                </div>
              )}

              {formData.type === 'Warehouse' && (
                <div className="space-y-4 bg-amber-50/70 p-5 rounded-2xl border border-amber-200">
                  <div className="flex items-center justify-between border-b border-amber-200 pb-3">
                    <div className="flex items-center gap-2">
                      <Warehouse className="w-5 h-5 text-amber-700" />
                      <h3 className="font-bold text-slate-900 text-sm sm:text-base">🏭 Warehouse Details</h3>
                    </div>
                    <span className="text-[10px] font-extrabold bg-amber-200 text-amber-900 px-2.5 py-1 rounded-full uppercase tracking-wider">
                      Industrial Specs
                    </span>
                  </div>

                  {/* SECTION 1 – PROJECT DETAILS */}
                  <div className="bg-white p-4 rounded-xl border border-amber-100 space-y-3">
                    <button 
                      type="button"
                      onClick={() => setWarehouseSectionsOpen(prev => ({ ...prev, project: !prev.project }))}
                      className="w-full flex items-center justify-between font-bold text-slate-800 text-xs sm:text-sm border-b pb-2 text-left"
                    >
                      <span className="flex items-center gap-2 text-amber-900">
                        <Building2 className="w-4 h-4 text-amber-600" />
                        SECTION 1 – PROJECT DETAILS
                      </span>
                      {warehouseSectionsOpen.project ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>

                    {warehouseSectionsOpen.project && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs pt-1">
                        <div>
                          <label className="font-bold text-slate-700 block mb-1">Proposed Area (Sq.ft)</label>
                          <input type="number" value={warehouseForm.proposedAreaSqFt || ''} onChange={e => setWarehouseForm({ ...warehouseForm, proposedAreaSqFt: Number(e.target.value) })} placeholder="e.g. 50000" className="w-full p-2 border rounded-xl" />
                        </div>
                        <div>
                          <label className="font-bold text-slate-700 block mb-1">Total Area (Sq.ft)</label>
                          <input type="number" value={warehouseForm.totalAreaSqFt || ''} onChange={e => setWarehouseForm({ ...warehouseForm, totalAreaSqFt: Number(e.target.value) })} placeholder="e.g. 100000" className="w-full p-2 border rounded-xl font-bold" />
                        </div>
                        <div>
                          <label className="font-bold text-slate-700 block mb-1">Offered Floors</label>
                          <input type="text" value={warehouseForm.offeredFloors || ''} onChange={e => setWarehouseForm({ ...warehouseForm, offeredFloors: e.target.value })} placeholder="e.g. Ground Floor" className="w-full p-2 border rounded-xl" />
                        </div>
                        <div>
                          <label className="font-bold text-slate-700 block mb-1">Length (Ft)</label>
                          <input type="number" value={warehouseForm.lengthFt || ''} onChange={e => setWarehouseForm({ ...warehouseForm, lengthFt: Number(e.target.value) })} placeholder="e.g. 300" className="w-full p-2 border rounded-xl" />
                        </div>
                        <div>
                          <label className="font-bold text-slate-700 block mb-1">Width (Ft)</label>
                          <input type="number" value={warehouseForm.widthFt || ''} onChange={e => setWarehouseForm({ ...warehouseForm, widthFt: Number(e.target.value) })} placeholder="e.g. 200" className="w-full p-2 border rounded-xl" />
                        </div>
                        <div>
                          <label className="font-bold text-slate-700 block mb-1">Warehouse Shape</label>
                          <input type="text" value={warehouseForm.warehouseShape || ''} onChange={e => setWarehouseForm({ ...warehouseForm, warehouseShape: e.target.value })} placeholder="e.g. Rectangular" className="w-full p-2 border rounded-xl" />
                        </div>
                        <div>
                          <label className="font-bold text-slate-700 block mb-1">Floor to Ceiling Height (Ft)</label>
                          <input type="number" value={warehouseForm.floorToCeilingHeightFt || ''} onChange={e => setWarehouseForm({ ...warehouseForm, floorToCeilingHeightFt: Number(e.target.value) })} placeholder="e.g. 42" className="w-full p-2 border rounded-xl" />
                        </div>
                        <div>
                          <label className="font-bold text-slate-700 block mb-1">Clear Height (Ft)</label>
                          <input type="number" value={warehouseForm.clearHeightFt || ''} onChange={e => setWarehouseForm({ ...warehouseForm, clearHeightFt: Number(e.target.value) })} placeholder="e.g. 36" className="w-full p-2 border rounded-xl font-bold text-amber-900" />
                        </div>
                        <div>
                          <label className="font-bold text-slate-700 block mb-1">Floor Type</label>
                          <input type="text" value={warehouseForm.floorType || ''} onChange={e => setWarehouseForm({ ...warehouseForm, floorType: e.target.value })} placeholder="e.g. Laser Screed Concrete" className="w-full p-2 border rounded-xl" />
                        </div>
                        <div>
                          <label className="font-bold text-slate-700 block mb-1">Floor Load Capacity (Ton/Sqm)</label>
                          <input type="number" value={warehouseForm.floorLoadCapacityTonPerSqM || ''} onChange={e => setWarehouseForm({ ...warehouseForm, floorLoadCapacityTonPerSqM: Number(e.target.value) })} placeholder="e.g. 8" className="w-full p-2 border rounded-xl font-bold" />
                        </div>
                        <div>
                          <label className="font-bold text-slate-700 block mb-1">FM2 / FM3 Flooring</label>
                          <select value={warehouseForm.fm2Fm3Flooring || 'FM2'} onChange={e => setWarehouseForm({ ...warehouseForm, fm2Fm3Flooring: e.target.value, fm2Flooring: e.target.value === 'FM2' || e.target.value === 'FM3' })} className="w-full p-2 border rounded-xl bg-white font-semibold">
                            <option value="FM2">FM2 Flooring</option>
                            <option value="FM3">FM3 Flooring</option>
                            <option value="Standard">Standard Concrete</option>
                            <option value="None">None</option>
                          </select>
                        </div>
                        <div>
                          <label className="font-bold text-slate-700 block mb-1">Dock Openings</label>
                          <input type="number" value={warehouseForm.dockOpenings || warehouseForm.dockDoors || ''} onChange={e => setWarehouseForm({ ...warehouseForm, dockOpenings: Number(e.target.value), dockDoors: Number(e.target.value) })} placeholder="e.g. 12" className="w-full p-2 border rounded-xl font-bold" />
                        </div>
                        <div>
                          <label className="font-bold text-slate-700 block mb-1">Dock Type</label>
                          <input type="text" value={warehouseForm.dockType || ''} onChange={e => setWarehouseForm({ ...warehouseForm, dockType: e.target.value })} placeholder="e.g. Hydraulic Dock" className="w-full p-2 border rounded-xl" />
                        </div>
                        <div>
                          <label className="font-bold text-slate-700 block mb-1">Dock Height (Ft)</label>
                          <input type="number" value={warehouseForm.dockHeightFt || ''} onChange={e => setWarehouseForm({ ...warehouseForm, dockHeightFt: Number(e.target.value) })} placeholder="e.g. 4" className="w-full p-2 border rounded-xl" />
                        </div>
                        <div>
                          <label className="font-bold text-slate-700 block mb-1">Dock Levelers</label>
                          <input type="number" value={warehouseForm.dockLevelersCount || warehouseForm.dockLevelers || ''} onChange={e => setWarehouseForm({ ...warehouseForm, dockLevelersCount: Number(e.target.value), dockLevelers: Number(e.target.value) })} placeholder="e.g. 6" className="w-full p-2 border rounded-xl" />
                        </div>
                        <div>
                          <label className="font-bold text-slate-700 block mb-1">Apron Road Width (Ft)</label>
                          <input type="number" value={warehouseForm.apronRoadWidthFt || ''} onChange={e => setWarehouseForm({ ...warehouseForm, apronRoadWidthFt: Number(e.target.value) })} placeholder="e.g. 60" className="w-full p-2 border rounded-xl" />
                        </div>
                        <div>
                          <label className="font-bold text-slate-700 block mb-1">Truck Turning Radius (Ft)</label>
                          <input type="number" value={warehouseForm.truckTurningRadiusFt || warehouseForm.turningRadiusFt || ''} onChange={e => setWarehouseForm({ ...warehouseForm, truckTurningRadiusFt: Number(e.target.value), turningRadiusFt: Number(e.target.value) })} placeholder="e.g. 90" className="w-full p-2 border rounded-xl" />
                        </div>
                        <div>
                          <label className="font-bold text-slate-700 block mb-1">Power Availability (KVA)</label>
                          <input type="number" value={warehouseForm.powerCapacityKVA || ''} onChange={e => setWarehouseForm({ ...warehouseForm, powerCapacityKVA: Number(e.target.value) })} placeholder="e.g. 1000" className="w-full p-2 border rounded-xl font-bold" />
                        </div>
                        <div>
                          <label className="font-bold text-slate-700 block mb-1">Transformer Capacity</label>
                          <input type="text" value={warehouseForm.transformerCapacity || ''} onChange={e => setWarehouseForm({ ...warehouseForm, transformerCapacity: e.target.value })} placeholder="e.g. 1250 KVA Dedicated" className="w-full p-2 border rounded-xl" />
                        </div>
                        <div>
                          <label className="font-bold text-slate-700 block mb-1">DG Backup</label>
                          <input type="text" value={warehouseForm.dgBackup || ''} onChange={e => setWarehouseForm({ ...warehouseForm, dgBackup: e.target.value })} placeholder="e.g. 100% DG Backup" className="w-full p-2 border rounded-xl" />
                        </div>
                        <div>
                          <label className="font-bold text-slate-700 block mb-1">Land Area (Acres)</label>
                          <input type="number" value={warehouseForm.landAreaAcres || ''} onChange={e => setWarehouseForm({ ...warehouseForm, landAreaAcres: Number(e.target.value) })} placeholder="e.g. 5" className="w-full p-2 border rounded-xl font-bold" />
                        </div>
                        <div>
                          <label className="font-bold text-slate-700 block mb-1">Truck Parking Slots</label>
                          <input type="number" value={warehouseForm.truckParkingSlots || ''} onChange={e => setWarehouseForm({ ...warehouseForm, truckParkingSlots: Number(e.target.value) })} placeholder="e.g. 25" className="w-full p-2 border rounded-xl" />
                        </div>
                        <div>
                          <label className="font-bold text-slate-700 block mb-1">Office Area (Sq.ft)</label>
                          <input type="number" value={warehouseForm.officeAreaSqFt || ''} onChange={e => setWarehouseForm({ ...warehouseForm, officeAreaSqFt: Number(e.target.value) })} placeholder="e.g. 5000" className="w-full p-2 border rounded-xl" />
                        </div>
                        <div>
                          <label className="font-bold text-slate-700 block mb-1">Mezzanine Area (Sq.ft)</label>
                          <input type="number" value={warehouseForm.mezzanineAreaSqFt || ''} onChange={e => setWarehouseForm({ ...warehouseForm, mezzanineAreaSqFt: Number(e.target.value) })} placeholder="e.g. 2000" className="w-full p-2 border rounded-xl" />
                        </div>
                      </div>
                    )}

                    {/* Infrastructure Toggles */}
                    {warehouseSectionsOpen.project && (
                      <div className="pt-2 border-t border-slate-200">
                        <span className="font-bold text-slate-800 text-xs block mb-2">Infrastructures & Amenities:</span>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                          <label className="flex items-center gap-1.5 p-2 rounded-lg bg-slate-50 border cursor-pointer">
                            <input type="checkbox" checked={!!warehouseForm.rampAccess} onChange={e => setWarehouseForm({ ...warehouseForm, rampAccess: e.target.checked })} />
                            <span>Ramp Access</span>
                          </label>
                          <label className="flex items-center gap-1.5 p-2 rounded-lg bg-slate-50 border cursor-pointer">
                            <input type="checkbox" checked={!!warehouseForm.naturalVentilation} onChange={e => setWarehouseForm({ ...warehouseForm, naturalVentilation: e.target.checked })} />
                            <span>Natural Ventilation</span>
                          </label>
                          <label className="flex items-center gap-1.5 p-2 rounded-lg bg-slate-50 border cursor-pointer">
                            <input type="checkbox" checked={!!warehouseForm.exhaustSystem} onChange={e => setWarehouseForm({ ...warehouseForm, exhaustSystem: e.target.checked })} />
                            <span>Exhaust System</span>
                          </label>
                          <label className="flex items-center gap-1.5 p-2 rounded-lg bg-slate-50 border cursor-pointer">
                            <input type="checkbox" checked={!!warehouseForm.labourQuarters} onChange={e => setWarehouseForm({ ...warehouseForm, labourQuarters: e.target.checked })} />
                            <span>Labour Quarters</span>
                          </label>
                          <label className="flex items-center gap-1.5 p-2 rounded-lg bg-slate-50 border cursor-pointer">
                            <input type="checkbox" checked={!!warehouseForm.securityRoom} onChange={e => setWarehouseForm({ ...warehouseForm, securityRoom: e.target.checked })} />
                            <span>Security Room</span>
                          </label>
                          <label className="flex items-center gap-1.5 p-2 rounded-lg bg-slate-50 border cursor-pointer">
                            <input type="checkbox" checked={!!warehouseForm.driverRestArea} onChange={e => setWarehouseForm({ ...warehouseForm, driverRestArea: e.target.checked })} />
                            <span>Driver Rest Area</span>
                          </label>
                          <label className="flex items-center gap-1.5 p-2 rounded-lg bg-slate-50 border cursor-pointer">
                            <input type="checkbox" checked={!!warehouseForm.cafeteria} onChange={e => setWarehouseForm({ ...warehouseForm, cafeteria: e.target.checked })} />
                            <span>Cafeteria</span>
                          </label>
                          <label className="flex items-center gap-1.5 p-2 rounded-lg bg-slate-50 border cursor-pointer">
                            <input type="checkbox" checked={!!warehouseForm.drainage} onChange={e => setWarehouseForm({ ...warehouseForm, drainage: e.target.checked })} />
                            <span>Drainage System</span>
                          </label>
                        </div>
                      </div>
                    )}

                    {/* Fire Safety Infra */}
                    {warehouseSectionsOpen.project && (
                      <div className="pt-2 border-t border-slate-200">
                        <span className="font-bold text-slate-800 text-xs block mb-2 flex items-center gap-1">
                          <Flame className="w-3.5 h-3.5 text-rose-600" />
                          Fire Safety Infrastructure:
                        </span>
                        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-xs">
                          <label className="flex items-center gap-1.5 p-2 rounded-lg bg-rose-50/50 border border-rose-200 cursor-pointer">
                            <input type="checkbox" checked={!!warehouseForm.fireHydrantSystem} onChange={e => setWarehouseForm({ ...warehouseForm, fireHydrantSystem: e.target.checked })} />
                            <span className="font-semibold text-rose-900">Fire Hydrants</span>
                          </label>
                          <label className="flex items-center gap-1.5 p-2 rounded-lg bg-rose-50/50 border border-rose-200 cursor-pointer">
                            <input type="checkbox" checked={!!(warehouseForm.fireSprinklers || warehouseForm.sprinklersInstalled)} onChange={e => setWarehouseForm({ ...warehouseForm, fireSprinklers: e.target.checked, sprinklersInstalled: e.target.checked })} />
                            <span className="font-semibold text-rose-900">ESFR Sprinklers</span>
                          </label>
                          <label className="flex items-center gap-1.5 p-2 rounded-lg bg-rose-50/50 border border-rose-200 cursor-pointer">
                            <input type="checkbox" checked={!!warehouseForm.smokeDetectors} onChange={e => setWarehouseForm({ ...warehouseForm, smokeDetectors: e.target.checked })} />
                            <span className="font-semibold text-rose-900">Smoke Detectors</span>
                          </label>
                          <label className="flex items-center gap-1.5 p-2 rounded-lg bg-rose-50/50 border border-rose-200 cursor-pointer">
                            <input type="checkbox" checked={!!(warehouseForm.fireNocApproved || warehouseForm.fireNocApproved)} onChange={e => setWarehouseForm({ ...warehouseForm, fireNocApproved: e.target.checked })} />
                            <span className="font-bold text-emerald-800">Fire NOC Approved</span>
                          </label>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* SECTION 2 – ADDITIONAL DETAILS */}
                  <div className="bg-white p-4 rounded-xl border border-amber-100 space-y-3">
                    <button 
                      type="button"
                      onClick={() => setWarehouseSectionsOpen(prev => ({ ...prev, additional: !prev.additional }))}
                      className="w-full flex items-center justify-between font-bold text-slate-800 text-xs sm:text-sm border-b pb-2 text-left"
                    >
                      <span className="flex items-center gap-2 text-amber-900">
                        <TrendingUp className="w-4 h-4 text-blue-600" />
                        SECTION 2 – ADDITIONAL DETAILS
                      </span>
                      {warehouseSectionsOpen.additional ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
                    </button>

                    {warehouseSectionsOpen.additional && (
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs pt-1">
                        <div>
                          <label className="font-bold text-slate-700 block mb-1">Warehouse Grade</label>
                          <select value={warehouseForm.warehouseGrade || 'Grade A'} onChange={e => setWarehouseForm({ ...warehouseForm, warehouseGrade: e.target.value })} className="w-full p-2 border rounded-xl bg-white font-bold text-amber-900">
                            <option value="Grade A">Grade A Warehouse</option>
                            <option value="Grade B">Grade B Warehouse</option>
                            <option value="Grade C">Grade C Warehouse</option>
                          </select>
                        </div>
                        <div>
                          <label className="font-bold text-slate-700 block mb-1">Warehouse Status</label>
                          <select value={warehouseForm.warehouseStatus || 'Ready to Occupy'} onChange={e => setWarehouseForm({ ...warehouseForm, warehouseStatus: e.target.value })} className="w-full p-2 border rounded-xl bg-white font-bold text-slate-900">
                            <option value="Ready to Occupy">Ready to Occupy</option>
                            <option value="Under Construction">Under Construction</option>
                            <option value="Built to Suit">Built to Suit (BTS)</option>
                            <option value="Pre-Leased">Pre-Leased</option>
                          </select>
                        </div>
                      </div>
                    )}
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

              {formData.type === 'Land' && (
                <div className="space-y-6 text-xs">
                  {/* Land Type Details Header */}
                  <div className="bg-green-900 text-white p-3.5 rounded-2xl flex items-center justify-between shadow-sm">
                    <div className="flex items-center gap-2.5">
                      <LandPlot className="w-5 h-5 text-green-300" />
                      <div>
                        <h4 className="font-bold text-sm text-white">Land Type Details & Governance Parameters</h4>
                        <p className="text-[10px] text-green-200">Legal clearances, development potential, commercial terms & confidential ownership</p>
                      </div>
                    </div>
                    <span className="text-[10px] font-extrabold bg-green-800 text-green-100 px-3 py-1 rounded-full border border-green-700">
                      Land Type Specs
                    </span>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
                    {/* 1. LEGAL DETAILS */}
                    <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                        <h5 className="font-bold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-1.5">
                          <FileText className="w-4 h-4 text-emerald-600" /> Legal Details & Governance Clearances
                        </h5>
                        <span className="text-[10px] text-slate-400 font-semibold">Select all applicable legal docs</span>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2">
                        {[
                          { key: 'titleClear', label: 'Title Clear' },
                          { key: 'patta', label: 'Patta' },
                          { key: 'khata', label: 'Khata' },
                          { key: 'ror', label: 'ROR' },
                          { key: 'mutation', label: 'Mutation' },
                          { key: 'saleDeed', label: 'Sale Deed' },
                          { key: 'motherDeed', label: 'Mother Deed' },
                          { key: 'linkDocuments', label: 'Link Documents' },
                          { key: 'taxPaid', label: 'Tax Paid' },
                          { key: 'encumbranceCertificate', label: 'Encumbrance Certificate' },
                          { key: 'litigation', label: 'Litigation' },
                          { key: 'courtCase', label: 'Court Case' },
                          { key: 'dtcpApproval', label: 'DTCP Approval' },
                          { key: 'hmdaApproval', label: 'HMDA Approval' },
                          { key: 'reraApproval', label: 'RERA Approval' },
                          { key: 'municipalityApproval', label: 'Municipality Approval' },
                          { key: 'gramPanchayatApproval', label: 'Gram Panchayat Approval' },
                          { key: 'environmentalClearance', label: 'Environmental Clearance' },
                          { key: 'fireNoc', label: 'Fire NOC' },
                          { key: 'landConversion', label: 'Land Conversion' },
                          { key: 'nalaConversion', label: 'NALA Conversion' },
                        ].map((item) => {
                          const isChecked = Boolean((landForm as any)[item.key]);
                          return (
                            <button
                              key={item.key}
                              type="button"
                              onClick={() => setLandForm(prev => ({ ...prev, [item.key]: !(prev as any)[item.key] }))}
                              className={`p-2 rounded-xl border text-left transition flex items-center justify-between ${
                                isChecked
                                  ? 'bg-emerald-50 text-emerald-950 border-emerald-300 font-bold shadow-xs'
                                  : 'bg-slate-50/80 text-slate-600 border-slate-200/90 hover:bg-slate-100'
                              }`}
                            >
                              <span className="truncate pr-1">{item.label}</span>
                              <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] shrink-0 ${
                                isChecked ? 'bg-emerald-600 text-white' : 'bg-slate-200 text-slate-400'
                              }`}>
                                {isChecked ? '✓' : ''}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>

                    {/* 2. DEVELOPMENT POTENTIAL */}
                    <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                      <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                        <h5 className="font-bold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-1.5">
                          <TrendingUp className="w-4 h-4 text-blue-600" /> Development Potential
                        </h5>
                        <span className="text-[10px] text-slate-400 font-semibold">Suitable project categories</span>
                      </div>

                      <div>
                        <label className="font-bold text-slate-700 block mb-1.5">Development Potential Categories</label>
                        <div className="flex flex-wrap gap-1.5">
                          {[
                            'Residential',
                            'Commercial',
                            'Industrial',
                            'Warehouse',
                            'Retail',
                            'Villa Project',
                            'Apartment Project',
                            'Township',
                            'School',
                            'Hospital',
                            'Hotel',
                            'Factory',
                            'Logistics Park'
                          ].map((cat) => {
                            const activeCats = landForm.developmentPotentialTypes || [];
                            const isSelected = activeCats.includes(cat);
                            return (
                              <button
                                key={cat}
                                type="button"
                                onClick={() => {
                                  const current = landForm.developmentPotentialTypes || [];
                                  const next = current.includes(cat) 
                                    ? current.filter(c => c !== cat) 
                                    : [...current, cat];
                                  setLandForm(prev => ({ ...prev, developmentPotentialTypes: next }));
                                }}
                                className={`px-2.5 py-1 rounded-lg text-[11px] border font-bold transition ${
                                  isSelected
                                    ? 'bg-blue-600 text-white border-blue-600 shadow-xs'
                                    : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                                }`}
                              >
                                {isSelected ? `✓ ${cat}` : `+ ${cat}`}
                              </button>
                            );
                          })}
                        </div>
                      </div>

                      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-2">
                        <div>
                          <label className="font-bold text-slate-700 block mb-1">FSI Ratio</label>
                          <input
                            type="number"
                            step="0.1"
                            value={landForm.fsiRatio || ''}
                            onChange={(e) => setLandForm(prev => ({ ...prev, fsiRatio: Number(e.target.value) }))}
                            placeholder="e.g. 2.5"
                            className="w-full p-2.5 rounded-xl border border-slate-300 bg-white font-bold"
                          />
                        </div>

                        <div>
                          <label className="font-bold text-slate-700 block mb-1">FAR</label>
                          <input
                            type="number"
                            step="0.1"
                            value={landForm.far || ''}
                            onChange={(e) => setLandForm(prev => ({ ...prev, far: Number(e.target.value) }))}
                            placeholder="e.g. 2.5"
                            className="w-full p-2.5 rounded-xl border border-slate-300 bg-white font-bold"
                          />
                        </div>

                        <div>
                          <label className="font-bold text-slate-700 block mb-1">Ground Coverage (%)</label>
                          <input
                            type="number"
                            value={landForm.groundCoveragePercent || ''}
                            onChange={(e) => setLandForm(prev => ({ ...prev, groundCoveragePercent: Number(e.target.value) }))}
                            placeholder="e.g. 40"
                            className="w-full p-2.5 rounded-xl border border-slate-300 bg-white"
                          />
                        </div>

                        <div>
                          <label className="font-bold text-slate-700 block mb-1">Maximum Floors</label>
                          <input
                            type="number"
                            value={landForm.maximumFloors || ''}
                            onChange={(e) => setLandForm(prev => ({ ...prev, maximumFloors: Number(e.target.value) }))}
                            placeholder="e.g. 15"
                            className="w-full p-2.5 rounded-xl border border-slate-300 bg-white"
                          />
                        </div>
                      </div>
                    </div>
                  </div>
                </div>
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

          {/* STEP 4: FINANCIALS */}
          {currentStep === 4 && (
            <div className="space-y-4">
              <div className="border-b pb-2 flex items-center justify-between">
                <h3 className="text-sm font-bold text-slate-900">Step 4: Commercial Financial Terms & Term Sheet Data</h3>
                <span className="text-[10px] font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">ERP Financials</span>
              </div>
              
              {formData.type === 'Land' ? (
                /* LAND SPECIFIC COMMERCIAL FINANCIALS */
                <div className="bg-white p-4 rounded-2xl border border-slate-200 shadow-sm space-y-3">
                  <div className="flex items-center justify-between border-b border-slate-100 pb-2">
                    <h5 className="font-bold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-1.5">
                      <DollarSign className="w-4 h-4 text-green-600" /> Commercial Details & Pricing Structure
                    </h5>
                    <span className="text-[10px] text-slate-400 font-semibold">Valuation & lease terms</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Expected Price</label>
                      <input
                        type="number"
                        value={landForm.expectedPrice || ''}
                        onChange={(e) => {
                          const val = Number(e.target.value);
                          setLandForm(prev => ({ ...prev, expectedPrice: val }));
                          setFormData(prev => ({ ...prev, price: val }));
                        }}
                        placeholder="e.g. 15000000"
                        className="w-full p-2.5 rounded-xl border border-slate-300 bg-white font-bold text-slate-900"
                      />
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Quoted Price</label>
                      <input
                        type="number"
                        value={landForm.quotedPrice || ''}
                        onChange={(e) => setLandForm(prev => ({ ...prev, quotedPrice: Number(e.target.value) }))}
                        placeholder="e.g. 16000000"
                        className="w-full p-2.5 rounded-xl border border-slate-300 bg-white font-bold text-slate-900"
                      />
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Negotiated Price</label>
                      <input
                        type="number"
                        value={landForm.negotiatedPrice || ''}
                        onChange={(e) => setLandForm(prev => ({ ...prev, negotiatedPrice: Number(e.target.value) }))}
                        placeholder="e.g. 14500000"
                        className="w-full p-2.5 rounded-xl border border-slate-300 bg-white font-bold text-slate-900"
                      />
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Price Per Sq Yard</label>
                      <input
                        type="number"
                        value={landForm.pricePerSqYard || ''}
                        onChange={(e) => setLandForm(prev => ({ ...prev, pricePerSqYard: Number(e.target.value) }))}
                        placeholder="e.g. 3500"
                        className="w-full p-2.5 rounded-xl border border-slate-300 bg-white font-semibold text-green-800"
                      />
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Price Per Acre</label>
                      <input
                        type="number"
                        value={landForm.pricePerAcre || ''}
                        onChange={(e) => setLandForm(prev => ({ ...prev, pricePerAcre: Number(e.target.value) }))}
                        placeholder="e.g. 3500000"
                        className="w-full p-2.5 rounded-xl border border-slate-300 bg-white font-semibold text-green-800"
                      />
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Lease Rental (Monthly)</label>
                      <input
                        type="number"
                        value={landForm.leaseRentalMonthly || ''}
                        onChange={(e) => setLandForm(prev => ({ ...prev, leaseRentalMonthly: Number(e.target.value) }))}
                        placeholder="e.g. 150000"
                        className="w-full p-2.5 rounded-xl border border-slate-300 bg-white font-semibold"
                      />
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Brokerage (%)</label>
                      <input
                        type="number"
                        step="0.1"
                        value={landForm.brokeragePercent || ''}
                        onChange={(e) => setLandForm(prev => ({ ...prev, brokeragePercent: Number(e.target.value) }))}
                        placeholder="e.g. 2"
                        className="w-full p-2.5 rounded-xl border border-slate-300 bg-white"
                      />
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Registration Charges</label>
                      <input
                        type="number"
                        value={landForm.registrationCharges || ''}
                        onChange={(e) => setLandForm(prev => ({ ...prev, registrationCharges: Number(e.target.value) }))}
                        placeholder="e.g. 150000"
                        className="w-full p-2.5 rounded-xl border border-slate-300 bg-white"
                      />
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">GST (%)</label>
                      <input
                        type="number"
                        step="0.1"
                        value={landForm.gstPercent || ''}
                        onChange={(e) => setLandForm(prev => ({ ...prev, gstPercent: Number(e.target.value) }))}
                        placeholder="e.g. 18"
                        className="w-full p-2.5 rounded-xl border border-slate-300 bg-white"
                      />
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Advance Amount</label>
                      <input
                        type="number"
                        value={landForm.advanceAmount || ''}
                        onChange={(e) => setLandForm(prev => ({ ...prev, advanceAmount: Number(e.target.value) }))}
                        placeholder="e.g. 500000"
                        className="w-full p-2.5 rounded-xl border border-slate-300 bg-white"
                      />
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Security Deposit</label>
                      <input
                        type="number"
                        value={landForm.securityDepositAmount || ''}
                        onChange={(e) => setLandForm(prev => ({ ...prev, securityDepositAmount: Number(e.target.value) }))}
                        placeholder="e.g. 1000000"
                        className="w-full p-2.5 rounded-xl border border-slate-300 bg-white"
                      />
                    </div>

                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Possession Date</label>
                      <input
                        type="text"
                        value={landForm.possessionDate || ''}
                        onChange={(e) => setLandForm(prev => ({ ...prev, possessionDate: e.target.value }))}
                        placeholder="e.g. Immediate / 30 Days"
                        className="w-full p-2.5 rounded-xl border border-slate-300 bg-white font-medium"
                      />
                    </div>
                  </div>
                </div>
              ) : formData.type === 'Warehouse' ? (
                /* WAREHOUSE SPECIFIC FINANCIALS */
                <div className="bg-amber-50/70 p-4 rounded-2xl border border-amber-200 space-y-3">
                  <div className="flex items-center justify-between border-b border-amber-200 pb-2">
                    <h5 className="font-bold text-slate-900 text-xs uppercase tracking-wider flex items-center gap-1.5">
                      <DollarSign className="w-4 h-4 text-emerald-600" /> Warehouse Commercial Terms & Financials
                    </h5>
                    <span className="text-[10px] text-amber-800 font-bold bg-amber-200 px-2.5 py-0.5 rounded-full uppercase">Warehouse Financials</span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3 text-xs pt-1">
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Quoted Rent (₹/Sq.ft) *</label>
                      <input 
                        type="number" 
                        value={warehouseForm.quotedRent || warehouseForm.expectedRentPerSqFt || ''} 
                        onChange={e => {
                          const val = Number(e.target.value);
                          setWarehouseForm(prev => ({ ...prev, quotedRent: val, expectedRentPerSqFt: val }));
                          setFormData(prev => ({ ...prev, price: val }));
                        }} 
                        placeholder="e.g. 30" 
                        className="w-full p-2.5 rounded-xl border border-slate-300 font-bold text-emerald-800 bg-white focus:ring-2 focus:ring-amber-500/20 outline-none" 
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Negotiated Rent (₹)</label>
                      <input 
                        type="number" 
                        value={warehouseForm.negotiatedRent || ''} 
                        onChange={e => setWarehouseForm(prev => ({ ...prev, negotiatedRent: Number(e.target.value) }))} 
                        placeholder="e.g. 24" 
                        className="w-full p-2.5 rounded-xl border border-slate-300 bg-white font-semibold" 
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Security Deposit (Months)</label>
                      <input 
                        type="number" 
                        value={warehouseForm.securityDepositMonths || ''} 
                        onChange={e => setWarehouseForm(prev => ({ ...prev, securityDepositMonths: Number(e.target.value) }))} 
                        placeholder="e.g. 6" 
                        className="w-full p-2.5 rounded-xl border border-slate-300 bg-white" 
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Maintenance Charges (₹/Sq.ft)</label>
                      <input 
                        type="number" 
                        value={warehouseForm.maintenanceChargesPerSqFt || ''} 
                        onChange={e => setWarehouseForm(prev => ({ ...prev, maintenanceChargesPerSqFt: Number(e.target.value) }))} 
                        placeholder="e.g. 2.5" 
                        className="w-full p-2.5 rounded-xl border border-slate-300 bg-white" 
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Lock-in Period (Years)</label>
                      <input 
                        type="number" 
                        value={warehouseForm.lockInPeriodYears || ''} 
                        onChange={e => setWarehouseForm(prev => ({ ...prev, lockInPeriodYears: Number(e.target.value) }))} 
                        placeholder="e.g. 3" 
                        className="w-full p-2.5 rounded-xl border border-slate-300 bg-white" 
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Lease Period (Years)</label>
                      <input 
                        type="number" 
                        value={warehouseForm.leasePeriodYears || ''} 
                        onChange={e => setWarehouseForm(prev => ({ ...prev, leasePeriodYears: Number(e.target.value) }))} 
                        placeholder="e.g. 9" 
                        className="w-full p-2.5 rounded-xl border border-slate-300 bg-white" 
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Rent Escalation (%)</label>
                      <input 
                        type="number" 
                        value={warehouseForm.rentEscalationPercent || ''} 
                        onChange={e => setWarehouseForm(prev => ({ ...prev, rentEscalationPercent: Number(e.target.value) }))} 
                        placeholder="e.g. 15" 
                        className="w-full p-2.5 rounded-xl border border-slate-300 bg-white" 
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Possession Date</label>
                      <input 
                        type="date" 
                        value={warehouseForm.possessionDate || ''} 
                        onChange={e => setWarehouseForm(prev => ({ ...prev, possessionDate: e.target.value }))} 
                        className="w-full p-2.5 rounded-xl border border-slate-300 bg-white" 
                      />
                    </div>
                    <div>
                      <label className="font-bold text-slate-700 block mb-1">Available From</label>
                      <input 
                        type="date" 
                        value={warehouseForm.availableFrom || ''} 
                        onChange={e => setWarehouseForm(prev => ({ ...prev, availableFrom: e.target.value }))} 
                        className="w-full p-2.5 rounded-xl border border-slate-300 bg-white" 
                      />
                    </div>
                  </div>
                </div>
              ) : (
                /* STANDARD FINANCIALS (Commercial, Warehouse, Retail, Residential) */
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
                      <option value="sqft">Per SqFt Rate (₹ / sqft)</option>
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
              )}

              {/* Dynamic Financial Projection Card (Maintenance Separately Shown) */}
              <div className="p-4 rounded-2xl bg-gradient-to-br from-slate-900 to-slate-800 text-white shadow-xl space-y-3 mt-4 border border-slate-700">
                <div className="flex items-center justify-between border-b border-slate-700/80 pb-2">
                  <div className="flex items-center gap-2">
                    <span className="p-1.5 rounded-lg bg-blue-500/20 text-blue-400 font-mono text-xs">₹</span>
                    <div>
                      <h4 className="font-bold text-xs text-white">Live Lease & Financial Projection</h4>
                      <p className="text-[10px] text-slate-400">Calculated on {liveFinancials.areaSqFt.toLocaleString()} sqft ({liveFinancials.areaLabel})</p>
                    </div>
                  </div>
                  <span className="text-[10px] bg-emerald-500/20 text-emerald-300 font-bold px-2.5 py-0.5 rounded-full border border-emerald-500/30">
                    Maintenance Separately Billed
                  </span>
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-1 text-xs">
                  <div className="bg-slate-800/80 p-2.5 rounded-xl border border-slate-700">
                    <span className="text-[10px] text-slate-400 block font-semibold">Total Rent / Month</span>
                    <span className="text-sm font-extrabold text-blue-400 font-mono block mt-0.5">
                      {liveFinancials.formattedMonthlyRent}
                    </span>
                    <span className="text-[9px] text-slate-400">₹{liveFinancials.ratePerSqFt}/sqft/mo</span>
                  </div>

                  <div className="bg-slate-800/80 p-2.5 rounded-xl border border-slate-700">
                    <span className="text-[10px] text-slate-400 block font-semibold">Total Annual Rent</span>
                    <span className="text-sm font-extrabold text-emerald-400 font-mono block mt-0.5">
                      {liveFinancials.formattedAnnualRent}
                    </span>
                    <span className="text-[9px] text-slate-400">12 Months Base Rent</span>
                  </div>

                  <div className="bg-slate-800/80 p-2.5 rounded-xl border border-slate-700">
                    <span className="text-[10px] text-amber-300/90 block font-semibold">Maintenance (Separately)</span>
                    <span className="text-sm font-extrabold text-amber-300 font-mono block mt-0.5">
                      {liveFinancials.hasMaintenance ? liveFinancials.formattedMonthlyMaintenance : '₹0 (Nil)'}
                    </span>
                    <span className="text-[9px] text-slate-400">
                      {liveFinancials.maintenancePerSqFt > 0 ? `₹${liveFinancials.maintenancePerSqFt}/sqft/mo (${liveFinancials.formattedAnnualMaintenance}/yr)` : 'Not specified'}
                    </span>
                  </div>

                  <div className="bg-slate-800/80 p-2.5 rounded-xl border border-slate-700">
                    <span className="text-[10px] text-indigo-300 block font-semibold">Gross Monthly Outflow</span>
                    <span className="text-sm font-extrabold text-indigo-300 font-mono block mt-0.5">
                      {liveFinancials.formattedTotalMonthlyOutflow}
                    </span>
                    <span className="text-[9px] text-slate-400">Rent + Maintenance</span>
                  </div>
                </div>

                <p className="text-[10px] text-slate-400 italic pt-1 border-t border-slate-700/60">
                  ℹ️ Note: Maintenance charges are listed separately and are not combined with base lease rental on specifications sheets.
                </p>
              </div>
            </div>
          )}

          {/* STEP 5: IMAGES */}
          {currentStep === 5 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b pb-2">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <Camera className="w-4 h-4 text-blue-600" /> Step 5: Property Images & Photo Gallery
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

          {/* STEP 6: DOCUMENTS */}
          {currentStep === 6 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b pb-2">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <FileText className="w-4 h-4 text-blue-600" /> Step 6: Attach Documents & Title Deeds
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
                    {formData.documents.map((docItem, idx) => {
                      const docName = typeof docItem === 'string' ? docItem : docItem?.name || `Document-${idx + 1}`;
                      return (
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
                      );
                    })}
                  </div>
                ) : (
                  <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-xs text-slate-500 italic">
                    No documents uploaded yet.
                  </div>
                )}
              </div>
            </div>
          )}

          {/* STEP 7: PREVIEW & AI COPYWRITING */}
          {currentStep === 7 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b pb-2">
                <h3 className="text-sm font-bold text-slate-900">Step 7: Property Preview & AI Marketing Pitch</h3>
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

          {/* STEP 8: OWNER DETAILS (CONFIDENTIAL / INTERNAL BROKER VIEW FOR ALL CATEGORIES) */}
          {currentStep === 8 && (
            <div className="space-y-4">
              <div className="flex items-center justify-between border-b pb-2">
                <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                  <UserCheck className="w-4 h-4 text-amber-600" /> Step 8: Confidential Owner Details & Contact Info
                </h3>
                <span className="text-[10px] font-extrabold text-amber-900 bg-amber-100 px-2.5 py-0.5 rounded-full border border-amber-300">
                  🔒 Internal Only
                </span>
              </div>

              <p className="text-xs text-amber-800 bg-amber-50/80 p-3 rounded-xl border border-amber-200 leading-relaxed">
                <strong>Privacy Notice:</strong> Owner contact details are stored confidentially for internal broker/agency view only. They are automatically omitted from public listings, flyers, and client pitch decks across all property categories.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Owner Name *</label>
                  <input
                    type="text"
                    value={formData.ownerName || formData.owner || ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFormData(prev => ({ ...prev, ownerName: val, owner: val }));
                      if (formData.type === 'Land') setLandForm(prev => ({ ...prev, ownerName: val }));
                    }}
                    placeholder="Full Name of Property Owner"
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-bold text-slate-900 focus:ring-2 focus:ring-amber-500/20 outline-none"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Phone Number *</label>
                  <input
                    type="text"
                    value={formData.ownerPhone || formData.ownerContact || ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFormData(prev => ({ ...prev, ownerPhone: val, ownerContact: val }));
                      if (formData.type === 'Land') setLandForm(prev => ({ ...prev, ownerPhone: val }));
                    }}
                    placeholder="+91 98490 00000"
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-mono font-bold text-slate-900 focus:ring-2 focus:ring-amber-500/20 outline-none"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Alternative Phone</label>
                  <input
                    type="text"
                    value={formData.ownerAltPhone || ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFormData(prev => ({ ...prev, ownerAltPhone: val }));
                      if (formData.type === 'Land') setLandForm(prev => ({ ...prev, ownerAltPhone: val }));
                    }}
                    placeholder="+91 94400 00000"
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-mono"
                  />
                </div>

                <div>
                  <label className="font-bold text-slate-700 block mb-1">Email Address</label>
                  <input
                    type="email"
                    value={formData.ownerEmail || ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFormData(prev => ({ ...prev, ownerEmail: val }));
                      if (formData.type === 'Land') setLandForm(prev => ({ ...prev, ownerEmail: val }));
                    }}
                    placeholder="owner@domain.com"
                    className="w-full p-2.5 rounded-xl border border-slate-300"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="font-bold text-slate-700 block mb-1">Company / Entity Name</label>
                  <input
                    type="text"
                    value={formData.ownerCompany || ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFormData(prev => ({ ...prev, ownerCompany: val }));
                      if (formData.type === 'Land') setLandForm(prev => ({ ...prev, ownerCompany: val }));
                    }}
                    placeholder="e.g. Apex Commercial REIT / Vanguard Holdings Ltd"
                    className="w-full p-2.5 rounded-xl border border-slate-300 font-medium"
                  />
                </div>

                <div className="sm:col-span-2">
                  <label className="font-bold text-slate-700 block mb-1">Owner Confidential Notes</label>
                  <textarea
                    rows={3}
                    value={formData.ownerNotes || ''}
                    onChange={(e) => {
                      const val = e.target.value;
                      setFormData(prev => ({ ...prev, ownerNotes: val }));
                      if (formData.type === 'Land') setLandForm(prev => ({ ...prev, ownerNotes: val }));
                    }}
                    placeholder="Enter private deal notes, owner expectations, preferred payment schedules, or broker commission nuances..."
                    className="w-full p-2.5 rounded-xl border border-slate-300 text-xs"
                  />
                </div>
              </div>
            </div>
          )}

          {/* STEP 9: PUBLISH / UPDATE */}
          {currentStep === 9 && (
            <div className="p-4 sm:p-6 space-y-5">
              <div className="text-center space-y-2">
                <div className="w-14 h-14 rounded-2xl bg-emerald-100 text-emerald-600 flex items-center justify-center mx-auto shadow-md">
                  <Check className="w-7 h-7" />
                </div>
                <h3 className="text-lg font-bold text-slate-900">
                  {propertyToEdit ? `Ready to Update ${propertyToEdit.code}` : 'Ready to Publish Property to ERP Inventory'}
                </h3>
                <p className="text-xs text-slate-600 max-w-lg mx-auto">
                  {propertyToEdit 
                    ? 'Updated specifications, pricing terms, and private owner details will be synced across all active modules.' 
                    : 'Your property listing will immediately be published, indexed in the inventory catalog, and available for AI lead matchmaking.'}
                </p>
              </div>

              {/* Summary Pre-Publish Card */}
              <div className="p-5 bg-slate-50 rounded-2xl border border-slate-200 text-xs space-y-4 max-w-xl mx-auto shadow-inner">
                <div className="flex items-center justify-between border-b pb-2">
                  <span className="font-bold text-slate-900 text-sm">
                    {formData.title || `${formData.type || 'Commercial'} Property in ${formData.city || 'Hyderabad'}`}
                  </span>
                  <span className="px-2.5 py-0.5 rounded-full bg-blue-100 text-blue-700 font-bold text-[11px]">
                    {formData.type || 'Commercial'} • {formData.purpose || 'Lease'}
                  </span>
                </div>

                {/* Financial Summary Highlight */}
                <div className="grid grid-cols-2 gap-2.5">
                  <div className="p-2.5 bg-blue-50 rounded-xl border border-blue-200">
                    <span className="text-[10px] text-blue-700 font-bold block uppercase">Total Rent / Month</span>
                    <span className="text-sm font-extrabold text-blue-950 font-mono block">
                      {liveFinancials.formattedMonthlyRent}
                    </span>
                    <span className="text-[9px] text-blue-600">₹{liveFinancials.ratePerSqFt}/sqft/mo</span>
                  </div>

                  <div className="p-2.5 bg-emerald-50 rounded-xl border border-emerald-200">
                    <span className="text-[10px] text-emerald-700 font-bold block uppercase">Total Annual Rent</span>
                    <span className="text-sm font-extrabold text-emerald-950 font-mono block">
                      {liveFinancials.formattedAnnualRent}
                    </span>
                    <span className="text-[9px] text-emerald-600">12 Months Base</span>
                  </div>

                  <div className="p-2.5 bg-amber-50 rounded-xl border border-amber-200">
                    <span className="text-[10px] text-amber-800 font-bold block uppercase">Maintenance (Separate)</span>
                    <span className="text-sm font-extrabold text-amber-950 font-mono block">
                      {liveFinancials.hasMaintenance ? liveFinancials.formattedMonthlyMaintenance : '₹0 / mo'}
                    </span>
                    <span className="text-[9px] text-amber-700">
                      {liveFinancials.maintenancePerSqFt > 0 ? `₹${liveFinancials.maintenancePerSqFt}/sqft (${liveFinancials.formattedAnnualMaintenance}/yr)` : 'Nil / Included'}
                    </span>
                  </div>

                  <div className="p-2.5 bg-purple-50 rounded-xl border border-purple-200">
                    <span className="text-[10px] text-purple-700 font-bold block uppercase">Gross Monthly Outflow</span>
                    <span className="text-sm font-extrabold text-purple-950 font-mono block">
                      {liveFinancials.formattedTotalMonthlyOutflow}
                    </span>
                    <span className="text-[9px] text-purple-600">Rent + Maintenance</span>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-2 text-slate-600 pt-2 border-t border-slate-200">
                  <div>
                    <span className="text-[10px] text-slate-400 block font-semibold uppercase">Location</span>
                    <span className="font-bold text-slate-800">{formData.city || 'Hyderabad'}, {formData.state || 'Telangana'}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-semibold uppercase">Status</span>
                    <span className="font-bold text-emerald-700">{formData.status || 'Available'}</span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-semibold uppercase">Area Offerd</span>
                    <span className="font-mono font-bold text-slate-900">
                      {liveFinancials.areaSqFt.toLocaleString()} Sq.Ft. ({liveFinancials.areaLabel})
                    </span>
                  </div>
                  <div>
                    <span className="text-[10px] text-slate-400 block font-semibold uppercase">Availability</span>
                    <span className="font-bold text-slate-900">
                      {formData.dateOfAvailability || commercialForm.dateOfAvailability || commercialForm.availability || formData.availability || 'Immediate Possession'}
                    </span>
                  </div>
                  <div className="col-span-2 pt-2 border-t border-slate-200/80 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-slate-400 block font-semibold uppercase">Confidential Owner</span>
                      <span className="font-medium text-slate-700">
                        {formData.ownerName || formData.owner || landForm.ownerName || 'Confidential Broker Record'} 
                        {(formData.ownerPhone || formData.ownerContact || landForm.ownerPhone) ? ` (${formData.ownerPhone || formData.ownerContact || landForm.ownerPhone})` : ''}
                      </span>
                    </div>
                    <span className="text-[10px] bg-amber-100 text-amber-800 px-2 py-0.5 rounded font-bold">🔒 Internal Only</span>
                  </div>
                </div>
              </div>

              <div className="text-center pt-2">
                <button
                  onClick={handlePublish}
                  disabled={isPublishing}
                  className="px-8 py-3.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs shadow-xl shadow-emerald-600/30 transition active:scale-95 flex items-center gap-2 mx-auto disabled:opacity-50"
                >
                  {isPublishing ? (
                    <>
                      <span className="animate-spin inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                      Publishing to ERP Inventory...
                    </>
                  ) : (
                    <>
                      <Check className="w-4 h-4" />
                      {propertyToEdit ? 'Save Property Changes' : 'Publish Listing Now'}
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

        </div>

        {/* Wizard Footer Navigation */}
        <div className="p-4 bg-slate-50 border-t border-slate-200 flex justify-between items-center">
          <button
            onClick={() => setCurrentStep(prev => Math.max(1, prev - 1))}
            disabled={currentStep === 1}
            className="px-4 py-2 rounded-xl bg-slate-200 hover:bg-slate-300 text-slate-800 font-bold text-xs disabled:opacity-40 flex items-center gap-1 transition"
          >
            <ChevronLeft className="w-4 h-4" /> Previous
          </button>

          <div className="flex items-center gap-2">
            {currentStep < 9 ? (
              <>
                <button
                  onClick={handlePublish}
                  disabled={isPublishing}
                  className="px-4 py-2 rounded-xl bg-emerald-600/90 hover:bg-emerald-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-sm transition disabled:opacity-50"
                >
                  <Check className="w-3.5 h-3.5" />
                  {propertyToEdit ? 'Save Changes' : 'Quick Publish'}
                </button>
                <button
                  onClick={() => setCurrentStep(prev => Math.min(9, prev + 1))}
                  className="px-5 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-1 shadow-md transition"
                >
                  Next Step <ChevronRight className="w-4 h-4" />
                </button>
              </>
            ) : (
              <button
                onClick={handlePublish}
                disabled={isPublishing}
                className="px-6 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs flex items-center gap-2 shadow-lg shadow-emerald-600/30 transition active:scale-95 disabled:opacity-50"
              >
                {isPublishing ? (
                  <>
                    <span className="animate-spin inline-block w-4 h-4 border-2 border-white border-t-transparent rounded-full" />
                    Publishing...
                  </>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    {propertyToEdit ? 'Save Property Changes' : 'Publish Listing Now'}
                  </>
                )}
              </button>
            )}
          </div>
        </div>

      </div>
    </div>
  );
};
