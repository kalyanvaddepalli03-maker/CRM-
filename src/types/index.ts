export type PropertyType = 
  | 'Commercial' 
  | 'Warehouse' 
  | 'Retail' 
  | 'Residential' 
  | 'Land' 
  | 'Industrial' 
  | 'Hospitality' 
  | 'Healthcare' 
  | 'Educational' 
  | 'Mixed-use';

export type ResidentialSubType = 'Apartment' | 'Villa' | 'Independent House';

export type PropertyPurpose = 'Sale' | 'Lease' | 'Rent';

export type PropertyStatus = 'Available' | 'Reserved' | 'Negotiation' | 'Sold' | 'Leased' | 'Sold Out' | 'Leased Out';

export type CommercialGrade = 'Grade A' | 'Grade B' | 'Grade C' | 'IT Park' | 'Business Center' | 'SEZ';

export type LandZone = 'Commercial Zone' | 'Industrial Zone' | 'Residential Zone' | 'Agriculture';

export interface BaseProperty {
  id: string;
  code: string; // Property ID (e.g., PROP-1092)
  title: string;
  type: PropertyType;
  purpose: PropertyPurpose;
  status: PropertyStatus;
  developer: string;
  owner: string;
  ownerContact?: string;
  ownerName?: string;
  ownerPhone?: string;
  ownerAltPhone?: string;
  ownerEmail?: string;
  ownerCompany?: string;
  ownerNotes?: string;
  price: number;
  priceUnit: 'total' | 'sqft' | 'monthly';
  currency: 'USD' | 'INR' | 'EUR' | 'GBP' | 'AED';
  
  // Location
  address: string;
  city: string;
  state: string;
  pincode: string;
  country: string;
  latitude: number;
  longitude: number;
  landmark?: string;
  googleMapLocation?: string;
  googleMapsUrl?: string;
  
  // Area Specs
  carpetAreaSqFt: number;
  builtUpAreaSqFt: number;
  superBuiltUpAreaSqFt?: number;
  // Commercial Property Specs
  superBuiltUpOfferedBuildingSqFt?: number;
  basementsAndFloors?: string;
  dateOfAvailability?: string;
  floorPlateSizeSqFt?: number;
  floorsOffered?: string;
  heightFt?: number;
  facing?: 'North' | 'East' | 'West' | 'South' | 'North-East';
  availability?: string;
  possession?: string;
  maintenanceMonthly?: number;
  gstPercent?: number;
  
  // Financials & Commercial Terms
  maintenancePerSqFt?: number;
  carParkingCharges?: number;
  rentEscalation?: string;
  interestFreeSecurityDepositMonths?: number;
  leaseTermYears?: number;
  lockInYears?: number;

  // Media
  images: string[];
  brochureUrl?: string;
  videoUrl?: string;
  documents: { id: string; name: string; size: string; type: string; url: string }[];
  
  description: string;
  remarks?: string;
  createdBy: string;
  createdAt: string;
  
  // Specialized specs depending on type
  otherDetails?: string;
  commercialDetails?: CommercialDetails;
  warehouseDetails?: WarehouseDetails;
  retailDetails?: RetailDetails;
  landDetails?: LandDetails;
  residentialDetails?: ResidentialDetails;
}

export interface CommercialDetails {
  officeGrade: CommercialGrade;
  premisesType?: 'Fully Furnished / Plug and Play' | 'Warm Shell' | 'Bare Shell' | string;
  otherDetails?: string;
  floor: number | string;
  totalFloors: number;
  meetingRooms: number;
  conferenceRooms: number;
  cabins: number;
  workstations: number;
  reception: boolean;
  serverRoom: boolean;
  powerBackup: boolean | string;
  parkingSpots: number;
  lifts: number;
  cafeteria: boolean;
  security24x7: boolean;
  rentPerSqFt: number;
  maintenancePerSqFt: number;
  gstPercent: number;
  escalationPercent: number;
  lockInMonths: number;
  leasePeriodMonths: number;
  noticePeriodMonths: number;
  carParkingCharges?: number;
  rentEscalation?: string;
  interestFreeSecurityDepositMonths?: number;
  availability?: string;
  leaseTermYears?: number;
  lockInYears?: number;
  // Specialized Commercial Specs
  superBuiltUpOfferedBuildingSqFt?: number;
  basementsAndFloors?: string;
  dateOfAvailability?: string;
  floorPlateSizeSqFt?: number;
  floorsOffered?: string;
}

