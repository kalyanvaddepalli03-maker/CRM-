import React, { useState, useRef } from 'react';
import { 
  Building2, 
  Search, 
  Filter, 
  Grid, 
  List as ListIcon, 
  Plus, 
  MapPin, 
  Download, 
  CheckCircle2, 
  Warehouse, 
  Store, 
  Home, 
  LandPlot, 
  Factory, 
  Hotel, 
  ChevronRight,
  ExternalLink,
  Layers,
  FileSpreadsheet,
  FileText,
  CheckSquare,
  Square,
  SlidersHorizontal,
  Pencil,
  Trash2,
  AlertTriangle,
  FileCheck,
  ChevronDown,
  Upload,
  Sparkles,
  Loader2,
  X
} from 'lucide-react';
import { BaseProperty, PropertyType, PropertyPurpose, PropertyStatus } from '../../types';
import { PropertyComparisonModal } from './PropertyComparisonModal';
import { BulkPropertyImportModal } from './BulkPropertyImportModal';
import { BulkImportPreviewModal } from './BulkImportPreviewModal';
import { exportPropertiesToCSV, exportPropertiesToPDF } from '../../utils/exportUtils';
import { parseExcelFile, processRowsIntoOptions, convertOptionsToBaseProperties, ParsedSheetOption } from '../../utils/sheetParser';

interface PropertyInventoryProps {
  properties: BaseProperty[];
  selectedTypeFilter: PropertyType | 'All';
  setSelectedTypeFilter: (type: PropertyType | 'All') => void;
  onSelectProperty: (property: BaseProperty) => void;
  onOpenAddModal: () => void;
  onEditProperty?: (property: BaseProperty) => void;
  onDeleteProperty?: (propertyId: string) => void;
  onBulkImportProperties?: (newProperties: BaseProperty[]) => void;
  currency: string;
}

