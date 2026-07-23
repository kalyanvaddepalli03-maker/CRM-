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

export const INITIAL_PROPERTIES: BaseProperty[] = [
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
    createdBy: 'Sarah Jenkins (Senior Broker)',
    createdAt: '2026-06-15',
    commercialDetails: {
      officeGrade: 'Grade A',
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
  }
];

export const INITIAL_CLIENTS: Client[] = [
  {
    id: 'cli-1',
    name: 'Oracle Americas Corporate Real Estate',
    email: 'cre-acquisitions@oracle.com',
    phone: '+1 (415) 555-0192',
    type: 'Tenant',
    company: 'Oracle Corporation',
    city: 'San Francisco',
    budgetMin: 5000000,
    budgetMax: 20000000,
    preferredTypes: ['Commercial', 'Mixed-use'],
    status: 'Active',
    totalDealsCount: 4,
    totalVolume: 42000000,
    createdAt: '2025-11-10'
  },
  {
    id: 'cli-2',
    name: 'Amazon Fulfillment Logistics',
    email: 'supplychain-realestate@amazon.com',
    phone: '+1 (206) 555-8831',
    type: 'Tenant',
    company: 'Amazon.com Inc.',
    city: 'Seattle',
    budgetMin: 10000000,
    budgetMax: 50000000,
    preferredTypes: ['Warehouse', 'Industrial'],
    status: 'Active',
    totalDealsCount: 8,
    totalVolume: 115000000,
    createdAt: '2025-08-14'
  },
  {
    id: 'cli-3',
    name: 'Vanguard Global Real Estate Fund',
    email: 'invest@vanguardre.com',
    phone: '+1 (212) 555-3482',
    type: 'Investor',
    company: 'Vanguard Capital',
    city: 'New York',
    budgetMin: 20000000,
    budgetMax: 150000000,
    preferredTypes: ['Commercial', 'Land', 'Retail'],
    status: 'VIP',
    totalDealsCount: 12,
    totalVolume: 340000000,
    createdAt: '2025-01-20'
  },
  {
    id: 'cli-4',
    name: 'Horizon Commercial REIT',
    email: 'assets@horizonreit.com',
    phone: '+1 (555) 234-5678',
    type: 'Owner',
    company: 'Horizon REIT Partners',
    city: 'Chicago',
    budgetMin: 0,
    budgetMax: 0,
    preferredTypes: ['Commercial'],
    status: 'Active',
    totalDealsCount: 15,
    totalVolume: 180000000,
    createdAt: '2024-06-12'
  }
];

export const INITIAL_LEADS: Lead[] = [
  {
    id: 'lead-1',
    clientName: 'Goldman Sachs Tech Division',
    email: 'realty.leads@gs.com',
    phone: '+1 (212) 555-9081',
    company: 'Goldman Sachs Group',
    source: 'Referral',
    interestedType: 'Commercial',
    budget: 8500000,
    preferredLocation: 'San Francisco Financial District',
    stage: 'Negotiation',
    score: 92,
    assignedAgent: 'Sarah Jenkins',
    notes: 'Looking for 30,000+ sqft Grade A floor plate with immediate lock-in terms.',
    createdAt: '2026-07-12'
  },
  {
    id: 'lead-2',
    clientName: 'DHL Supply Chain Logistics',
    email: 'expansion.us@dhl.com',
    phone: '+1 (312) 555-4420',
    company: 'DHL Express',
    source: 'Website',
    interestedType: 'Warehouse',
    budget: 12000000,
    preferredLocation: 'Oakland / Bay Area Corridor',
    stage: 'Site Visit Scheduled',
    score: 85,
    assignedAgent: 'David Vance',
    notes: 'Requires 12m clear height and FM2 floor load capacity for automated AGVs.',
    createdAt: '2026-07-18'
  },
  {
    id: 'lead-3',
    clientName: 'LVMH Fashion Retail Group',
    email: 'realestate.na@lvmh.com',
    phone: '+1 (212) 555-7761',
    company: 'LVMH Moët Hennessy',
    source: 'Direct Agent',
    interestedType: 'Retail',
    budget: 4500000,
    preferredLocation: 'Los Angeles Luxury High Street',
    stage: 'Requirement Gathering',
    score: 78,
    assignedAgent: 'Elena Rostova',
    notes: 'Seeking flagship corner shop with 50+ ft frontage in Galleria Mall.',
    createdAt: '2026-07-20'
  }
];

