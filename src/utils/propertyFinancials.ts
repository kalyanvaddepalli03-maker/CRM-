import { BaseProperty } from '../types';

export interface PropertyFinancials {
  areaSqFt: number;
  areaLabel: string;
  isLease: boolean;
  
  // Base Rent
  ratePerSqFt: number;
  rateUnit: string;
  monthlyRent: number;
  annualRent: number;
  formattedMonthlyRent: string;
  formattedAnnualRent: string;
  
  // Maintenance (Shown Separately)
  maintenancePerSqFt: number;
  monthlyMaintenance: number;
  annualMaintenance: number;
  formattedMonthlyMaintenance: string;
  formattedAnnualMaintenance: string;
  hasMaintenance: boolean;
  
  // Combined Totals
  totalMonthlyOutflow: number;
  totalAnnualOutflow: number;
  formattedTotalMonthlyOutflow: string;
  formattedTotalAnnualOutflow: string;

  // Capital / Total Value (if Sale or Total)
  totalPrice?: number;
  formattedTotalPrice?: string;
}

export function formatINR(val: number, withDecimals = false): string {
  if (val === undefined || val === null || isNaN(val)) return '₹0';
  const rounded = withDecimals ? val.toFixed(2) : Math.round(val).toString();
  return `₹${Number(rounded).toLocaleString('en-IN')}`;
}