export interface WarehouseDetails {
  // Existing backward compatibility fields
  dimensionsFt?: string;
  clearHeightFt?: number;
  floorTypeAndLoad?: string;
  floorCapacityTonsPerSqM?: number;
  fm2Flooring?: boolean;
  dockDoors?: number;
  dockHeightFt?: number;
  dockOpeningsAndHeight?: string;
  airCirculation?: string;
  setbacksFt?: string;
  apronRoad?: string;
  apronRoadWidthFt?: number;
  powerAndBackup?: string;
  powerCapacityKVA?: number;
  transformerOnsite?: boolean;
  landAreaAndParking?: string;
  landAreaAcres?: number;
  truckParkingSlots?: number;
  landConversionAndApprovals?: string;
  approvals?: string[];
  laborQuartersAndWashrooms?: string;
  labourQuarters?: boolean;
  washroomsCount?: number;
  fireInfraAndNOC?: string;
  sprinklersInstalled?: boolean;
  fireNocApproved?: boolean;
  dockLevelers?: number;
  turningRadiusFt?: number;
  officeAreaSqFt?: number;
  mezzanineAreaSqFt?: number;
  possessionDate?: string;

  // SECTION 1 – PROJECT DETAILS
  proposedAreaSqFt?: number;
  totalAreaSqFt?: number;
  offeredFloors?: string;
  lengthFt?: number;
  widthFt?: number;
  warehouseShape?: string;
  floorToCeilingHeightFt?: number;
  floorType?: string;
  floorLoadCapacityTonPerSqM?: number;
  fm2Fm3Flooring?: 'FM2' | 'FM3' | 'Standard' | 'None' | string;
  dockOpenings?: number;
  dockType?: string;
  dockLevelersCount?: number;
  rampAccess?: boolean;
  airCirculationType?: string;
  naturalVentilation?: boolean;
  exhaustSystem?: boolean;
  ventilators?: boolean;
  setbackFrontFt?: number;
  setbackRearFt?: number;
  setbackLeftFt?: number;
  setbackRightFt?: number;
  truckTurningRadiusFt?: number;
  transformerCapacity?: string;
  dgBackup?: string;
  electricalLoad?: string;
  waterSupply?: string;
  drainage?: boolean;
  parkingAreaSqFt?: number;
  carParkingSlots?: number;
  twoWheelerParkingSlots?: number;
  landConversionStatus?: string;
  industrialApproval?: boolean;
  factoryLicense?: boolean;
  pollutionClearance?: boolean;
  securityRoom?: boolean;
  driverRestArea?: boolean;
  cafeteria?: boolean;

  // Fire Safety
  fireHydrantSystem?: boolean;
  fireSprinklers?: boolean;
  smokeDetectors?: boolean;
  fireAlarm?: boolean;
  fireExit?: boolean;
  fireWaterTank?: boolean;
  emergencyExit?: boolean;
  lightningProtection?: boolean;

  // SECTION 2 – COMMERCIAL DETAILS
  expectedRentPerSqFt?: number;
  advanceRentPerMonth?: number;
  quotedRent?: number;
  negotiatedRent?: number;
  refundableSecurityDeposit?: number;
  securityDepositMonths?: number;
  gstPercent?: number;
  propertyTax?: number;
  maintenanceChargesPerSqFt?: number;
  camChargesPerSqFt?: number;
  lockInPeriodYears?: number;
  leasePeriodYears?: number;
  noticePeriodMonths?: number;
  rentEscalationPercent?: number;
  escalationFrequency?: string;
  fitOutPeriodDays?: number;
  rentFreePeriodDays?: number;
  stampDutyAmount?: number;
  registrationCharges?: number;
  brokeragePercent?: number;
  paymentTerms?: string;
  availableFrom?: string;

  // SECTION 3 – ADDITIONAL DETAILS
  warehouseGrade?: 'Grade A' | 'Grade B' | 'Grade C' | string;
  warehouseStatus?: 'Ready to Occupy' | 'Under Construction' | 'Built to Suit' | 'Pre-Leased' | string;
  yearBuilt?: number;
  lastRenovatedYear?: number;
  suitableIndustries?: string[];

  // SECTION 4 – MEDIA
  droneImages?: string[];
  virtualTour360Url?: string;
  videoUrl?: string;
  floorPlanUrl?: string;
  sitePlanUrl?: string;
  approvalDocsUrl?: string;
  fireNocDocUrl?: string;
  brochurePdfUrl?: string;

  // SECTION 5 – PROPERTY HIGHLIGHTS
  highlights?: string[];
  otherDetails?: string;
}

