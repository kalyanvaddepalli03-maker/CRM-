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

export type PropertyStatus = 'Available' | 'Reserved' | 'Negotiation' | 'Sold' | 'Leased';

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
  
  // Area Specs
  carpetAreaSqFt: number;
  builtUpAreaSqFt: number;
  superBuiltUpAreaSqFt?: number;
  heightFt?: number;
  facing?: 'North' | 'East' | 'West' | 'South' | 'North-East';
  availability?: string;
  possession?: string;
  maintenanceMonthly?: number;
  gstPercent?: number;
  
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
  commercialDetails?: CommercialDetails;
  warehouseDetails?: WarehouseDetails;
  retailDetails?: RetailDetails;
  landDetails?: LandDetails;
  residentialDetails?: ResidentialDetails;
}

export interface CommercialDetails {
  officeGrade: CommercialGrade;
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
}

export interface WarehouseDetails {
  clearHeightFt: number;
  dimensionsFt: string; // e.g. "200x300"
  floorCapacityTonsPerSqM: number;
  fm2Flooring: boolean;
  dockDoors: number;
  dockHeightFt: number;
  dockLevelers: number;
  truckParkingSlots: number;
  turningRadiusFt: number;
  apronRoadWidthFt: number;
  powerCapacityKVA: number;
  transformerOnsite: boolean;
  sprinklersInstalled: boolean;
  fireNocApproved: boolean;
  labourQuarters: boolean;
  washroomsCount: number;
  officeAreaSqFt: number;
  mezzanineAreaSqFt: number;
  landAreaAcres: number;
  approvals: string[];
  possessionDate: string;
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
}

export interface LandDetails {
  surveyNumber: string;
  roadWidthFt: number;
  frontageFt: number;
  depthFt: number;
  dimensionsFt: string;
  zone: LandZone;
  fsiRatio: number;
  groundCoveragePercent: number;
  approvalsList: string[];
  electricityConnection: boolean;
  waterConnection: boolean;
  drainageSystem: boolean;
  approvals?: string;
}

export interface ResidentialDetails {
  subType?: ResidentialSubType; // Apartment | Villa | Independent House
  bedrooms: number;
  bathrooms: number;
  balconies: number;
  hasKitchen?: boolean;
  hasDining?: boolean;
  hasLiving?: boolean;
  hasStudyRoom?: boolean;
  hasServantRoom?: boolean;
  hasWardrobes?: boolean;
  hasModularKitchen?: boolean;
  furnishing: 'Furnished' | 'Semi Furnished' | 'Unfurnished' | 'Fully Furnished';
  facing: 'North' | 'East' | 'West' | 'South' | 'North-East';
  floorNumber: number;
  totalFloors: number;
  reraRegNumber?: string;
  builderName?: string;
  swimmingPool?: boolean;
  gym?: boolean;
  clubHouse?: boolean;
  childrenPark?: boolean;
  amenities: string[];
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

export type CRMStage = 'New' | 'Contacted' | 'Meeting' | 'Site Visit' | 'Negotiation' | 'Closed Won' | 'Closed Lost';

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
  areaRequiredSqFt?: number;
  preferredLocations?: string[];
  assignedExecutive?: string;
  assignedAgent?: string;
  priority?: 'High' | 'Medium' | 'Low';
  followUpDate?: string;
  notes: string;
  status?: CRMStage;
  stage?: 'New' | 'Contacted' | 'Requirement Gathering' | 'Site Visit Scheduled' | 'Negotiation' | 'Closed Won' | 'Closed Lost' | 'Meeting' | 'Site Visit';
  score: number; // 0-100
  createdAt: string;
  activities?: CRMActivity[];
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
  stage: 'Prospecting' | 'Proposal Sent' | 'Legal Verification' | 'Term Sheet Signed' | 'Closed Deal';
  value: number;
  expectedCloseDate: string;
  commission: number;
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
  escalationPercent?: number;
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

