import React, { useState, useRef } from 'react';
import { 
  X, 
  UploadCloud, 
  FileSpreadsheet, 
  CheckCircle2, 
  AlertCircle, 
  Sparkles, 
  Download, 
  Trash2, 
  RefreshCw, 
  Layers, 
  Check, 
  ArrowRight, 
  HelpCircle,
  ClipboardPaste,
  Building2,
  Warehouse,
  Store,
  Home,
  LandPlot,
  Filter,
  Link,
  Globe,
  ExternalLink,
  Edit3,
  Sliders,
  PlusCircle,
  ChevronRight,
  Info,
  Eye
} from 'lucide-react';
import { BaseProperty, PropertyType, PropertyPurpose, PropertyStatus } from '../../types';
import { 
  ParsedSheetOption, 
  processRowsIntoOptions, 
  convertOptionsToBaseProperties, 
  convertGoogleSheetUrlToExportUrl,
  parseExcelFile,
  HYDERABAD_CRE_COMPARISON_MATRIX_TSV
} from '../../utils/sheetParser';
import { PreviewImportModal } from './PreviewImportModal';

interface BulkPropertyImportModalProps {
  isOpen: boolean;
  onClose: () => void;
  onImportProperties: (properties: BaseProperty[]) => void;
  currency: string;
  currentUser?: string;
  initialTab?: 'upload' | 'paste' | 'google-sheets';
}

// Sample multi-option datasets representing Excel / Google Sheets rows
const SAMPLE_MIXED_INVENTORY_TSV = `Option\tTitle\tType\tPurpose\tRatePerSqFt\tCarpetArea\tBuiltUpArea\tCity\tAddress\tDeveloper\tOwnerName\tOwnerPhone\tPossession\tDescription
Option 1\tCyber One Tech Park - Tower B 4th Floor\tCommercial\tLease\t115\t28000\t35000\tHyderabad\tHITEC City, Phase 2\tCyber Infrastructure LLP\tVikram Rao\t+91 98450 11223\tImmediate\tGrade-A IT/ITES warm shell commercial floor plate with 100% DG backup.
Option 2\tGalleria High Street Retail Mall Unit 102\tRetail\tLease\t250\t4500\t5800\tHyderabad\tRoad No. 36, Jubilee Hills\tGalleria Retail Ventures\tSunil Jain\t+91 98220 33441\tImmediate\tGround floor high-street retail showroom with 45ft road frontage and high customer footfall.
Option 3\tBanjara Central Retail Boutique Space\tRetail\tLease\t210\t3200\t4100\tHyderabad\tBanjara Hills Main Road\tPrime Developers\tPriya Agarwal\t+91 98490 66778\tImmediate\tPrime corner retail boutique store with dedicated customer parking and glass display frontage.
Option 4\tApex Mega Logistics Park - Shed 1\tWarehouse\tLease\t32\t65000\t72000\tHyderabad\tShamshabad Cargo Cluster\tApex Logistics Infra\tAnand Kulkarni\t+91 98800 44556\tImmediate\tPEB Grade-A logistics warehouse with 12m clear height and hydraulic dock levelers.
Option 5\tAerospace Growth Industrial Plant\tIndustrial\tLease\t38\t45000\t52000\tHyderabad\tAdibatla Industrial Park\tTelangana Industrial Infra\tRajesh Sharma\t+91 99120 44332\tImmediate\tHeavy industrial manufacturing plant with 250 kVA power sanction and overhead crane provision.
Option 6\tJubilee Hills Luxury Enclave Sky Penthouse\tResidential\tSale\t14000\t3800\t4800\tHyderabad\tJubilee Hills Checkpost\tPrestige Group\tKavita Verma\t+91 97000 88991\tImmediate\tUltra-luxury 4 BHK apartment with panoramic skyline views and private elevator lobby.
Option 7\tNorth Corridor Commercial Land Plot\tLand\tSale\t8500\t43560\t43560\tHyderabad\tMedchal Highway, ORR Exit 6\tNorth Corridor Lands\tVenkat Reddy\t+91 98450 99881\tImmediate\t1-Acre HMDA approved commercial plot on 100ft road ideal for IT park or auto showroom.`;
const SAMPLE_COMMERCIAL_OPTIONS_TSV = `Option\tTitle\tType\tPurpose\tRatePerSqFt\tCarpetArea\tBuiltUpArea\tCity\tAddress\tDeveloper\tOwnerName\tOwnerPhone\tPossession\tDescription
Option 1\tCyber One Tech Park - Tower B 4th Floor\tCommercial\tLease\t115\t28000\t35000\tHyderabad\tHITEC City, Phase 2\tCyber Infrastructure LLP\tVikram Rao\t+91 98450 11223\tImmediate\tGrade-A IT/ITES warm shell floor plate with 100% DG backup, central air conditioning, and 95 dedicated parking slots.
Option 2\tMindspace Nexus Hub - 8th Floor Wing A\tCommercial\tLease\t125\t32000\t40000\tHyderabad\tMadhapur IT Corridor\tMindspace Realty\tPooja Sharma\t+91 98200 44556\t30 Days\tPremium furnished plug-and-play space with 320 workstations, 6 meeting rooms, board room, and cafeteria.
Option 3\tFinancial District Sovereign Tower\tCommercial\tLease\t95\t45000\t58000\tHyderabad\tNanakramguda Financial District\tSovereign Group\tKarthik Reddy\t+91 99120 77889\tImmediate\tLarge single floor plate ideal for multinational GCC headquarters with LEED Platinum certification.
Option 4\tBanjara Signature Executive Suites\tCommercial\tLease\t140\t15000\t19500\tHyderabad\tRoad No. 2, Banjara Hills\tSignature Builders\tMeera Nair\t+91 98490 22334\tImmediate\tBoutique corporate headquarters building with private terrace garden, dedicated lift, and high-security access.`;

const SAMPLE_WAREHOUSE_OPTIONS_TSV = `Option\tTitle\tType\tPurpose\tRatePerSqFt\tCarpetArea\tBuiltUpArea\tCity\tAddress\tDeveloper\tOwnerName\tOwnerPhone\tPossession\tDescription
Option 1\tApex Mega Logistics Park - Shed 1\tWarehouse\tLease\t32\t65000\t72000\tHyderabad\tShamshabad Cargo Cluster\tApex Logistics Infra\tAnand Kulkarni\t+91 98800 44556\tImmediate\tPEB Grade-A logistics warehouse with 12m clear height, 10 hydraulic dock levelers, FM2 flooring, and NFPA fire safety.
Option 2\tNational Freight Corridor Hub - Unit B\tWarehouse\tLease\t28\t95000\t105000\tHyderabad\tOuter Ring Road Exit 9, Medchal\tNational Logistics\tDeepak Patel\t+91 98450 66778\tImmediate\tHigh-capacity e-commerce fulfillment center with 14 dock doors, 150 kVA power sanction, and separate truck staging yard.
Option 3\tAirport Parkway Modern Cold Chain & Distribution\tWarehouse\tLease\t45\t40000\t45000\tHyderabad\tMamidipally Airport Road\tParkway Infra\tSuresh Reddy\t+91 99120 33445\t45 Days\tTemperature-controlled grade-A facility with insulated roof, PUF panels, and heavy vehicle turning radius.`;