export interface RetailDetails {
  shopNumber: string;
  mallOrComplexName: string;
  floor: string;
  frontageFt: number;
  visibilityRating: 'High' | 'Medium' | 'Prime Corner';
  cornerUnit: boolean;
  anchorStoresNearby: string[];
  foodCourtProximity: boolean;
  escalatorAccess: boolean;
  liftsAccess: boolean;
  parkingAvailable: boolean;
  camChargesPerSqFt: number;
  maintenanceMonthly: number;
  expectedFootfallDaily: number;
  otherDetails?: string;
}

export type LandCategoryType = 
  | 'Residential Land'
  | 'Commercial Land'
  | 'Industrial Land'
  | 'Agricultural Land'
  | 'Farm Land'
  | 'Warehouse Development Land'
  | 'Mixed Use Land'
  | 'Institutional Land'
  | 'Hotel Land'
  | 'Hospital Land'
  | 'School / Educational Land'
  | 'Investment Land';

export type LandAreaUnit = 'Square Feet' | 'Square Yard' | 'Acres' | 'Guntha' | 'Hectares';

export type LandListingType = 'Sale' | 'Lease' | 'Joint Venture';

export interface LandDetails {
  // General Info
  landType?: LandCategoryType | string;
  listingType?: LandListingType | string;
  isFeatured?: boolean;

  // Location & Survey
  district?: string;
  areaLocality?: string;
  village?: string;
  mandal?: string;
  surveyNumber?: string;
  subdivisionNumber?: string;
  latitude?: number;
  longitude?: number;
  googleMapLocation?: string;
  landmark?: string;
  pincode?: string;

  // Land Measurements
  proposedAcres?: number;
  availableAcres?: number;
  areaUnit?: LandAreaUnit | string;
  totalArea?: number;
  dimensionsFt?: string;
  frontageFt?: number;
  depthFt?: number;
  roadWidthFt?: number;
  facing?: string;
  cornerPlot?: boolean;
  roadFrontagesCount?: number;
  boundaryWall?: boolean;
  fencing?: boolean;

  // Land Features
  levelledLand?: boolean;
  borewell?: boolean;
  electricity?: boolean;
  electricityConnection?: boolean;
  waterConnection?: boolean;
  drainageSystem?: boolean;
  streetLights?: boolean;
  compoundWall?: boolean;
  gate?: boolean;
  trees?: boolean;
  rockArea?: boolean;
  soilType?: string;
  floodZone?: boolean | string;
  topography?: string;

  // Legal Details & Approvals
  titleClear?: boolean;
  patta?: boolean;
  khata?: boolean;
  ror?: boolean;
  mutation?: boolean;
  saleDeed?: boolean;
  motherDeed?: boolean;
  linkDocuments?: boolean;
  taxPaid?: boolean;
  encumbranceCertificate?: boolean;
  litigation?: boolean;
  courtCase?: boolean;
  dtcpApproval?: boolean;
  hmdaApproval?: boolean;
  reraApproval?: boolean;
  municipalityApproval?: boolean;
  gramPanchayatApproval?: boolean;
  environmentalClearance?: boolean;
  fireNoc?: boolean;
  landConversion?: boolean;
  nalaConversion?: boolean;
  approvalsList?: string[];
  approvals?: string;

  // Development Potential
  developmentPotentialTypes?: string[];
  currentZoning?: string;
  futureZoning?: string;
  zone?: LandZone | string;
  fsiRatio?: number;
  far?: number;
  groundCoveragePercent?: number;
  maximumFloors?: number;

  // Commercial Details / Financials
  expectedPrice?: number;
  quotedPrice?: number;
  negotiatedPrice?: number;
  pricePerSqYard?: number;
  pricePerAcre?: number;
  leaseRentalMonthly?: number;
  brokeragePercent?: number;
  registrationCharges?: number;
  gstPercent?: number;
  advanceAmount?: number;
  securityDepositAmount?: number;
  possessionDate?: string;

  // Owner Details
  ownerName?: string;
  ownerPhone?: string;
  ownerAltPhone?: string;
  ownerEmail?: string;
  ownerCompany?: string;
  ownerNotes?: string;

  // Media
  droneImages?: string[];
  threeSixtyImages?: string[];
  videos?: string[];
  sitePlanUrl?: string;
  layoutPlanUrl?: string;
  masterPlanUrl?: string;
  surveySketchUrl?: string;
  approvalDocsUrls?: { id: string; name: string; url: string; type?: string }[];

