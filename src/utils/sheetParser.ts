import * as XLSX from 'xlsx';
import { BaseProperty, PropertyType, PropertyPurpose, PropertyStatus } from '../types';

export interface ParsedSheetOption {
  id: string;
  optionIndex: number;
  optionLabel: string;
  code: string;
  title: string;
  type: PropertyType;
  purpose: PropertyPurpose;
  status: PropertyStatus;
  price: number;
  priceUnit: 'total' | 'sqft' | 'monthly';
  currency: 'INR' | 'USD' | 'EUR' | 'GBP' | 'AED';
  city: string;
  address: string;
  state: string;
  pincode: string;
  country: string;
  carpetAreaSqFt: number;
  builtUpAreaSqFt: number;
  superBuiltUpAreaSqFt?: number;
  developer: string;
  ownerName: string;
  ownerPhone: string;
  ownerEmail: string;
  possession: string;
  description: string;
  remarks: string;
  googleMapLocation: string;
  facing?: 'North' | 'East' | 'West' | 'South' | 'North-East';
  // Commercial Real Estate (CRE) Matrix Fields
  superBuiltUpOfferedBuildingSqFt?: number;
  basementsAndFloors?: string;
  floorsOffered?: string;
  floorPlateSizeSqFt?: number;
  fitoutCondition?: string;
  workstations?: number;
  workstationsCount?: number;
  cabins?: number;
  cabinsCount?: number;
  conferenceRooms?: number;
  conferenceRoomsCount?: number;
  maintenancePerSqFt?: number;
  camChargesPerSqFt?: number;
  carParkingCharges?: string;
  securityDepositMonths?: number;
  rentEscalation?: string;
  escalationPercentage?: number;
  leaseTermLockIn?: string;
  lockInPeriodMonths?: number;
  buildingElevation?: string;
  imageUrl?: string;
  // Financial computations
  monthlyRentComputed: number;
  totalCostComputed: number;
  // Validation status
  isValid: boolean;
  warnings: string[];
  errors: string[];
  selected: boolean;
}

const DEFAULT_IMAGES_BY_TYPE: Record<PropertyType, string> = {
  Commercial: 'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80',
  Warehouse: 'https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&w=800&q=80',
  Retail: 'https://images.unsplash.com/photo-1555396273-367ea4eb4db5?auto=format&fit=crop&w=800&q=80',
  Residential: 'https://images.unsplash.com/photo-1600585154340-be6161a56a0c?auto=format&fit=crop&w=800&q=80',
  Land: 'https://images.unsplash.com/photo-1500382017468-9049fed747ef?auto=format&fit=crop&w=800&q=80',
  Industrial: 'https://images.unsplash.com/photo-1581092160607-ee22621dd758?auto=format&fit=crop&w=800&q=80',
  Hospitality: 'https://images.unsplash.com/photo-1566073771259-6a8506099945?auto=format&fit=crop&w=800&q=80',
  Healthcare: 'https://images.unsplash.com/photo-1587351021759-3e566b6af7cc?auto=format&fit=crop&w=800&q=80',
  Educational: 'https://images.unsplash.com/photo-1523050854058-8df90110c9f1?auto=format&fit=crop&w=800&q=80',
  'Mixed-use': 'https://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80'
};

// Numeric cleaner supporting Cr, Lakh, k, M suffixes and comma-separated numbers
export const parseNumericValue = (valStr: any): number => {
  if (valStr === undefined || valStr === null) return 0;
  if (typeof valStr === 'number') return isNaN(valStr) ? 0 : valStr;
  
  const cleanStr = String(valStr).trim();
  if (!cleanStr) return 0;

  // Indian Crore (Cr / Crore)
  const crMatch = cleanStr.match(/^([\d.,]+)\s*(?:cr|crore|crores)$/i);
  if (crMatch) {
    const num = parseFloat(crMatch[1].replace(/,/g, ''));
    return isNaN(num) ? 0 : Math.round(num * 10000000);
  }

  // Indian Lakh (L / Lakh / Lacs)
  const lMatch = cleanStr.match(/^([\d.,]+)\s*(?:l|lac|lacs|lakh|lakhs)$/i);
  if (lMatch) {
    const num = parseFloat(lMatch[1].replace(/,/g, ''));
    return isNaN(num) ? 0 : Math.round(num * 100000);
  }

  // Million (M)
  const mMatch = cleanStr.match(/^([\d.,]+)\s*(?:m|million)$/i);
  if (mMatch) {
    const num = parseFloat(mMatch[1].replace(/,/g, ''));
    return isNaN(num) ? 0 : Math.round(num * 1000000);
  }

  // Thousand (k)
  const kMatch = cleanStr.match(/^([\d.,]+)\s*k$/i);
  if (kMatch) {
    const num = parseFloat(kMatch[1].replace(/,/g, ''));
    return isNaN(num) ? 0 : Math.round(num * 1000);
  }

  const stripped = cleanStr.replace(/[^0-9.-]/g, '');
  const parsed = parseFloat(stripped);
  return isNaN(parsed) ? 0 : parsed;
};