const SAMPLE_OPTIONS_SPLIT_TSV = `Title\tOptions\tType\tPurpose\tRatePerSqFt\tCarpetArea\tBuiltUpArea\tCity\tAddress\tDeveloper\tOwnerName\tOwnerPhone\tDescription
Cyber One Tech Park\tTower A - 3rd Floor, Tower B - 5th Floor, Executive Penthouse\tCommercial\tLease\t115\t28000\t35000\tHyderabad\tHITEC City Phase 2\tCyber Infrastructure LLP\tVikram Rao\t+91 98450 11223\tGrade-A IT/ITES warm shell floor plate with 100% DG backup and high-speed elevators.
National Logistics Corridor\tShed 1 (Dry Storage), Shed 2 (Cold Chain), Shed 3 (Fulfillment Hub)\tWarehouse\tLease\t32\t60000\t70000\tHyderabad\tOuter Ring Road Exit 9\tNational Logistics\tDeepak Patel\t+91 98450 66778\tHigh-capacity logistics facility with 12m clear height and hydraulic loading docks.`;

export const BulkPropertyImportModal: React.FC<BulkPropertyImportModalProps> = ({
  isOpen,
  onClose,
  onImportProperties,
  currency,
  currentUser = 'Kalyan',
  initialTab = 'upload'
}) => {
  const [activeTab, setActiveTab] = useState<'paste' | 'upload' | 'google-sheets'>(initialTab);
  const [rawText, setRawText] = useState('');
  const [googleSheetUrl, setGoogleSheetUrl] = useState('');
  const [isFetchingSheet, setIsFetchingSheet] = useState(false);
  const [sheetFetchError, setSheetFetchError] = useState<string | null>(null);
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [isDraggingOver, setIsDraggingOver] = useState(false);

  const [parsedOptions, setParsedOptions] = useState<ParsedSheetOption[]>([]);
  const [step, setStep] = useState<'input' | 'preview'>('input');
  const [isProcessing, setIsProcessing] = useState(false);
  const [filterIssueOnly, setFilterIssueOnly] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [viewMode, setViewMode] = useState<'cards' | 'table'>('cards');
  const [editingOptionId, setEditingOptionId] = useState<string | null>(null);
  const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);

  const fileInputRef = useRef<HTMLInputElement>(null);

  // Helper for formatting INR currency
  const formatMoney = (val: number) => {
    if (!val) return '₹0';
    if (val >= 10000000) return `₹${(val / 10000000).toFixed(2)} Cr`;
    if (val >= 100000) return `₹${(val / 100000).toFixed(2)} Lakh`;
    return `₹${val.toLocaleString('en-IN')}`;
  };

  // Convert raw delimited text or grid into parsed options
  const parseRawTextToOptions = (textToParse: string) => {
    setUploadError(null);
    if (!textToParse.trim()) {
      setUploadError('Please paste spreadsheet data, upload a file, or provide a Google Sheets URL.');
      return;
    }

    setIsProcessing(true);
    try {
      // Split lines and cells
      const lines = textToParse.split(/\r\n|\n|\r/).filter(l => l.trim().length > 0);
      if (lines.length === 0) {
        setUploadError('No valid content found to parse.');
        setIsProcessing(false);
        return;
      }

      // Check separator
      const firstLine = lines[0];
      let sep = '\t';
      if (firstLine.includes('\t')) sep = '\t';
      else if (firstLine.includes(',') && (firstLine.match(/,/g) || []).length > (firstLine.match(/\t/g) || []).length) sep = ',';
      else if (firstLine.includes(';')) sep = ';';

      const grid: string[][] = lines.map(line => {
        // Handle quotes for CSV
        if (sep === ',') {
          const cells: string[] = [];
          let current = '';
          let inQuotes = false;
          for (let i = 0; i < line.length; i++) {
            const char = line[i];
            if (char === '"' || char === "'") {
              if (inQuotes && line[i + 1] === char) {
                current += char;
                i++;
              } else {
                inQuotes = !inQuotes;
              }
            } else if (char === ',' && !inQuotes) {
              cells.push(current.trim());
              current = '';
            } else {
              current += char;
            }
          }
          cells.push(current.trim());
          return cells;
        }
        return line.split(sep).map(c => c.trim().replace(/^["']|["']$/g, ''));
      });

      const options = processRowsIntoOptions(grid, currency, currentUser);
      if (options.length === 0) {
        setUploadError('Could not detect any valid property options in the spreadsheet data. Please check the columns.');
        setIsProcessing(false);
        return;
      }

      setParsedOptions(options);
      setStep('preview');
    } catch (err: any) {
      setUploadError(`Error parsing data: ${err?.message || 'Invalid format'}`);
    } finally {
      setIsProcessing(false);
    }
  };

  // Google Sheets Direct Fetch
  const handleFetchGoogleSheets = async () => {
    if (!googleSheetUrl.trim()) {
      setSheetFetchError('Please enter a valid Google Sheets URL.');
      return;
    }

    setSheetFetchError(null);
    setIsFetchingSheet(true);

    const sheetInfo = convertGoogleSheetUrlToExportUrl(googleSheetUrl);
    if (!sheetInfo) {
      setSheetFetchError('Invalid Google Sheets URL format. It should look like: https://docs.google.com/spreadsheets/d/SPREADSHEET_ID/edit');
      setIsFetchingSheet(false);
      return;
    }

    try {
      // Try to fetch public Google Sheet CSV export
      const response = await fetch(sheetInfo.exportUrl);
      if (!response.ok) {
        throw new Error(`Google Sheets responded with status ${response.status}. Please make sure the sheet sharing is set to "Anyone with the link can view".`);
      }

      const csvData = await response.text();
      if (!csvData || csvData.trim().length === 0) {
        throw new Error('Retrieved Google Sheet was empty.');
      }

      setRawText(csvData);
      parseRawTextToOptions(csvData);
    } catch (err: any) {
      setSheetFetchError(
        `Could not directly fetch Google Sheet (${err?.message || 'Access restricted'}). Tip: You can also copy all cells from Google Sheets (Ctrl+A -> Ctrl+C) and paste into the "Paste Data" tab!`
      );
    } finally {
      setIsFetchingSheet(false);
    }
  };

  // Process uploaded Excel / CSV file
  const processUploadedFile = (file: File) => {
    setUploadError(null);
    const fileName = file.name.toLowerCase();

    if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls')) {
      const reader = new FileReader();
      reader.onload = (evt) => {
        const buffer = evt.target?.result as ArrayBuffer;
        if (buffer) {
          try {
            const grid = parseExcelFile(buffer);
            if (grid.length === 0) {
              setUploadError('The uploaded Excel workbook contains no data rows.');
              return;
            }
            const options = processRowsIntoOptions(grid, currency, currentUser);
            if (options.length === 0) {
              setUploadError('No valid property records were detected. Please check that your file has column headers.');
              return;
            }
            setParsedOptions(options);
            setStep('preview');
          } catch (err: any) {
            setUploadError(`Failed to parse Excel workbook: ${err?.message || 'Unsupported format'}`);
          }
        }
      };
      reader.readAsArrayBuffer(file);
    } else {
      // CSV, TSV or text file
      const reader = new FileReader();
      reader.onload = (evt) => {
        const text = evt.target?.result as string;
        if (text) {
          setRawText(text);
          parseRawTextToOptions(text);
        }
      };
      reader.readAsText(file);
    }
  };

  // Excel File Upload (.xlsx, .xls, .csv, .tsv)
  const handleExcelFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    processUploadedFile(file);
  };

  // Quick Sample Loaders
  const handleLoadMixedSample = () => {
    setRawText(SAMPLE_MIXED_INVENTORY_TSV);
    parseRawTextToOptions(SAMPLE_MIXED_INVENTORY_TSV);
  };

  const handleLoadCommercialSample = () => {
    setRawText(SAMPLE_COMMERCIAL_OPTIONS_TSV);
    parseRawTextToOptions(SAMPLE_COMMERCIAL_OPTIONS_TSV);
  };

  const handleLoadWarehouseSample = () => {
    setRawText(SAMPLE_WAREHOUSE_OPTIONS_TSV);
    parseRawTextToOptions(SAMPLE_WAREHOUSE_OPTIONS_TSV);
  };

  const handleLoadOptionsSplitSample = () => {
    setRawText(SAMPLE_OPTIONS_SPLIT_TSV);
    parseRawTextToOptions(SAMPLE_OPTIONS_SPLIT_TSV);
  };

  const handleLoadReferenceSample = () => {
    setRawText(HYDERABAD_CRE_COMPARISON_MATRIX_TSV);
    parseRawTextToOptions(HYDERABAD_CRE_COMPARISON_MATRIX_TSV);
  };

  // Download Sample Excel/CSV Template
  const handleDownloadTemplate = () => {
    const csvContent = `Option,Title,Type,Purpose,RatePerSqFt,CarpetArea,BuiltUpArea,City,Address,Developer,OwnerName,OwnerPhone,Possession,Description
Option 1,"Cyber Gateway Tower C 5th Floor","Commercial","Lease",110,25000,32000,"Hyderabad","HITEC City, Phase 2","Cybercorp Realty","Praveen Kumar","+91 98450 11000","Immediate","Grade-A warm shell commercial space with power backup and double-height lobby."
Option 2,"National Logistics Hub Shed 3","Warehouse","Lease",30,60000,68000,"Hyderabad","Outer Ring Road Exit 9","National Warehousing","Anita Rao","+91 98800 22000","Immediate","Grade A PEB warehouse with 12m height and 8 loading docks."
Option 3,"Apex High Street Corner Retail","Retail","Lease",240,4500,5200,"Hyderabad","Banjara Hills Main Rd","Apex Developers","Suresh Reddy","+91 99120 33000","Immediate","Triple-height high-visibility retail anchor with high footfall."
Option 4,"Financial District Grade A Floor","Commercial","Lease",95,40000,50000,"Hyderabad","Gachibowli Financial Dist","Sovereign Infra","Kiran Verma","+91 98490 44000","30 Days","Large corporate floor plate with 100% backup."`;

    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', 'V_Assetraa_Options_Import_Template.csv');
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // Selection toggles
  const handleToggleSelectAll = (checked: boolean) => {
    setParsedOptions(prev => prev.map(o => ({ ...o, selected: checked })));
  };

  const handleToggleSelectOption = (id: string) => {
    setParsedOptions(prev => prev.map(o => o.id === id ? { ...o, selected: !o.selected } : o));
  };

  const handleUpdateOptionField = (id: string, field: keyof ParsedSheetOption, val: any) => {
    setParsedOptions(prev => prev.map(opt => {
      if (opt.id === id) {
        const updated = { ...opt, [field]: val };
        
        // Recalculate financials if area or price changes
        const p = Number(updated.price) || 0;
        const a = Number(updated.builtUpAreaSqFt) || Number(updated.carpetAreaSqFt) || 0;
        
        if (updated.purpose === 'Sale') {
          updated.totalCostComputed = updated.priceUnit === 'sqft' ? p * a : p;
        } else {
          if (updated.priceUnit === 'sqft') {
            updated.monthlyRentComputed = p * a;
          } else if (updated.priceUnit === 'monthly') {
            updated.monthlyRentComputed = p;
          } else {
            updated.monthlyRentComputed = Math.round(p / 12);
          }
          updated.totalCostComputed = updated.monthlyRentComputed * 12;
        }

        return updated;
      }
      return opt;
    }));
  };

  const handleDeleteOption = (id: string) => {
    setParsedOptions(prev => prev.filter(o => o.id !== id));
  };

  // Finalize import and add listings to master inventory
  const handleFinalizeImport = () => {
    const selected = parsedOptions.filter(o => o.selected);
    if (selected.length === 0) {
      setUploadError('Please select at least one option to create listings.');
      return;
    }

    const properties = convertOptionsToBaseProperties(selected, currentUser);
    onImportProperties(properties);
    onClose();
  };

  // Batch assign category to all selected options
  const handleBatchSetCategory = (cat: PropertyType) => {
    setParsedOptions(prev => prev.map(o => o.selected ? { ...o, type: cat } : o));
  };

  const filteredOptions = parsedOptions.filter(opt => {
    if (filterIssueOnly && opt.isValid && opt.warnings.length === 0) return false;
    if (searchTerm) {
      const q = searchTerm.toLowerCase();
      return (
        opt.title.toLowerCase().includes(q) || 
        opt.city.toLowerCase().includes(q) || 
        opt.type.toLowerCase().includes(q) ||
        opt.optionLabel.toLowerCase().includes(q) ||
        opt.developer.toLowerCase().includes(q)
      );
    }
    return true;
  });

  const validCount = parsedOptions.filter(o => o.isValid).length;
  const selectedCount = parsedOptions.filter(o => o.selected).length;

  // Category counts among selected options
  const commercialCount = parsedOptions.filter(o => o.selected && o.type === 'Commercial').length;
  const retailCount = parsedOptions.filter(o => o.selected && o.type === 'Retail').length;
  const warehouseCount = parsedOptions.filter(o => o.selected && o.type === 'Warehouse').length;
  const residentialCount = parsedOptions.filter(o => o.selected && o.type === 'Residential').length;
  const landCount = parsedOptions.filter(o => o.selected && o.type === 'Land').length;
  const industrialCount = parsedOptions.filter(o => o.selected && o.type === 'Industrial').length;

  const getTypeIcon = (type: PropertyType) => {
    switch (type) {
      case 'Warehouse': return <Warehouse className="w-4 h-4 text-blue-600" />;
      case 'Retail': return <Store className="w-4 h-4 text-amber-600" />;
      case 'Residential': return <Home className="w-4 h-4 text-emerald-600" />;
      case 'Land': return <LandPlot className="w-4 h-4 text-rose-600" />;
      default: return <Building2 className="w-4 h-4 text-indigo-600" />;
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto bg-slate-950/75 backdrop-blur-sm flex items-center justify-center p-3 sm:p-6 animate-in fade-in duration-200">
      <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-6xl overflow-hidden flex flex-col max-h-[92vh]">
        
        {/* Modal Header */}
        <div className="px-6 py-5 bg-gradient-to-r from-slate-950 via-slate-900 to-blue-950 text-white flex items-center justify-between border-b border-slate-800 flex-shrink-0">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-2xl bg-blue-500/20 border border-blue-400/30 flex items-center justify-center text-blue-400 shadow-inner">
              <FileSpreadsheet className="w-6 h-6" />
            </div>
            <div>
              <div className="flex items-center gap-2.5">
                <h2 className="text-lg sm:text-xl font-extrabold tracking-tight">
                  Excel &amp; Google Sheets Multi-Option Importer
                </h2>
                <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 text-[10px] font-extrabold border border-emerald-500/30 uppercase tracking-wider">
                  Auto-Fill Enabled
                </span>
              </div>
              <p className="text-xs text-slate-300 mt-0.5">
                Paste spreadsheet rows or connect Google Sheets/Excel: <strong>each option is automatically filled and created as a new real estate listing</strong>.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <button
              onClick={handleDownloadTemplate}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition shadow-sm"
              title="Download Excel / CSV format template"
            >
              <Download className="w-3.5 h-3.5 text-blue-400" />
              Template
            </button>

            <button
              onClick={onClose}
              className="p-2 rounded-xl text-slate-400 hover:text-white hover:bg-slate-800 transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Step Progression Ribbon */}
        <div className="px-6 py-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs flex-shrink-0">
          <div className="flex items-center gap-3 sm:gap-4">
            <button
              onClick={() => setStep('input')}
              className={`flex items-center gap-2 font-bold px-3 py-1 rounded-xl transition ${
                step === 'input' 
                  ? 'bg-blue-100 text-blue-900 border border-blue-300 shadow-sm' 
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <span className="w-5 h-5 rounded-full bg-blue-600 text-white text-[11px] flex items-center justify-center font-bold">1</span>
              Provide Spreadsheet / Options
            </button>

            <ArrowRight className="w-3.5 h-3.5 text-slate-400" />

            <button
              disabled={parsedOptions.length === 0}
              onClick={() => parsedOptions.length > 0 && setStep('preview')}
              className={`flex items-center gap-2 font-bold px-3 py-1 rounded-xl transition ${
                step === 'preview' 
                  ? 'bg-blue-100 text-blue-900 border border-blue-300 shadow-sm' 
                  : parsedOptions.length > 0 ? 'text-slate-600 hover:text-slate-900' : 'text-slate-400 cursor-not-allowed'
              }`}
            >
              <span className={`w-5 h-5 rounded-full text-[11px] flex items-center justify-center font-bold ${
                step === 'preview' ? 'bg-blue-600 text-white' : 'bg-slate-300 text-slate-700'
              }`}>2</span>
              Review Auto-Filled Options ({parsedOptions.length} Listings)
            </button>
          </div>

          <div className="hidden lg:flex items-center gap-2 text-[11px] font-semibold text-slate-500">
            <Sparkles className="w-3.5 h-3.5 text-amber-500" />
            Automatic Rate $\times$ Area calculation &amp; category detection
          </div>
        </div>

        {/* Modal Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          
          {/* STEP 1: INPUT SPREADSHEET / OPTIONS */}
          {step === 'input' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              
              {/* Method Selection Tabs */}
              <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-200 pb-3">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => setActiveTab('upload')}
                    className={`px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-2 transition ${
                      activeTab === 'upload' 
                        ? 'bg-emerald-600 text-white shadow-md shadow-emerald-600/20' 
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    }`}
                  >
                    <UploadCloud className="w-4 h-4" />
                    Upload Google Sheet / Excel (.xlsx / .csv)
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('paste')}
                    className={`px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-2 transition ${
                      activeTab === 'paste' 
                        ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20' 
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    }`}
                  >
                    <ClipboardPaste className="w-4 h-4" />
                    Paste Spreadsheet Cells
                  </button>

                  <button
                    type="button"
                    onClick={() => setActiveTab('google-sheets')}
                    className={`px-4 py-2 rounded-xl font-bold text-xs flex items-center gap-2 transition ${
                      activeTab === 'google-sheets' 
                        ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20' 
                        : 'bg-slate-100 hover:bg-slate-200 text-slate-700'
                    }`}
                  >
                    <Globe className="w-4 h-4" />
                    Google Sheets URL Sync
                  </button>
                </div>

                {/* Sample Options Loaders */}
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-slate-500 hidden sm:inline">Try Demo Datasets:</span>
                  <button
                    type="button"
                    onClick={handleLoadMixedSample}
                    className="px-3.5 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-extrabold flex items-center gap-1.5 transition shadow-sm ring-2 ring-emerald-300"
                    title="Load Mixed Inventory with Commercial, Retail, Warehouse, Residential, and Land properties"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-amber-300" />
                    ✨ Mixed Categories (All Types)
                  </button>
                  <button
                    type="button"
                    onClick={handleLoadReferenceSample}
                    className="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border border-indigo-300 text-xs font-bold flex items-center gap-1.5 transition shadow-xs"
                    title="Load exact Hyderabad CRE Comparative Matrix from Reference"
                  >
                    <Building2 className="w-3.5 h-3.5 text-indigo-600" />
                    CRE Matrix
                  </button>
                  <button
                    type="button"
                    onClick={handleLoadCommercialSample}
                    className="px-3 py-1.5 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-900 border border-amber-300 text-xs font-bold flex items-center gap-1.5 transition shadow-xs"
                  >
                    <Building2 className="w-3.5 h-3.5 text-amber-600" />
                    Commercial
                  </button>
                  <button
                    type="button"
                    onClick={handleLoadWarehouseSample}
                    className="px-3 py-1.5 rounded-xl bg-blue-50 hover:bg-blue-100 text-blue-900 border border-blue-300 text-xs font-bold flex items-center gap-1.5 transition shadow-xs"
                  >
                    <Warehouse className="w-3.5 h-3.5 text-blue-600" />
                    Warehouse
                  </button>
                </div>
              </div>

              {/* TAB 1: PASTE DATA */}
              {activeTab === 'paste' && (
                <div className="space-y-4">
                  {uploadError && (
                    <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-800 flex items-center justify-between">
                      <span>{uploadError}</span>
                      <button onClick={() => setUploadError(null)} className="text-rose-500 font-bold ml-2">✕</button>
                    </div>
                  )}
                  <div className="flex items-center justify-between">
                    <label className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                      <ClipboardPaste className="w-4 h-4 text-blue-600" />
                      Paste Table Cells Directly (Ctrl+V from Excel, Google Sheets, or Numbers)
                    </label>
                    <span className="text-[11px] text-slate-400 font-mono">
                      {rawText ? `${rawText.split('\n').filter(l => l.trim()).length} lines detected` : 'Copy-paste columns here'}
                    </span>
                  </div>

                  <textarea
                    value={rawText}
                    onChange={(e) => setRawText(e.target.value)}
                    placeholder={`Option 1\tCyber One Tech Park\tCommercial\tLease\t115\t28000\t35000\tHyderabad\tHITEC City\tCyber Corp\nOption 2\tMindspace Nexus\tCommercial\tLease\t125\t32000\t40000\tHyderabad\tMadhapur\tMindspace\nOption 3\tFinancial District Tower\tCommercial\tLease\t95\t45000\t58000\tHyderabad\tNanakramguda\tSovereign`}
                    rows={12}
                    className="w-full p-4 rounded-2xl border border-slate-300 bg-slate-950 text-slate-100 font-mono text-xs focus:ring-2 focus:ring-blue-500 focus:outline-none resize-y leading-relaxed shadow-inner placeholder:text-slate-600"
                  />

                  <div className="flex items-center justify-between pt-2">
                    <button
                      type="button"
                      onClick={() => setRawText('')}
                      className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition"
                    >
                      Clear Input
                    </button>

                    <button
                      type="button"
                      disabled={!rawText.trim() || isProcessing}
                      onClick={() => parseRawTextToOptions(rawText)}
                      className="px-6 py-3 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs flex items-center gap-2 shadow-lg shadow-blue-600/30 transition disabled:opacity-50 active:scale-95"
                    >
                      <Sparkles className="w-4 h-4" />
                      Auto-Fill &amp; Detect Options
                    </button>
                  </div>
                </div>
              )}

              {/* TAB 2: GOOGLE SHEETS LINK */}
              {activeTab === 'google-sheets' && (
                <div className="space-y-5 p-6 rounded-3xl bg-emerald-50/60 border border-emerald-200">
                  <div className="flex items-start gap-3">
                    <div className="w-10 h-10 rounded-2xl bg-emerald-600 text-white flex items-center justify-center flex-shrink-0 shadow-md">
                      <Globe className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-emerald-950">
                        Connect Live Google Sheet
                      </h3>
                      <p className="text-xs text-emerald-800 mt-0.5">
                        Paste the shareable URL of your Google Sheet. Ensure sheet access is set to <em>"Anyone with the link can view"</em>.
                      </p>
                    </div>
                  </div>

                  <div className="space-y-2">
                    <label className="text-xs font-bold text-slate-800 block">
                      Google Sheets Share Link
                    </label>
                    <div className="flex gap-2">
                      <input
                        type="url"
                        placeholder="https://docs.google.com/spreadsheets/d/1BxiMVs0XRA5nFMdKvBdBZjgmUUqptlbs74OgvE2upms/edit?usp=sharing"
                        value={googleSheetUrl}
                        onChange={(e) => {
                          setGoogleSheetUrl(e.target.value);
                          setSheetFetchError(null);
                        }}
                        className="flex-1 px-4 py-3 rounded-2xl border border-slate-300 bg-white text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500 font-mono shadow-xs"
                      />
                      <button
                        type="button"
                        disabled={!googleSheetUrl.trim() || isFetchingSheet}
                        onClick={handleFetchGoogleSheets}
                        className="px-6 py-3 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs flex items-center gap-2 shadow-lg shadow-emerald-600/30 transition disabled:opacity-50 active:scale-95"
                      >
                        {isFetchingSheet ? (
                          <>
                            <RefreshCw className="w-4 h-4 animate-spin" />
                            Fetching Sheet...
                          </>
                        ) : (
                          <>
                            <ArrowRight className="w-4 h-4" />
                            Fetch &amp; Auto-Fill Options
                          </>
                        )}
                      </button>
                    </div>

                    {sheetFetchError && (
                      <div className="p-3.5 rounded-2xl bg-rose-50 border border-rose-200 text-rose-800 text-xs flex items-start gap-2 animate-in fade-in">
                        <AlertCircle className="w-4 h-4 text-rose-600 flex-shrink-0 mt-0.5" />
                        <div>{sheetFetchError}</div>
                      </div>
                    )}
                  </div>

                  <div className="p-4 rounded-2xl bg-white/80 border border-emerald-100 text-xs space-y-1.5">
                    <div className="font-bold text-slate-900 flex items-center gap-1.5">
                      <Info className="w-3.5 h-3.5 text-emerald-600" />
                      How Google Sheets Option Auto-fill Works:
                    </div>
                    <ul className="text-slate-600 list-disc list-inside space-y-1 pl-1">
                      <li>Each row in the sheet (or column if options are listed side-by-side) is recognized as a separate property listing.</li>
                      <li>Columns like <code>Rate/Price</code>, <code>Carpet Area</code>, <code>Built-up Area</code>, <code>Location</code>, and <code>Landlord</code> are mapped automatically.</li>
                      <li>Monthly rentals and total purchase budgets are computed on the fly.</li>
                    </ul>
                  </div>
                </div>
              )}

              {/* TAB: FILE UPLOAD (.XLSX / .CSV / GOOGLE SHEET EXPORT) */}
              {activeTab === 'upload' && (
                <div className="space-y-4">
                  {uploadError && (
                    <div className="p-3 bg-rose-50 border border-rose-200 rounded-2xl text-xs text-rose-800 flex items-center justify-between">
                      <span>{uploadError}</span>
                      <button onClick={() => setUploadError(null)} className="text-rose-500 font-bold ml-2">✕</button>
                    </div>
                  )}

                  <div 
                    onClick={() => fileInputRef.current?.click()}
                    onDragOver={(e) => { e.preventDefault(); setIsDraggingOver(true); }}
                    onDragLeave={() => setIsDraggingOver(false)}
                    onDrop={(e) => {
                      e.preventDefault();
                      setIsDraggingOver(false);
                      const droppedFile = e.dataTransfer.files?.[0];
                      if (droppedFile) processUploadedFile(droppedFile);
                    }}
                    className={`p-10 rounded-3xl border-2 border-dashed transition text-center space-y-3 cursor-pointer group ${
                      isDraggingOver
                        ? 'border-emerald-500 bg-emerald-50/70 scale-[1.01]'
                        : 'border-slate-300 hover:border-emerald-500 bg-slate-50 hover:bg-emerald-50/30'
                    }`}
                  >
                    <input
                      type="file"
                      ref={fileInputRef}
                      onChange={handleExcelFileUpload}
                      accept=".xlsx,.xls,.csv,.tsv,.txt"
                      className="hidden"
                      id="excel-bulk-upload-input"
                    />
                    <div className="w-16 h-16 rounded-3xl bg-emerald-100 text-emerald-700 mx-auto flex items-center justify-center group-hover:scale-110 transition shadow-inner">
                      <FileSpreadsheet className="w-8 h-8" />
                    </div>
                    <div>
                      <div className="text-sm font-bold text-slate-900">
                        Drop your Google Sheet / Excel inventory file here (.xlsx, .csv)
                      </div>
                      <p className="text-xs text-slate-500 max-w-lg mx-auto mt-1">
                        In Google Sheets, simply click <strong>File &gt; Download &gt; Microsoft Excel (.xlsx)</strong> or <strong>Comma Separated Values (.csv)</strong> and upload it here.
                      </p>
                    </div>

                    <div className="flex flex-wrap items-center justify-center gap-2 pt-2">
                      <button
                        type="button"
                        className="px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold shadow-md shadow-emerald-600/20 transition"
                      >
                        Browse File from Computer
                      </button>
                      <button
                        type="button"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleLoadMixedSample();
                        }}
                        className="px-4 py-2.5 rounded-2xl bg-white border border-slate-300 hover:bg-slate-100 text-slate-700 text-xs font-bold shadow-sm transition"
                      >
                        Test with Mixed Categories Demo
                      </button>
                    </div>

                    <div className="text-[11px] text-slate-400 font-medium pt-1">
                      Supports: Commercial, Retail, Warehouse, Residential, Land, and Industrial listings
                    </div>
                  </div>
                </div>
              )}

              {/* Auto-Mapping Info Card */}
              <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 text-xs space-y-2">
                <div className="font-bold text-slate-900 flex items-center gap-2">
                  <HelpCircle className="w-4 h-4 text-blue-600" />
                  What columns can you include in your Excel / Google Sheet?
                </div>
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2 text-[11px]">
                  <div className="p-2 rounded-xl bg-white border border-slate-200">
                    <span className="font-bold text-slate-900 block">Option Title / Name</span>
                    <span className="text-slate-500">e.g. Cyber City Tower C</span>
                  </div>
                  <div className="p-2 rounded-xl bg-white border border-slate-200">
                    <span className="font-bold text-slate-900 block">Rate per SqFt / Price</span>
                    <span className="text-slate-500">e.g. 110 or ₹18 Cr</span>
                  </div>
                  <div className="p-2 rounded-xl bg-white border border-slate-200">
                    <span className="font-bold text-slate-900 block">Carpet &amp; BuiltUp Area</span>
                    <span className="text-slate-500">e.g. 25,000 sqft</span>
                  </div>
                  <div className="p-2 rounded-xl bg-white border border-slate-200">
                    <span className="font-bold text-slate-900 block">Location &amp; Micro-market</span>
                    <span className="text-slate-500">e.g. HITEC City, Hyderabad</span>
                  </div>
                </div>
              </div>

            </div>
          )}

          {/* STEP 2: PREVIEW AUTO-FILLED OPTIONS */}
          {step === 'preview' && (
            <div className="space-y-6 animate-in fade-in duration-150">
              
              {/* Summary Stats Header */}
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div className="p-4 rounded-2xl bg-slate-900 text-white shadow-md">
                  <div className="text-[10px] font-bold text-slate-400 uppercase tracking-wider">Detected in Sheet</div>
                  <div className="text-2xl font-black mt-0.5">{parsedOptions.length} Options</div>
                  <div className="text-[11px] text-blue-400 mt-0.5">Ready to create {parsedOptions.length} listings</div>
                </div>

                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
                  <div className="text-[10px] font-bold text-emerald-700 uppercase tracking-wider flex items-center gap-1">
                    <CheckCircle2 className="w-3.5 h-3.5" /> Valid &amp; Populated
                  </div>
                  <div className="text-2xl font-black text-emerald-950 mt-0.5">{validCount} Listings</div>
                  <div className="text-[11px] text-emerald-700 mt-0.5">100% specs auto-filled</div>
                </div>

                <div className="p-4 rounded-2xl bg-blue-50 border border-blue-200">
                  <div className="text-[10px] font-bold text-blue-700 uppercase tracking-wider">Selected to Add</div>
                  <div className="text-2xl font-black text-blue-950 mt-0.5">{selectedCount} Listings</div>
                  <div className="text-[11px] text-blue-700 mt-0.5">Will be appended to ERP</div>
                </div>

                <div className="p-4 rounded-2xl bg-purple-50 border border-purple-200">
                  <div className="text-[10px] font-bold text-purple-700 uppercase tracking-wider">Total Area Sum</div>
                  <div className="text-2xl font-black text-purple-950 mt-0.5">
                    {parsedOptions.reduce((acc, o) => acc + (o.builtUpAreaSqFt || o.carpetAreaSqFt), 0).toLocaleString()} <span className="text-xs font-normal">sqft</span>
                  </div>
                  <div className="text-[11px] text-purple-700 mt-0.5">Across all options</div>
                </div>
              </div>

              {/* Action Toolbar */}
              <div className="flex flex-wrap items-center justify-between gap-3 p-3.5 rounded-2xl bg-slate-100 border border-slate-200">
                <div className="flex items-center gap-3">
                  <label className="flex items-center gap-2 text-xs font-bold text-slate-800 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={parsedOptions.length > 0 && parsedOptions.every(r => r.selected)}
                      onChange={(e) => handleToggleSelectAll(e.target.checked)}
                      className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                    />
                    Select All ({parsedOptions.length} Options)
                  </label>

                  <div className="h-4 w-px bg-slate-300 hidden sm:block" />

                  {/* View Mode Toggle */}
                  <div className="flex items-center bg-white rounded-xl p-0.5 border border-slate-200 shadow-xs">
                    <button
                      type="button"
                      onClick={() => setViewMode('cards')}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                        viewMode === 'cards' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <Layers className="w-3.5 h-3.5" />
                      Option Cards
                    </button>
                    <button
                      type="button"
                      onClick={() => setViewMode('table')}
                      className={`px-3 py-1 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
                        viewMode === 'table' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
                      }`}
                    >
                      <FileSpreadsheet className="w-3.5 h-3.5" />
                      Editable Table
                    </button>
                  </div>
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    placeholder="Search options..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="px-3 py-1.5 rounded-xl border border-slate-300 bg-white text-xs text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-500 w-44 sm:w-56"
                  />
                  <button
                    type="button"
                    onClick={() => setIsPreviewModalOpen(true)}
                    className="px-3.5 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border border-indigo-300 text-xs font-bold flex items-center gap-1.5 transition shadow-xs"
                    title="Inspect 1-to-many options transformation before importing"
                  >
                    <Eye className="w-3.5 h-3.5 text-indigo-600" />
                    Preview Import ({selectedCount})
                  </button>

                  <button
                    type="button"
                    onClick={() => setStep('input')}
                    className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-50 text-slate-700 border border-slate-300 text-xs font-bold flex items-center gap-1 transition"
                  >
                    <RefreshCw className="w-3.5 h-3.5" />
                    Re-import
                  </button>
                </div>
              </div>

              {/* Category Auto-Routing Distribution Banner */}
              <div className="p-4 rounded-2xl bg-slate-900 text-white shadow-md flex flex-wrap items-center justify-between gap-3 border border-slate-800">
                <div className="space-y-0.5">
                  <div className="flex items-center gap-2">
                    <CheckCircle2 className="w-4 h-4 text-emerald-400" />
                    <span className="text-xs font-black tracking-wider uppercase text-slate-100">
                      Automatic Category Routing Active
                    </span>
                  </div>
                  <p className="text-[11px] text-slate-400">
                    Properties are automatically categorized. Commercial lands in Commercial, Retail in Retail, Warehouse in Warehouse, etc.
                  </p>
                </div>

                <div className="flex flex-wrap items-center gap-2">
                  {commercialCount > 0 && (
                    <span className="px-2.5 py-1 rounded-xl bg-blue-500/20 border border-blue-400/30 text-blue-300 text-xs font-bold flex items-center gap-1.5">
                      <Building2 className="w-3.5 h-3.5 text-blue-400" />
                      Commercial: {commercialCount}
                    </span>
                  )}
                  {retailCount > 0 && (
                    <span className="px-2.5 py-1 rounded-xl bg-amber-500/20 border border-amber-400/30 text-amber-300 text-xs font-bold flex items-center gap-1.5">
                      <Store className="w-3.5 h-3.5 text-amber-400" />
                      Retail: {retailCount}
                    </span>
                  )}
                  {warehouseCount > 0 && (
                    <span className="px-2.5 py-1 rounded-xl bg-purple-500/20 border border-purple-400/30 text-purple-300 text-xs font-bold flex items-center gap-1.5">
                      <Warehouse className="w-3.5 h-3.5 text-purple-400" />
                      Warehouse: {warehouseCount}
                    </span>
                  )}
                  {residentialCount > 0 && (
                    <span className="px-2.5 py-1 rounded-xl bg-emerald-500/20 border border-emerald-400/30 text-emerald-300 text-xs font-bold flex items-center gap-1.5">
                      <Home className="w-3.5 h-3.5 text-emerald-400" />
                      Residential: {residentialCount}
                    </span>
                  )}
                  {landCount > 0 && (
                    <span className="px-2.5 py-1 rounded-xl bg-rose-500/20 border border-rose-400/30 text-rose-300 text-xs font-bold flex items-center gap-1.5">
                      <LandPlot className="w-3.5 h-3.5 text-rose-400" />
                      Land: {landCount}
                    </span>
                  )}
                  {industrialCount > 0 && (
                    <span className="px-2.5 py-1 rounded-xl bg-cyan-500/20 border border-cyan-400/30 text-cyan-300 text-xs font-bold flex items-center gap-1.5">
                      <Layers className="w-3.5 h-3.5 text-cyan-400" />
                      Industrial: {industrialCount}
                    </span>
                  )}

                  {/* Batch category setter dropdown */}
                  <div className="flex items-center gap-1 pl-2 border-l border-slate-700">
                    <span className="text-[10px] text-slate-400 font-semibold">Change All:</span>
                    <select
                      onChange={(e) => {
                        if (e.target.value) handleBatchSetCategory(e.target.value as PropertyType);
                      }}
                      defaultValue=""
                      className="bg-slate-800 text-slate-200 text-[11px] font-bold px-2 py-1 rounded-lg border border-slate-700 cursor-pointer focus:outline-none"
                    >
                      <option value="" disabled>Set Category...</option>
                      <option value="Commercial">All Commercial</option>
                      <option value="Retail">All Retail</option>
                      <option value="Warehouse">All Warehouse</option>
                      <option value="Residential">All Residential</option>
                      <option value="Land">All Land</option>
                      <option value="Industrial">All Industrial</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* VIEW 1: OPTION CARDS GRID */}
              {viewMode === 'cards' && (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {filteredOptions.map((opt) => (
                    <div 
                      key={opt.id}
                      className={`p-5 rounded-3xl border transition relative space-y-4 ${
                        opt.selected 
                          ? 'bg-white border-blue-300 shadow-md shadow-blue-500/5 ring-1 ring-blue-400/30' 
                          : 'bg-slate-50/70 border-slate-200 opacity-60'
                      }`}
                    >
                      {/* Top Row: Option Badge, Type, Selection */}
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <input
                            type="checkbox"
                            checked={opt.selected}
                            onChange={() => handleToggleSelectOption(opt.id)}
                            className="w-4 h-4 rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                          />
                          <span className="px-2.5 py-0.5 rounded-lg bg-blue-100 text-blue-800 text-[11px] font-black tracking-wide uppercase font-mono">
                            Option {opt.optionIndex}
                          </span>
                          <select
                            value={opt.type}
                            onChange={(e) => handleUpdateOptionField(opt.id, 'type', e.target.value as PropertyType)}
                            className="px-2 py-0.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold border border-slate-200 cursor-pointer focus:outline-none focus:ring-1 focus:ring-blue-500"
                            title="Property Category (auto-routed)"
                          >
                            <option value="Commercial">🏢 Commercial</option>
                            <option value="Retail">🛍️ Retail</option>
                            <option value="Warehouse">🏭 Warehouse</option>
                            <option value="Residential">🏡 Residential</option>
                            <option value="Land">📐 Land</option>
                            <option value="Industrial">⚙️ Industrial</option>
                          </select>
                          <span className="text-[11px] font-bold text-slate-500">
                            {opt.purpose}
                          </span>
                        </div>

                        <div className="flex items-center gap-1.5">
                          <button
                            type="button"
                            onClick={() => setEditingOptionId(editingOptionId === opt.id ? null : opt.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition"
                            title="Edit auto-filled option details"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                          <button
                            type="button"
                            onClick={() => handleDeleteOption(opt.id)}
                            className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                            title="Delete this option"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>

                      {/* Title & Location */}
                      <div>
                        <h4 className="text-base font-extrabold text-slate-900 leading-snug">
                          {opt.title}
                        </h4>
                        <div className="text-xs text-slate-500 mt-1 flex items-center gap-1.5">
                          <span>📍 {opt.address}, {opt.city}</span>
                        </div>
                      </div>

                      {/* Specs & Pricing Pill Matrix */}
                      <div className="grid grid-cols-2 sm:grid-cols-3 gap-2 p-3 rounded-2xl bg-slate-50 border border-slate-200/80 text-xs">
                        <div>
                          <span className="text-[10px] font-bold text-slate-400 uppercase block">Quoted Rent</span>
                          <span className="font-extrabold text-slate-900 font-mono">
                            {opt.priceUnit === 'sqft' ? `₹${opt.price}/sqft` : formatMoney(opt.price)}
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] font-bold text-slate-400 uppercase block">Offered Area</span>
                          <span className="font-extrabold text-slate-900 font-mono">
                            {(opt.builtUpAreaSqFt || opt.carpetAreaSqFt).toLocaleString()} sqft
                          </span>
                        </div>
                        <div>
                          <span className="text-[10px] font-bold text-slate-400 uppercase block">
                            {opt.purpose === 'Sale' ? 'Total Value' : 'Monthly Rent'}
                          </span>
                          <span className="font-extrabold text-blue-700 font-mono">
                            {opt.purpose === 'Sale' ? formatMoney(opt.totalCostComputed) : formatMoney(opt.monthlyRentComputed)}
                          </span>
                        </div>
                      </div>

                      {/* CRE Specific Specs (if present from matrix) */}
                      {(opt.fitoutCondition || opt.workstationsCount || opt.floorsOffered || opt.camChargesPerSqFt || opt.buildingElevation) && (
                        <div className="p-3 rounded-2xl bg-indigo-50/50 border border-indigo-100/80 text-xs space-y-2">
                          <div className="flex flex-wrap items-center gap-1.5">
                            {opt.fitoutCondition && (
                              <span className="px-2 py-0.5 rounded-md bg-white border border-indigo-200 text-indigo-900 font-bold text-[10px]">
                                🏢 {opt.fitoutCondition.length > 35 ? opt.fitoutCondition.substring(0, 35) + '...' : opt.fitoutCondition}
                              </span>
                            )}
                            {opt.workstationsCount ? (
                              <span className="px-2 py-0.5 rounded-md bg-emerald-100 text-emerald-900 font-bold text-[10px]">
                                💺 {opt.workstationsCount} Seats
                              </span>
                            ) : null}
                            {opt.cabinsCount ? (
                              <span className="px-2 py-0.5 rounded-md bg-blue-100 text-blue-900 font-bold text-[10px]">
                                🚪 {opt.cabinsCount} Cabins
                              </span>
                            ) : null}
                            {opt.floorsOffered && (
                              <span className="px-2 py-0.5 rounded-md bg-purple-100 text-purple-900 font-bold text-[10px]">
                                📶 Floor: {opt.floorsOffered}
                              </span>
                            )}
                            {opt.camChargesPerSqFt ? (
                              <span className="px-2 py-0.5 rounded-md bg-amber-100 text-amber-900 font-bold text-[10px]">
                                🛠️ CAM: ₹{opt.camChargesPerSqFt}/sqft
                              </span>
                            ) : null}
                            {opt.carParkingCharges && (
                              <span className="px-2 py-0.5 rounded-md bg-slate-100 text-slate-800 font-bold text-[10px]">
                                🚗 {opt.carParkingCharges}
                              </span>
                            )}
                          </div>
                        </div>
                      )}

                      {/* Landlord / Contact Info */}
                      <div className="flex items-center justify-between text-xs text-slate-600 pt-1 border-t border-slate-100">
                        <div className="truncate max-w-[200px]">
                          <strong className="text-slate-900">Developer/Owner:</strong> {opt.developer || opt.ownerName}
                        </div>
                        <div className="font-mono text-[11px] text-slate-500">
                          {opt.code}
                        </div>
                      </div>

                      {/* Inline Quick Editor if toggled */}
                      {editingOptionId === opt.id && (
                        <div className="p-4 rounded-2xl bg-blue-50/70 border border-blue-200 space-y-3 animate-in fade-in">
                          <div className="text-xs font-bold text-blue-950 flex items-center justify-between">
                            <span>Edit Option Details:</span>
                            <button 
                              onClick={() => setEditingOptionId(null)}
                              className="text-[11px] text-blue-600 hover:underline font-bold"
                            >
                              Done Editing
                            </button>
                          </div>
                          <div className="grid grid-cols-2 gap-2 text-xs">
                            <div>
                              <label className="text-[10px] font-bold text-slate-600 block">Title</label>
                              <input
                                type="text"
                                value={opt.title}
                                onChange={(e) => handleUpdateOptionField(opt.id, 'title', e.target.value)}
                                className="w-full p-2 rounded-xl border border-slate-300 bg-white font-semibold text-slate-800"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-bold text-slate-600 block">Rate (₹/sqft or Total)</label>
                              <input
                                type="number"
                                value={opt.price}
                                onChange={(e) => handleUpdateOptionField(opt.id, 'price', Number(e.target.value))}
                                className="w-full p-2 rounded-xl border border-slate-300 bg-white font-mono font-bold text-slate-800"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-bold text-slate-600 block">Built-Up Area (sqft)</label>
                              <input
                                type="number"
                                value={opt.builtUpAreaSqFt}
                                onChange={(e) => handleUpdateOptionField(opt.id, 'builtUpAreaSqFt', Number(e.target.value))}
                                className="w-full p-2 rounded-xl border border-slate-300 bg-white font-mono font-bold text-slate-800"
                              />
                            </div>
                            <div>
                              <label className="text-[10px] font-bold text-slate-600 block">City</label>
                              <input
                                type="text"
                                value={opt.city}
                                onChange={(e) => handleUpdateOptionField(opt.id, 'city', e.target.value)}
                                className="w-full p-2 rounded-xl border border-slate-300 bg-white font-semibold text-slate-800"
                              />
                            </div>
                          </div>
                        </div>
                      )}

                    </div>
                  ))}
                </div>
              )}

              {/* VIEW 2: EDITABLE SPREADSHEET TABLE */}
              {viewMode === 'table' && (
                <div className="rounded-2xl border border-slate-200 overflow-hidden shadow-sm max-h-96 overflow-y-auto">
                  <table className="w-full text-left text-xs border-collapse">
                    <thead className="bg-slate-900 text-white sticky top-0 z-10">
                      <tr>
                        <th className="p-3 w-10 text-center">#</th>
                        <th className="p-3">Option / Listing Title</th>
                        <th className="p-3">Type</th>
                        <th className="p-3">Purpose</th>
                        <th className="p-3">Rate (₹/sqft)</th>
                        <th className="p-3">Area (sqft)</th>
                        <th className="p-3">Monthly Rent / Total</th>
                        <th className="p-3">City &amp; Location</th>
                        <th className="p-3">Developer/Owner</th>
                        <th className="p-3 text-center w-12">Actions</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-200 bg-white">
                      {filteredOptions.map((opt) => (
                        <tr key={opt.id} className={`hover:bg-blue-50/40 transition ${!opt.selected ? 'opacity-50' : ''}`}>
                          <td className="p-3 text-center">
                            <input
                              type="checkbox"
                              checked={opt.selected}
                              onChange={() => handleToggleSelectOption(opt.id)}
                              className="rounded border-slate-300 text-blue-600 focus:ring-blue-500"
                            />
                          </td>
                          <td className="p-3">
                            <div className="font-bold text-slate-900 font-mono text-[11px] text-blue-600">
                              Option {opt.optionIndex}
                            </div>
                            <input
                              type="text"
                              value={opt.title}
                              onChange={(e) => handleUpdateOptionField(opt.id, 'title', e.target.value)}
                              className="w-full font-bold text-slate-900 bg-transparent border-b border-transparent hover:border-slate-300 focus:border-blue-500 focus:outline-none"
                            />
                          </td>
                          <td className="p-3">
                            <select
                              value={opt.type}
                              onChange={(e) => handleUpdateOptionField(opt.id, 'type', e.target.value)}
                              className="bg-transparent border border-slate-200 rounded-lg p-1 font-semibold text-slate-800"
                            >
                              <option value="Commercial">Commercial</option>
                              <option value="Warehouse">Warehouse</option>
                              <option value="Retail">Retail</option>
                              <option value="Residential">Residential</option>
                              <option value="Land">Land</option>
                              <option value="Industrial">Industrial</option>
                            </select>
                          </td>
                          <td className="p-3">
                            <span className="font-semibold text-slate-700">{opt.purpose}</span>
                          </td>
                          <td className="p-3 font-mono font-bold text-slate-900">
                            <input
                              type="number"
                              value={opt.price}
                              onChange={(e) => handleUpdateOptionField(opt.id, 'price', Number(e.target.value))}
                              className="w-20 bg-transparent border-b border-slate-200 focus:border-blue-500 font-mono font-bold"
                            />
                          </td>
                          <td className="p-3 font-mono font-bold text-slate-900">
                            <input
                              type="number"
                              value={opt.builtUpAreaSqFt}
                              onChange={(e) => handleUpdateOptionField(opt.id, 'builtUpAreaSqFt', Number(e.target.value))}
                              className="w-24 bg-transparent border-b border-slate-200 focus:border-blue-500 font-mono font-bold"
                            />
                          </td>
                          <td className="p-3 font-mono font-extrabold text-blue-700">
                            {opt.purpose === 'Sale' ? formatMoney(opt.totalCostComputed) : formatMoney(opt.monthlyRentComputed)}
                          </td>
                          <td className="p-3">
                            <span className="font-medium text-slate-800">{opt.city}</span>
                            <span className="block text-[11px] text-slate-400 truncate max-w-[140px]">{opt.address}</span>
                          </td>
                          <td className="p-3 text-slate-700">
                            {opt.developer || opt.ownerName}
                          </td>
                          <td className="p-3 text-center">
                            <button
                              type="button"
                              onClick={() => handleDeleteOption(opt.id)}
                              className="text-slate-400 hover:text-rose-600 transition"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              )}

            </div>
          )}

        </div>

        {/* Modal Footer */}
        <div className="px-6 py-4 bg-slate-50 border-t border-slate-200 flex flex-wrap items-center justify-between gap-3 flex-shrink-0">
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-100 transition"
            >
              Cancel
            </button>
          </div>

          <div className="flex items-center gap-3">
            {step === 'preview' ? (
              <>
                <button
                  type="button"
                  onClick={() => setStep('input')}
                  className="px-4 py-2.5 rounded-xl border border-slate-300 text-slate-700 font-bold text-xs hover:bg-slate-100 transition flex items-center gap-1.5"
                >
                  Back to Input
                </button>

                <button
                  type="button"
                  onClick={() => setIsPreviewModalOpen(true)}
                  disabled={selectedCount === 0}
                  className="px-4 py-2.5 rounded-2xl bg-indigo-50 hover:bg-indigo-100 text-indigo-900 border border-indigo-300 font-bold text-xs flex items-center gap-2 transition shadow-xs disabled:opacity-50"
                >
                  <Eye className="w-4 h-4 text-indigo-600" />
                  Preview Transformation Map
                </button>

                <button
                  type="button"
                  disabled={selectedCount === 0}
                  onClick={handleFinalizeImport}
                  className="px-6 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-500 text-white font-extrabold text-xs flex items-center gap-2 shadow-lg shadow-emerald-600/30 transition disabled:opacity-50 active:scale-95"
                >
                  <CheckCircle2 className="w-4 h-4" />
                  Commit &amp; Add {selectedCount} Listings
                </button>
              </>
            ) : (
              <button
                type="button"
                disabled={!rawText.trim() || isProcessing}
                onClick={() => parseRawTextToOptions(rawText)}
                className="px-6 py-2.5 rounded-2xl bg-blue-600 hover:bg-blue-500 text-white font-extrabold text-xs flex items-center gap-2 shadow-lg shadow-blue-600/30 transition disabled:opacity-50 active:scale-95"
              >
                <Sparkles className="w-4 h-4" />
                Process &amp; Auto-Fill Options
              </button>
            )}
          </div>
        </div>

      </div>

      {/* PREVIEW IMPORT & TRANSFORMATION MODAL */}
      <PreviewImportModal
        isOpen={isPreviewModalOpen}
        onClose={() => setIsPreviewModalOpen(false)}
        onConfirmImport={() => {
          setIsPreviewModalOpen(false);
          handleFinalizeImport();
        }}
        parsedOptions={parsedOptions}
        currency={currency}
        sourceType={activeTab}
      />
    </div>
  );
};