  // Nearby Infrastructure
  nearbyHighway?: string;
  nearbyAirport?: string;
  nearbyMetro?: string;
  nearbyRailwayStation?: string;
  nearbySchools?: string;
  nearbyHospitals?: string;
  nearbyShoppingMall?: string;
  nearbyBanks?: string;
  nearbyPetrolPump?: string;
  nearbyIndustrialPark?: string;
  nearbyItPark?: string;
  nearbyRestaurants?: string;
  nearbyBusStop?: string;

  // Highlights
  highlights?: string[];
  otherDetails?: string;
}

export interface ResidentialDetails {
  subType?: 'Villa' | 'Independent House' | 'Apartment' | 'Builder Floor' | 'Penthouse' | string;
  floors?: number | string;
  totalFloors?: number | string;
  facing?: 'East' | 'West' | 'North' | 'South' | 'North-East' | 'South-East' | 'North-West' | 'South-West' | string;
  bedrooms?: number | string;
  bathrooms?: number;
  balconies?: number;
  propertyTypeOption?: 'Villa' | 'Independent House' | 'Apartment' | string;
  ageOfConstruction?: string;
  approvedBy?: string;
  layoutApprovedBy?: string;
  possession?: string;
  water?: string;
  gatedCommunity?: 'Gated Community' | 'Non-Gated / Standalone' | 'Gated' | 'Non Gated' | string;
  furnishing?: 'Furnished' | 'Semi Furnished' | 'Unfurnished' | 'Fully Furnished' | string;
  floorNumber?: number;
  reraRegNumber?: string;
  builderName?: string;
  swimmingPool?: boolean;
  gym?: boolean;
  clubHouse?: boolean;
  childrenPark?: boolean;
  otherDetails?: string;
  amenities?: string[];
}

export interface Client {
  id: string;
  name: string;
  company?: string;
  email: string;
  phone: string;
  type: 'Owner' | 'Developer' | 'Buyer' | 'Tenant' | 'Investor';
  city: string;
  budgetMin: number;
  budgetMax: number;
  preferredTypes: PropertyType[];
  status: 'Active' | 'Lead' | 'Contracted' | 'VIP';
  totalDealsCount: number;
  totalVolume: number;
  avatarUrl?: string;
  createdAt: string;
  assignedExecutive?: string;
  notes?: string;
}

export interface ClientDirectoryRecord {
  id: string;
  briefDesc: string;              // 1. Brief Desc
  name: string;                   // 2. Name
  email: string;                  // 3. Email
  mobile: string;                 // 4. Mobile
  whatsApp: string;               // 5. WhatsApp
  locality: string;               // 6. Locality
  requirementBrief: string;       // 7. Requirement Brief By Client
  saleOrLease: 'SALE' | 'Lease' | 'Both' | string; // 8. SALE / Lease
  contactedBy: string;            // 9. Contacted By
  leadDate: string;               // 10. Lead Date
  budget: string | number;        // 11. Budget
  leadStatus: 'New' | 'Contacted' | 'In Discussion' | 'Closed' | 'Dropped' | string; // 12. Lead Status
  followUp1?: string;             // 13. Follow Up 1
  followUp2?: string;             // 14. Follow Up 2
  followUp3?: string;             // 15. Follow Up 3
  lastUpdate?: string;            // 16. Last Update
  isDuplicate?: boolean;
  duplicateReason?: string;
  matchedPropertiesCount?: number;
  matchedPropertyCodes?: string[];
}

export interface ImportDirectorySummary {
  totalDetected: number;
  successfullyParsed: number;
  incompleteCount: number;
  duplicateCount: number;
}

export type CRMStage = 'New' | 'Contacted' | 'Meeting' | 'Site Visit' | 'Site Visited' | 'Site Visit Scheduled' | 'Requirement Gathering' | 'Negotiation' | 'Closed Won' | 'Closed Lost';

export interface Lead {
  id: string;
  clientName: string;
  company?: string;
  email: string;
  phone: string;
  source: 'Website' | 'Referral' | 'Google Ads' | 'MagicBricks' | 'Direct Agent' | 'LinkedIn';
  requirement?: string;
  interestedType?: PropertyType;
  preferredLocation?: string;
  budget: number;
  ratePerSqFt?: number;
  pricePerSqFt?: number;
  areaRequiredSqFt?: number;
  offeredSqFt?: number;
  pipelineValue?: number;
  preferredLocations?: string[];
  assignedExecutive?: string;
  assignedAgent?: string;
  priority?: 'High' | 'Medium' | 'Low';
  followUpDate?: string;
  lastContactedAt?: string;
  notes: string;
  status?: CRMStage;
  stage?: 'New' | 'Contacted' | 'Requirement Gathering' | 'Site Visit Scheduled' | 'Site Visited' | 'Negotiation' | 'Closed Won' | 'Closed Lost' | 'Meeting' | 'Site Visit';
  score: number; // 0-100
  createdAt: string;
  activities?: CRMActivity[];
  