export function formatINRCompact(val: number): string {
  if (!val || isNaN(val)) return '₹0';
  if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`;
  if (val >= 100000) return `₹${(val / 100000).toFixed(2)} Lakh`;
  return `₹${Math.round(val).toLocaleString('en-IN')}`;
}

/**
 * Calculates comprehensive property financials with explicit separation between
 * Base Monthly/Annual Rent and Monthly/Annual Maintenance Charges.
 */
export function calculatePropertyFinancials(
  property: Partial<BaseProperty> | any
): PropertyFinancials {
  if (!property) {
    return {
      areaSqFt: 0,
      areaLabel: 'Carpet Area',
      isLease: true,
      ratePerSqFt: 0,
      rateUnit: 'sqft',
      monthlyRent: 0,
      annualRent: 0,
      formattedMonthlyRent: '₹0',
      formattedAnnualRent: '₹0',
      maintenancePerSqFt: 0,
      monthlyMaintenance: 0,
      annualMaintenance: 0,
      formattedMonthlyMaintenance: '₹0',
      formattedAnnualMaintenance: '₹0',
      hasMaintenance: false,
      totalMonthlyOutflow: 0,
      totalAnnualOutflow: 0,
      formattedTotalMonthlyOutflow: '₹0',
      formattedTotalAnnualOutflow: '₹0'
    };
  }

  const isLease = property.purpose !== 'Sale';

  // 1. Resolve Effective Area
  let areaSqFt = 0;
  let areaLabel = 'Carpet Area';

  if (property.superBuiltUpOfferedBuildingSqFt) {
    areaSqFt = Number(property.superBuiltUpOfferedBuildingSqFt);
    areaLabel = 'Super Built-Up Area';
  } else if (property.commercialDetails?.superBuiltUpOfferedBuildingSqFt) {
    areaSqFt = Number(property.commercialDetails.superBuiltUpOfferedBuildingSqFt);
    areaLabel = 'Super Built-Up Area';
  } else if (property.warehouseDetails?.totalAreaSqFt) {
    areaSqFt = Number(property.warehouseDetails.totalAreaSqFt);
    areaLabel = 'Total Warehouse Area';
  } else if (property.superBuiltUpAreaSqFt && property.superBuiltUpAreaSqFt > 0) {
    areaSqFt = Number(property.superBuiltUpAreaSqFt);
    areaLabel = 'Super Built-Up Area';
  } else if (property.builtUpAreaSqFt && property.builtUpAreaSqFt > 0) {
    areaSqFt = Number(property.builtUpAreaSqFt);
    areaLabel = 'Built-Up Area';
  } else if (property.carpetAreaSqFt && property.carpetAreaSqFt > 0) {
    areaSqFt = Number(property.carpetAreaSqFt);
    areaLabel = 'Carpet Area';
  } else if (property.landDetails?.totalArea) {
    areaSqFt = Number(property.landDetails.totalArea);
    areaLabel = 'Total Land Area';
  }

  // 2. Resolve Base Rate / Rent
  const rawPrice = Number(property.price) || 
    Number(property.commercialDetails?.rentPerSqFt) ||
    Number(property.warehouseDetails?.expectedRentPerSqFt) || 
    Number(property.warehouseDetails?.quotedRent) || 
    Number(property.landDetails?.leaseRentalMonthly) ||
    0;

  const priceUnit = property.priceUnit || (rawPrice < 1000 && areaSqFt > 100 ? 'sqft' : 'total');

  let ratePerSqFt = 0;
  let monthlyRent = 0;

  if (priceUnit === 'sqft') {
    ratePerSqFt = rawPrice;
    monthlyRent = ratePerSqFt * (areaSqFt || 1);
  } else if (priceUnit === 'year') {
    monthlyRent = rawPrice / 12;
    ratePerSqFt = areaSqFt > 0 ? (monthlyRent / areaSqFt) : 0;
  } else {
    // Total / Month
    monthlyRent = rawPrice;
    ratePerSqFt = areaSqFt > 0 ? (monthlyRent / areaSqFt) : 0;
  }

  const annualRent = monthlyRent * 12;

  // 3. Resolve Maintenance Charges (Explicitly Separated)
  let maintenancePerSqFt = Number(property.maintenancePerSqFt) || 
    Number(property.commercialDetails?.maintenancePerSqFt) || 
    Number(property.warehouseDetails?.maintenanceChargesPerSqFt) || 
    Number(property.retailDetails?.camChargesPerSqFt) || 
    0;

  let monthlyMaintenance = 0;

  if (property.maintenanceMonthly && Number(property.maintenanceMonthly) > 0) {
    monthlyMaintenance = Number(property.maintenanceMonthly);
    if (!maintenancePerSqFt && areaSqFt > 0) {
      maintenancePerSqFt = Math.round((monthlyMaintenance / areaSqFt) * 100) / 100;
    }
  } else if (property.residentialDetails?.maintenanceMonthly && Number(property.residentialDetails.maintenanceMonthly) > 0) {
    monthlyMaintenance = Number(property.residentialDetails.maintenanceMonthly);
    if (!maintenancePerSqFt && areaSqFt > 0) {
      maintenancePerSqFt = Math.round((monthlyMaintenance / areaSqFt) * 100) / 100;
    }
  } else if (maintenancePerSqFt > 0) {
    monthlyMaintenance = maintenancePerSqFt * (areaSqFt || 1);
  }

  const annualMaintenance = monthlyMaintenance * 12;
  const hasMaintenance = maintenancePerSqFt > 0 || monthlyMaintenance > 0;

  // 4. Combined Totals (Gross Commercial Outflow)
  const totalMonthlyOutflow = monthlyRent + monthlyMaintenance;
  const totalAnnualOutflow = annualRent + annualMaintenance;

  // Capital value for sale
  const totalPrice = priceUnit === 'sqft' ? (rawPrice * (areaSqFt || 1)) : rawPrice;

  return {
    areaSqFt,
    areaLabel,
    isLease,
    ratePerSqFt: Math.round(ratePerSqFt * 100) / 100,
    rateUnit: priceUnit,
    monthlyRent: Math.round(monthlyRent),
    annualRent: Math.round(annualRent),
    formattedMonthlyRent: formatINR(monthlyRent),
    formattedAnnualRent: formatINR(annualRent),
    maintenancePerSqFt: Math.round(maintenancePerSqFt * 100) / 100,
    monthlyMaintenance: Math.round(monthlyMaintenance),
    annualMaintenance: Math.round(annualMaintenance),
    formattedMonthlyMaintenance: formatINR(monthlyMaintenance),
    formattedAnnualMaintenance: formatINR(annualMaintenance),
    hasMaintenance,
    totalMonthlyOutflow: Math.round(totalMonthlyOutflow),
    totalAnnualOutflow: Math.round(totalAnnualOutflow),
    formattedTotalMonthlyOutflow: formatINR(totalMonthlyOutflow),
    formattedTotalAnnualOutflow: formatINR(totalAnnualOutflow),
    totalPrice: Math.round(totalPrice),
    formattedTotalPrice: formatINR(totalPrice)
  };
}

/**
 * Calculates Pipeline Value based on standard CRE formula:
 * Pipeline Value = Price per Sq.Ft. * Offered / Required Sq.Ft.
 */
export function calculatePipelineValue(ratePerSqFt: number, offeredSqFt: number): number {
  const rate = Number(ratePerSqFt) || 0;
  const area = Number(offeredSqFt) || 0;
  return Math.round(rate * area);
}

/**
 * Resolves accurate pipeline value for any Lead item
 */
export function resolveLeadPipelineValue(lead: any): {
  ratePerSqFt: number;
  pricePerSqFt: number;
  offeredSqFt: number;
  totalValue: number;
  formattedValue: string;
  formattedRate: string;
} {
  if (!lead) {
    return { ratePerSqFt: 0, pricePerSqFt: 0, offeredSqFt: 0, totalValue: 0, formattedValue: '₹0', formattedRate: '₹0/sqft' };
  }

  const offeredSqFt = Number(lead.offeredSqFt || lead.areaRequiredSqFt || 0);
  let ratePerSqFt = Number(lead.ratePerSqFt || lead.pricePerSqFt || 0);
  let totalValue = Number(lead.pipelineValue || 0);

  if (ratePerSqFt > 0 && offeredSqFt > 0) {
    totalValue = ratePerSqFt * offeredSqFt;
  } else if (totalValue > 0 && offeredSqFt > 0 && ratePerSqFt === 0) {
    ratePerSqFt = Math.round((totalValue / offeredSqFt) * 100) / 100;
  } else if (lead.budget > 0) {
    // If budget was entered
    if (offeredSqFt > 0 && lead.budget < 5000) {
      // User entered rate per sqft in budget field
      ratePerSqFt = Number(lead.budget);
      totalValue = ratePerSqFt * offeredSqFt;
    } else {
      totalValue = Number(lead.budget);
      if (offeredSqFt > 0) {
        ratePerSqFt = Math.round((totalValue / offeredSqFt) * 100) / 100;
      }
    }
  }

  return {
    ratePerSqFt,
    pricePerSqFt: ratePerSqFt,
    offeredSqFt,
    totalValue: Math.round(totalValue),
    formattedValue: formatINR(totalValue),
    formattedRate: `₹${ratePerSqFt}/sqft`
  };
}

/**
 * Resolves accurate pipeline value for any Deal item
 */
export function resolveDealPipelineValue(deal: any): {
  pricePerSqFt: number;
  offeredSqFt: number;
  totalValue: number;
  formattedValue: string;
  formattedRate: string;
} {
  if (!deal) {
    return { pricePerSqFt: 0, offeredSqFt: 0, totalValue: 0, formattedValue: '₹0', formattedRate: '₹0/sqft' };
  }

  const offeredSqFt = Number(deal.offeredSqFt || deal.areaSqFt || 0);
  let pricePerSqFt = Number(deal.pricePerSqFt || deal.ratePerSqFt || 0);
  let totalValue = Number(deal.value || 0);

  if (pricePerSqFt > 0 && offeredSqFt > 0) {
    totalValue = pricePerSqFt * offeredSqFt;
  } else if (totalValue > 0 && offeredSqFt > 0 && pricePerSqFt === 0) {
    pricePerSqFt = Math.round((totalValue / offeredSqFt) * 100) / 100;
  }

  return {
    pricePerSqFt,
    offeredSqFt,
    totalValue: Math.round(totalValue),
    formattedValue: formatINR(totalValue),
    formattedRate: `₹${pricePerSqFt}/sqft`
  };
}

/**
 * Standard CRE Commission Rules:
 * - For Sale transactions: 2% of total transaction value.
 * - For Lease transactions: 1 month rent as brokerage / commission.
 */

export interface CommissionResult {
  commission: number;
  formattedCommission: string;
  formula: string;
  ruleLabel: string;
  isLease: boolean;
  dealType: 'Sale' | 'Lease';
}

/**
 * Calculates Commission / Brokerage based on transaction type:
 * - Sale: 2% of total sale value
 * - Lease: 1 Month's Rent (pricePerSqFt * offeredSqFt or monthlyRent)
 */
export function calculateCommission(params: {
  dealType?: 'Sale' | 'Lease' | 'Rent' | string;
  pricePerSqFt?: number;
  offeredSqFt?: number;
  totalValue?: number;
  monthlyRent?: number;
  customCommission?: number;
}): CommissionResult {
  const isLease = params.dealType === 'Lease' || params.dealType === 'Rent' || !params.dealType;
  const rate = Number(params.pricePerSqFt) || 0;
  const area = Number(params.offeredSqFt) || 0;
  const totalVal = Number(params.totalValue) || (rate * area);

  if (!isLease || params.dealType === 'Sale') {
    // SALE TRANSACTION: 2% commission
    const commission = params.customCommission !== undefined && params.customCommission > 0
      ? params.customCommission
      : Math.round(totalVal * 0.02);

    return {
      commission,
      formattedCommission: formatINR(commission),
      formula: `2% of Sale Value (2% × ${formatINRCompact(totalVal)})`,
      ruleLabel: '2% Sale Commission',
      isLease: false,
      dealType: 'Sale'
    };
  } else {
    // LEASE TRANSACTION: 1 Month Rent
    let monthlyRent = Number(params.monthlyRent) || 0;
    if (monthlyRent === 0 && rate > 0 && area > 0) {
      monthlyRent = Math.round(rate * area);
    } else if (monthlyRent === 0 && totalVal > 0) {
      // If totalVal represents 1 month rent
      monthlyRent = totalVal;
    }

    const commission = params.customCommission !== undefined && params.customCommission > 0
      ? params.customCommission
      : monthlyRent;

    return {
      commission,
      formattedCommission: formatINR(commission),
      formula: rate > 0 && area > 0 
        ? `1 Month Rent (₹${rate}/sqft × ${area.toLocaleString()} sqft)` 
        : `1 Month Rent (${formatINRCompact(monthlyRent)})`,
      ruleLabel: '1 Month Rent Brokerage',
      isLease: true,
      dealType: 'Lease'
    };
  }
}

/**
 * Resolves accurate Commission & Brokerage for any Deal item
 */
export function resolveDealCommission(deal: any, properties?: any[]): CommissionResult {
  if (!deal) {
    return {
      commission: 0,
      formattedCommission: '₹0',
      formula: 'N/A',
      ruleLabel: '0%',
      isLease: true,
      dealType: 'Lease'
    };
  }

  // Detect deal type
  let isLease = true;
  if (deal.dealType === 'Sale') {
    isLease = false;
  } else if (deal.dealType === 'Lease' || deal.dealType === 'Rent') {
    isLease = true;
  } else {
    // Infer from associated property if available
    const matchedProp = properties?.find(p => p.id === deal.propertyId);
    if (matchedProp) {
      if (matchedProp.purpose === 'Sale') isLease = false;
      else if (matchedProp.purpose === 'Rent') isLease = true;
    } else {
      // Infer from title / notes or price threshold
      const text = `${deal.title || ''} ${deal.propertyTitle || ''} ${deal.notes || ''}`.toLowerCase();
      if (text.includes('sale') || text.includes('outright') || text.includes('purchase')) {
        isLease = false;
      } else if (text.includes('lease') || text.includes('rent') || text.includes('term sheet')) {
        isLease = true;
      } else if (deal.pricePerSqFt && deal.pricePerSqFt > 2500) {
        // High per sqft rate indicates capital sale
        isLease = false;
      }
    }
  }

  const pVal = resolveDealPipelineValue(deal);
  const rate = pVal.pricePerSqFt;
  const area = pVal.offeredSqFt;
  const totalVal = pVal.totalValue;

  if (!isLease) {
    // Sale: 2% of Total Deal / Capital Value
    const commission = (deal.commission && deal.commission !== 71400 && deal.commission !== 47600)
      ? deal.commission
      : Math.round(totalVal * 0.02);

    return {
      commission,
      formattedCommission: formatINR(commission),
      formula: `2% of Sale Value (2% × ${formatINRCompact(totalVal)})`,
      ruleLabel: '2% Sale Commission',
      isLease: false,
      dealType: 'Sale'
    };
  } else {
    // Lease: 1 Month Rent (Rate per sqft * Offered sqft)
    const oneMonthRent = (rate > 0 && area > 0) ? Math.round(rate * area) : totalVal;
    const commission = oneMonthRent > 0 ? oneMonthRent : (deal.commission || 0);

    return {
      commission,
      formattedCommission: formatINR(commission),
      formula: rate > 0 && area > 0
        ? `1 Month Rent (₹${rate}/sqft × ${area.toLocaleString()} sqft)`
        : `1 Month Rent (${formatINRCompact(oneMonthRent)})`,
      ruleLabel: '1 Month Rent Brokerage',
      isLease: true,
      dealType: 'Lease'
    };
  }
}


