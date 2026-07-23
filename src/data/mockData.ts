import { 
  BaseProperty, 
  Client, 
  Lead, 
  SiteVisit, 
  Deal, 
  Proposal, 
  DocumentItem, 
  ActivityItem, 
  ERPTask, 
  NotificationItem 
} from '../types';

export const INITIAL_PROPERTIES: BaseProperty[] = [];

const DEPRECATED_PROPERTIES: BaseProperty[] = [
  {
    id: 'prop-1',
    code: 'COMM-8012',
    title: 'Cyber Towers Grade-A IT Park Floor Plate',
    type: 'Commercial',
    purpose: 'Lease',
    status: 'Available',
    developer: 'DLF Cybercity Developers',
    owner: 'Horizon Commercial REIT',
    ownerContact: '+1 (555) 234-5678',
    price: 140,
    priceUnit: 'sqft',
    currency: 'USD',
    address: 'Block 4, Financial Tech District, Bay Area',
    city: 'San Francisco',
    state: 'California',
    pincode: '94105',
    country: 'USA',
    latitude: 37.7897,
    longitude: -122.3972,
    landmark: 'Adjacent to Salesforce Tower',
    carpetAreaSqFt: 38500,
    builtUpAreaSqFt: 45000,
    superBuiltUpAreaSqFt: 52000,
    images: [
      'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1200&q=80'
    ],
    brochureUrl: '#',
    videoUrl: 'https://youtube.com',
    documents: [
      { id: 'd1', name: 'Sanctioned_Building_Plan.pdf', size: '4.2 MB', type: 'PDF', url: '#' },
      { id: 'd2', name: 'Occupancy_Certificate_GradeA.pdf', size: '2.8 MB', type: 'PDF', url: '#' }
    ],
    description: 'State-of-the-art Grade A IT Park floor plate with panoramic city views, high efficiency floor layout, double height main lobby, LEED Platinum certification, and fully automated building management systems.',
    remarks: 'Prime corporate tenant preferred. Minimum 5 year lease lock-in.',
    otherDetails: 'Equipped with CAT6A cabling, centralized VRF air conditioning, soundproof executive boardroom, and acoustic phone booths.',
    createdBy: 'Sarah Jenkins (Senior Broker)',
    createdAt: '2026-06-15',
    commercialDetails: {
      officeGrade: 'Grade A',
      premisesType: 'Fully Furnished / Plug and Play',
      otherDetails: 'Equipped with CAT6A cabling, centralized VRF air conditioning, soundproof executive boardroom, and acoustic phone booths.',
      floor: 18,
      totalFloors: 42,
      meetingRooms: 12,
      conferenceRooms: 4,
      cabins: 16,
      workstations: 320,
      reception: true,
      serverRoom: true,
      powerBackup: '100% 2000 kVA DG Backup',
      parkingSpots: 60,
      lifts: 14,
      cafeteria: true,
      security24x7: true,
      rentPerSqFt: 140,
      maintenancePerSqFt: 18,
      gstPercent: 18,
      escalationPercent: 5,
      lockInMonths: 36,
      leasePeriodMonths: 108,
      noticePeriodMonths: 6
    }
  },
  {
    id: 'prop-2',
    code: 'WH-4091',
    title: 'LogiCorp Mega Logistics Park Hub - Bay 3',
    type: 'Warehouse',
    purpose: 'Lease',
    status: 'Available',
    developer: 'ProLogis Infrastructure',
    owner: 'Global Industrial Trust',
    ownerContact: '+1 (555) 987-6543',
    price: 8.5,
    priceUnit: 'sqft',
    currency: 'USD',
    address: 'Highway 101 Logistics Corridor, Sector 12',
    city: 'Oakland',
    state: 'California',
    pincode: '94621',
    country: 'USA',
    latitude: 37.7412,
    longitude: -122.1983,
    landmark: 'Near Port Container Terminal Gateway',
    carpetAreaSqFt: 125000,
    builtUpAreaSqFt: 130000,
    images: [
      'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1553413077-190dd305871c?auto=format&fit=crop&w=1200&q=80'
    ],
    brochureUrl: '#',
    documents: [
      { id: 'd3', name: 'Fire_NOC_Approval.pdf', size: '1.9 MB', type: 'PDF', url: '#' },
      { id: 'd4', name: 'FM2_Floor_Load_Certificate.pdf', size: '3.1 MB', type: 'PDF', url: '#' }
    ],
    description: 'High-bay automated fulfillment warehouse equipped with laser-screed FM2 flooring, 12m clear height, heavy duty dock levellers, ESFR sprinkler system, and dedicated multi-axle truck maneuvering aprons.',
    createdBy: 'David Vance (Industrial Specialist)',
    createdAt: '2026-07-01',
    warehouseDetails: {
      clearHeightFt: 40,
      dimensionsFt: '350 x 370',
      floorCapacityTonsPerSqM: 8,
      fm2Flooring: true,
      dockDoors: 16,
      dockHeightFt: 4,
      dockLevelers: 12,
      truckParkingSlots: 35,
      turningRadiusFt: 110,
      apronRoadWidthFt: 80,
      powerCapacityKVA: 1500,
      transformerOnsite: true,
      sprinklersInstalled: true,
      fireNocApproved: true,
      labourQuarters: true,
      washroomsCount: 10,
      officeAreaSqFt: 6000,
      mezzanineAreaSqFt: 12000,
      landAreaAcres: 8.5,
      approvals: ['Industrial Zoning Approved', 'Pollution Clearance', 'Structural Stability Certified'],
      possessionDate: 'Immediate'
    }
  },
  {
    id: 'prop-3',
    code: 'RTL-1104',
    title: 'The Galleria Luxury Mall Prime Frontage Anchor',
    type: 'Retail',
    purpose: 'Lease',
    status: 'Negotiation',
    developer: 'Phoenix Mills Retail Ltd',
    owner: 'Galleria Retail Infrastructure',
    price: 320,
    priceUnit: 'sqft',
    currency: 'USD',
    address: 'Ground Floor, Galleria Boulevard',
    city: 'Los Angeles',
    state: 'California',
    pincode: '90015',
    country: 'USA',
    latitude: 34.0407,
    longitude: -118.2468,
    landmark: 'Adjacent to Main Atrium Escalators',
    carpetAreaSqFt: 6800,
    builtUpAreaSqFt: 7500,
    images: [
      'https://images.unsplash.com/photo-1555529669-e69e7aa0ba9a?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&w=1200&q=80'
    ],
    description: 'High visibility double-height glass frontage retail store positioned at the entrance of Los Angeles highest footfall luxury shopping mall. Surrounded by international flagship brands.',
    documents: [
      { id: 'doc-3', name: 'Galleria Mall Floorplan & Frontage Layout G-14', size: '8.4 MB', type: 'PDF', url: '#' }
    ],
    createdBy: 'Elena Rostova',
    createdAt: '2026-06-20',
    retailDetails: {
      shopNumber: 'G-14/15',
      mallOrComplexName: 'The Galleria Luxury Mall',
      floor: 'Ground Floor',
      frontageFt: 65,
      visibilityRating: 'Prime Corner',
      cornerUnit: true,
      anchorStoresNearby: ['Apple Store', 'Zara Flagship', 'Gucci', 'Sephora'],
      foodCourtProximity: true,
      escalatorAccess: true,
      liftsAccess: true,
      parkingAvailable: true,
      camChargesPerSqFt: 35,
      maintenanceMonthly: 8500,
      expectedFootfallDaily: 42000
    }
  },
  {
    id: 'prop-4',
    code: 'LND-9002',
    title: 'Metro Highway Commercial Development Land Parcel',
    type: 'Land',
    purpose: 'Sale',
    status: 'Available',
    developer: 'Acreage Realty Partners',
    owner: 'Vanguard LandHoldings Trust',
    price: 18500000,
    priceUnit: 'total',
    currency: 'USD',
    address: 'Survey No 402, Expressway Junction',
    city: 'Austin',
    state: 'Texas',
    pincode: '78701',
    country: 'USA',
    latitude: 30.2672,
    longitude: -97.7431,
    landmark: 'Opposite New Tech Corridor Hub',
    carpetAreaSqFt: 217800, // 5 Acres
    builtUpAreaSqFt: 217800,
    images: [
      'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1513836279014-a89f7a76ae86?auto=format&fit=crop&w=1200&q=80'
    ],
    description: '5-acre prime land parcel zoned for High Density Commercial / Mixed-Use development. High FSI approval allowing up to 25-story tower construction. Excellent frontage on 120-ft arterial road.',
    documents: [
      { id: 'doc-4', name: 'Austin Metro Highway Land Title Clearance Deed', size: '6.2 MB', type: 'PDF', url: '#' }
    ],
    createdBy: 'Marcus Thorne',
    createdAt: '2026-05-18',
    landDetails: {
      surveyNumber: '402/1A & 402/2B',
      roadWidthFt: 120,
      frontageFt: 340,
      depthFt: 640,
      dimensionsFt: '340 x 640',
      zone: 'Commercial Zone',
      fsiRatio: 3.5,
      groundCoveragePercent: 45,
      approvalsList: ['Zoning Clearance', 'Aviation NOC', 'Environmental Impact Statement Approved'],
      electricityConnection: true,
      waterConnection: true,
      drainageSystem: true
    }
  },
  {
    id: 'prop-5',
    code: 'RES-3021',
    title: 'The Skyview Residences - Penthouse Duplex',
    type: 'Residential',
    purpose: 'Sale',
    status: 'Available',
    developer: 'Oberoi Realty',
    owner: 'Private Investor',
    price: 4800000,
    priceUnit: 'total',
    currency: 'USD',
    address: '50th Floor, Grand Esplanade Avenue',
    city: 'New York',
    state: 'New York',
    pincode: '10001',
    country: 'USA',
    latitude: 40.7128,
    longitude: -74.0060,
    landmark: 'Overlooking Central Park',
    carpetAreaSqFt: 5400,
    builtUpAreaSqFt: 6200,
    images: [
      'https://images.unsplash.com/photo-1600596542815-ffad4c1539a9?auto=format&fit=crop&w=1200&q=80',
      'https://images.unsplash.com/photo-1600607687939-ce8a6c25118c?auto=format&fit=crop&w=1200&q=80'
    ],
    description: 'Ultra-luxury sky villa featuring private heated infinity pool, double-height floor-to-ceiling curtain walls, custom Italian marble finishes, private elevator key, and 360-degree skyline views.',
    documents: [],
    createdBy: 'Sarah Jenkins',
    createdAt: '2026-07-10',
    residentialDetails: {
      bedrooms: 5,
      bathrooms: 6,
      balconies: 3,
      furnishing: 'Fully Furnished',
      facing: 'North-East',
      floorNumber: 50,
      totalFloors: 52,
      amenities: ['Private Pool', 'Concierge Service', 'Private Gym', 'Helipad Access', 'Wine Cellar']
    }
  },
  {
    id: 'prop-6',
    code: 'MIX-7023',
    title: 'Verdana Central Mixed-Use Business & Living Hub',
    type: 'Mixed-use',
    purpose: 'Lease',
    status: 'Reserved',
    developer: 'Emaar Properties Group',
    owner: 'Verdana Holdings',
    price: 95,
    priceUnit: 'sqft',
    currency: 'USD',
    address: 'Boulevard Plaza North, Downtown',
    city: 'Dubai',
    state: 'Dubai',
    pincode: '00000',
    country: 'UAE',
    latitude: 25.1972,
    longitude: 55.2744,
    landmark: '5 Mins from Burj Khalifa',
    carpetAreaSqFt: 28000,
    builtUpAreaSqFt: 32000,
    images: [
      'https://images.unsplash.com/photo-1577495508048-b635879837f1?auto=format&fit=crop&w=1200&q=80'
    ],
    description: 'Integrated mixed-use floor offering flexible co-working office wings, executive dining suites, and private serviced apartment lounges. Direct metro line connection.',
    documents: [],
    createdBy: 'Elena Rostova',
    createdAt: '2026-07-05'
  },
  {
    id: 'prop-7',
    code: 'RES-3099',
    title: 'Elysium Waterfront Luxury Villas (Phase 1)',
    type: 'Residential',
    purpose: 'Sale',
    status: 'Sold Out',
    developer: 'DLF Luxury Housing',
    owner: 'Elysium Estates Development',
    price: 3200000,
    priceUnit: 'total',
    currency: 'USD',
    address: '100 Ocean Drive, Coastal Precinct',
    city: 'Miami',
    state: 'Florida',
    pincode: '33139',
    country: 'USA',
    latitude: 25.7617,
    longitude: -80.1918,
    landmark: 'Private Marina Waterfront',
    carpetAreaSqFt: 4800,
    builtUpAreaSqFt: 5500,
    images: [
      'https://images.unsplash.com/photo-1613977257363-707ba9348227?auto=format&fit=crop&w=1200&q=80'
    ],
    description: 'Fully sold out luxury waterfront villa community. All 24 beachfront villas successfully closed.',
    documents: [],
    createdBy: 'Sarah Jenkins',
    createdAt: '2026-04-10'
  },
  {
    id: 'prop-8',
    code: 'COMM-8099',
    title: 'Apex Tech Park Building B - Corporate Tower',
    type: 'Commercial',
    purpose: 'Lease',
    status: 'Leased Out',
    developer: 'Apex Realty Developers',
    owner: 'Apex Commercial REIT',
    price: 135,
    priceUnit: 'sqft',
    currency: 'USD',
    address: '700 Tech Boulevard',
    city: 'San Jose',
    state: 'California',
    pincode: '95110',
    country: 'USA',
    latitude: 37.3382,
    longitude: -121.8863,
    landmark: 'Adjacent to Metro Station',
    carpetAreaSqFt: 65000,
    builtUpAreaSqFt: 72000,
    images: [
      'https://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=1200&q=80'
    ],
    description: 'Fully leased out to multinational technology enterprise. 10-year anchor lease contract signed.',
    documents: [],
    createdBy: 'Michael Vance',
    createdAt: '2026-03-22'
  }
];

