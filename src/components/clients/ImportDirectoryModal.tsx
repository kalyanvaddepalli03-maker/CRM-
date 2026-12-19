import React, { useState, useRef } from 'react';
import { 
  X, 
  Upload, 
  FileSpreadsheet, 
  FileText, 
  CheckCircle2, 
  AlertTriangle, 
  Copy, 
  Download, 
  ArrowRight, 
  Sparkles, 
  Building2, 
  ShieldAlert, 
  Search, 
  FileCheck,
  RefreshCw,
  Eye,
  MessageSquareText,
  Layers,
  ChevronRight,
  Filter,
  Mail,
  Zap
} from 'lucide-react';
import { 
  Client, 
  Lead, 
  BaseProperty, 
  ClientDirectoryRecord, 
  ImportDirectorySummary 
} from '../../types';
import { 
  parseSpreadsheetDirectory, 
  parseCSVDirectory, 
  parseUnstructuredNotes,
  exportToMarkdownTable,
  exportTo16FieldJSON,
  download16FieldTemplate,
  convertRecordToClient,
  convertRecordToLead
} from '../../utils/clientDirectoryParser';
import {
  parseMagicBricksInboundEmail,
  parseMagicBricksJSONResponses,
  parseMagicBricksSpreadsheet,
  fetchInboundMagicBricksGmails,
  SAMPLE_MAGICBRICKS_EMAILS
} from '../../utils/magicBricksParser';

interface ImportDirectoryModalProps {
  isOpen: boolean;
  onClose: () => void;
  existingClients: Client[];
  inventory: BaseProperty[];
  onCommitImport: (newClients: Client[], newLeads: Lead[]) => void;
  initialTab?: 'upload' | 'textIntake' | 'magicbricks';
  userEmail?: string;
}