export const normalizePropertyType = (val: string | undefined): PropertyType => {
  if (!val) return 'Commercial';
  const v = val.toLowerCase().trim();

  // 1. Retail & Showrooms & Malls
  if (
    v.includes('retail') ||
    v.includes('shop') ||
    v.includes('showroom') ||
    v.includes('store') ||
    v.includes('mall') ||
    v.includes('outlet') ||
    v.includes('boutique') ||
    v.includes('supermarket') ||
    v.includes('hypermarket') ||
    v.includes('sco') ||
    v.includes('restaurant') ||
    v.includes('food court')
  ) {
    return 'Retail';
  }

  // 2. Warehouse & Logistics & Industrial Sheds
  if (
    v.includes('ware') ||
    v.includes('godown') ||
    v.includes('logist') ||
    v.includes('storage') ||
    v.includes('shed') ||
    v.includes('peb') ||
    v.includes('depot') ||
    v.includes('fulfillment') ||
    v.includes('distribution')
  ) {
    return 'Warehouse';
  }

  // 3. Residential Properties (Apartments, Flats, Villas, BHKs)
  if (
    v.includes('resid') ||
    v.includes('flat') ||
    v.includes('apt') ||
    v.includes('apartment') ||
    v.includes('villa') ||
    v.includes('house') ||
    v.includes('home') ||
    v.includes('bhk') ||
    v.includes('condo') ||
    v.includes('duplex') ||
    v.includes('penthouse')
  ) {
    return 'Residential';
  }

  // 4. Land & Open Plots
  if (
    v.includes('land') ||
    v.includes('plot') ||
    v.includes('acre') ||
    v.includes('guntas') ||
    v.includes('agri') ||
    v.includes('parcel') ||
    v.includes('survey') ||
    v.includes('farm') ||
    v.includes('layout')
  ) {
    return 'Land';
  }

  // 5. Industrial & Factories
  if (
    v.includes('indus') ||
    v.includes('factory') ||
    v.includes('plant') ||
    v.includes('mfg') ||
    v.includes('manufacturing')
  ) {
    return 'Industrial';
  }

  // 6. Hospitality & Hotels
  if (v.includes('hotel') || v.includes('resort') || v.includes('hospitality') || v.includes('lodge') || v.includes('motel')) {
    return 'Hospitality';
  }

  // 7. Healthcare & Hospitals
  if (v.includes('health') || v.includes('hosp') || v.includes('clinic') || v.includes('medical') || v.includes('diagnostic')) {
    return 'Healthcare';
  }

  // 8. Educational
  if (v.includes('edu') || v.includes('school') || v.includes('college') || v.includes('inst') || v.includes('campus')) {
    return 'Educational';
  }

  // 9. Mixed-use
  if (v.includes('mix') || v.includes('integrated') || v.includes('complex')) {
    return 'Mixed-use';
  }

  // 10. Commercial Office / IT Park
  if (
    v.includes('comm') ||
    v.includes('office') ||
    v.includes('tech') ||
    v.includes('park') ||
    v.includes('corp') ||
    v.includes('business') ||
    v.includes('sez') ||
    v.includes('it/ites') ||
    v.includes('cowork')
  ) {
    return 'Commercial';
  }

  return 'Commercial';
};

export const normalizePurpose = (val: string | undefined): PropertyPurpose => {
  if (!val) return 'Lease';
  const v = val.toLowerCase().trim();
  if (v.includes('sale') || v.includes('sell') || v.includes('buy') || v.includes('purch') || v.includes('outright')) return 'Sale';
  if (v.includes('rent') || v.includes('to let')) return 'Rent';
  return 'Lease';
};

export const normalizeStatus = (val: string | undefined): PropertyStatus => {
  if (!val) return 'Available';
  const v = val.toLowerCase().trim();
  if (v.includes('reserv') || v.includes('hold') || v.includes('block')) return 'Reserved';
  if (v.includes('negot') || v.includes('token') || v.includes('discussion') || v.includes('offer')) return 'Negotiation';
  if (v.includes('sold out')) return 'Sold Out';
  if (v.includes('sold')) return 'Sold';
  if (v.includes('leased out')) return 'Leased Out';
  if (v.includes('leased') || v.includes('occupied') || v.includes('rented')) return 'Leased';
  return 'Available';
};