  // 16-Field Unified CRM Schema Properties
  briefDesc?: string;
  whatsApp?: string;
  locality?: string;
  requirementBrief?: string;
  saleOrLease?: 'SALE' | 'Lease' | 'Both' | string;
  contactedBy?: string;
  leadDate?: string;
  leadStatus?: 'New' | 'Contacted' | 'In Discussion' | 'Closed' | 'Dropped' | string;
  followUp1?: string;
  followUp2?: string;
  followUp3?: string;
  lastUpdate?: string;
  isMagicBricks?: boolean;
  magicBricksLeadId?: string;
  isDuplicate?: boolean;
  duplicateReason?: string;
  matchedPropertiesCount?: number;
  matchedPropertyCodes?: string[];
}

export interface CRMActivity {
  id: string;
  type: 'Call' | 'Email' | 'WhatsApp' | 'Task';
  title: string;
  timestamp: string;
  user: string;
  details: string;
  description?: string;
  date?: string;
  executive?: string;
}

export interface SiteVisit {
  id: string;
  propertyId: string;
  propertyTitle: string;
  clientName: string;
  clientPhone: string;
  assignedExecutive?: string;
  agentName?: string;
  date: string;
  time: string;
  status: 'Scheduled' | 'Completed' | 'Cancelled' | 'Follow-up Needed';
  reminderSet?: boolean;
  reminderMinutesBefore?: number;
  feedback?: string;
  photos?: string[];
  googleMapsUrl?: string;
}

export interface Deal {
  id: string;
  title: string;
  propertyId: string;
  propertyTitle: string;
  clientName: string;
  agentName: string;
  stage: 'Prospecting' | 'Proposal Sent' | 'Legal Verification' | 'Term Sheet Signed' | 'Closed Deal' | 'Term Sheet' | 'Negotiation';
  dealType?: 'Sale' | 'Lease' | 'Rent';
  pricePerSqFt?: number;
  offeredSqFt?: number;
  value: number; // Correct calculation: pricePerSqFt * offeredSqFt
  monthlyRent?: number;
  expectedCloseDate: string;
  commission: number; // For Sale: 2% of total transaction value | For Lease: 1 Month Rent
  commissionFormula?: string;
  notes?: string;
}

export interface Proposal {
  id: string;
  proposalNumber: string;
  title: string;
  clientName: string;
  propertyIds?: string[];
  propertyTitle: string;
  propertyType: PropertyType;
  askingPrice: number;
  proposedPrice: number;
  leaseTermMonths?: number;
  leaseTermYears?: number;
  lockInYears?: number;
  escalationPercent?: number;
  rentEscalation?: string;
  maintenanceCharges?: number;
  carParkingCharges?: number;
  interestFreeSecurityDepositMonths?: number;
  availability?: string;
  specialTerms: string;
  validUntil: string;
  status: 'Draft' | 'Sent' | 'Accepted' | 'Declined';
  createdAt: string;
  companyLogoUrl?: string;
  termsAndConditions?: string;
  qrCodeUrl?: string;
}

export interface DocumentItem {
  id: string;
  title: string;
  category: 'Brochure' | 'Title Deed' | 'NOC' | 'Floor Plan' | 'Lease Agreement' | 'Financial Report';
  propertyTitle?: string;
  fileSize: string;
  fileType: string;
  uploadDate: string;
  uploadedBy: string;
  url: string;
}

export interface ActivityItem {
  id: string;
  user: string;
  action: string;
  target: string;
  time: string;
  type: 'property' | 'client' | 'lead' | 'deal' | 'visit';
}

export interface ERPTask {
  id: string;
  title: string;
  propertyOrClient?: string;
  dueDate: string;
  priority: 'High' | 'Medium' | 'Low';
  status: 'Pending' | 'In Progress' | 'Completed';
  assignedTo: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  read: boolean;
  type: 'visit' | 'lead' | 'deal' | 'document';
}

export type UserRole = 'Super Admin' | 'Admin' | 'Sales Manager' | 'Executive' | 'Marketing' | 'Viewer' | 'Senior Agent' | 'Asset Manager' | 'Developer' | 'Client View';