export const ImportDirectoryModal: React.FC<ImportDirectoryModalProps> = ({
  isOpen,
  onClose,
  existingClients,
  inventory,
  onCommitImport,
  initialTab = 'upload',
  userEmail = 'sales-team@vassetraa.in'
}) => {
  const [activeTab, setActiveTab] = useState<'upload' | 'textIntake' | 'magicbricks'>(initialTab);
  const [isProcessing, setIsProcessing] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const [parsedRecords, setParsedRecords] = useState<ClientDirectoryRecord[]>([]);
  const [summary, setSummary] = useState<ImportDirectorySummary | null>(null);
  const [copiedMarkdown, setCopiedMarkdown] = useState(false);
  const [copiedJSON, setCopiedJSON] = useState(false);
  const [filterMode, setFilterMode] = useState<'all' | 'valid' | 'duplicates' | 'matched'>('all');
  const [searchFilter, setSearchFilter] = useState('');
  const [selectedRecordForDetail, setSelectedRecordForDetail] = useState<ClientDirectoryRecord | null>(null);
  const [unstructuredText, setUnstructuredText] = useState('');
  
  // MagicBricks State
  const [mbEmailText, setMbEmailText] = useState('');
  const [mbSubMode, setMbSubMode] = useState<'gmail' | 'paste' | 'upload' | 'webhook'>('gmail');
  const [mbSuccessToast, setMbSuccessToast] = useState<string | null>(null);
  const [copiedWebhook, setCopiedWebhook] = useState(false);

  const magicBricksWebhookUrl = typeof window !== 'undefined'
    ? `${window.location.origin}/api/webhooks/magicbricks/leads`
    : '/api/webhooks/magicbricks/leads';

  const fileInputRef = useRef<HTMLInputElement>(null);
  const mbFileInputRef = useRef<HTMLInputElement>(null);

  // Sync tab if initialTab changes
  React.useEffect(() => {
    if (initialTab) {
      setActiveTab(initialTab);
    }
  }, [initialTab, isOpen]);

  if (!isOpen) return null;

  // Handle file upload
  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setIsProcessing(true);
    setErrorMsg(null);

    try {
      const fileName = file.name.toLowerCase();
      if (fileName.endsWith('.xlsx') || fileName.endsWith('.xls')) {
        const result = await parseSpreadsheetDirectory(file, existingClients, inventory);
        setParsedRecords(result.records);
        setSummary(result.summary);
      } else if (fileName.endsWith('.csv')) {
        const text = await file.text();
        const result = parseCSVDirectory(text, existingClients, inventory);
        setParsedRecords(result.records);
        setSummary(result.summary);
      } else if (fileName.endsWith('.pdf')) {
        // PDF handler: Read text lines or guide user to text intake
        const text = await file.text();
        const result = parseUnstructuredNotes(text, existingClients, inventory);
        if (result.records.length > 0) {
          setParsedRecords(result.records);
          setSummary(result.summary);
        } else {
          setErrorMsg('PDF file uploaded. If this PDF contains scanned images or protected text, please copy & paste its text into the "Lead Intake (Chat & Notes)" tab for instant 16-field extraction.');
        }
      } else {
        setErrorMsg('Unsupported file format. Please upload an Excel (.xlsx, .xls), CSV (.csv), or PDF file.');
      }
    } catch (err: any) {
      console.error('File parsing error:', err);
      setErrorMsg(err.message || 'Failed to parse file. Please verify spreadsheet columns.');
    } finally {
      setIsProcessing(false);
      if (fileInputRef.current) fileInputRef.current.value = '';
    }
  };

  // Handle Unstructured Chat / Notes Lead Intake
  const handleProcessUnstructured = () => {
    if (!unstructuredText.trim()) {
      setErrorMsg('Please paste unstructured chat, notes, or lead text.');
      return;
    }
    setIsProcessing(true);
    setErrorMsg(null);
    try {
      const result = parseUnstructuredNotes(unstructuredText, existingClients, inventory);
      setParsedRecords(result.records);
      setSummary(result.summary);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error processing unstructured text.');
    } finally {
      setIsProcessing(false);
    }
  };

  // Insert realistic chat sample
  const handleFillSampleChat = () => {
    const sample = `1. Name: Rahul Varma
Mobile: +91 98480 23456
WhatsApp: +91 98480 23456
Email: rahul.varma@inceptra.io
Locality: Hitec City / Madhapur
Requirement: Looking for 18,000 to 22,000 sq.ft Grade A furnished commercial office space for expanding fintech team. Needs 180 workstations and 3 conference rooms.
Type: Lease
Budget: ₹ 16 Lakhs per month
Lead Date: 2026-09-26
Status: In Discussion
Contacted By: Kalyan Vaddepalli
Follow Up 1: 2026-10-04

2. Name: Priya Sunder
Mobile: 9820155432
WhatsApp: 9820155432
Email: priya@luxeretail.in
Locality: Jubilee Hills / Banjara Hills
Requirement: 3,200 sq.ft flagship retail showroom ground floor on main road road frontage. High footfall zone.
Type: SALE
Budget: ₹ 14 Cr
Lead Date: 2026-09-28
Status: New
Contacted By: Sales Desk
Follow Up 1: 2026-10-03

3. Name: G. S. Rao
Mobile: +91 94400 88771
WhatsApp: +91 94400 88771
Email: rao.logistics@apcargo.com
Locality: Shamshabad / Airport Corridor
Requirement: 80,000 sq.ft warehousing space with 12m height, FM2 flooring, and dock levelers for cold chain & 3PL.
Type: Lease
Budget: ₹ 22 Lakhs / month
Lead Date: 2026-09-29
Status: Contacted
Contacted By: Kalyan Vaddepalli
Follow Up 1: 2026-10-06`;

    setUnstructuredText(sample);
  };

  // MagicBricks: Fetch Inbound Gmails
  const handleFetchMagicBricksGmails = async () => {
    setIsProcessing(true);
    setErrorMsg(null);
    try {
      const result = await fetchInboundMagicBricksGmails(userEmail, existingClients, inventory);
      setParsedRecords(result.records);
      setSummary(result.summary);
      setMbSuccessToast(`Successfully fetched ${result.records.length} inbound MagicBricks responses from ${userEmail} and normalized to 16-field CRM format.`);
      setTimeout(() => setMbSuccessToast(null), 5000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to fetch inbound Gmails from MagicBricks.');
    } finally {
      setIsProcessing(false);
    }
  };

  // MagicBricks: Process Pasted Inbound Email Text
  const handleProcessMagicBricksEmailText = () => {
    if (!mbEmailText.trim()) {
      setErrorMsg('Please paste raw inbound MagicBricks alert email content.');
      return;
    }
    setIsProcessing(true);
    setErrorMsg(null);
    try {
      const result = parseMagicBricksInboundEmail(mbEmailText, existingClients, inventory);
      setParsedRecords(result.records);
      setSummary(result.summary);
      setMbSuccessToast(`Parsed ${result.records.length} MagicBricks lead inquiries into the 16-field format.`);
      setTimeout(() => setMbSuccessToast(null), 5000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Error parsing MagicBricks email content.');
    } finally {
      setIsProcessing(false);
    }
  };

  // MagicBricks: Insert Sample Email
  const handleInsertMagicBricksSample = () => {
    setMbEmailText(SAMPLE_MAGICBRICKS_EMAILS.join('\n\n========================================\n\n'));
  };

  // MagicBricks: Upload Portal Spreadsheet
  const handleMagicBricksFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setIsProcessing(true);
    setErrorMsg(null);
    try {
      const result = await parseMagicBricksSpreadsheet(file, existingClients, inventory);
      setParsedRecords(result.records);
      setSummary(result.summary);
      setMbSuccessToast(`Imported MagicBricks responses spreadsheet (${result.records.length} leads parsed).`);
      setTimeout(() => setMbSuccessToast(null), 5000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to parse MagicBricks responses spreadsheet.');
    } finally {
      setIsProcessing(false);
      if (mbFileInputRef.current) mbFileInputRef.current.value = '';
    }
  };

  // MagicBricks: Simulate Live Webhook Payload
  const handleSimulateWebhook = () => {
    setIsProcessing(true);
    setErrorMsg(null);
    try {
      const sampleWebhook = [
        {
          leadId: "MB-" + Math.floor(100000 + Math.random() * 900000),
          clientName: "Rohan Singhal",
          mobile: "+91 99880 12345",
          email: "rohan.singhal@zenithventures.in",
          locality: "Financial District / Gachibowli",
          propertyType: "Commercial Office / SALE",
          requirement: "Looking for 12,000 to 15,000 sq ft office for fintech operations with 120 seats",
          budget: "₹ 11.5 Cr",
          transactionType: "SALE",
          leadDate: new Date().toISOString().split('T')[0],
          agent: "MagicBricks Real-time Webhook",
          status: "New"
        },
        {
          leadId: "MB-" + Math.floor(100000 + Math.random() * 900000),
          clientName: "Deepika Chandran",
          mobile: "+91 98450 78901",
          email: "deepika@bloomdecor.com",
          locality: "Banjara Hills / Jubilee Hills",
          propertyType: "Retail Showroom / Lease",
          requirement: "Ground floor retail space 2,800 sq ft with parking for interior boutique",
          budget: "₹ 4.8 Lakhs / Month",
          transactionType: "Lease",
          leadDate: new Date().toISOString().split('T')[0],
          agent: "MagicBricks Real-time Webhook",
          status: "New"
        }
      ];
      const result = parseMagicBricksJSONResponses(sampleWebhook, existingClients, inventory);
      setParsedRecords(result.records);
      setSummary(result.summary);
      setMbSuccessToast('Received & processed 2 real-time MagicBricks webhook leads into the 16-field CRM schema.');
      setTimeout(() => setMbSuccessToast(null), 5000);
    } catch (err: any) {
      setErrorMsg(err.message || 'Failed to process webhook test.');
    } finally {
      setIsProcessing(false);
    }
  };

  // Copy Markdown Table
  const handleCopyMarkdown = () => {
    if (parsedRecords.length === 0) return;
    const md = exportToMarkdownTable(parsedRecords);
    navigator.clipboard.writeText(md);
    setCopiedMarkdown(true);
    setTimeout(() => setCopiedMarkdown(false), 3000);
  };

  // Download 16-Field JSON
  const handleDownloadJSON = () => {
    if (parsedRecords.length === 0) return;
    const jsonStr = exportTo16FieldJSON(parsedRecords);
    const blob = new Blob([jsonStr], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `V_ASSETRAA_16_Field_Leads_${new Date().toISOString().split('T')[0]}.json`;
    a.click();
    URL.revokeObjectURL(url);
    setCopiedJSON(true);
    setTimeout(() => setCopiedJSON(false), 3000);
  };

  // Filtered records for table view
  const displayRecords = parsedRecords.filter(r => {
    if (filterMode === 'valid' && r.isDuplicate) return false;
    if (filterMode === 'duplicates' && !r.isDuplicate) return false;
    if (filterMode === 'matched' && (!r.matchedPropertiesCount || r.matchedPropertiesCount === 0)) return false;

    if (searchFilter) {
      const q = searchFilter.toLowerCase();
      return (
        r.name.toLowerCase().includes(q) ||
        r.mobile.includes(q) ||
        r.locality.toLowerCase().includes(q) ||
        r.requirementBrief.toLowerCase().includes(q) ||
        r.email.toLowerCase().includes(q)
      );
    }
    return true;
  });

  // Commit valid records to Directory & CRM Leads
  const handleCommit = () => {
    if (parsedRecords.length === 0) return;
    // By default import valid or non-duplicate records (or all if confirmed)
    const validRecords = parsedRecords.filter(r => !r.isDuplicate);
    const recordsToImport = validRecords.length > 0 ? validRecords : parsedRecords;

    const newClients = recordsToImport.map(convertRecordToClient);
    const newLeads = recordsToImport.map(convertRecordToLead);

    onCommitImport(newClients, newLeads);
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 overflow-y-auto font-sans">
      
      <div className="w-full max-w-7xl bg-white rounded-3xl shadow-2xl border border-slate-200 overflow-hidden flex flex-col max-h-[92vh] animate-in fade-in zoom-in-95 duration-200">
        
        {/* Top Modal Header */}
        <div className="p-5 sm:p-6 bg-slate-900 text-white flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="px-2.5 py-0.5 rounded-full bg-blue-500/20 text-blue-300 text-xs font-bold border border-blue-500/30 flex items-center gap-1.5">
                <FileSpreadsheet className="w-3.5 h-3.5 text-blue-400" />
                Import Directory &bull; 16-Field CRM Schema
              </span>
              <span className="text-xs text-slate-400">Strict Mapping &bull; Auto-Inventory Matching &bull; Deduplication</span>
            </div>
            <h2 className="text-xl sm:text-2xl font-bold tracking-tight text-white flex items-center gap-2">
              Import Client &amp; Lead Directory
            </h2>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={() => download16FieldTemplate('xlsx')}
              className="px-3.5 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold flex items-center gap-1.5 border border-slate-700 transition"
              title="Download standard 16-column Excel template"
            >
              <Download className="w-3.5 h-3.5 text-emerald-400" />
              <span>Download Excel Template</span>
            </button>
            <button 
              onClick={onClose}
              className="p-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-400 hover:text-white transition"
            >
              <X className="w-5 h-5" />
            </button>
          </div>
        </div>

        {/* Mode Navigation Tabs */}
        <div className="bg-slate-100/80 px-6 py-3 border-b border-slate-200 flex items-center justify-between flex-wrap gap-3">
          <div className="flex items-center gap-2">
            <button
              onClick={() => setActiveTab('upload')}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition ${
                activeTab === 'upload' 
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20' 
                  : 'bg-white text-slate-700 hover:bg-slate-200/70 border border-slate-200'
              }`}
            >
              <Upload className="w-4 h-4" />
              <span>Google Sheet / Excel / CSV / PDF</span>
            </button>

            <button
              onClick={() => setActiveTab('textIntake')}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition ${
                activeTab === 'textIntake' 
                  ? 'bg-blue-600 text-white shadow-md shadow-blue-600/20' 
                  : 'bg-white text-slate-700 hover:bg-slate-200/70 border border-slate-200'
              }`}
            >
              <MessageSquareText className="w-4 h-4" />
              <span>Lead Intake (Unstructured Chat &amp; Notes)</span>
            </button>

            <button
              onClick={() => setActiveTab('magicbricks')}
              className={`px-4 py-2 rounded-xl text-xs font-bold flex items-center gap-2 transition cursor-pointer ${
                activeTab === 'magicbricks' 
                  ? 'bg-gradient-to-r from-rose-600 to-red-600 text-white shadow-md shadow-rose-600/30' 
                  : 'bg-white text-slate-700 hover:bg-slate-200/70 border border-slate-200'
              }`}
            >
              <Sparkles className="w-4 h-4 text-amber-300" />
              <span>MagicBricks &amp; Inbound Gmail</span>
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            </button>
          </div>

          <div className="text-[11px] text-slate-500 font-medium hidden lg:block">
            Strict 16-Column Normalization &bull; Duplicate Mobile &amp; Email Detection &bull; Inventory Matching
          </div>
        </div>

        {/* Modal Scrollable Body */}
        <div className="flex-1 overflow-y-auto p-5 sm:p-6 space-y-6 custom-scrollbar bg-slate-50/50">
          
          {/* Error Message */}
          {errorMsg && (
            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs flex items-start gap-3 animate-in fade-in">
              <AlertTriangle className="w-5 h-5 text-amber-600 shrink-0 mt-0.5" />
              <div className="space-y-1">
                <div className="font-bold">Notice during directory intake:</div>
                <div>{errorMsg}</div>
              </div>
            </div>
          )}

          {/* TAB 1: File Upload */}
          {activeTab === 'upload' && (
            <div className="space-y-4">
              <div 
                onClick={() => fileInputRef.current?.click()}
                className="p-8 sm:p-10 border-2 border-dashed border-blue-300 hover:border-blue-500 bg-blue-50/40 hover:bg-blue-50/80 rounded-3xl cursor-pointer transition text-center flex flex-col items-center justify-center group"
              >
                <input 
                  type="file" 
                  ref={fileInputRef} 
                  onChange={handleFileUpload} 
                  accept=".xlsx,.xls,.csv,.pdf" 
                  className="hidden" 
                />

                <div className="w-16 h-16 rounded-2xl bg-white shadow-md border border-blue-200 flex items-center justify-center mb-4 group-hover:scale-110 transition duration-200">
                  {isProcessing ? (
                    <RefreshCw className="w-8 h-8 text-blue-600 animate-spin" />
                  ) : (
                    <Upload className="w-8 h-8 text-blue-600" />
                  )}
                </div>

                <h3 className="text-base font-bold text-slate-900 mb-1">
                  {isProcessing ? 'Analyzing directory and extracting 16 fields...' : 'Click or Drag & Drop Lead Directory File'}
                </h3>
                <p className="text-xs text-slate-500 max-w-lg mb-3">
                  Upload your Google Spreadsheet export (.xlsx), Excel workbook, CSV directory, or PDF contact sheet. The system extracts and aligns records directly to the 16 standard CRM fields.
                </p>

                <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-600">
                  <span className="px-2 py-0.5 rounded bg-white border border-slate-200">.XLSX</span>
                  <span className="px-2 py-0.5 rounded bg-white border border-slate-200">.CSV</span>
                  <span className="px-2 py-0.5 rounded bg-white border border-slate-200">.PDF</span>
                  <span className="text-blue-600 font-bold ml-1">Auto-deduplicated</span>
                </div>
              </div>
            </div>
          )}

          {/* TAB 2: Unstructured Chat / Notes Intake */}
          {activeTab === 'textIntake' && (
            <div className="space-y-4 p-5 bg-white rounded-3xl border border-slate-200 shadow-sm">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-indigo-600" />
                    Unstructured Chat &amp; Raw Notes Extractor
                  </h3>
                  <p className="text-xs text-slate-500">
                    Paste WhatsApp chat logs, caller transcripts, or raw profile notes to parse them into the 16-field CRM format.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={handleFillSampleChat}
                  className="px-3 py-1.5 rounded-xl bg-indigo-50 hover:bg-indigo-100 text-indigo-700 text-xs font-bold border border-indigo-200 transition shrink-0"
                >
                  Insert Sample Real Estate Inquiries
                </button>
              </div>

              <textarea
                value={unstructuredText}
                onChange={(e) => setUnstructuredText(e.target.value)}
                placeholder="Paste unstructured lead inquiries here (e.g. from WhatsApp, email threads, or notes)..."
                rows={7}
                className="w-full p-4 rounded-2xl border border-slate-300 font-mono text-xs focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition"
              />

              <div className="flex justify-end">
                <button
                  type="button"
                  onClick={handleProcessUnstructured}
                  disabled={isProcessing || !unstructuredText.trim()}
                  className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-2 shadow-md transition disabled:opacity-50"
                >
                  {isProcessing ? (
                    <>
                      <RefreshCw className="w-4 h-4 animate-spin" />
                      <span>Parsing 16 Columns...</span>
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4" />
                      <span>Extract &amp; Map to 16 Fields</span>
                    </>
                  )}
                </button>
              </div>
            </div>
          )}

          {/* TAB 3: MagicBricks Responses & Inbound Gmail */}
          {activeTab === 'magicbricks' && (
            <div className="space-y-5">
              {/* MagicBricks & Gmail Inbound Connected Banner */}
              <div className="p-5 rounded-3xl bg-gradient-to-r from-slate-900 via-rose-950 to-slate-900 text-white shadow-lg border border-rose-900/40 space-y-4">
                <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className="px-2.5 py-0.5 rounded-full bg-rose-500/20 text-rose-300 border border-rose-500/30 text-[11px] font-extrabold flex items-center gap-1.5">
                        <Sparkles className="w-3.5 h-3.5 text-rose-400" />
                        MagicBricks Lead Connector
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full bg-emerald-500/20 text-emerald-300 border border-emerald-500/30 text-[11px] font-bold flex items-center gap-1.5">
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse" />
                        Inbound Gmail Active ({userEmail})
                      </span>
                    </div>
                    <h3 className="text-base sm:text-lg font-bold tracking-tight text-white">
                      MagicBricks Responses &amp; Inbound Gmail Intake
                    </h3>
                    <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
                      Automatically capture, parse, and synchronize buyer/tenant responses originating from your MagicBricks property listings. Inbound emails from <code className="text-rose-300 bg-black/30 px-1.5 py-0.5 rounded">alerts@magicbricks.com</code> are directly converted into the unified 16-field CRM format.
                    </p>
                  </div>

                  {/* 1-Click Sync Button */}
                  <div className="shrink-0 flex flex-col sm:flex-row items-center gap-2.5">
                    <button
                      type="button"
                      onClick={handleFetchMagicBricksGmails}
                      disabled={isProcessing}
                      className="w-full sm:w-auto px-5 py-3 rounded-2xl bg-gradient-to-r from-rose-500 to-red-600 hover:from-rose-400 hover:to-red-500 text-white font-extrabold text-xs flex items-center justify-center gap-2 shadow-xl shadow-rose-600/30 transition active:scale-95 cursor-pointer disabled:opacity-50"
                      id="sync-magicbricks-gmail-btn"
                    >
                      {isProcessing ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>Syncing Gmail Inquiries...</span>
                        </>
                      ) : (
                        <>
                          <Zap className="w-4 h-4 fill-current text-amber-300" />
                          <span>Sync Inbound MagicBricks Gmails</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>

                {/* Sub-modes for MagicBricks */}
                <div className="flex items-center gap-2 pt-2 border-t border-rose-900/60 overflow-x-auto custom-scrollbar">
                  {[
                    { id: 'gmail', label: '1. Inbound Gmail Sync', icon: Mail },
                    { id: 'paste', label: '2. Paste Email Alert / Message', icon: MessageSquareText },
                    { id: 'upload', label: '3. Upload Portal Spreadsheet', icon: FileSpreadsheet },
                    { id: 'webhook', label: '4. Real-time Webhook URL', icon: Layers },
                  ].map(tab => {
                    const Icon = tab.icon;
                    return (
                      <button
                        key={tab.id}
                        type="button"
                        onClick={() => setMbSubMode(tab.id as any)}
                        className={`px-3 py-1.5 rounded-xl text-xs font-bold flex items-center gap-1.5 whitespace-nowrap transition cursor-pointer ${
                          mbSubMode === tab.id
                            ? 'bg-white text-slate-900 shadow-sm'
                            : 'bg-white/10 text-slate-300 hover:bg-white/20'
                        }`}
                      >
                        <Icon className="w-3.5 h-3.5" />
                        <span>{tab.label}</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Success Notification Banner */}
              {mbSuccessToast && (
                <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center gap-3 animate-in fade-in">
                  <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
                  <div className="font-semibold">{mbSuccessToast}</div>
                </div>
              )}

              {/* Sub-Mode 1: Live Inbound Gmail Auto-Fetcher */}
              {mbSubMode === 'gmail' && (
                <div className="p-6 bg-white rounded-3xl border border-slate-200 shadow-sm space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                        <Mail className="w-4 h-4 text-rose-600" />
                        Direct Inbound Gmail Handshake
                      </h4>
                      <p className="text-xs text-slate-500">
                        Pulls inbound MagicBricks notification emails delivered to <span className="font-mono font-bold text-slate-800">{userEmail}</span> and converts them into the 16 fields.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleFetchMagicBricksGmails}
                      disabled={isProcessing}
                      className="px-4 py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white font-bold text-xs flex items-center gap-2 shadow-sm transition active:scale-95"
                    >
                      <RefreshCw className={`w-3.5 h-3.5 ${isProcessing ? 'animate-spin' : ''}`} />
                      <span>Fetch Recent Responses</span>
                    </button>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-xs">
                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
                      <div className="text-[10px] font-bold text-slate-400 uppercase">Registered Gmail</div>
                      <div className="font-bold text-slate-900 font-mono text-[11px] truncate">{userEmail}</div>
                      <div className="text-[10px] text-emerald-600 flex items-center gap-1 font-semibold">
                        <CheckCircle2 className="w-3 h-3" /> Ready for sync
                      </div>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
                      <div className="text-[10px] font-bold text-slate-400 uppercase">MagicBricks Filter</div>
                      <div className="font-bold text-slate-900 text-xs">from:magicbricks.com</div>
                      <div className="text-[10px] text-slate-500">Subject: "New Lead Alert..."</div>
                    </div>

                    <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200/80 space-y-1">
                      <div className="text-[10px] font-bold text-slate-400 uppercase">16-Field Output</div>
                      <div className="font-bold text-blue-600 text-xs">Automatic Mapping</div>
                      <div className="text-[10px] text-slate-500">+ Inventory matching &amp; dedup</div>
                    </div>
                  </div>
                </div>
              )}

              {/* Sub-Mode 2: Paste Raw MagicBricks Email Text */}
              {mbSubMode === 'paste' && (
                <div className="p-6 bg-white rounded-3xl border border-slate-200 shadow-sm space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                    <div>
                      <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                        <MessageSquareText className="w-4 h-4 text-rose-600" />
                        Inbound MagicBricks Email Text Parser
                      </h4>
                      <p className="text-xs text-slate-500">
                        Paste the raw text of any lead email or notification you received from MagicBricks.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleInsertMagicBricksSample}
                      className="px-3.5 py-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-bold border border-rose-200 transition shrink-0"
                    >
                      Insert Sample MagicBricks Alert
                    </button>
                  </div>

                  <textarea
                    value={mbEmailText}
                    onChange={(e) => setMbEmailText(e.target.value)}
                    placeholder="Paste MagicBricks email alert text here (e.g. Lead ID, Buyer Name, Mobile, Locality, Requirement, Budget)..."
                    rows={8}
                    className="w-full p-4 rounded-2xl border border-slate-300 font-mono text-xs focus:outline-none focus:ring-2 focus:ring-rose-500/20 focus:border-rose-500 transition"
                  />

                  <div className="flex justify-end gap-2">
                    <button
                      type="button"
                      onClick={handleProcessMagicBricksEmailText}
                      disabled={isProcessing || !mbEmailText.trim()}
                      className="px-5 py-2.5 rounded-xl bg-gradient-to-r from-rose-600 to-red-600 hover:from-rose-500 hover:to-red-500 text-white font-bold text-xs flex items-center gap-2 shadow-md transition disabled:opacity-50"
                    >
                      {isProcessing ? (
                        <>
                          <RefreshCw className="w-4 h-4 animate-spin" />
                          <span>Parsing MagicBricks Fields...</span>
                        </>
                      ) : (
                        <>
                          <Sparkles className="w-4 h-4 text-amber-300" />
                          <span>Extract &amp; Map to 16 Fields</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              )}

              {/* Sub-Mode 3: Upload MagicBricks Portal Spreadsheet */}
              {mbSubMode === 'upload' && (
                <div className="p-8 border-2 border-dashed border-rose-300 hover:border-rose-500 bg-rose-50/40 hover:bg-rose-50/80 rounded-3xl cursor-pointer transition text-center flex flex-col items-center justify-center group"
                  onClick={() => mbFileInputRef.current?.click()}
                >
                  <input
                    type="file"
                    ref={mbFileInputRef}
                    onChange={handleMagicBricksFileUpload}
                    accept=".xlsx,.xls,.csv"
                    className="hidden"
                  />
                  <div className="w-16 h-16 rounded-2xl bg-white shadow-md border border-rose-200 flex items-center justify-center mb-4 group-hover:scale-110 transition duration-200">
                    <FileSpreadsheet className="w-8 h-8 text-rose-600" />
                  </div>
                  <h3 className="text-base font-bold text-slate-900 mb-1">
                    Upload MagicBricks Broker Portal Lead Export
                  </h3>
                  <p className="text-xs text-slate-500 max-w-lg mb-3">
                    Accepts the official Excel / CSV export downloaded from your MagicBricks developer or broker dashboard. Automatic column mapping to the 16-field CRM format.
                  </p>
                  <div className="flex items-center gap-2 text-[11px] font-semibold text-slate-600">
                    <span className="px-2 py-0.5 rounded bg-white border border-slate-200">.XLSX</span>
                    <span className="px-2 py-0.5 rounded bg-white border border-slate-200">.CSV</span>
                    <span className="text-rose-600 font-bold ml-1">Auto-aligns MagicBricks columns</span>
                  </div>
                </div>
              )}

              {/* Sub-Mode 4: Real-time Inbound Webhook URL */}
              {mbSubMode === 'webhook' && (
                <div className="p-6 bg-white rounded-3xl border border-slate-200 shadow-sm space-y-4">
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                    <div className="space-y-1">
                      <h4 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                        <Layers className="w-4 h-4 text-rose-600" />
                        MagicBricks Lead Push Webhook API
                      </h4>
                      <p className="text-xs text-slate-500">
                        Configure this webhook URL inside your MagicBricks developer portal to receive instant lead pushes as buyers submit inquiries.
                      </p>
                    </div>

                    <button
                      type="button"
                      onClick={handleSimulateWebhook}
                      disabled={isProcessing}
                      className="px-4 py-2.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-700 font-bold text-xs flex items-center gap-2 border border-rose-200 transition active:scale-95"
                    >
                      <Sparkles className="w-3.5 h-3.5 text-rose-600" />
                      <span>Test Webhook Payload</span>
                    </button>
                  </div>

                  <div className="p-3.5 rounded-2xl bg-slate-900 text-white font-mono text-xs flex items-center justify-between gap-3 border border-slate-800">
                    <div className="truncate text-slate-300">
                      <span className="text-rose-400 font-bold">POST</span> {magicBricksWebhookUrl}
                    </div>
                    <button
                      type="button"
                      onClick={async () => {
                        try {
                          await navigator.clipboard.writeText(magicBricksWebhookUrl);
                          setCopiedWebhook(true);
                          setTimeout(() => setCopiedWebhook(false), 2500);
                        } catch {
                          setErrorMsg('Could not copy automatically. Please select and copy the webhook URL manually.');
                        }
                      }}
                      className="px-3 py-1 bg-slate-800 hover:bg-slate-700 text-slate-200 rounded-lg text-[11px] font-sans font-bold flex items-center gap-1 shrink-0"
                    >
                      <Copy className="w-3 h-3 text-indigo-400" /> {copiedWebhook ? 'Copied!' : 'Copy URL'}
                    </button>
                  </div>
                </div>
              )}

            </div>
          )}

          {/* PARSED DIRECTORY SUMMARY BANNER */}
          {summary && (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-between">
                <div>
                  <div className="text-[11px] font-bold text-slate-500 uppercase">Total Detected</div>
                  <div className="text-2xl font-black text-slate-900 mt-0.5">{summary.totalDetected}</div>
                </div>
                <div className="w-10 h-10 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold">
                  <Layers className="w-5 h-5" />
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-between">
                <div>
                  <div className="text-[11px] font-bold text-slate-500 uppercase">Successfully Parsed</div>
                  <div className="text-2xl font-black text-emerald-600 mt-0.5">{summary.successfullyParsed}</div>
                </div>
                <div className="w-10 h-10 rounded-xl bg-emerald-50 text-emerald-600 flex items-center justify-center font-bold">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-between">
                <div>
                  <div className="text-[11px] font-bold text-slate-500 uppercase">Duplicates Flagged</div>
                  <div className={`text-2xl font-black mt-0.5 ${summary.duplicateCount > 0 ? 'text-amber-600' : 'text-slate-400'}`}>
                    {summary.duplicateCount}
                  </div>
                </div>
                <div className="w-10 h-10 rounded-xl bg-amber-50 text-amber-600 flex items-center justify-center font-bold">
                  <ShieldAlert className="w-5 h-5" />
                </div>
              </div>

              <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm flex items-center justify-between">
                <div>
                  <div className="text-[11px] font-bold text-slate-500 uppercase">Incomplete Records</div>
                  <div className="text-2xl font-black text-slate-700 mt-0.5">{summary.incompleteCount}</div>
                </div>
                <div className="w-10 h-10 rounded-xl bg-slate-100 text-slate-600 flex items-center justify-center font-bold">
                  <AlertTriangle className="w-5 h-5" />
                </div>
              </div>
            </div>
          )}

          {/* PARSED DATA PREVIEW & ACTIONS */}
          {parsedRecords.length > 0 && (
            <div className="space-y-4">
              
              {/* Filter & Action Toolbar */}
              <div className="flex flex-col md:flex-row md:items-center justify-between gap-3 bg-white p-4 rounded-2xl border border-slate-200 shadow-sm">
                
                {/* Search & Filter pills */}
                <div className="flex items-center gap-2 flex-1 max-w-md">
                  <div className="relative flex-1">
                    <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
                    <input
                      type="text"
                      value={searchFilter}
                      onChange={(e) => setSearchFilter(e.target.value)}
                      placeholder="Search parsed leads by name, phone, locality..."
                      className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs focus:outline-none focus:border-blue-500"
                    />
                  </div>

                  <div className="flex items-center gap-1">
                    {(['all', 'valid', 'duplicates', 'matched'] as const).map(mode => (
                      <button
                        key={mode}
                        onClick={() => setFilterMode(mode)}
                        className={`px-2.5 py-1.5 rounded-lg text-[11px] font-bold capitalize transition ${
                          filterMode === mode ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
                        }`}
                      >
                        {mode === 'matched' ? 'Matched Props' : mode}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Structured Data Export Tools */}
                <div className="flex items-center gap-2">
                  <button
                    onClick={handleCopyMarkdown}
                    className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5 transition border border-slate-200"
                    title="Copy exact 16-field table in Markdown format"
                  >
                    <Copy className="w-3.5 h-3.5 text-indigo-600" />
                    <span>{copiedMarkdown ? 'Copied Markdown!' : 'Copy Markdown Table'}</span>
                  </button>

                  <button
                    onClick={handleDownloadJSON}
                    className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-800 text-xs font-bold flex items-center gap-1.5 transition border border-slate-200"
                    title="Download clean structured JSON with 16 headers"
                  >
                    <Download className="w-3.5 h-3.5 text-emerald-600" />
                    <span>{copiedJSON ? 'Downloaded JSON!' : 'Export 16-Field JSON'}</span>
                  </button>
                </div>

              </div>

              {/* 16-Field Schema Structured Table */}
              <div className="bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
                <div className="p-3 bg-slate-50 border-b border-slate-200 flex items-center justify-between text-xs font-bold text-slate-700">
                  <div className="flex items-center gap-2">
                    <FileCheck className="w-4 h-4 text-blue-600" />
                    <span>Parsed Directory Records ({displayRecords.length})</span>
                  </div>
                  <span className="text-[11px] text-slate-400 font-normal">
                    Conforming to the exact 16 Lead &amp; Client Schema fields
                  </span>
                </div>

                <div className="overflow-x-auto max-h-96 custom-scrollbar">
                  <table className="w-full text-left text-xs text-slate-700 border-collapse">
                    <thead className="bg-slate-100/80 sticky top-0 z-10 text-[11px] font-extrabold text-slate-600 uppercase tracking-wider border-b border-slate-200">
                      <tr>
                        <th className="p-3 whitespace-nowrap">#</th>
                        <th className="p-3 whitespace-nowrap">1. Brief Desc</th>
                        <th className="p-3 whitespace-nowrap">2. Name</th>
                        <th className="p-3 whitespace-nowrap">3. Email</th>
                        <th className="p-3 whitespace-nowrap">4. Mobile</th>
                        <th className="p-3 whitespace-nowrap">5. WhatsApp</th>
                        <th className="p-3 whitespace-nowrap">6. Locality</th>
                        <th className="p-3 whitespace-nowrap">7. Requirement Brief</th>
                        <th className="p-3 whitespace-nowrap">8. SALE / Lease</th>
                        <th className="p-3 whitespace-nowrap">9. Contacted By</th>
                        <th className="p-3 whitespace-nowrap">10. Lead Date</th>
                        <th className="p-3 whitespace-nowrap">11. Budget</th>
                        <th className="p-3 whitespace-nowrap">12. Lead Status</th>
                        <th className="p-3 whitespace-nowrap">13. Follow Up 1</th>
                        <th className="p-3 whitespace-nowrap">14. Follow Up 2</th>
                        <th className="p-3 whitespace-nowrap">15. Follow Up 3</th>
                        <th className="p-3 whitespace-nowrap">16. Last Update</th>
                        <th className="p-3 whitespace-nowrap">Inventory Match</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-100">
                      {displayRecords.map((r, i) => (
                        <tr 
                          key={r.id} 
                          className={`hover:bg-slate-50/80 transition ${
                            r.isDuplicate ? 'bg-amber-50/30' : ''
                          }`}
                        >
                          <td className="p-3 font-mono text-[11px] text-slate-400">
                            {i + 1}
                          </td>

                          {/* 1. Brief Desc */}
                          <td className="p-3 font-medium text-slate-900 max-w-[180px] truncate" title={r.briefDesc}>
                            {r.briefDesc || '—'}
                          </td>

                          {/* 2. Name */}
                          <td className="p-3 font-bold text-slate-900 whitespace-nowrap">
                            <div className="flex items-center gap-1.5">
                              <span>{r.name}</span>
                              {r.isDuplicate && (
                                <span 
                                  className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-amber-100 text-amber-800 border border-amber-200"
                                  title={r.duplicateReason}
                                >
                                  Duplicate
                                </span>
                              )}
                            </div>
                          </td>

                          {/* 3. Email */}
                          <td className="p-3 text-slate-600 font-mono text-[11px] whitespace-nowrap">
                            {r.email || '—'}
                          </td>

                          {/* 4. Mobile */}
                          <td className="p-3 font-mono font-semibold text-slate-800 whitespace-nowrap">
                            {r.mobile || '—'}
                          </td>

                          {/* 5. WhatsApp */}
                          <td className="p-3 font-mono text-emerald-700 whitespace-nowrap">
                            {r.whatsApp || r.mobile || '—'}
                          </td>

                          {/* 6. Locality */}
                          <td className="p-3 font-semibold text-slate-800 whitespace-nowrap">
                            {r.locality}
                          </td>

                          {/* 7. Requirement Brief By Client */}
                          <td className="p-3 max-w-[220px] truncate text-slate-600" title={r.requirementBrief}>
                            {r.requirementBrief}
                          </td>

                          {/* 8. SALE / Lease */}
                          <td className="p-3 whitespace-nowrap">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-extrabold ${
                              r.saleOrLease === 'SALE' 
                                ? 'bg-blue-100 text-blue-800' 
                                : 'bg-purple-100 text-purple-800'
                            }`}>
                              {r.saleOrLease}
                            </span>
                          </td>

                          {/* 9. Contacted By */}
                          <td className="p-3 text-slate-700 whitespace-nowrap">
                            {r.contactedBy}
                          </td>

                          {/* 10. Lead Date */}
                          <td className="p-3 font-mono text-[11px] text-slate-600 whitespace-nowrap">
                            {r.leadDate}
                          </td>

                          {/* 11. Budget */}
                          <td className="p-3 font-bold text-slate-900 whitespace-nowrap">
                            {r.budget}
                          </td>

                          {/* 12. Lead Status */}
                          <td className="p-3 whitespace-nowrap">
                            <span className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                              r.leadStatus === 'Closed' ? 'bg-emerald-100 text-emerald-800'
                              : r.leadStatus === 'In Discussion' ? 'bg-indigo-100 text-indigo-800'
                              : r.leadStatus === 'Contacted' ? 'bg-amber-100 text-amber-800'
                              : r.leadStatus === 'Dropped' ? 'bg-red-100 text-red-800'
                              : 'bg-slate-100 text-slate-700'
                            }`}>
                              {r.leadStatus}
                            </span>
                          </td>

                          {/* 13. Follow Up 1 */}
                          <td className="p-3 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                            {r.followUp1 || '—'}
                          </td>

                          {/* 14. Follow Up 2 */}
                          <td className="p-3 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                            {r.followUp2 || '—'}
                          </td>

                          {/* 15. Follow Up 3 */}
                          <td className="p-3 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                            {r.followUp3 || '—'}
                          </td>

                          {/* 16. Last Update */}
                          <td className="p-3 font-mono text-[11px] text-slate-500 whitespace-nowrap">
                            {r.lastUpdate || '—'}
                          </td>

                          {/* Inventory Matching */}
                          <td className="p-3 whitespace-nowrap">
                            {r.matchedPropertiesCount && r.matchedPropertiesCount > 0 ? (
                              <span 
                                className="px-2 py-0.5 rounded-md bg-emerald-50 text-emerald-700 font-bold text-[11px] border border-emerald-200 flex items-center gap-1 cursor-help"
                                title={`Matched Properties: ${r.matchedPropertyCodes?.join(', ')}`}
                              >
                                <Building2 className="w-3 h-3 text-emerald-600" />
                                {r.matchedPropertiesCount} Match{r.matchedPropertiesCount > 1 ? 'es' : ''}
                              </span>
                            ) : (
                              <span className="text-[11px] text-slate-400">0 Match</span>
                            )}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

              </div>

            </div>
          )}

        </div>

        {/* Modal Bottom Footer Actions */}
        <div className="p-5 bg-white border-t border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="text-xs text-slate-500 font-medium">
            {parsedRecords.length > 0 ? (
              <span>
                Ready to commit <strong className="text-slate-900">{parsedRecords.filter(r => !r.isDuplicate).length}</strong> new valid records to CRM Directory &amp; Leads.
              </span>
            ) : (
              <span>Please select a file or paste unstructured chat to begin.</span>
            )}
          </div>

          <div className="flex items-center gap-2.5">
            <button
              onClick={onClose}
              className="px-4 py-2.5 rounded-xl border border-slate-200 text-slate-700 hover:bg-slate-100 font-semibold text-xs transition"
            >
              Cancel
            </button>

            {parsedRecords.length > 0 && (
              <button
                onClick={handleCommit}
                className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs flex items-center gap-2 shadow-lg shadow-blue-600/20 transition active:scale-95 cursor-pointer"
                id="commit-directory-import-btn"
              >
                <CheckCircle2 className="w-4 h-4" />
                <span>Commit to Directory &amp; CRM Leads</span>
              </button>
            )}
          </div>
        </div>

      </div>

    </div>
  );
};