export const INITIAL_CLIENTS: Client[] = [];
export const INITIAL_LEADS: Lead[] = [];
export const INITIAL_SITE_VISITS: SiteVisit[] = [];
export const INITIAL_DEALS: Deal[] = [];
export const INITIAL_PROPOSALS: Proposal[] = [];
export const INITIAL_DOCUMENTS: DocumentItem[] = [];
export const INITIAL_TASKS: ERPTask[] = [];
export const INITIAL_NOTIFICATIONS: NotificationItem[] = [];
export const INITIAL_ACTIVITIES: ActivityItem[] = [];

// Graph Analytics Data
export const MONTHLY_REVENUE_DATA = [
  { month: 'Jan', revenue: 0, deals: 0, leases: 0 },
  { month: 'Feb', revenue: 0, deals: 0, leases: 0 },
  { month: 'Mar', revenue: 0, deals: 0, leases: 0 },
  { month: 'Apr', revenue: 0, deals: 0, leases: 0 },
  { month: 'May', revenue: 0, deals: 0, leases: 0 },
  { month: 'Jun', revenue: 0, deals: 0, leases: 0 },
  { month: 'Jul', revenue: 0, deals: 0, leases: 0 }
];

export const LEAD_FUNNEL_DATA = [
  { stage: 'Inbound Leads', count: 0, fill: '#2563EB' },
  { stage: 'Contacted', count: 0, fill: '#3B82F6' },
  { stage: 'Site Visited', count: 0, fill: '#60A5FA' },
  { stage: 'Negotiation', count: 0, fill: '#F59E0B' },
  { stage: 'Closed Won', count: 0, fill: '#16A34A' }
];

export const PROPERTY_DISTRIBUTION_DATA = [
  { name: 'Commercial', value: 0, color: '#0F172A' },
  { name: 'Warehouse', value: 0, color: '#2563EB' },
  { name: 'Retail', value: 0, color: '#F59E0B' },
  { name: 'Residential', value: 0, color: '#16A34A' },
  { name: 'Land', value: 0, color: '#DC2626' }
];