// Convert a Google Sheets URL into an export CSV URL or extract the Sheet ID
export const convertGoogleSheetUrlToExportUrl = (inputUrl: string): { exportUrl: string; sheetId: string } | null => {
  if (!inputUrl || typeof inputUrl !== 'string') return null;
  const trimmed = inputUrl.trim();
  
  // Extract spreadsheet ID (between /d/ and /)
  const match = trimmed.match(/\/spreadsheets\/d\/([a-zA-Z0-9-_]+)/);
  if (match && match[1]) {
    const sheetId = match[1];
    
    // Check if there is a specific sheet gid
    const gidMatch = trimmed.match(/[#&?]gid=([0-9]+)/);
    const gidParam = gidMatch ? `&gid=${gidMatch[1]}` : '&gid=0';
    
    const exportUrl = `https://docs.google.com/spreadsheets/d/${sheetId}/export?format=csv${gidParam}`;
    return { exportUrl, sheetId };
  }
  return null;
};

// Parse an Excel file (ArrayBuffer from FileReader) using xlsx library
export const parseExcelFile = (buffer: ArrayBuffer): string[][] => {
  const workbook = XLSX.read(buffer, { type: 'array' });
  const firstSheetName = workbook.SheetNames[0];
  if (!firstSheetName) return [];
  const worksheet = workbook.Sheets[firstSheetName];
  const grid: any[][] = XLSX.utils.sheet_to_json(worksheet, { header: 1, defval: '' });
  return grid.map(row => row.map(cell => String(cell !== undefined && cell !== null ? cell : '')));
};

// Check if a sheet is transposed as column-wise options (e.g. Row 0: Feature | Option 1 | Option 2 | Option 3 or OPTIONS NO | 1 | 2 | 3 | 4 | 5)
export const isOptionColumnPivot = (grid: string[][]): boolean => {
  if (grid.length < 3) return false;
  const headerRow = grid[0] || [];
  
  // Check if first cell is "OPTIONS NO" or "OPTION NO" or "OPTIONS"
  const firstCell = String(headerRow[0] || '').toLowerCase().trim();
  if (firstCell.includes('option') || firstCell.includes('proposal') || firstCell.includes('property matrix')) {
    // If the next cells are numbers 1, 2, 3... or "Option 1", "Option 2"...
    const numericOrOptionCols = headerRow.slice(1).filter(c => {
      const clean = String(c).toLowerCase().trim();
      return /^[0-9]+$/.test(clean) || clean.startsWith('option') || clean.startsWith('opt') || clean.startsWith('prop');
    });
    if (numericOrOptionCols.length >= 2) return true;
  }

  const optionHeaderMatches = headerRow.filter(cell => {
    const c = String(cell).toLowerCase().trim();
    return c.startsWith('option') || c.startsWith('opt ') || c.startsWith('proposal') || c.startsWith('site ') || /^[0-9]+$/.test(c);
  });
  return optionHeaderMatches.length >= 2;
};

// Transpose column-wise options into standard row-wise options, stripping out pure section headers
export const pivotColumnsToRows = (grid: string[][]): string[][] => {
  if (grid.length === 0) return [];
  
  // Filter out pure section header rows (e.g. "[PROJECT DETAILS]", "COMMERCIAL TERMS" where only col 0 or all cols are identical)
  const cleanedGrid = grid.filter(row => {
    if (!row || row.length === 0) return false;
    const nonEmptyCells = row.filter(c => String(c).trim().length > 0);
    if (nonEmptyCells.length === 0) return false;
    
    // If row is a section divider like "PROJECT DETAILS" or "COMMERCIAL TERMS" without option data
    const firstCell = String(row[0]).trim().toUpperCase();
    if ((firstCell.includes('PROJECT DETAILS') || firstCell.includes('PROPOSED SPACE DETAILS') || firstCell.includes('COMMERCIAL TERMS')) && nonEmptyCells.length <= 1) {
      return false;
    }
    return true;
  });

  const rowCount = cleanedGrid.length;
  const colCount = Math.max(...cleanedGrid.map(r => r.length));
  
  const transposed: string[][] = [];
  for (let c = 0; c < colCount; c++) {
    const newRow: string[] = [];
    for (let r = 0; r < rowCount; r++) {
      newRow.push(cleanedGrid[r]?.[c] !== undefined ? cleanedGrid[r][c] : '');
    }
    transposed.push(newRow);
  }
  return transposed;
};

// Smart auto-mapper: analyzes table rows and creates individual ParsedSheetOption listings
export const processRowsIntoOptions = (
  grid: string[][], 
  currency: string = 'INR',
  currentUser: string = 'Kalyan'
): ParsedSheetOption[] => {
  if (!grid || grid.length === 0) return [];

  // Check if columns are Option 1, Option 2, Option 3 (Transposed CRE comparison format)
  let effectiveGrid = grid;
  if (isOptionColumnPivot(grid)) {
    // Header column becomes first row, option columns become individual rows
    effectiveGrid = pivotColumnsToRows(grid);
  }

  // Filter out empty rows
  const nonEmptyRows = effectiveGrid.filter(row => row && row.some(cell => String(cell).trim().length > 0));
  if (nonEmptyRows.length === 0) return [];

  // Identify Header Row vs Data Rows
  let headerIndices: Record<string, number> = {};
  let startIndex = 0;

  const firstRow = nonEmptyRows[0].map(c => String(c).toLowerCase().trim());
  const hasRecognizedHeaders = firstRow.some(col => 
    col.includes('title') || col.includes('name') || col.includes('project') || 
    col.includes('property') || col.includes('type') || col.includes('price') || 
    col.includes('rate') || col.includes('area') || col.includes('location') || 
    col.includes('city') || col.includes('address') || col.includes('option')
  );

  if (hasRecognizedHeaders) {
    startIndex = 1;
    firstRow.forEach((col, idx) => {
      // 1. Property Type / Category (Strict match before general property name)
      if (
        col === 'type' || col === 'category' || col === 'property type' || col === 'asset type' ||
        col.includes('property type') || col.includes('asset type') || col.includes('space type') ||
        col.includes('asset class') || col.includes('classification') || col.includes('category')
      ) {
        if (headerIndices.type === undefined) headerIndices.type = idx;
        return;
      }
      // 2. Purpose / Deal Type
      if (
        col.includes('deal type') || col === 'purpose' || col === 'for' ||
        col.includes('transaction') || col.includes('listing type') || col.includes('sale or lease') ||
        col.includes('lease or sale') || col.includes('nature of deal')
      ) {
        if (headerIndices.purpose === undefined) headerIndices.purpose = idx;
        return;
      }
      // 3. Options / Variants
      if (
        col.includes('options') || col.includes('variants') || col.includes('variations') ||
        col.includes('units') || col.includes('sub-options') || col === 'option' || col === 'options'
      ) {
        if (headerIndices.options === undefined) headerIndices.options = idx;
        return;
      }
      // 4. Property Name / Title
      if (
        col.includes('property name and address') || col.includes('property name') ||
        col.includes('building name') || col.includes('project name') || col.includes('project') ||
        col.includes('asset name') || col === 'title' || col === 'property' ||
        col === 'building' || col === 'name' || col === 'product'
      ) {
        if (headerIndices.title === undefined) headerIndices.title = idx;
        return;
      }
      // 5. Code / ID
      if (col.includes('code') || col.includes('id') || col.includes('ref')) {
        if (headerIndices.code === undefined) headerIndices.code = idx;
        return;
      }
      // 6. Status
      if (col.includes('status') || col.includes('availab')) {
        if (headerIndices.status === undefined) headerIndices.status = idx;
        return;
      }
      if (col.includes('quoted rent') || col.includes('rent (inr') || col.includes('rent / sq') || col.includes('base rent') || col.includes('price') || col.includes('cost') || col.includes('rent') || col.includes('budget') || col.includes('rate') || col.includes('tariff')) {
        if (headerIndices.price === undefined) headerIndices.price = idx;
      }
      if (col.includes('unit') || col.includes('basis') || col.includes('pricing')) {
        if (headerIndices.priceUnit === undefined) headerIndices.priceUnit = idx;
      }
      if (col.includes('city') || col.includes('town') || col.includes('micro') || col.includes('market') || col.includes('submarket')) {
        if (headerIndices.city === undefined) headerIndices.city = idx;
      }
      if (col.includes('address') || col.includes('location') || col.includes('street') || col.includes('landmark') || col.includes('road')) {
        if (headerIndices.address === undefined) headerIndices.address = idx;
      }
      if (col.includes('state') || col.includes('province')) {
        if (headerIndices.state === undefined) headerIndices.state = idx;
      }
      if (col.includes('pin') || col.includes('zip') || col.includes('postal')) {
        if (headerIndices.pincode === undefined) headerIndices.pincode = idx;
      }
      if (col.includes('carpet') || col.includes('usable') || col.includes('net area')) {
        if (headerIndices.carpetAreaSqFt === undefined) headerIndices.carpetAreaSqFt = idx;
      }
      if (col.includes('super built up (sft) area of the space offered') || col.includes('area of the space offered') || col.includes('space offered') || col.includes('built') || col.includes('sba') || col.includes('super') || col.includes('chargeable') || col.includes('gross') || (col.includes('area') && !col.includes('building'))) {
        if (headerIndices.builtUpAreaSqFt === undefined) headerIndices.builtUpAreaSqFt = idx;
      }
      // CRE Reference Specific Fields
      if (col.includes('super built up (sft) of the offered building') || col.includes('offered building') || col.includes('building super') || col.includes('building sba')) {
        if (headerIndices.superBuiltUpOfferedBuildingSqFt === undefined) headerIndices.superBuiltUpOfferedBuildingSqFt = idx;
      }
      if (col.includes('basements & floors') || col.includes('basements and floors') || col.includes('no. of basements')) {
        if (headerIndices.basementsAndFloors === undefined) headerIndices.basementsAndFloors = idx;
      }
      if (col.includes('floors offered') || col.includes('floor offered') || col.includes('level offered')) {
        if (headerIndices.floorsOffered === undefined) headerIndices.floorsOffered = idx;
      }
      if (col.includes('floor plate') || col.includes('plate size')) {
        if (headerIndices.floorPlateSizeSqFt === undefined) headerIndices.floorPlateSizeSqFt = idx;
      }
      if (col.includes('condition of the premises') || col.includes('premises condition') || col.includes('fitout') || col.includes('condition')) {
        if (headerIndices.fitoutCondition === undefined) headerIndices.fitoutCondition = idx;
      }
      if (col.includes('date of availability') || col.includes('possession') || col.includes('handover') || col.includes('ready')) {
        if (headerIndices.possession === undefined) headerIndices.possession = idx;
      }
      if (col.includes('maintenance charges') || col.includes('cam charges') || col.includes('cam (inr') || (col.includes('maintenance') && !col.includes('free'))) {
        if (headerIndices.maintenancePerSqFt === undefined) headerIndices.maintenancePerSqFt = idx;
      }
      if (col.includes('car parking charges') || col.includes('parking slot') || col.includes('parking charges')) {
        if (headerIndices.carParkingCharges === undefined) headerIndices.carParkingCharges = idx;
      }
      if (col.includes('security deposit') || col.includes('refundable security') || col.includes('interest free')) {
        if (headerIndices.securityDepositMonths === undefined) headerIndices.securityDepositMonths = idx;
      }
      if (col.includes('rent escalation') || col.includes('escalation')) {
        if (headerIndices.rentEscalation === undefined) headerIndices.rentEscalation = idx;
      }
      if (col.includes('lease term') || col.includes('lock-in') || col.includes('lock in')) {
        if (headerIndices.leaseTermLockIn === undefined) headerIndices.leaseTermLockIn = idx;
      }
      if (col.includes('building elevation') || col.includes('elevation') || col.includes('image') || col.includes('photo')) {
        if (headerIndices.imageUrl === undefined) headerIndices.imageUrl = idx;
      }
      if (col.includes('name of the developer') || col.includes('developer') || col.includes('builder') || col.includes('company') || col.includes('landlord') || col.includes('promoter')) {
        if (headerIndices.developer === undefined) headerIndices.developer = idx;
      }
      if (col.includes('owner') || col.includes('contact person') || col.includes('poc') || col.includes('spoc')) {
        if (headerIndices.ownerName === undefined) headerIndices.ownerName = idx;
      }
      if (col.includes('phone') || col.includes('mobile') || col.includes('cell') || col.includes('tel')) {
        if (headerIndices.ownerPhone === undefined) headerIndices.ownerPhone = idx;
      }
      if (col.includes('email') || col.includes('mail')) {
        if (headerIndices.ownerEmail === undefined) headerIndices.ownerEmail = idx;
      }
      if (col.includes('desc') || col.includes('detail') || col.includes('spec') || col.includes('feature') || col.includes('amenities')) {
        if (headerIndices.description === undefined) headerIndices.description = idx;
      }
      if (col.includes('remark') || col.includes('note') || col.includes('comment')) {
        if (headerIndices.remarks === undefined) headerIndices.remarks = idx;
      }
      if (col.includes('map') || col.includes('google') || col.includes('url') || col.includes('link')) {
        if (headerIndices.googleMapLocation === undefined) headerIndices.googleMapLocation = idx;
      }
      if (col.includes('face') || col.includes('orientation') || col.includes('direction')) {
        if (headerIndices.facing === undefined) headerIndices.facing = idx;
      }
    });
  }

  // Fallback defaults if no header mapped
  if (Object.keys(headerIndices).length === 0) {
    headerIndices = {
      title: 0,
      type: 1,
      purpose: 2,
      price: 3,
      carpetAreaSqFt: 4,
      city: 5,
      address: 6,
      developer: 7,
      ownerName: 8,
      ownerPhone: 9,
      description: 10
    };
  }

  const options: ParsedSheetOption[] = [];
  let optionCounter = 1;

  for (let i = startIndex; i < nonEmptyRows.length; i++) {
    const row = nonEmptyRows[i];
    if (!row || row.every(c => !String(c).trim())) continue;

    const getCol = (key: string): string => {
      const idx = headerIndices[key];
      return idx !== undefined && row[idx] !== undefined ? String(row[idx]).trim() : '';
    };

    let rawTitle = getCol('title');
    // If title is "Option 1" or empty, make it descriptive
    if (!rawTitle) {
      rawTitle = `Property Option ${optionCounter}`;
    }

    const explicitTypeCol = getCol('type');
    let rawType: PropertyType;
    if (explicitTypeCol && explicitTypeCol.trim()) {
      rawType = normalizePropertyType(explicitTypeCol);
    } else {
      const fullRowText = row.join(' ').toLowerCase();
      if (
        fullRowText.includes('retail') || fullRowText.includes('shop') || fullRowText.includes('showroom') ||
        fullRowText.includes('store') || fullRowText.includes('mall') || fullRowText.includes('outlet') ||
        fullRowText.includes('boutique') || fullRowText.includes('food court')
      ) {
        rawType = 'Retail';
      } else if (
        fullRowText.includes('ware') || fullRowText.includes('godown') || fullRowText.includes('logist') ||
        fullRowText.includes('storage') || fullRowText.includes('shed') || fullRowText.includes('peb')
      ) {
        rawType = 'Warehouse';
      } else if (
        fullRowText.includes('plot') || fullRowText.includes('land') || fullRowText.includes('acre') ||
        fullRowText.includes('guntas') || fullRowText.includes('survey')
      ) {
        rawType = 'Land';
      } else if (
        fullRowText.includes('resid') || fullRowText.includes('flat') || fullRowText.includes('apartment') ||
        fullRowText.includes('villa') || fullRowText.includes('bhk')
      ) {
        rawType = 'Residential';
      } else if (
        fullRowText.includes('indus') || fullRowText.includes('factory') || fullRowText.includes('plant') ||
        fullRowText.includes('mfg')
      ) {
        rawType = 'Industrial';
      } else {
        rawType = normalizePropertyType(rawTitle);
      }
    }
    const rawPurpose = normalizePurpose(getCol('purpose') || rawTitle);
    const rawStatus = normalizeStatus(getCol('status'));

    let priceVal = parseNumericValue(getCol('price'));
    const priceUnitStr = getCol('priceUnit').toLowerCase();
    let priceUnit: 'total' | 'sqft' | 'monthly' = 'sqft';

    if (priceUnitStr.includes('total') || priceUnitStr.includes('lump') || rawPurpose === 'Sale' || priceVal > 500000) {
      priceUnit = 'total';
    } else if (priceUnitStr.includes('month') || priceUnitStr.includes('/mo')) {
      priceUnit = 'monthly';
    } else if (priceUnitStr.includes('sqft') || priceUnitStr.includes('/sq') || priceVal < 1000) {
      priceUnit = 'sqft';
    } else {
      priceUnit = priceVal < 1000 ? 'sqft' : 'monthly';
    }

    // Default rate if zero
    if (priceVal <= 0) {
      priceVal = rawPurpose === 'Sale' ? 120000000 : (rawType === 'Warehouse' ? 32 : (rawType === 'Retail' ? 220 : 95));
    }

    let carpet = parseNumericValue(getCol('carpetAreaSqFt'));
    let builtUp = parseNumericValue(getCol('builtUpAreaSqFt'));

    if (carpet <= 0 && builtUp <= 0) {
      carpet = 20000;
      builtUp = 26000;
    } else if (carpet <= 0 && builtUp > 0) {
      carpet = Math.round(builtUp * 0.75);
    } else if (builtUp <= 0 && carpet > 0) {
      builtUp = Math.round(carpet * 1.33);
    }

    const city = getCol('city') || (rawTitle.toLowerCase().includes('hitec') || rawTitle.toLowerCase().includes('madhapur') || rawTitle.toLowerCase().includes('gachibowli') ? 'Hyderabad' : 'Hyderabad');
    const address = getCol('address') || rawTitle;
    const state = getCol('state') || 'Telangana';
    const pincode = getCol('pincode') || '500081';
    const country = getCol('country') || 'India';

    const developer = getCol('developer') || 'Institutional Developer';
    const ownerName = getCol('ownerName') || developer || 'Asset SPOC';
    const ownerPhone = getCol('ownerPhone') || '+91 98450 11223';
    const ownerEmail = getCol('ownerEmail') || 'cre-leasing@vassetraa.in';
    const possession = getCol('possession') || 'Immediately for occupation';

    // CRE Matrix specific extractions
    const superBuiltUpOfferedBuildingSqFt = parseNumericValue(getCol('superBuiltUpOfferedBuildingSqFt'));
    const basementsAndFloors = getCol('basementsAndFloors');
    const floorsOffered = getCol('floorsOffered');
    const floorPlateSizeSqFt = parseNumericValue(getCol('floorPlateSizeSqFt'));
    const fitoutCondition = getCol('fitoutCondition');
    const maintenancePerSqFt = parseNumericValue(getCol('maintenancePerSqFt'));
    const carParkingCharges = getCol('carParkingCharges');
    const securityDepositMonths = parseNumericValue(getCol('securityDepositMonths')) || 6;
    const rentEscalation = getCol('rentEscalation') || '5% p.a.';
    const leaseTermLockIn = getCol('leaseTermLockIn') || '5 years lease with 3 years lock-in';
    const imageUrl = getCol('imageUrl');

    let workstations = 0;
    let cabins = 0;
    let conferenceRooms = 0;
    if (fitoutCondition) {
      const wsMatch = fitoutCondition.match(/(\d+)\s*(?:workstation|seat|desk)/i);
      if (wsMatch) workstations = parseInt(wsMatch[1], 10);
      
      const cabMatch = fitoutCondition.match(/(\d+)\s*cabin/i);
      if (cabMatch) cabins = parseInt(cabMatch[1], 10);

      const confMatch = fitoutCondition.match(/(\d+)\s*(?:conference|meeting|discussion)/i);
      if (confMatch) conferenceRooms = parseInt(confMatch[1], 10);
    }

    const description = getCol('description') || (fitoutCondition 
      ? `Premium Grade A commercial office in ${rawTitle}. Specifications: ${fitoutCondition}. Floor plate: ${floorPlateSizeSqFt ? floorPlateSizeSqFt.toLocaleString() + ' sq.ft.' : 'Generous'}, Elevation: ${basementsAndFloors || 'Multi-tier tower'}.` 
      : `${rawType} option offering prime connectivity, Grade-A infrastructure, 100% power backup, and modern amenities in ${city}.`);
    const remarks = getCol('remarks') || `Option #${optionCounter}: Rent ₹${priceVal}/sqft, CAM ₹${maintenancePerSqFt}/sqft, Escalation ${rentEscalation}, Lock-in: ${leaseTermLockIn}.`;
    const googleMapLocation = getCol('googleMapLocation') || `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(rawTitle + ' ' + address + ' ' + city)}`;

    // Mathematical Financials
    let monthlyRentComputed = 0;
    let totalCostComputed = 0;

    if (rawPurpose === 'Sale') {
      totalCostComputed = priceUnit === 'sqft' ? priceVal * builtUp : priceVal;
    } else {
      // Lease / Rent
      if (priceUnit === 'sqft') {
        monthlyRentComputed = priceVal * (builtUp || carpet);
      } else if (priceUnit === 'monthly') {
        monthlyRentComputed = priceVal;
      } else {
        monthlyRentComputed = Math.round(priceVal / 12);
      }
      totalCostComputed = monthlyRentComputed * 12;
    }

    const errors: string[] = [];
    const warnings: string[] = [];

    if (!rawTitle || rawTitle.trim().length < 2) {
      errors.push('Option title is missing.');
    }
    if (priceVal <= 0) {
      warnings.push('Price set to standard benchmark default.');
    }

    // Check if row has an "Options" column containing delimited choices (e.g. "Red, Blue, Green" or "Wing A, Wing B, Penthouse")
    const rawOptionsCol = getCol('options');
    let subOptionsList: string[] = [];
    if (rawOptionsCol && rawOptionsCol.trim()) {
      // Split by comma, semicolon, newline, or pipe
      subOptionsList = rawOptionsCol.split(/[,;\n|]/).map(s => s.trim()).filter(Boolean);
    }
    if (subOptionsList.length === 0) {
      subOptionsList = [''];
    }

    for (let optIdx = 0; optIdx < subOptionsList.length; optIdx++) {
      const currentSubOption = subOptionsList[optIdx];
      let distinctTitle = rawTitle;
      if (currentSubOption) {
        if (!distinctTitle.toLowerCase().includes(currentSubOption.toLowerCase())) {
          distinctTitle = `${rawTitle} - ${currentSubOption}`;
        }
      }

      const generatedCode = (subOptionsList.length > 1 ? '' : getCol('code')) || `PROP-OPT${String(optionCounter).padStart(2, '0')}-${Math.floor(1000 + Math.random() * 9000)}`;
      const facingVal = (getCol('facing') || 'North') as any;

      const optionLabel = distinctTitle.toLowerCase().startsWith('option') 
        ? distinctTitle 
        : `Option ${optionCounter}: ${distinctTitle}`;

      options.push({
        id: `prop-option-${Date.now()}-${optionCounter}-${i}-${optIdx}`,
        optionIndex: optionCounter,
        optionLabel,
        code: generatedCode,
        title: distinctTitle,
        type: rawType,
        purpose: rawPurpose,
        status: rawStatus,
        price: priceVal,
        priceUnit,
        currency: (currency as any) || 'INR',
        city,
        address,
        state,
        pincode,
        country,
        carpetAreaSqFt: carpet,
        builtUpAreaSqFt: builtUp,
        superBuiltUpAreaSqFt: builtUp,
        developer,
        ownerName,
        ownerPhone,
        ownerEmail,
        possession,
        description: currentSubOption ? `${description}\n\nSelected Option / Specification: ${currentSubOption}` : description,
        remarks: currentSubOption ? `${remarks} (Option: ${currentSubOption})` : remarks,
        googleMapLocation,
        facing: ['North', 'East', 'West', 'South', 'North-East'].includes(facingVal) ? facingVal : 'North',
        superBuiltUpOfferedBuildingSqFt: superBuiltUpOfferedBuildingSqFt || undefined,
        basementsAndFloors: basementsAndFloors || undefined,
        floorsOffered: floorsOffered || undefined,
        floorPlateSizeSqFt: floorPlateSizeSqFt || undefined,
        fitoutCondition: fitoutCondition || undefined,
        workstations: workstations > 0 ? workstations : undefined,
        workstationsCount: workstations > 0 ? workstations : undefined,
        cabins: cabins > 0 ? cabins : undefined,
        cabinsCount: cabins > 0 ? cabins : undefined,
        conferenceRooms: conferenceRooms > 0 ? conferenceRooms : undefined,
        conferenceRoomsCount: conferenceRooms > 0 ? conferenceRooms : undefined,
        maintenancePerSqFt: maintenancePerSqFt > 0 ? maintenancePerSqFt : undefined,
        camChargesPerSqFt: maintenancePerSqFt > 0 ? maintenancePerSqFt : undefined,
        carParkingCharges: carParkingCharges || undefined,
        securityDepositMonths: securityDepositMonths || undefined,
        rentEscalation: rentEscalation || undefined,
        escalationPercentage: rentEscalation ? parseFloat(rentEscalation.replace(/[^0-9.]/g, '')) || undefined : undefined,
        leaseTermLockIn: leaseTermLockIn || undefined,
        lockInPeriodMonths: leaseTermLockIn ? parseInt(leaseTermLockIn.replace(/[^0-9]/g, ''), 10) || undefined : undefined,
        imageUrl: imageUrl || undefined,
        monthlyRentComputed,
        totalCostComputed,
        isValid: errors.length === 0,
        warnings,
        errors,
        selected: true
      });

      optionCounter++;
    }
  }

  return options;
};

// Convert parsed options directly to ERP BaseProperty inventory models
export const convertOptionsToBaseProperties = (
  options: ParsedSheetOption[],
  currentUser: string = 'Kalyan'
): BaseProperty[] => {
  return options.filter(opt => opt.selected && opt.isValid).map(opt => {
    const defaultImg = opt.imageUrl || DEFAULT_IMAGES_BY_TYPE[opt.type] || DEFAULT_IMAGES_BY_TYPE.Commercial;

    return {
      id: opt.id,
      code: opt.code,
      title: opt.title,
      type: opt.type,
      purpose: opt.purpose,
      status: opt.status,
      developer: opt.developer,
      owner: opt.ownerName,
      ownerName: opt.ownerName,
      ownerPhone: opt.ownerPhone,
      ownerEmail: opt.ownerEmail,
      ownerCompany: opt.developer,
      price: opt.price,
      priceUnit: opt.priceUnit,
      currency: opt.currency,
      address: opt.address,
      city: opt.city,
      state: opt.state,
      pincode: opt.pincode,
      country: opt.country,
      latitude: 17.4435 + (Math.random() - 0.5) * 0.05,
      longitude: 78.3772 + (Math.random() - 0.5) * 0.05,
      carpetAreaSqFt: opt.carpetAreaSqFt,
      builtUpAreaSqFt: opt.builtUpAreaSqFt,
      superBuiltUpAreaSqFt: opt.superBuiltUpAreaSqFt || opt.builtUpAreaSqFt,
      superBuiltUpOfferedBuildingSqFt: opt.superBuiltUpOfferedBuildingSqFt,
      basementsAndFloors: opt.basementsAndFloors,
      floorPlateSizeSqFt: opt.floorPlateSizeSqFt,
      floorsOffered: opt.floorsOffered,
      maintenancePerSqFt: opt.maintenancePerSqFt,
      carParkingCharges: typeof opt.carParkingCharges === 'string' && !isNaN(Number(opt.carParkingCharges)) ? Number(opt.carParkingCharges) : 0,
      rentEscalation: opt.rentEscalation,
      interestFreeSecurityDepositMonths: opt.securityDepositMonths,
      leaseTermYears: 5,
      lockInYears: 3,
      facing: opt.facing,
      dateOfAvailability: opt.possession || 'Immediately for occupation',
      availability: opt.possession || 'Immediately for occupation',
      possession: opt.possession || 'Immediately for occupation',
      images: [defaultImg],
      documents: [],
      description: opt.description,
      remarks: opt.remarks,
      googleMapLocation: opt.googleMapLocation,
      googleMapsUrl: opt.googleMapLocation,
      createdBy: currentUser,
      createdAt: new Date().toISOString().split('T')[0],
      ...(opt.type === 'Commercial' ? {
        commercialDetails: {
          officeGrade: 'Grade A',
          premisesType: opt.fitoutCondition || 'Fully Furnished / Plug and Play',
          otherDetails: opt.fitoutCondition,
          floor: opt.floorsOffered || '7th Floor',
          totalFloors: 11,
          meetingRooms: opt.conferenceRooms || 1,
          conferenceRooms: opt.conferenceRooms || 1,
          cabins: opt.cabins || 4,
          workstations: opt.workstations || 60,
          reception: true,
          serverRoom: true,
          powerBackup: '100% DG Backup',
          parkingSpots: Math.max(1, Math.round(opt.builtUpAreaSqFt / 1000)),
          lifts: 4,
          cafeteria: true,
          security24x7: true,
          rentPerSqFt: opt.price,
          maintenancePerSqFt: opt.maintenancePerSqFt || 10,
          gstPercent: 18,
          escalationPercent: 5,
          lockInMonths: 36,
          leasePeriodMonths: 60,
          noticePeriodMonths: 3,
          carParkingCharges: typeof opt.carParkingCharges === 'string' && !isNaN(Number(opt.carParkingCharges)) ? Number(opt.carParkingCharges) : 0,
          rentEscalation: opt.rentEscalation || '5% p.a.',
          interestFreeSecurityDepositMonths: opt.securityDepositMonths || 6,
          availability: opt.possession || 'Immediately for occupation',
          leaseTermYears: 5,
          lockInYears: 3,
          superBuiltUpOfferedBuildingSqFt: opt.superBuiltUpOfferedBuildingSqFt,
          basementsAndFloors: opt.basementsAndFloors,
          dateOfAvailability: opt.possession || 'Immediately for occupation',
          floorPlateSizeSqFt: opt.floorPlateSizeSqFt,
          floorsOffered: opt.floorsOffered
        }
      } : {}),
      ...(opt.type === 'Retail' ? {
        retailDetails: {
          shopNumber: opt.code || 'Shop-1',
          mallOrComplexName: opt.developer || opt.title,
          floor: opt.floorsOffered || 'Ground Floor',
          frontageFt: 30,
          visibilityRating: 'Prime Corner',
          cornerUnit: true,
          anchorStoresNearby: ['Lifestyle', 'Zara', 'Starbucks'],
          foodCourtProximity: true,
          escalatorAccess: true,
          liftsAccess: true,
          parkingAvailable: true,
          camChargesPerSqFt: opt.maintenancePerSqFt || 15,
          maintenanceMonthly: Math.round((opt.maintenancePerSqFt || 15) * (opt.builtUpAreaSqFt || opt.carpetAreaSqFt)),
          expectedFootfallDaily: 3500,
          otherDetails: opt.fitoutCondition || 'High-visibility storefront'
        }
      } : {}),
      ...(opt.type === 'Warehouse' ? {
        warehouseDetails: {
          warehouseGrade: 'Grade A',
          warehouseStatus: 'Ready to Occupy',
          clearHeightFt: 32,
          dockDoors: Math.max(2, Math.round(opt.builtUpAreaSqFt / 10000)),
          dockHeightFt: 4,
          dockLevelersCount: 2,
          rampAccess: true,
          floorTypeAndLoad: 'FM2 Heavy Duty Flooring (5 Tons/sqm)',
          floorLoadCapacityTonPerSqM: 5,
          fm2Flooring: true,
          airCirculation: 'Natural louvers & mechanical exhaust fans',
          fireHydrantSystem: true,
          fireSprinklers: true,
          fireNocApproved: true,
          truckTurningRadiusFt: 40,
          powerCapacityKVA: 150,
          transformerOnsite: true,
          dgBackup: '100% DG Backup',
          truckParkingSlots: 8,
          carParkingSlots: 15,
          labourQuarters: true,
          washroomsCount: 4,
          industrialApproval: true,
          possessionDate: opt.possession || 'Ready to Occupy',
          camChargesPerSqFt: opt.maintenancePerSqFt || 3,
          expectedRentPerSqFt: opt.price
        }
      } : {}),
      ...(opt.type === 'Residential' ? {
        residentialDetails: {
          subType: 'Apartment',
          furnishing: 'Semi Furnished',
          bedrooms: 3,
          bathrooms: 3,
          balconies: 2,
          floorNumber: 5,
          totalFloors: 14,
          clubHouse: true,
          swimmingPool: true,
          gym: true,
          gatedCommunity: 'Gated Community',
          amenities: ['Clubhouse', 'Swimming Pool', 'Gym', '24x7 Security']
        }
      } : {}),
      ...(opt.type === 'Land' ? {
        landDetails: {
          landType: 'Commercial Land',
          zone: 'Commercial Zone / Mixed Use',
          fencing: true,
          roadWidthFt: 80,
          cornerPlot: true,
          waterConnection: true,
          electricityConnection: true,
          approvals: 'HMDA Approved, Clear Title, RERA Registered',
          approvalsList: ['HMDA Approved', 'Clear Title', 'RERA Registered']
        }
      } : {})
    };
  });
};

// Hyderabad CRE Options Comparison TSV (matching uploaded reference sheet)
export const HYDERABAD_CRE_COMPARISON_MATRIX_TSV = `OPTIONS NO\t1\t2\t3\t4\t5
Property Name and Address\tNCC House, HITEC City\tKrishe Sapphire Madhapur\tLegend Platinum, HITEC City\tABC R One Madhapur\tTrendz Aspire, Madhapur
Name Of The Developer\tNCC Group\tSri Krishna Developers\tIndependent Developer\tIndependent Developer\tIndependent Developer
Building Elevation\thttps://images.unsplash.com/photo-1486406146926-c627a92ad1ab?auto=format&fit=crop&w=800&q=80\thttps://images.unsplash.com/photo-1577495508048-b635879837f1?auto=format&fit=crop&w=800&q=80\thttps://images.unsplash.com/photo-1545324418-cc1a3fa10c00?auto=format&fit=crop&w=800&q=80\thttps://images.unsplash.com/photo-1497366216548-37526070297c?auto=format&fit=crop&w=800&q=80\thttps://images.unsplash.com/photo-1497215728101-856f4ea42174?auto=format&fit=crop&w=800&q=80
Super Built Up (sft) of the Offered Building\t307200\t528000\t50000\t14000\t16000
No. of Basements & Floors\t3B + G + 11\t3B + G + 11\t2B + G + 4\tB + S + 4\tS + 5
Super Built Up (sft) Area of the Space Offered\t6250\t9226\t4000\t7000\t3200
Floors Offered\tPart of 7th\tPart of 7th\tPart of 3rd\t3rd and 4th\t4th
Floor Plate Size (Sq. ft.)\t25600\t48000\t10000\t3500\t3200
Condition of the Premises\tFurnished: 81 Workstations, 4 cabins, 1 conference room\tFurnished: 64 workstations, 5 cabins, 2 discussion room, 1 director cabin\tFurnished: 78 workstations, 2 cabins, 1 conference\tFurnished: 55 workstations, 2 cabins and 1 conference room (Willing to modify as per client requirement)\tFurnished: 50 Workstations, 6 cabins, 1 Conference room
Date of Availability\tImmediately for occupation\tImmediately for occupation\tImmediately for occupation\tImmediately for occupation\tImmediately for occupation
Car / 2-wheeler Parking Slots Offered\t1 slot for every 1,000 sq. ft. leased\t1 slot for every 1,000 sq. ft. leased\t1 slot for every 1,000 sq. ft. leased\t1 slot every 1,000 sq. ft. leased\t1 slot every 1,000 sq. ft. leased
Quoted Rent (INR / Sq. ft. / Month)\t95.00\t80.00\t78.00\t72.00\t70.00
Maintenance Charges (INR / Sq. ft. / Month)\t15.00\t10.00\t8.00\t6.00\t5.00
Car Parking Charges (INR / Slot / Month)\t3500\tIncluded in rent\tIncluded in rent\tIncluded in rent\tIncluded in rent
Interest Free Refundable Security Deposit (Months)\t6\t6\t6\t6\t6
Rent Escalation\t5% p.a.\t6% p.a.\t5% p.a.\t5% p.a.\t5% p.a.
Lease Term & Lock-in Period (Years)\t5 years lease with 3 years lock-in\t5 years lease with 3 years lock-in\t5 years lease with 3 years lock-in\t5 years lease with 3 years lock-in\t5 years lease with 3 years lock-in`;