export const PropertyInventory: React.FC<PropertyInventoryProps> = ({
  properties,
  selectedTypeFilter,
  setSelectedTypeFilter,
  onSelectProperty,
  onOpenAddModal,
  onEditProperty,
  onDeleteProperty,
  onBulkImportProperties,
  currency
}) => {
  const [viewMode, setViewMode] = useState<'grid' | 'table'>('grid');
  const [propertyToDelete, setPropertyToDelete] = useState<BaseProperty | null>(null);
  const [isBulkImportModalOpen, setIsBulkImportModalOpen] = useState(false);
  const [importModalInitialTab, setImportModalInitialTab] = useState<'upload' | 'paste' | 'google-sheets'>('upload');
  const [bulkImportSuccessMsg, setBulkImportSuccessMsg] = useState<string | null>(null);
  const [inventoryErrorMsg, setInventoryErrorMsg] = useState<string | null>(null);
  const showInventoryError = (msg: string) => {
    setInventoryErrorMsg(msg);
    setTimeout(() => setInventoryErrorMsg(prev => (prev === msg ? null : prev)), 5000);
  };
  const [isBulkImportPreviewOpen, setIsBulkImportPreviewOpen] = useState(false);
  const [directParsedOptions, setDirectParsedOptions] = useState<ParsedSheetOption[]>([]);
  const [isParsingFile, setIsParsingFile] = useState(false);
  const directFileInputRef = useRef<HTMLInputElement>(null);
  const [searchQuery, setSearchQuery] = useState('');
  const [purposeFilter, setPurposeFilter] = useState<PropertyPurpose | 'All'>('All');
  const [statusFilter, setStatusFilter] = useState<PropertyStatus | 'All'>('All');
  const [minPrice, setMinPrice] = useState<number | ''>('');
  const [maxPrice, setMaxPrice] = useState<number | ''>('');
  const [developerFilter, setDeveloperFilter] = useState<string>('All');
  const [cityFilter, setCityFilter] = useState<string>('All');

  // Land Specific Filters State
  const [landCategoryFilter, setLandCategoryFilter] = useState<string>('All');
  const [surveyNumberSearch, setSurveyNumberSearch] = useState<string>('');
  const [areaUnitFilter, setAreaUnitFilter] = useState<string>('All');
  const [minAreaInput, setMinAreaInput] = useState<number | ''>('');
  const [facingFilter, setFacingFilter] = useState<string>('All');
  const [cornerPlotFilter, setCornerPlotFilter] = useState<string>('All');
  const [approvalFilter, setApprovalFilter] = useState<string>('All');
  const [zoningFilter, setZoningFilter] = useState<string>('All');
  const [minRoadWidthFt, setMinRoadWidthFt] = useState<number | ''>('');
  const [ownerSearch, setOwnerSearch] = useState<string>('');

  // Warehouse Specific Filters State
  const [warehouseGradeFilter, setWarehouseGradeFilter] = useState<string>('All');
  const [minWarehouseArea, setMinWarehouseArea] = useState<number | ''>('');
  const [maxWarehouseRent, setMaxWarehouseRent] = useState<number | ''>('');
  const [minClearHeight, setMinClearHeight] = useState<number | ''>('');
  const [minDockDoors, setMinDockDoors] = useState<number | ''>('');
  const [minPowerKVA, setMinPowerKVA] = useState<number | ''>('');
  const [minFloorLoadCapacity, setMinFloorLoadCapacity] = useState<number | ''>('');
  const [fm2FlooringFilter, setFm2FlooringFilter] = useState<string>('All');
  const [fireNocFilter, setFireNocFilter] = useState<string>('All');
  const [minOfficeArea, setMinOfficeArea] = useState<number | ''>('');
  const [labourQuartersFilter, setLabourQuartersFilter] = useState<string>('All');
  const [minTruckParking, setMinTruckParking] = useState<number | ''>('');
  const [warehouseStatusFilter, setWarehouseStatusFilter] = useState<string>('All');
  const [warehouseLocationSearch, setWarehouseLocationSearch] = useState<string>('');

  // Selected Properties for Comparison Matrix
  const [selectedPropIdsForCompare, setSelectedPropIdsForCompare] = useState<string[]>([]);
  const [isCompareModalOpen, setIsCompareModalOpen] = useState(false);
  const [showAdvancedFilters, setShowAdvancedFilters] = useState(false);
  const [showExportDropdown, setShowExportDropdown] = useState(false);
  const [exportNotification, setExportNotification] = useState<{ message: string; format: 'CSV' | 'PDF' } | null>(null);

  const propertyTypesList: (PropertyType | 'All')[] = [
    'All',
    'Commercial',
    'Warehouse',
    'Retail',
    'Residential',
    'Land',
    'Industrial',
    'Hospitality',
    'Healthcare',
    'Educational',
    'Mixed-use'
  ];

  const developersList = Array.from(new Set(properties.map(p => p.developer))).filter(Boolean);
  const citiesList = Array.from(new Set(properties.map(p => p.city))).filter(Boolean);

  // Filtering Logic
  const filteredProperties = properties.filter((p) => {
    if (selectedTypeFilter !== 'All' && p.type !== selectedTypeFilter) return false;
    if (purposeFilter !== 'All' && p.purpose !== purposeFilter) return false;
    if (statusFilter !== 'All' && p.status !== statusFilter) return false;
    if (developerFilter !== 'All' && p.developer !== developerFilter) return false;
    if (cityFilter !== 'All' && p.city !== cityFilter) return false;

    if (minPrice !== '' && p.price < Number(minPrice)) return false;
    if (maxPrice !== '' && p.price > Number(maxPrice)) return false;

    // Land specific filtering criteria
    if (p.type === 'Land' || selectedTypeFilter === 'Land') {
      const ld = p.landDetails;
      if (landCategoryFilter !== 'All' && ld) {
        if (ld.landType !== landCategoryFilter) return false;
      }
      if (surveyNumberSearch && ld) {
        if (!ld.surveyNumber?.toLowerCase().includes(surveyNumberSearch.toLowerCase())) return false;
      }
      if (areaUnitFilter !== 'All' && ld) {
        if (ld.areaUnit !== areaUnitFilter) return false;
      }
      if (minAreaInput !== '' && ld) {
        const totalArea = ld.totalArea || p.carpetAreaSqFt || 0;
        if (totalArea < Number(minAreaInput)) return false;
      }
      if (facingFilter !== 'All' && ld) {
        if (ld.facing !== facingFilter) return false;
      }
      if (cornerPlotFilter !== 'All' && ld) {
        if (cornerPlotFilter === 'Yes' && !ld.cornerPlot) return false;
        if (cornerPlotFilter === 'No' && ld.cornerPlot) return false;
      }
      if (approvalFilter !== 'All' && ld) {
        if (approvalFilter === 'HMDA' && !ld.hmdaApproval && !ld.approvalsList?.some(a => a.toLowerCase().includes('hmda'))) return false;
        if (approvalFilter === 'DTCP' && !ld.dtcpApproval && !ld.approvalsList?.some(a => a.toLowerCase().includes('dtcp'))) return false;
        if (approvalFilter === 'RERA' && !ld.reraApproval && !ld.approvalsList?.some(a => a.toLowerCase().includes('rera'))) return false;
        if (approvalFilter === 'Clear Title' && !ld.titleClear && !ld.approvalsList?.some(a => a.toLowerCase().includes('clear'))) return false;
      }
      if (zoningFilter !== 'All' && ld) {
        const zoneStr = (ld.zone || ld.currentZoning || '').toLowerCase();
        if (!zoneStr.includes(zoningFilter.toLowerCase())) return false;
      }
      if (minRoadWidthFt !== '' && ld) {
        if ((ld.roadWidthFt || 0) < Number(minRoadWidthFt)) return false;
      }
      if (ownerSearch) {
        const ownStr = (p.owner || ld?.ownerName || '').toLowerCase();
        if (!ownStr.includes(ownerSearch.toLowerCase())) return false;
      }
    }

    // Warehouse specific filtering criteria
    if (p.type === 'Warehouse' || selectedTypeFilter === 'Warehouse' || p.warehouseDetails) {
      const wd = p.warehouseDetails;
      if (wd) {
        if (warehouseGradeFilter !== 'All' && wd.warehouseGrade !== warehouseGradeFilter) return false;
        if (minWarehouseArea !== '' && (wd.totalAreaSqFt || p.carpetAreaSqFt || 0) < Number(minWarehouseArea)) return false;
        if (maxWarehouseRent !== '' && (wd.expectedRentPerSqFt || p.price || 0) > Number(maxWarehouseRent)) return false;
        if (minClearHeight !== '' && (wd.clearHeightFt || 0) < Number(minClearHeight)) return false;
        if (minDockDoors !== '' && (wd.dockOpenings || wd.dockDoors || 0) < Number(minDockDoors)) return false;
        if (minPowerKVA !== '' && (wd.powerCapacityKVA || 0) < Number(minPowerKVA)) return false;
        if (minFloorLoadCapacity !== '' && (wd.floorLoadCapacityTonPerSqM || 0) < Number(minFloorLoadCapacity)) return false;
        if (fm2FlooringFilter !== 'All') {
          const hasFm2 = wd.fm2Flooring || wd.fm2Fm3Flooring === 'FM2';
          if (fm2FlooringFilter === 'Yes' && !hasFm2) return false;
          if (fm2FlooringFilter === 'No' && hasFm2) return false;
        }
        if (fireNocFilter !== 'All') {
          const isApproved = wd.fireNocApproved;
          if (fireNocFilter === 'Approved' && !isApproved) return false;
          if (fireNocFilter === 'Pending' && isApproved) return false;
        }
        if (minOfficeArea !== '' && (wd.officeAreaSqFt || 0) < Number(minOfficeArea)) return false;
        if (labourQuartersFilter !== 'All') {
          if (labourQuartersFilter === 'Yes' && !wd.labourQuarters) return false;
          if (labourQuartersFilter === 'No' && wd.labourQuarters) return false;
        }
        if (minTruckParking !== '' && (wd.truckParkingSlots || 0) < Number(minTruckParking)) return false;
        if (warehouseStatusFilter !== 'All' && wd.warehouseStatus !== warehouseStatusFilter) return false;
        if (warehouseLocationSearch) {
          const locStr = `${p.city} ${p.address || ''} ${wd.warehouseGrade || ''}`.toLowerCase();
          if (!locStr.includes(warehouseLocationSearch.toLowerCase())) return false;
        }
      }
    }

    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      const matchTitle = p.title.toLowerCase().includes(q);
      const matchCode = p.code.toLowerCase().includes(q);
      const matchCity = p.city.toLowerCase().includes(q);
      const matchDev = p.developer.toLowerCase().includes(q);
      const matchSurvey = p.landDetails?.surveyNumber?.toLowerCase().includes(q);
      const matchLandType = p.landDetails?.landType?.toLowerCase().includes(q);
      if (!matchTitle && !matchCode && !matchCity && !matchDev && !matchSurvey && !matchLandType) return false;
    }

    return true;
  });

  const toggleSelectForCompare = (e: React.MouseEvent, propId: string) => {
    e.stopPropagation();
    if (selectedPropIdsForCompare.includes(propId)) {
      setSelectedPropIdsForCompare(selectedPropIdsForCompare.filter(id => id !== propId));
    } else {
      if (selectedPropIdsForCompare.length >= 5) {
        showInventoryError('You can select a maximum of 5 properties for comparison.');
        return;
      }
      setSelectedPropIdsForCompare([...selectedPropIdsForCompare, propId]);
    }
  };

  const selectedPropertiesForCompare = properties.filter(p => selectedPropIdsForCompare.includes(p.id));

  // Direct Bulk Import File Handler
  const handleDirectFileImport = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsParsingFile(true);
    try {
      let rawGrid: string[][] = [];
      const fileName = file.name.toLowerCase();

      if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls')) {
        const buffer = await file.arrayBuffer();
        rawGrid = parseExcelFile(buffer);
      } else {
        const text = await file.text();
        const delimiter = fileName.endsWith('.tsv') ? '\t' : (text.includes('\t') ? '\t' : ',');
        rawGrid = text.split(/\r?\n/).map(line => line.split(delimiter));
      }

      const options = processRowsIntoOptions(rawGrid);
      if (options.length === 0) {
        showInventoryError('No property options could be extracted from the selected file. Please verify the header format.');
        setIsParsingFile(false);
        if (directFileInputRef.current) directFileInputRef.current.value = '';
        return;
      }

      setDirectParsedOptions(options);
      setIsBulkImportPreviewOpen(true);
    } catch (err: any) {
      console.error('Failed to parse spreadsheet file:', err);
      showInventoryError(`Error reading file: ${err?.message || 'Invalid or corrupted file.'}`);
    } finally {
      setIsParsingFile(false);
      if (directFileInputRef.current) directFileInputRef.current.value = '';
    }
  };

  const handleConfirmDirectImport = () => {
    const newProps = convertOptionsToBaseProperties(directParsedOptions, 'User');
    if (onBulkImportProperties && newProps.length > 0) {
      onBulkImportProperties(newProps);
      setBulkImportSuccessMsg(`Successfully imported ${newProps.length} properties from spreadsheet to inventory.`);
      setTimeout(() => setBulkImportSuccessMsg(null), 6000);
    }
    setIsBulkImportPreviewOpen(false);
    setDirectParsedOptions([]);
  };

  const handleExportCSV = (scope: 'filtered' | 'all') => {
    const list = scope === 'filtered' ? filteredProperties : properties;
    const label = scope === 'filtered' ? `${selectedTypeFilter} (Filtered)` : 'All Inventory';
    exportPropertiesToCSV(list, label);
    setShowExportDropdown(false);
    setExportNotification({
      message: `Exported ${list.length} properties to CSV spreadsheet.`,
      format: 'CSV'
    });
    setTimeout(() => setExportNotification(null), 4000);
  };

  const handleExportPDF = (scope: 'filtered' | 'all') => {
    const list = scope === 'filtered' ? filteredProperties : properties;
    const label = scope === 'filtered' ? `${selectedTypeFilter} (Filtered)` : 'All Inventory';
    exportPropertiesToPDF(list, label);
    setShowExportDropdown(false);
    setExportNotification({
      message: `Generated official PDF audit report for ${list.length} properties.`,
      format: 'PDF'
    });
    setTimeout(() => setExportNotification(null), 4000);
  };

  const formatPrice = (val: number, unit: string) => {
    if (unit === 'sqft') {
      return `₹${val.toLocaleString('en-IN')}/sqft`;
    }
    if (val >= 10000000) {
      return `₹${(val / 10000000).toFixed(2)} Cr`;
    }
    if (val >= 100000) {
      return `₹${(val / 100000).toFixed(2)} Lakh`;
    }
    return `₹${val.toLocaleString('en-IN')}`;
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300 relative">
      
      {/* Export Notification Toast */}
      {exportNotification && (
        <div className="fixed top-5 right-5 z-50 bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-xl border border-slate-700 flex items-center gap-3 animate-in slide-in-from-top-4 duration-300">
          <div className={`p-2 rounded-xl ${exportNotification.format === 'PDF' ? 'bg-rose-500/20 text-rose-400' : 'bg-emerald-500/20 text-emerald-400'}`}>
            {exportNotification.format === 'PDF' ? <FileText className="w-5 h-5" /> : <FileSpreadsheet className="w-5 h-5" />}
          </div>
          <div>
            <div className="text-xs font-bold text-slate-200 flex items-center gap-1.5">
              <CheckCircle2 className="w-3.5 h-3.5 text-emerald-400" />
              {exportNotification.format} Export Downloaded
            </div>
            <div className="text-[11px] text-slate-400">{exportNotification.message}</div>
          </div>
        </div>
      )}

      {/* Bulk Import Notification Banner */}
      {bulkImportSuccessMsg && (
        <div className="p-4 rounded-2xl bg-emerald-950/90 text-white border border-emerald-500/40 shadow-xl flex items-center justify-between gap-3 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="flex items-center gap-3">
            <div className="w-9 h-9 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center font-bold">
              <CheckCircle2 className="w-5 h-5" />
            </div>
            <div>
              <div className="text-xs font-extrabold text-emerald-300 uppercase tracking-wider">
                Bulk Import Completed
              </div>
              <div className="text-xs text-slate-200">{bulkImportSuccessMsg}</div>
            </div>
          </div>
          <button 
            onClick={() => setBulkImportSuccessMsg(null)}
            className="p-1 text-slate-400 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Inline Error Banner */}
      {inventoryErrorMsg && (
        <div className="p-4 rounded-2xl bg-rose-950/90 text-white border border-rose-500/40 shadow-xl flex items-center justify-between gap-3 animate-in fade-in slide-in-from-top-4 duration-300">
          <div className="text-xs font-semibold text-rose-100">{inventoryErrorMsg}</div>
          <button
            onClick={() => setInventoryErrorMsg(null)}
            className="p-1 text-rose-300 hover:text-white transition"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Page Header */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 p-5 rounded-2xl bg-white border border-slate-200/80 shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 text-xs font-bold border border-blue-200">
              ERP Master Inventory
            </span>
            <span className="text-xs text-slate-500 font-medium">
              Showing {filteredProperties.length} of {properties.length} Assets
            </span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Property Management &amp; Spec Sheets</h1>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {selectedPropIdsForCompare.length > 0 && (
            <button
              onClick={() => setIsCompareModalOpen(true)}
              className="px-3 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white font-bold text-xs flex items-center gap-2 shadow-md transition animate-pulse"
              id="open-comparison-btn"
            >
              <SlidersHorizontal className="w-4 h-4" />
              Compare Matrix ({selectedPropIdsForCompare.length}/5)
            </button>
          )}

          {/* Hidden File Input for Direct Bulk Import */}
          <input
            ref={directFileInputRef}
            type="file"
            accept=".xlsx,.xls,.csv,.tsv"
            className="hidden"
            onChange={handleDirectFileImport}
          />

          {/* Bulk Import Button (Direct File Upload -> Parser -> BulkImportPreviewModal) */}
          <button
            onClick={() => directFileInputRef.current?.click()}
            disabled={isParsingFile}
            className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-indigo-600 to-blue-600 hover:from-indigo-500 hover:to-blue-500 text-white font-bold text-xs flex items-center gap-2 transition shadow-md shadow-indigo-600/20 active:scale-95 border border-indigo-500 disabled:opacity-50"
            id="inventory-direct-bulk-import-btn"
            title="Upload Excel (.xlsx, .xls) or CSV file to parse options and launch Bulk Import Preview"
          >
            {isParsingFile ? (
              <>
                <Loader2 className="w-4 h-4 text-white animate-spin" />
                <span>Parsing Sheet...</span>
              </>
            ) : (
              <>
                <Upload className="w-4 h-4 text-indigo-200" />
                <span>Bulk Import</span>
                <span className="bg-indigo-800/90 text-indigo-200 text-[10px] font-extrabold px-1.5 py-0.5 rounded uppercase">File</span>
              </>
            )}
          </button>

          {/* Bulk Import from Excel / Google Sheets Wizard Button */}
          <button
            onClick={() => setIsBulkImportModalOpen(true)}
            className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-600 hover:from-emerald-500 hover:to-teal-500 text-white font-bold text-xs flex items-center gap-2 transition shadow-md shadow-emerald-600/20 active:scale-95 border border-emerald-500"
            id="inventory-bulk-import-btn"
            title="Import options directly from Excel or Google Sheets — each option is created as a new listing"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-200" />
            <span>Import Wizard</span>
            <span className="bg-emerald-800/80 text-emerald-200 text-[10px] font-extrabold px-1.5 py-0.5 rounded uppercase">Paste/URL</span>
          </button>

          {/* Export Dropdown Menu */}
          <div className="relative">
            <button
              onClick={() => setShowExportDropdown(!showExportDropdown)}
              className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-2 transition border border-slate-200/80"
              id="export-inventory-menu-btn"
            >
              <Download className="w-4 h-4 text-blue-600" />
              Export
              <ChevronDown className={`w-3.5 h-3.5 transition-transform ${showExportDropdown ? 'rotate-180' : ''}`} />
            </button>

            {showExportDropdown && (
              <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-2xl border border-slate-200 p-2 z-40 animate-in fade-in zoom-in-95 duration-150">
                <div className="px-3 py-2 border-b border-slate-100">
                  <span className="text-[10px] font-extrabold text-slate-400 uppercase tracking-wider block">Offline Audit &amp; Reporting</span>
                  <span className="text-xs font-bold text-slate-800">Export Property Inventory</span>
                </div>

                <div className="py-1 space-y-1">
                  {/* CSV Export Options */}
                  <div className="px-2 pt-1 pb-0.5 text-[10px] font-bold text-slate-500 uppercase">Spreadsheet (CSV)</div>
                  <button
                    onClick={() => handleExportCSV('filtered')}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-emerald-50 text-slate-700 hover:text-emerald-900 text-xs font-semibold flex items-center justify-between transition group"
                  >
                    <span className="flex items-center gap-2">
                      <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                      Filtered ({filteredProperties.length})
                    </span>
                    <span className="text-[10px] bg-slate-100 group-hover:bg-emerald-100 text-slate-600 px-1.5 py-0.5 rounded font-mono">.csv</span>
                  </button>

                  <button
                    onClick={() => handleExportCSV('all')}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-emerald-50 text-slate-700 hover:text-emerald-900 text-xs font-semibold flex items-center justify-between transition group"
                  >
                    <span className="flex items-center gap-2">
                      <FileSpreadsheet className="w-4 h-4 text-emerald-600" />
                      All Inventory ({properties.length})
                    </span>
                    <span className="text-[10px] bg-slate-100 group-hover:bg-emerald-100 text-slate-600 px-1.5 py-0.5 rounded font-mono">.csv</span>
                  </button>

                  {/* PDF Export Options */}
                  <div className="px-2 pt-2 pb-0.5 text-[10px] font-bold text-slate-500 uppercase border-t border-slate-100">Executive PDF Audit Report</div>
                  <button
                    onClick={() => handleExportPDF('filtered')}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-rose-50 text-slate-700 hover:text-rose-900 text-xs font-semibold flex items-center justify-between transition group"
                  >
                    <span className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-rose-600" />
                      Filtered Audit ({filteredProperties.length})
                    </span>
                    <span className="text-[10px] bg-rose-100 text-rose-700 px-1.5 py-0.5 rounded font-bold">PDF</span>
                  </button>

                  <button
                    onClick={() => handleExportPDF('all')}
                    className="w-full text-left px-3 py-2 rounded-xl hover:bg-rose-50 text-slate-700 hover:text-rose-900 text-xs font-semibold flex items-center justify-between transition group"
                  >
                    <span className="flex items-center gap-2">
                      <FileText className="w-4 h-4 text-rose-600" />
                      Full Master Audit ({properties.length})
                    </span>
                    <span className="text-[10px] bg-rose-100 text-rose-700 px-1.5 py-0.5 rounded font-bold">PDF</span>
                  </button>
                </div>
              </div>
            )}
          </div>

          {/* User Requested: Upload Google Sheet / Excel Inventory Button */}
          <button
            onClick={() => {
              setImportModalInitialTab('upload');
              setIsBulkImportModalOpen(true);
            }}
            className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs flex items-center gap-2 shadow-md shadow-emerald-600/20 transition active:scale-95 border border-emerald-500"
            id="inventory-upload-sheet-btn"
            title="Upload Google Sheet or Excel inventory file (.xlsx, .csv) with automatic category routing"
          >
            <FileSpreadsheet className="w-4 h-4 text-emerald-100" />
            <span>Upload Google Sheet / Excel</span>
          </button>

          <button
            onClick={onOpenAddModal}
            className="px-4 py-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-semibold text-xs flex items-center gap-2 shadow-md shadow-blue-600/20 transition active:scale-95"
            id="inventory-add-property-btn"
          >
            <Plus className="w-4 h-4" />
            Add New Property
          </button>
        </div>
      </div>

      {/* Filter Bar & Category Chips */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200/80 shadow-sm space-y-4">
        
        {/* Category Horizontal Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-2 custom-scrollbar">
          {propertyTypesList.map((type) => {
            const isActive = selectedTypeFilter === type;
            return (
              <button
                key={type}
                onClick={() => setSelectedTypeFilter(type)}
                className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${
                  isActive 
                    ? 'bg-slate-900 text-white shadow-md' 
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                }`}
              >
                {type}
              </button>
            );
          })}
        </div>

        {/* Inputs & Dropdowns Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-3 pt-2 border-t border-slate-100">
          
          {/* Search Box */}
          <div className="relative lg:col-span-2">
            <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
            <input 
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search Title, Property ID, Developer, City..."
              className="w-full bg-slate-50 text-slate-800 text-xs pl-9 pr-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500"
              id="property-search-input"
            />
          </div>

          {/* Purpose Filter */}
          <div>
            <select
              value={purposeFilter}
              onChange={(e) => setPurposeFilter(e.target.value as any)}
              className="w-full bg-slate-50 text-slate-800 text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500 font-medium"
              id="property-purpose-filter"
            >
              <option value="All">Purpose: All</option>
              <option value="Sale">Sale</option>
              <option value="Lease">Lease</option>
              <option value="Rent">Rent</option>
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value as any)}
              className="w-full bg-slate-50 text-slate-800 text-xs px-3 py-2 rounded-xl border border-slate-200 focus:outline-none focus:border-blue-500 font-medium"
              id="property-status-filter"
            >
              <option value="All">Status: All</option>
              <option value="Available">Available</option>
              <option value="Reserved">Reserved</option>
              <option value="Negotiation">Negotiation</option>
              <option value="Sold">Sold</option>
              <option value="Leased">Leased</option>
              <option value="Sold Out">Sold Out</option>
              <option value="Leased Out">Leased Out</option>
            </select>
          </div>

          {/* Grid / Table Toggle */}
          <div className="flex items-center justify-end gap-1">
            <button
              type="button"
              onClick={() => setShowAdvancedFilters(!showAdvancedFilters)}
              className={`px-3 py-1.5 rounded-xl text-xs font-bold transition flex items-center gap-1.5 border ${
                showAdvancedFilters || selectedTypeFilter === 'Land'
                  ? 'bg-green-50 text-green-800 border-green-300'
                  : 'bg-slate-100 text-slate-700 border-slate-200 hover:bg-slate-200'
              }`}
            >
              <Filter className="w-3.5 h-3.5" />
              {selectedTypeFilter === 'Land' ? 'Land Filters' : 'More Filters'}
            </button>
            <span className="text-xs text-slate-500 font-medium ml-2 mr-1">View:</span>
            <button
              onClick={() => setViewMode('grid')}
              className={`p-2 rounded-xl transition ${viewMode === 'grid' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
              aria-label="Grid view"
              id="view-grid-btn"
            >
              <Grid className="w-4 h-4" />
            </button>
            <button
              onClick={() => setViewMode('table')}
              className={`p-2 rounded-xl transition ${viewMode === 'table' ? 'bg-blue-600 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'}`}
              aria-label="Table view"
              id="view-table-btn"
            >
              <ListIcon className="w-4 h-4" />
            </button>
          </div>

        </div>

        {/* LAND SPECIFIC ADVANCED SEARCH FILTER PANEL */}
        {(selectedTypeFilter === 'Land' || showAdvancedFilters) && (
          <div className="p-4 rounded-xl bg-green-50/70 border border-green-200 space-y-3 animate-in fade-in duration-200 text-xs">
            <div className="flex items-center justify-between border-b border-green-200/80 pb-2">
              <div className="flex items-center gap-2">
                <LandPlot className="w-4 h-4 text-green-700" />
                <h4 className="font-bold text-green-900 text-xs">Land Category & Spec Search Filters</h4>
              </div>
              <button
                type="button"
                onClick={() => {
                  setLandCategoryFilter('All');
                  setSurveyNumberSearch('');
                  setAreaUnitFilter('All');
                  setMinAreaInput('');
                  setFacingFilter('All');
                  setCornerPlotFilter('All');
                  setApprovalFilter('All');
                  setZoningFilter('All');
                  setMinRoadWidthFt('');
                  setOwnerSearch('');
                }}
                className="text-[11px] font-bold text-green-700 hover:underline"
              >
                Reset Land Filters
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {/* Land Type Category */}
              <div>
                <label className="font-bold text-slate-700 block mb-1 text-[11px]">Land Type</label>
                <select
                  value={landCategoryFilter}
                  onChange={(e) => setLandCategoryFilter(e.target.value)}
                  className="w-full bg-white text-slate-800 text-xs p-2 rounded-lg border border-green-300 font-semibold"
                >
                  <option value="All">All Land Types</option>
                  <option value="Residential Land">Residential Land</option>
                  <option value="Commercial Land">Commercial Land</option>
                  <option value="Industrial Land">Industrial Land</option>
                  <option value="Agricultural Land">Agricultural Land</option>
                  <option value="Farm Land">Farm Land</option>
                  <option value="Warehouse Development Land">Warehouse Dev Land</option>
                  <option value="Mixed Use Land">Mixed Use Land</option>
                  <option value="Institutional Land">Institutional Land</option>
                  <option value="Hotel Land">Hotel Land</option>
                  <option value="Hospital Land">Hospital Land</option>
                  <option value="School / Educational Land">School Land</option>
                  <option value="Investment Land">Investment Land</option>
                </select>
              </div>

              {/* Survey Number */}
              <div>
                <label className="font-bold text-slate-700 block mb-1 text-[11px]">Survey Number</label>
                <input
                  type="text"
                  value={surveyNumberSearch}
                  onChange={(e) => setSurveyNumberSearch(e.target.value)}
                  placeholder="e.g. 402/1A, 188"
                  className="w-full bg-white text-slate-800 text-xs p-2 rounded-lg border border-green-300 font-medium"
                />
              </div>

              {/* Area Unit & Min Area */}
              <div>
                <label className="font-bold text-slate-700 block mb-1 text-[11px]">Area Unit</label>
                <select
                  value={areaUnitFilter}
                  onChange={(e) => setAreaUnitFilter(e.target.value)}
                  className="w-full bg-white text-slate-800 text-xs p-2 rounded-lg border border-green-300 font-medium"
                >
                  <option value="All">All Area Units</option>
                  <option value="Acres">Acres</option>
                  <option value="Square Yard">Square Yard</option>
                  <option value="Square Feet">Square Feet</option>
                  <option value="Guntha">Guntha</option>
                  <option value="Hectares">Hectares</option>
                </select>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1 text-[11px]">Min Total Area</label>
                <input
                  type="number"
                  value={minAreaInput}
                  onChange={(e) => setMinAreaInput(e.target.value ? Number(e.target.value) : '')}
                  placeholder="Min Area"
                  className="w-full bg-white text-slate-800 text-xs p-2 rounded-lg border border-green-300 font-medium"
                />
              </div>

              {/* Facing */}
              <div>
                <label className="font-bold text-slate-700 block mb-1 text-[11px]">Facing Direction</label>
                <select
                  value={facingFilter}
                  onChange={(e) => setFacingFilter(e.target.value)}
                  className="w-full bg-white text-slate-800 text-xs p-2 rounded-lg border border-green-300 font-medium"
                >
                  <option value="All">All Facings</option>
                  <option value="East">East</option>
                  <option value="West">West</option>
                  <option value="North">North</option>
                  <option value="South">South</option>
                  <option value="North-East">North-East</option>
                  <option value="South-East">South-East</option>
                  <option value="North-West">North-West</option>
                  <option value="South-West">South-West</option>
                </select>
              </div>

              {/* Corner Plot */}
              <div>
                <label className="font-bold text-slate-700 block mb-1 text-[11px]">Corner Plot</label>
                <select
                  value={cornerPlotFilter}
                  onChange={(e) => setCornerPlotFilter(e.target.value)}
                  className="w-full bg-white text-slate-800 text-xs p-2 rounded-lg border border-green-300 font-medium"
                >
                  <option value="All">All</option>
                  <option value="Yes">Yes (Corner Plot)</option>
                  <option value="No">No</option>
                </select>
              </div>

              {/* Approvals */}
              <div>
                <label className="font-bold text-slate-700 block mb-1 text-[11px]">Approval Status</label>
                <select
                  value={approvalFilter}
                  onChange={(e) => setApprovalFilter(e.target.value)}
                  className="w-full bg-white text-slate-800 text-xs p-2 rounded-lg border border-green-300 font-medium"
                >
                  <option value="All">All Approvals</option>
                  <option value="HMDA">HMDA Approved</option>
                  <option value="DTCP">DTCP Approved</option>
                  <option value="RERA">RERA Approved</option>
                  <option value="Clear Title">Clear Title</option>
                </select>
              </div>

              {/* Zoning */}
              <div>
                <label className="font-bold text-slate-700 block mb-1 text-[11px]">Zoning Classification</label>
                <select
                  value={zoningFilter}
                  onChange={(e) => setZoningFilter(e.target.value)}
                  className="w-full bg-white text-slate-800 text-xs p-2 rounded-lg border border-green-300 font-medium"
                >
                  <option value="All">All Zones</option>
                  <option value="Commercial">Commercial Zone</option>
                  <option value="Industrial">Industrial Zone</option>
                  <option value="Agriculture">Agricultural Zone</option>
                  <option value="Residential">Residential Zone</option>
                </select>
              </div>

              {/* Min Road Width */}
              <div>
                <label className="font-bold text-slate-700 block mb-1 text-[11px]">Road Width (Min Ft)</label>
                <input
                  type="number"
                  value={minRoadWidthFt}
                  onChange={(e) => setMinRoadWidthFt(e.target.value ? Number(e.target.value) : '')}
                  placeholder="e.g. 60 or 100 Ft"
                  className="w-full bg-white text-slate-800 text-xs p-2 rounded-lg border border-green-300 font-medium"
                />
              </div>

              {/* Owner Search */}
              <div>
                <label className="font-bold text-slate-700 block mb-1 text-[11px]">Owner / Entity</label>
                <input
                  type="text"
                  value={ownerSearch}
                  onChange={(e) => setOwnerSearch(e.target.value)}
                  placeholder="Owner / Trust name"
                  className="w-full bg-white text-slate-800 text-xs p-2 rounded-lg border border-green-300 font-medium"
                />
              </div>
            </div>
          </div>
        )}

        {/* WAREHOUSE SPECIFIC ADVANCED SEARCH FILTER PANEL */}
        {(selectedTypeFilter === 'Warehouse' || showAdvancedFilters) && (
          <div className="p-4 rounded-xl bg-amber-50/80 border border-amber-200 space-y-3 animate-in fade-in duration-200 text-xs">
            <div className="flex items-center justify-between border-b border-amber-200/80 pb-2">
              <div className="flex items-center gap-2">
                <Warehouse className="w-4 h-4 text-amber-700" />
                <h4 className="font-bold text-amber-900 text-xs">Warehouse Industrial Search Filters</h4>
              </div>
              <button
                type="button"
                onClick={() => {
                  setWarehouseGradeFilter('All');
                  setMinWarehouseArea('');
                  setMaxWarehouseRent('');
                  setMinClearHeight('');
                  setMinDockDoors('');
                  setMinPowerKVA('');
                  setMinFloorLoadCapacity('');
                  setFm2FlooringFilter('All');
                  setFireNocFilter('All');
                  setMinOfficeArea('');
                  setLabourQuartersFilter('All');
                  setMinTruckParking('');
                  setWarehouseStatusFilter('All');
                  setWarehouseLocationSearch('');
                }}
                className="text-[11px] font-bold text-amber-800 hover:underline"
              >
                Reset Warehouse Filters
              </button>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 lg:grid-cols-5 gap-3">
              {/* Grade */}
              <div>
                <label className="font-bold text-slate-700 block mb-1 text-[11px]">Warehouse Grade</label>
                <select
                  value={warehouseGradeFilter}
                  onChange={(e) => setWarehouseGradeFilter(e.target.value)}
                  className="w-full bg-white text-slate-800 text-xs p-2 rounded-lg border border-amber-300 font-bold text-amber-900"
                >
                  <option value="All">All Grades</option>
                  <option value="Grade A">Grade A Warehouse</option>
                  <option value="Grade B">Grade B Warehouse</option>
                  <option value="Grade C">Grade C Warehouse</option>
                </select>
              </div>

              {/* Area */}
              <div>
                <label className="font-bold text-slate-700 block mb-1 text-[11px]">Min Area (Sq.ft)</label>
                <input
                  type="number"
                  value={minWarehouseArea}
                  onChange={(e) => setMinWarehouseArea(e.target.value ? Number(e.target.value) : '')}
                  placeholder="e.g. 50000"
                  className="w-full bg-white text-slate-800 text-xs p-2 rounded-lg border border-amber-300 font-medium"
                />
              </div>

              {/* Rent */}
              <div>
                <label className="font-bold text-slate-700 block mb-1 text-[11px]">Max Rent (₹/Sq.ft)</label>
                <input
                  type="number"
                  value={maxWarehouseRent}
                  onChange={(e) => setMaxWarehouseRent(e.target.value ? Number(e.target.value) : '')}
                  placeholder="e.g. 30"
                  className="w-full bg-white text-slate-800 text-xs p-2 rounded-lg border border-amber-300 font-medium"
                />
              </div>

              {/* Clear Height */}
              <div>
                <label className="font-bold text-slate-700 block mb-1 text-[11px]">Min Clear Height (Ft)</label>
                <input
                  type="number"
                  value={minClearHeight}
                  onChange={(e) => setMinClearHeight(e.target.value ? Number(e.target.value) : '')}
                  placeholder="e.g. 32"
                  className="w-full bg-white text-slate-800 text-xs p-2 rounded-lg border border-amber-300 font-medium"
                />
              </div>

              {/* Dock Doors */}
              <div>
                <label className="font-bold text-slate-700 block mb-1 text-[11px]">Min Dock Doors</label>
                <input
                  type="number"
                  value={minDockDoors}
                  onChange={(e) => setMinDockDoors(e.target.value ? Number(e.target.value) : '')}
                  placeholder="e.g. 8"
                  className="w-full bg-white text-slate-800 text-xs p-2 rounded-lg border border-amber-300 font-medium"
                />
              </div>

              {/* Power */}
              <div>
                <label className="font-bold text-slate-700 block mb-1 text-[11px]">Min Power (KVA)</label>
                <input
                  type="number"
                  value={minPowerKVA}
                  onChange={(e) => setMinPowerKVA(e.target.value ? Number(e.target.value) : '')}
                  placeholder="e.g. 500"
                  className="w-full bg-white text-slate-800 text-xs p-2 rounded-lg border border-amber-300 font-medium"
                />
              </div>

              {/* Floor Load */}
              <div>
                <label className="font-bold text-slate-700 block mb-1 text-[11px]">Min Floor Load (Ton/Sqm)</label>
                <input
                  type="number"
                  value={minFloorLoadCapacity}
                  onChange={(e) => setMinFloorLoadCapacity(e.target.value ? Number(e.target.value) : '')}
                  placeholder="e.g. 6"
                  className="w-full bg-white text-slate-800 text-xs p-2 rounded-lg border border-amber-300 font-medium"
                />
              </div>

              {/* FM2 Flooring */}
              <div>
                <label className="font-bold text-slate-700 block mb-1 text-[11px]">FM2 Flooring</label>
                <select
                  value={fm2FlooringFilter}
                  onChange={(e) => setFm2FlooringFilter(e.target.value)}
                  className="w-full bg-white text-slate-800 text-xs p-2 rounded-lg border border-amber-300 font-medium"
                >
                  <option value="All">All Types</option>
                  <option value="Yes">FM2 Flooring Only</option>
                  <option value="No">Standard / None</option>
                </select>
              </div>

              {/* Fire NOC */}
              <div>
                <label className="font-bold text-slate-700 block mb-1 text-[11px]">Fire NOC Status</label>
                <select
                  value={fireNocFilter}
                  onChange={(e) => setFireNocFilter(e.target.value)}
                  className="w-full bg-white text-slate-800 text-xs p-2 rounded-lg border border-amber-300 font-medium"
                >
                  <option value="All">All Statuses</option>
                  <option value="Approved">Fire NOC Approved</option>
                  <option value="Pending">Pending / None</option>
                </select>
              </div>

              {/* Office Area */}
              <div>
                <label className="font-bold text-slate-700 block mb-1 text-[11px]">Min Office Area (Sq.ft)</label>
                <input
                  type="number"
                  value={minOfficeArea}
                  onChange={(e) => setMinOfficeArea(e.target.value ? Number(e.target.value) : '')}
                  placeholder="e.g. 1000"
                  className="w-full bg-white text-slate-800 text-xs p-2 rounded-lg border border-amber-300 font-medium"
                />
              </div>

              {/* Labour Quarters */}
              <div>
                <label className="font-bold text-slate-700 block mb-1 text-[11px]">Labour Quarters</label>
                <select
                  value={labourQuartersFilter}
                  onChange={(e) => setLabourQuartersFilter(e.target.value)}
                  className="w-full bg-white text-slate-800 text-xs p-2 rounded-lg border border-amber-300 font-medium"
                >
                  <option value="All">All</option>
                  <option value="Yes">Labour Quarters Onsite</option>
                  <option value="No">Not Available</option>
                </select>
              </div>

              {/* Truck Parking */}
              <div>
                <label className="font-bold text-slate-700 block mb-1 text-[11px]">Min Truck Parking Slots</label>
                <input
                  type="number"
                  value={minTruckParking}
                  onChange={(e) => setMinTruckParking(e.target.value ? Number(e.target.value) : '')}
                  placeholder="e.g. 10"
                  className="w-full bg-white text-slate-800 text-xs p-2 rounded-lg border border-amber-300 font-medium"
                />
              </div>

              {/* Availability / Status */}
              <div>
                <label className="font-bold text-slate-700 block mb-1 text-[11px]">Availability Status</label>
                <select
                  value={warehouseStatusFilter}
                  onChange={(e) => setWarehouseStatusFilter(e.target.value)}
                  className="w-full bg-white text-slate-800 text-xs p-2 rounded-lg border border-amber-300 font-medium"
                >
                  <option value="All">All Availability</option>
                  <option value="Ready to Occupy">Ready to Occupy</option>
                  <option value="Under Construction">Under Construction</option>
                  <option value="Built to Suit">Built to Suit (BTS)</option>
                  <option value="Pre-Leased">Pre-Leased</option>
                </select>
              </div>

              {/* Location */}
              <div>
                <label className="font-bold text-slate-700 block mb-1 text-[11px]">Location / Industrial Park</label>
                <input
                  type="text"
                  value={warehouseLocationSearch}
                  onChange={(e) => setWarehouseLocationSearch(e.target.value)}
                  placeholder="e.g. Shamshabad, Bhiwandi"
                  className="w-full bg-white text-slate-800 text-xs p-2 rounded-lg border border-amber-300 font-medium"
                />
              </div>
            </div>
          </div>
        )}

      </div>

      {/* Main Content Area: Grid / Table / Empty */}
      {filteredProperties.length === 0 ? (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
          <div className="w-14 h-14 rounded-full bg-slate-100 text-slate-400 flex items-center justify-center mx-auto">
            <Building2 className="w-7 h-7" />
          </div>
          <h3 className="text-base font-bold text-slate-800">
            {searchQuery || selectedTypeFilter !== 'All' || purposeFilter !== 'All' || statusFilter !== 'All'
              ? 'No properties found matching your filter'
              : 'No Property Listings in Inventory Yet'}
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
            {searchQuery || selectedTypeFilter !== 'All' || purposeFilter !== 'All' || statusFilter !== 'All'
              ? 'Try resetting your search query or setting type and status filters to "All".'
              : 'Get started by adding your first commercial, warehouse, retail, or land property using the ERP Property Wizard.'}
          </p>
          <div className="pt-2 flex flex-wrap items-center justify-center gap-3">
            <button
              onClick={() => {
                setImportModalInitialTab('upload');
                setIsBulkImportModalOpen(true);
              }}
              className="px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs inline-flex items-center gap-2 shadow-lg shadow-emerald-600/20 transition active:scale-95 border border-emerald-500"
              id="empty-upload-sheet-btn"
            >
              <FileSpreadsheet className="w-4 h-4 text-emerald-100" />
              Upload Google Sheet / Excel Inventory
            </button>
            <button
              onClick={onOpenAddModal}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs inline-flex items-center gap-2 shadow-lg shadow-blue-600/20 transition active:scale-95"
              id="empty-add-property-btn"
            >
              <Plus className="w-4 h-4" /> Add First Property Listing
            </button>
          </div>
        </div>
      ) : viewMode === 'grid' ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredProperties.map((prop) => (
            <div
              key={prop.id}
              onClick={() => onSelectProperty(prop)}
              className="bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-xl hover:border-blue-300 transition duration-300 cursor-pointer overflow-hidden flex flex-col justify-between group"
            >
              <div>
                <div className="relative h-48 overflow-hidden bg-slate-900">
                  <img 
                    src={prop.images[0]} 
                    alt={prop.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-500"
                  />
                  
                  {/* Top Badges */}
                  <div className="absolute top-3 left-3 flex flex-wrap gap-1.5 max-w-[80%]">
                    <span className="px-2.5 py-1 rounded-lg bg-slate-900/90 backdrop-blur-md text-white text-[11px] font-bold shadow-md">
                      {prop.type === 'Land' && prop.landDetails?.landType ? prop.landDetails.landType : prop.type}
                    </span>
                    <span className="px-2.5 py-1 rounded-lg bg-blue-600 text-white text-[11px] font-bold shadow-md">
                      {prop.purpose}
                    </span>
                    {(prop.landDetails?.isFeatured || prop.landDetails?.highlights?.includes('Featured')) && (
                      <span className="px-2 py-1 rounded-lg bg-amber-500 text-slate-950 text-[10px] font-extrabold shadow-md flex items-center gap-1">
                        ★ Featured
                      </span>
                    )}
                  </div>

                  <div className="absolute top-3 right-3">
                    <span className={`px-2.5 py-1 rounded-lg text-[10px] font-bold shadow-md ${
                      prop.status === 'Available' ? 'bg-emerald-500 text-white' :
                      prop.status === 'Negotiation' ? 'bg-amber-500 text-white' :
                      prop.status === 'Reserved' ? 'bg-purple-500 text-white' :
                      prop.status === 'Sold' || prop.status === 'Sold Out' ? 'bg-rose-600 text-white' :
                      prop.status === 'Leased' || prop.status === 'Leased Out' ? 'bg-blue-600 text-white' :
                      'bg-slate-700 text-white'
                    }`}>
                      {prop.status}
                    </span>
                  </div>

                  {/* Code & Price Banner */}
                  <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between">
                    <span className="px-2 py-0.5 rounded bg-black/60 text-slate-200 text-[10px] font-mono">
                      {prop.code}
                    </span>
                    <div className="text-right">
                      <span className="px-3 py-1 rounded-xl bg-slate-900/95 text-amber-400 font-extrabold text-sm shadow-lg block">
                        {formatPrice(prop.price, prop.priceUnit)}
                      </span>
                      {prop.landDetails?.pricePerAcre && (
                        <span className="text-[9px] font-bold text-amber-200 bg-black/70 px-1.5 py-0.5 rounded mt-0.5 inline-block">
                          ₹{(prop.landDetails.pricePerAcre / 100000).toFixed(1)} Lakh / Acre
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="p-4 space-y-2">
                  <h3 className="font-bold text-sm text-slate-900 line-clamp-1 group-hover:text-blue-600 transition">
                    {prop.title}
                  </h3>

                  <p className="text-xs text-slate-500 flex items-center gap-1">
                    <MapPin className="w-3.5 h-3.5 text-slate-400 shrink-0" />
                    {prop.landDetails?.surveyNumber ? `Survey ${prop.landDetails.surveyNumber}, ` : ''}{prop.address}, {prop.city}
                  </p>

                  <div className="grid grid-cols-2 gap-2 text-[11px] bg-slate-50 p-2.5 rounded-xl border border-slate-100 text-slate-600 mt-2">
                    <div>
                      <span className="text-slate-400 font-medium block text-[10px]">
                        {prop.type === 'Land' ? 'Land Extent / Area' : prop.type === 'Commercial' ? 'Super Built Up Offered' : 'Carpet Area'}
                      </span>
                      <span className="font-bold text-slate-800">
                        {prop.type === 'Land' && prop.landDetails?.totalArea 
                          ? `${prop.landDetails.totalArea} ${prop.landDetails.areaUnit || 'Acres'}`
                          : `${((prop.type === 'Commercial' 
                            ? (prop.superBuiltUpOfferedBuildingSqFt || prop.commercialDetails?.superBuiltUpOfferedBuildingSqFt || prop.superBuiltUpAreaSqFt || prop.carpetAreaSqFt)
                            : prop.carpetAreaSqFt) || 0).toLocaleString()} sqft`}
                      </span>
                    </div>
                    <div>
                      <span className="text-slate-400 font-medium block text-[10px]">{prop.type === 'Land' ? 'Facing & Road' : 'Developer'}</span>
                      <span className="font-bold text-slate-800 truncate block">
                        {prop.type === 'Land' && prop.landDetails 
                          ? `${prop.landDetails.facing || 'East'} | ${prop.landDetails.roadWidthFt || 60}ft Rd` 
                          : prop.developer}
                      </span>
                    </div>
                  </div>

                  {/* Grade / Spec Pill */}
                  {prop.commercialDetails && (
                    <div className="text-[10px] text-blue-700 bg-blue-50 px-2.5 py-1 rounded-lg font-bold flex items-center justify-between">
                      <span>{prop.commercialDetails.officeGrade}</span>
                      <span>Floor {prop.commercialDetails.floor} of {prop.commercialDetails.totalFloors}</span>
                    </div>
                  )}
                  {prop.warehouseDetails && (
                    <div className="text-[10px] text-amber-800 bg-amber-50 px-2.5 py-1 rounded-lg font-bold flex items-center justify-between">
                      <span>Height: {prop.warehouseDetails.clearHeightFt} ft</span>
                      <span>FM2 Flooring: {prop.warehouseDetails.fm2Flooring ? 'Yes' : 'No'}</span>
                    </div>
                  )}
                  {prop.retailDetails && (
                    <div className="text-[10px] text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg font-bold flex items-center justify-between">
                      <span>Mall: {prop.retailDetails.mallOrComplexName}</span>
                      <span>Frontage: {prop.retailDetails.frontageFt} ft</span>
                    </div>
                  )}
                  {prop.landDetails && (
                    <div className="text-[10px] text-green-900 bg-green-50/90 border border-green-200/80 px-2.5 py-1.5 rounded-lg font-bold space-y-1">
                      <div className="flex items-center justify-between text-green-800">
                        <span>Survey: {prop.landDetails.surveyNumber}</span>
                        <span>{prop.landDetails.zone || 'Commercial Zone'}</span>
                      </div>
                      <div className="flex flex-wrap gap-1 text-[9px]">
                        {prop.landDetails.hmdaApproval && <span className="bg-emerald-100 text-emerald-800 px-1.5 py-0.5 rounded font-extrabold">HMDA</span>}
                        {prop.landDetails.dtcpApproval && <span className="bg-teal-100 text-teal-800 px-1.5 py-0.5 rounded font-extrabold">DTCP</span>}
                        {prop.landDetails.titleClear && <span className="bg-green-100 text-green-800 px-1.5 py-0.5 rounded font-extrabold">Clear Title</span>}
                        {prop.landDetails.cornerPlot && <span className="bg-amber-100 text-amber-900 px-1.5 py-0.5 rounded font-extrabold">Corner Plot</span>}
                      </div>
                    </div>
                  )}
                </div>
              </div>

              <div className="p-4 pt-2 border-t border-slate-100 mt-2 flex items-center justify-between text-xs gap-2">
                <div className="flex items-center gap-1.5">
                  {onEditProperty && (
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        onEditProperty(prop);
                      }}
                      className="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-500 hover:text-white text-amber-800 font-bold text-xs flex items-center gap-1 transition shadow-sm border border-amber-200/80"
                    >
                      <Pencil className="w-3 h-3" /> Edit
                    </button>
                  )}
                  {onDeleteProperty && (
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        setPropertyToDelete(prop);
                      }}
                      className="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-600 hover:text-white text-rose-700 font-bold text-xs flex items-center gap-1 transition shadow-sm border border-rose-200/80"
                      title="Delete Property"
                    >
                      <Trash2 className="w-3 h-3" /> Delete
                    </button>
                  )}
                </div>
                <div className="flex items-center gap-1 text-blue-600 font-semibold group-hover:underline ml-auto">
                  <span>View Specs</span>
                  <ChevronRight className="w-4 h-4" />
                </div>
              </div>
            </div>
          ))}
        </div>
      ) : (
        /* Table Mode */
        <div className="bg-white rounded-2xl border border-slate-200/80 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="bg-slate-50 border-b border-slate-200 text-[11px] font-bold text-slate-500 uppercase tracking-wider">
                  <th className="p-3.5 pl-5">Property Code & Title</th>
                  <th className="p-3.5">Type & Purpose</th>
                  <th className="p-3.5">Location</th>
                  <th className="p-3.5">Area (Offered / Carpet)</th>
                  <th className="p-3.5">Rate / Price</th>
                  <th className="p-3.5">Status</th>
                  <th className="p-3.5 text-right pr-5">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-xs font-medium text-slate-700">
                {filteredProperties.map((prop) => (
                  <tr 
                    key={prop.id}
                    onClick={() => onSelectProperty(prop)}
                    className="hover:bg-blue-50/50 transition cursor-pointer"
                  >
                    <td className="p-3.5 pl-5">
                      <div className="font-mono text-[10px] text-slate-400 font-bold">{prop.code}</div>
                      <div className="font-bold text-slate-900 line-clamp-1">{prop.title}</div>
                      <div className="text-[10px] text-slate-500">By {prop.developer}</div>
                    </td>
                    <td className="p-3.5">
                      <div className="font-semibold text-slate-800">
                        {prop.type === 'Land' && prop.landDetails?.landType ? prop.landDetails.landType : prop.type}
                      </div>
                      <div className="text-[10px] text-blue-600 font-bold">{prop.purpose}</div>
                    </td>
                    <td className="p-3.5">
                      <div className="text-slate-800 font-medium">{prop.city}</div>
                      <div className="text-[10px] text-slate-400">
                        {prop.landDetails?.surveyNumber ? `Survey ${prop.landDetails.surveyNumber}` : prop.state}
                      </div>
                    </td>
                    <td className="p-3.5 font-bold text-slate-900">
                      {prop.type === 'Land' && prop.landDetails?.totalArea 
                        ? `${prop.landDetails.totalArea} ${prop.landDetails.areaUnit || 'Acres'}`
                        : `${((prop.type === 'Commercial'
                          ? (prop.superBuiltUpOfferedBuildingSqFt || prop.commercialDetails?.superBuiltUpOfferedBuildingSqFt || prop.superBuiltUpAreaSqFt || prop.carpetAreaSqFt)
                          : prop.carpetAreaSqFt) || 0).toLocaleString()} sqft`}
                    </td>
                    <td className="p-3.5 font-extrabold text-blue-700">
                      {formatPrice(prop.price, prop.priceUnit)}
                    </td>
                    <td className="p-3.5">
                      <span className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${
                        prop.status === 'Available' ? 'bg-emerald-100 text-emerald-800' :
                        prop.status === 'Negotiation' ? 'bg-amber-100 text-amber-800' :
                        prop.status === 'Reserved' ? 'bg-purple-100 text-purple-800' :
                        prop.status === 'Sold' || prop.status === 'Sold Out' ? 'bg-rose-100 text-rose-800' :
                        prop.status === 'Leased' || prop.status === 'Leased Out' ? 'bg-blue-100 text-blue-800' :
                        'bg-slate-100 text-slate-700'
                      }`}>
                        {prop.status}
                      </span>
                    </td>
                    <td className="p-3.5 text-right pr-5">
                      <div className="flex items-center justify-end gap-1.5">
                        {onEditProperty && (
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              onEditProperty(prop);
                            }}
                            className="px-2.5 py-1 rounded-lg bg-amber-50 hover:bg-amber-500 hover:text-white text-amber-800 font-bold text-xs transition flex items-center gap-1 border border-amber-200/80"
                          >
                            <Pencil className="w-3 h-3" /> Edit
                          </button>
                        )}
                        {onDeleteProperty && (
                          <button 
                            onClick={(e) => {
                              e.stopPropagation();
                              setPropertyToDelete(prop);
                            }}
                            className="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-600 hover:text-white text-rose-700 font-bold text-xs transition flex items-center gap-1 border border-rose-200/80"
                            title="Delete Property"
                          >
                            <Trash2 className="w-3 h-3" />
                          </button>
                        )}
                        <button className="px-3 py-1 rounded-lg bg-blue-50 hover:bg-blue-600 hover:text-white text-blue-600 font-bold text-xs transition">
                          View Specs
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Comparison Modal Component */}
      <PropertyComparisonModal
        isOpen={isCompareModalOpen}
        onClose={() => setIsCompareModalOpen(false)}
        selectedProperties={selectedPropertiesForCompare}
        currency={currency}
      />

      {/* Direct Bulk Import Preview Modal */}
      <BulkImportPreviewModal
        isOpen={isBulkImportPreviewOpen}
        onClose={() => {
          setIsBulkImportPreviewOpen(false);
          setDirectParsedOptions([]);
        }}
        onConfirmImport={handleConfirmDirectImport}
        parsedOptions={directParsedOptions}
        currency={currency}
        sourceType="upload"
      />

      {/* Bulk Property Import Modal */}
      <BulkPropertyImportModal
        isOpen={isBulkImportModalOpen}
        onClose={() => setIsBulkImportModalOpen(false)}
        currency={currency}
        initialTab={importModalInitialTab}
        onImportProperties={(newProps) => {
          if (onBulkImportProperties) {
            onBulkImportProperties(newProps);
          }
          setBulkImportSuccessMsg(`Successfully imported ${newProps.length} properties to master inventory.`);
          setTimeout(() => setBulkImportSuccessMsg(null), 6000);
        }}
      />

      {/* Delete Confirmation Modal */}
      {propertyToDelete && (
        <div className="fixed inset-0 z-50 bg-slate-950/70 backdrop-blur-sm flex items-center justify-center p-4 animate-in fade-in duration-200">
          <div className="bg-white max-w-md w-full rounded-2xl shadow-2xl border border-slate-200 p-6 space-y-4">
            <div className="w-12 h-12 rounded-full bg-rose-100 text-rose-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="w-6 h-6" />
            </div>
            
            <div className="text-center space-y-2">
              <h3 className="text-lg font-bold text-slate-900">Delete Property Listing?</h3>
              <p className="text-xs text-slate-600 leading-relaxed">
                Are you sure you want to permanently delete property listing <strong className="text-slate-900">{propertyToDelete.code}</strong> — <span className="font-semibold text-slate-800">{propertyToDelete.title}</span>?
              </p>
              <div className="p-3 bg-amber-50 rounded-xl text-amber-800 text-[11px] text-left border border-amber-200/80">
                ⚠️ This will remove the listing from active ERP inventory, matching client proposals, and deal pipelines.
              </div>
            </div>

            <div className="flex items-center gap-3 pt-2">
              <button
                onClick={() => setPropertyToDelete(null)}
                className="flex-1 py-2.5 rounded-xl border border-slate-200 text-slate-700 font-bold text-xs hover:bg-slate-50 transition"
              >
                Cancel
              </button>
              <button
                onClick={() => {
                  if (onDeleteProperty && propertyToDelete) {
                    onDeleteProperty(propertyToDelete.id);
                  }
                  setPropertyToDelete(null);
                }}
                className="flex-1 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs flex items-center justify-center gap-1.5 shadow-lg shadow-rose-600/30 transition"
              >
                <Trash2 className="w-4 h-4" /> Delete Property
              </button>
            </div>
          </div>
        </div>
      )}

    </div>
  );
};