export const INITIAL_SITE_VISITS: SiteVisit[] = [
  {
    id: 'visit-1',
    propertyId: 'prop-1',
    propertyTitle: 'Cyber Towers Grade-A IT Park Floor Plate',
    clientName: 'Goldman Sachs Tech Division',
    clientPhone: '+1 (212) 555-9081',
    agentName: 'Sarah Jenkins',
    date: '2026-07-24',
    time: '10:30 AM',
    status: 'Scheduled',
    feedback: 'CTO and VP Facilities attending walkthrough.'
  },
  {
    id: 'visit-2',
    propertyId: 'prop-2',
    propertyTitle: 'LogiCorp Mega Logistics Park Hub - Bay 3',
    clientName: 'DHL Supply Chain Logistics',
    clientPhone: '+1 (312) 555-4420',
    agentName: 'David Vance',
    date: '2026-07-25',
    time: '02:00 PM',
    status: 'Scheduled',
    feedback: 'Truck turning radius test to be conducted with regional fleet manager.'
  },
  {
    id: 'visit-3',
    propertyId: 'prop-5',
    propertyTitle: 'The Skyview Residences - Penthouse Duplex',
    clientName: 'Sir Arthur Sterling',
    clientPhone: '+44 20 7946 0912',
    agentName: 'Sarah Jenkins',
    date: '2026-07-22',
    time: '11:00 AM',
    status: 'Completed',
    feedback: 'Client impressed with Central Park views. Requesting formal financial proposal.'
  }
];

export const INITIAL_DEALS: Deal[] = [
  {
    id: 'deal-1',
    title: 'Oracle Corp 45,000 SqFt Lease at Cyber Towers',
    propertyId: 'prop-1',
    propertyTitle: 'Cyber Towers Grade-A IT Park Floor Plate',
    clientName: 'Oracle Americas Corporate Real Estate',
    agentName: 'Sarah Jenkins',
    stage: 'Legal Verification',
    value: 6300000,
    expectedCloseDate: '2026-08-15',
    commission: 126000
  },
  {
    id: 'deal-2',
    title: 'DHL Logistics Park 130K SqFt Hub Lease',
    propertyId: 'prop-2',
    propertyTitle: 'LogiCorp Mega Logistics Park Hub - Bay 3',
    clientName: 'DHL Supply Chain Logistics',
    agentName: 'David Vance',
    stage: 'Proposal Sent',
    value: 1105000,
    expectedCloseDate: '2026-09-01',
    commission: 33150
  },
  {
    id: 'deal-3',
    title: 'Skyview Penthouse Sale to Private Family Office',
    propertyId: 'prop-5',
    propertyTitle: 'The Skyview Residences - Penthouse Duplex',
    clientName: 'Sterling Family Trust',
    agentName: 'Sarah Jenkins',
    stage: 'Term Sheet Signed',
    value: 4800000,
    expectedCloseDate: '2026-08-05',
    commission: 144000
  }
];

export const INITIAL_PROPOSALS: Proposal[] = [
  {
    id: 'prop-doc-101',
    proposalNumber: 'PROP-2026-089',
    title: 'Commercial Lease Proposal - Cyber Towers Fl 18',
    clientName: 'Goldman Sachs Tech Division',
    propertyTitle: 'Cyber Towers Grade-A IT Park Floor Plate',
    propertyType: 'Commercial',
    askingPrice: 150,
    proposedPrice: 140,
    leaseTermMonths: 108,
    escalationPercent: 5,
    specialTerms: 'Includes 3 months fit-out rent free period and reserved basement parking bay for 60 vehicles.',
    validUntil: '2026-08-10',
    status: 'Sent',
    createdAt: '2026-07-22'
  },
  {
    id: 'prop-doc-102',
    proposalNumber: 'PROP-2026-092',
    title: 'Industrial Warehouse Master Agreement - LogiCorp Bay 3',
    clientName: 'DHL Supply Chain Logistics',
    propertyTitle: 'LogiCorp Mega Logistics Park Hub - Bay 3',
    propertyType: 'Warehouse',
    askingPrice: 9.0,
    proposedPrice: 8.5,
    leaseTermMonths: 60,
    escalationPercent: 4,
    specialTerms: 'Solar roof installation rights granted to tenant. 24x7 heavy vehicle access approved.',
    validUntil: '2026-08-20',
    status: 'Sent',
    createdAt: '2026-07-21'
  }
];

export const INITIAL_DOCUMENTS: DocumentItem[] = [
  {
    id: 'doc-1',
    title: 'Cyber Towers Grade-A Master Brochure 2026',
    category: 'Brochure',
    propertyTitle: 'Cyber Towers Grade-A IT Park Floor Plate',
    fileSize: '14.8 MB',
    fileType: 'PDF',
    uploadDate: '2026-06-16',
    uploadedBy: 'Sarah Jenkins',
    url: '#'
  },
  {
    id: 'doc-2',
    title: 'LogiCorp Bay 3 Structural FM2 Load Certificate',
    category: 'NOC',
    propertyTitle: 'LogiCorp Mega Logistics Park Hub - Bay 3',
    fileSize: '3.1 MB',
    fileType: 'PDF',
    uploadDate: '2026-07-02',
    uploadedBy: 'David Vance',
    url: '#'
  },
  {
    id: 'doc-3',
    title: 'Galleria Mall Floorplan & Frontage Layout G-14',
    category: 'Floor Plan',
    propertyTitle: 'The Galleria Luxury Mall Prime Frontage Anchor',
    fileSize: '8.4 MB',
    fileType: 'DWG / PDF',
    uploadDate: '2026-06-21',
    uploadedBy: 'Elena Rostova',
    url: '#'
  },
  {
    id: 'doc-4',
    title: 'Austin Metro Highway Land Title Clearance Deed',
    category: 'Title Deed',
    propertyTitle: 'Metro Highway Commercial Development Land Parcel',
    fileSize: '6.2 MB',
    fileType: 'PDF',
    uploadDate: '2026-05-19',
    uploadedBy: 'Marcus Thorne',
    url: '#'
  }
];

export const INITIAL_TASKS: ERPTask[] = [
  {
    id: 'task-1',
    title: 'Conduct FM2 Flooring Load Test Walkthrough',
    propertyOrClient: 'LogiCorp Mega Logistics Park Hub',
    dueDate: '2026-07-25',
    priority: 'High',
    status: 'In Progress',
    assignedTo: 'David Vance'
  },
  {
    id: 'task-2',
    title: 'Finalize Cyber Towers Term Sheet Escalation Clauses',
    propertyOrClient: 'Oracle Americas Corporate Real Estate',
    dueDate: '2026-07-26',
    priority: 'High',
    status: 'Pending',
    assignedTo: 'Sarah Jenkins'
  },
  {
    id: 'task-3',
    title: 'Send Revised Retail CAM Charges breakdown to LVMH',
    propertyOrClient: 'LVMH Fashion Retail Group',
    dueDate: '2026-07-28',
    priority: 'Medium',
    status: 'Pending',
    assignedTo: 'Elena Rostova'
  }
];

export const INITIAL_NOTIFICATIONS: NotificationItem[] = [
  {
    id: 'notif-1',
    title: 'New High Value Lead',
    message: 'Goldman Sachs Tech Division submitted a query for Grade A Commercial Space.',
    time: '10 mins ago',
    read: false,
    type: 'lead'
  },
  {
    id: 'notif-2',
    title: 'Site Visit Confirmed',
    message: 'DHL Supply Chain confirmed site visit for LogiCorp Bay 3 on July 25.',
    time: '1 hour ago',
    read: false,
    type: 'visit'
  },
  {
    id: 'notif-3',
    title: 'Term Sheet Update',
    message: 'Sterling Family Trust accepted the proposed terms for Skyview Penthouse.',
    time: '3 hours ago',
    read: true,
    type: 'deal'
  }
];

export const INITIAL_ACTIVITIES: ActivityItem[] = [
  {
    id: 'act-1',
    user: 'Sarah Jenkins',
    action: 'scheduled a site visit for',
    target: 'Cyber Towers Grade-A Floor Plate',
    time: '25 mins ago',
    type: 'visit'
  },
  {
    id: 'act-2',
    user: 'David Vance',
    action: 'uploaded Structural FM2 Certificate to',
    target: 'LogiCorp Bay 3',
    time: '2 hours ago',
    type: 'property'
  },
  {
    id: 'act-3',
    user: 'Elena Rostova',
    action: 'generated formal proposal for',
    target: 'LVMH Fashion Retail Group',
    time: '4 hours ago',
    type: 'deal'
  },
  {
    id: 'act-4',
    user: 'System Bot',
    action: 'qualified new inbound lead',
    target: 'Oracle Americas CRE',
    time: 'Yesterday at 5:30 PM',
    type: 'lead'
  }
];

// Graph Analytics Data
export const MONTHLY_REVENUE_DATA = [
  { month: 'Jan', revenue: 1.2, deals: 4, leases: 8 },
  { month: 'Feb', revenue: 1.8, deals: 6, leases: 11 },
  { month: 'Mar', revenue: 2.4, deals: 9, leases: 15 },
  { month: 'Apr', revenue: 2.1, deals: 7, leases: 12 },
  { month: 'May', revenue: 3.2, deals: 11, leases: 18 },
  { month: 'Jun', revenue: 4.1, deals: 14, leases: 22 },
  { month: 'Jul', revenue: 5.8, deals: 18, leases: 28 }
];

export const LEAD_FUNNEL_DATA = [
  { stage: 'Inbound Leads', count: 142, fill: '#2563EB' },
  { stage: 'Contacted', count: 98, fill: '#3B82F6' },
  { stage: 'Site Visited', count: 64, fill: '#60A5FA' },
  { stage: 'Negotiation', count: 32, fill: '#F59E0B' },
  { stage: 'Closed Won', count: 21, fill: '#16A34A' }
];

export const PROPERTY_DISTRIBUTION_DATA = [
  { name: 'Commercial', value: 35, color: '#0F172A' },
  { name: 'Warehouse', value: 25, color: '#2563EB' },
  { name: 'Retail', value: 15, color: '#F59E0B' },
  { name: 'Residential', value: 15, color: '#16A34A' },
  { name: 'Land', value: 10, color: '#DC2626' }
];
