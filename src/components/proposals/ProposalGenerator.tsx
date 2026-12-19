import React, { useState, useEffect } from 'react';
import { 
  FileText, 
  Sparkles, 
  Plus, 
  Send, 
  Printer, 
  CheckCircle2, 
  Download, 
  Share2, 
  Building2, 
  QrCode, 
  ShieldCheck, 
  MapPin, 
  Check, 
  X,
  MessageCircle
} from 'lucide-react';
import { Proposal, BaseProperty, Client } from '../../types';
import { generateAIProposal } from '../../services/aiService';

interface ProposalProps {
  proposals: Proposal[];
  properties: BaseProperty[];
  clients: Client[];
  onAddProposal: (proposal: Proposal) => void;
  preselectedProperty?: BaseProperty | null;
}

export const ProposalGenerator: React.FC<ProposalProps> = ({
  proposals,
  properties,
  clients,
  onAddProposal,
  preselectedProperty
}) => {
  const [selectedPropertyIds, setSelectedPropertyIds] = useState<string[]>(
    preselectedProperty ? [preselectedProperty.id] : [properties[0]?.id].filter(Boolean)
  );
  const [clientName, setClientName] = useState('');
  const [companyLogo, setCompanyLogo] = useState('');
  const [companyName, setCompanyName] = useState('V ASSETRAA');
  const [gstPanNumber, setGstPanNumber] = useState('');
  
  const [proposedPrice, setProposedPrice] = useState(0);
  const [maintenanceCharges, setMaintenanceCharges] = useState(0); // INR / Sq. ft. / Month
  const [carParkingCharges, setCarParkingCharges] = useState(0); // INR / Slot / Month
  const [rentEscalation, setRentEscalation] = useState('5% Per Annum');
  const [interestFreeSecurityDepositMonths, setInterestFreeSecurityDepositMonths] = useState(6);
  const [leaseTermYears, setLeaseTermYears] = useState(3);
  const [lockInYears, setLockInYears] = useState(1);
  const [availability, setAvailability] = useState('Immediate');
  
  const [fitoutRentFreeDays, setFitoutRentFreeDays] = useState(30);
  const [specialTerms, setSpecialTerms] = useState('');
  
  const [isGenerating, setIsGenerating] = useState(false);
  const [generatedDraft, setGeneratedDraft] = useState<any>(null);
  const [statusNotice, setStatusNotice] = useState<{ type: 'success' | 'info'; text: string } | null>(null);
  const [previewProposalNumber] = useState(
    () => `PROP-${new Date().getFullYear()}-${String(Math.floor(1000 + Math.random() * 9000))}`
  );

  useEffect(() => {
    if (preselectedProperty) {
      setSelectedPropertyIds([preselectedProperty.id]);
      if (preselectedProperty.price) {
        setProposedPrice(preselectedProperty.price);
      }
    }
  }, [preselectedProperty]);

  const showNotice = (type: 'success' | 'info', text: string) => {
    setStatusNotice({ type, text });
    setTimeout(() => setStatusNotice(null), 4000);
  };

  const togglePropertySelection = (propId: string) => {
    if (selectedPropertyIds.includes(propId)) {
      if (selectedPropertyIds.length === 1) return;
      setSelectedPropertyIds(selectedPropertyIds.filter(id => id !== propId));
    } else {
      if (selectedPropertyIds.length >= 3) {
        showNotice('info', 'You can select up to 3 properties for a bundled proposal.');
        return;
      }
      setSelectedPropertyIds([...selectedPropertyIds, propId]);
    }
  };

  const selectedPropsList = properties.filter(p => selectedPropertyIds.includes(p.id));

  const handleGenerateAIDraft = async () => {
    setIsGenerating(true);
    try {
      const primaryProp = selectedPropsList[0] || properties[0];
      const res = await generateAIProposal({
        clientName: clientName || 'Valued Client',
        propertyTitle: primaryProp ? primaryProp.title : 'Selected Property',
        propertyType: primaryProp ? primaryProp.type : 'Commercial',
        proposedPrice,
        specialTerms
      });
      setGeneratedDraft(res);
    } finally {
      setIsGenerating(false);
    }
  };

  const handleSaveProposal = () => {
    const primaryProp = selectedPropsList[0] || properties[0];
    const validUntilDate = new Date(Date.now() + 86400000 * 30).toISOString().split('T')[0];
    const newPropDoc: Proposal = {
      id: `prop-doc-${Date.now()}`,
      proposalNumber: previewProposalNumber,
      title: `Lease Proposal - ${primaryProp?.title || 'Commercial Space'}`,
      clientName: clientName || 'Client Entity',
      propertyTitle: primaryProp?.title || 'Commercial Property',
      propertyType: primaryProp?.type || 'Commercial',
      askingPrice: primaryProp?.price || 0,
      proposedPrice,
      leaseTermMonths: leaseTermYears * 12,
      leaseTermYears,
      lockInYears,
      rentEscalation,
      maintenanceCharges,
      carParkingCharges,
      interestFreeSecurityDepositMonths,
      availability,
      specialTerms,
      validUntil: validUntilDate,
      status: 'Sent',
      createdAt: new Date().toISOString().split('T')[0]
    };

    onAddProposal(newPropDoc);
    showNotice('success', 'Branded proposal saved and ready for client delivery.');
  };

  const handlePrintPDF = () => {
    window.print();
  };

  const handleSendWhatsApp = () => {
    const text = encodeURIComponent(`Hello ${clientName || 'there'}, here is your branded commercial lease proposal from ${companyName}. Review the term sheet and let us know if you have any questions.`);
    const anchor = document.createElement('a');
    anchor.href = `https://wa.me/?text=${text}`;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    document.body.appendChild(anchor);
    anchor.click();
    document.body.removeChild(anchor);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {statusNotice && (
        <div className={`fixed top-5 right-5 z-50 px-4 py-3 rounded-2xl shadow-xl border text-xs font-bold flex items-center gap-2 ${
          statusNotice.type === 'success'
            ? 'bg-slate-900 text-white border-emerald-500/40'
            : 'bg-slate-900 text-white border-blue-500/40'
        }`}>
          <CheckCircle2 className={`w-4 h-4 ${statusNotice.type === 'success' ? 'text-emerald-400' : 'text-blue-400'}`} />
          <span>{statusNotice.text}</span>
        </div>
      )}
      
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 p-5 bg-white rounded-2xl border border-slate-200/80 shadow-sm">
        <div>
          <div className="flex items-center gap-2 mb-1">
            <span className="px-2.5 py-0.5 rounded-md bg-blue-50 text-blue-700 text-xs font-bold border border-blue-200">
              Enterprise Document Engine
            </span>
            <span className="text-xs text-slate-500 font-medium">Generate Branded Multi-Property Proposals</span>
          </div>
          <h1 className="text-xl font-bold text-slate-900 tracking-tight">Executive Proposal & Term Sheet Generator</h1>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={handlePrintPDF}
            className="px-3 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 font-bold text-xs rounded-xl flex items-center gap-1.5 transition"
            id="print-proposal-btn"
          >
            <Printer className="w-4 h-4 text-slate-600" />
            Print / Save PDF
          </button>
          <button
            onClick={handleSendWhatsApp}
            className="px-3 py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs rounded-xl flex items-center gap-1.5 shadow-md transition"
            id="whatsapp-proposal-btn"
          >
            <MessageCircle className="w-4 h-4" />
            Send WhatsApp
          </button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left Inputs Config (5 Cols) */}
        <div className="lg:col-span-5 p-5 bg-white rounded-2xl border border-slate-200/80 shadow-sm space-y-4 text-xs">
          <h2 className="font-bold text-sm text-slate-900 border-b pb-2 flex items-center gap-2">
            <FileText className="w-4 h-4 text-blue-600" />
            Proposal Configuration & Multi-Select
          </h2>

          {/* Multi Property Selector */}
          <div>
            <label className="font-bold text-slate-700 block mb-1">Select Properties to Include (Max 3)</label>
            <div className="space-y-1.5 max-h-40 overflow-y-auto border border-slate-200 rounded-xl p-2 bg-slate-50/50">
              {properties.map(p => {
                const isChecked = selectedPropertyIds.includes(p.id);
                return (
                  <div
                    key={p.id}
                    onClick={() => togglePropertySelection(p.id)}
                    className={`p-2 rounded-lg border text-xs cursor-pointer flex items-center justify-between transition ${
                      isChecked ? 'bg-blue-50 border-blue-300 text-blue-900 font-bold' : 'bg-white border-slate-200 text-slate-700'
                    }`}
                  >
                    <div>
                      <span className="font-mono text-[10px] text-slate-400 block">{p.code}</span>
                      {p.title}
                    </div>
                    <span className="text-[11px] font-extrabold text-blue-700">₹{p.price}/sqft</span>
                  </div>
                );
              })}
            </div>
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">Client / Executive Entity</label>
            <input 
              type="text" 
              value={clientName} 
              onChange={e => setClientName(e.target.value)}
              className="w-full p-2.5 border border-slate-200 rounded-xl font-medium"
            />
          </div>

          {/* Commercial Terms Grid */}
          <div className="p-3 bg-slate-50 rounded-xl border border-slate-200 space-y-3">
            <h3 className="font-bold text-slate-800 text-xs">Commercial Term Sheet Inputs</h3>
            
            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="font-bold text-slate-600 block mb-0.5">Offered Rent Rate (INR/sqft)</label>
                <input 
                  type="number" 
                  value={proposedPrice} 
                  onChange={e => setProposedPrice(Number(e.target.value))}
                  className="w-full p-2 border border-slate-200 rounded-lg bg-white font-bold"
                />
              </div>
              <div>
                <label className="font-bold text-slate-600 block mb-0.5">Maintenance Charges (INR / Sq. ft. / Mo)</label>
                <input 
                  type="number" 
                  value={maintenanceCharges} 
                  onChange={e => setMaintenanceCharges(Number(e.target.value))}
                  className="w-full p-2 border border-slate-200 rounded-lg bg-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="font-bold text-slate-600 block mb-0.5">Car Parking Charges (INR / Slot / Mo)</label>
                <input 
                  type="number" 
                  value={carParkingCharges} 
                  onChange={e => setCarParkingCharges(Number(e.target.value))}
                  className="w-full p-2 border border-slate-200 rounded-lg bg-white"
                />
              </div>
              <div>
                <label className="font-bold text-slate-600 block mb-0.5">Rent Escalation</label>
                <input 
                  type="text" 
                  value={rentEscalation} 
                  onChange={e => setRentEscalation(e.target.value)}
                  placeholder="e.g. 15% Every 3 Years"
                  className="w-full p-2 border border-slate-200 rounded-lg bg-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div>
                <label className="font-bold text-slate-600 block mb-0.5">Interest Free Deposit (Months)</label>
                <input 
                  type="number" 
                  value={interestFreeSecurityDepositMonths} 
                  onChange={e => setInterestFreeSecurityDepositMonths(Number(e.target.value))}
                  className="w-full p-2 border border-slate-200 rounded-lg bg-white"
                />
              </div>
              <div>
                <label className="font-bold text-slate-600 block mb-0.5">Availability Status</label>
                <input 
                  type="text" 
                  value={availability} 
                  onChange={e => setAvailability(e.target.value)}
                  placeholder="e.g. Immediate Possession"
                  className="w-full p-2 border border-slate-200 rounded-lg bg-white"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label className="font-bold text-slate-600 block mb-0.5">Lease Term (Yrs)</label>
                <input 
                  type="number" 
                  value={leaseTermYears} 
                  onChange={e => setLeaseTermYears(Number(e.target.value))}
                  className="w-full p-2 border border-slate-200 rounded-lg bg-white"
                />
              </div>
              <div>
                <label className="font-bold text-slate-600 block mb-0.5">Lock-in Period (Yrs)</label>
                <input 
                  type="number" 
                  value={lockInYears} 
                  onChange={e => setLockInYears(Number(e.target.value))}
                  className="w-full p-2 border border-slate-200 rounded-lg bg-white"
                />
              </div>
              <div>
                <label className="font-bold text-slate-600 block mb-0.5">Fit-out Free (Days)</label>
                <input 
                  type="number" 
                  value={fitoutRentFreeDays} 
                  onChange={e => setFitoutRentFreeDays(Number(e.target.value))}
                  className="w-full p-2 border border-slate-200 rounded-lg bg-white"
                />
              </div>
            </div>
          </div>

          <div>
            <label className="font-bold text-slate-700 block mb-1">Special Covenants / Terms</label>
            <textarea 
              rows={3} 
              value={specialTerms} 
              onChange={e => setSpecialTerms(e.target.value)}
              className="w-full p-2.5 border border-slate-200 rounded-xl"
            />
          </div>

          <div className="flex gap-2 pt-2">
            <button
              onClick={handleGenerateAIDraft}
              disabled={isGenerating}
              className="flex-1 py-2.5 bg-purple-600 hover:bg-purple-500 text-white font-bold rounded-xl shadow-md flex items-center justify-center gap-1.5 transition"
            >
              <Sparkles className="w-4 h-4" />
              {isGenerating ? 'AI Drafting...' : 'AI Enhance Terms'}
            </button>

            <button
              onClick={handleSaveProposal}
              className="flex-1 py-2.5 bg-blue-600 hover:bg-blue-500 text-white font-bold rounded-xl shadow-md flex items-center justify-center gap-1.5 transition"
            >
              <Send className="w-4 h-4" />
              Save Proposal
            </button>
          </div>

        </div>

        {/* Right Live Branded Proposal Document Preview (7 Cols) */}
        <div className="lg:col-span-7 bg-white p-6 sm:p-8 rounded-3xl border border-slate-300 shadow-xl space-y-6 print:shadow-none print:border-none print:p-0">
          
          {/* Header Branding */}
          <div className="flex items-center justify-between border-b-2 border-slate-900 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-slate-900 text-white flex items-center justify-center font-black text-xl tracking-tighter">
                VA
              </div>
              <div>
                <h2 className="font-extrabold text-sm text-slate-900 tracking-tight">{companyName}</h2>
                <p className="text-[10px] text-slate-500 font-medium">{gstPanNumber}</p>
              </div>
            </div>

            <div className="text-right">
              <span className="px-2.5 py-1 rounded bg-slate-100 text-slate-900 font-mono font-extrabold text-[10px]">
                {previewProposalNumber}
              </span>
              <p className="text-[10px] text-slate-400 mt-1">Date: {new Date().toLocaleDateString()}</p>
            </div>
          </div>

          {/* Recipient */}
          <div className="bg-slate-50 p-4 rounded-2xl border border-slate-200 text-xs space-y-1">
            <span className="text-[10px] uppercase font-bold text-blue-700 tracking-wider">Formal Proposal Presented To</span>
            <h3 className="font-extrabold text-slate-900 text-sm">{clientName}</h3>
            <p className="text-slate-600">Attn: Real Estate Advisory Board & Procurement Team</p>
          </div>

          {/* AI Executive Summary if available */}
          {generatedDraft && (
            <div className="p-4 bg-purple-50/70 border border-purple-200 rounded-2xl text-xs space-y-2">
              <div className="flex items-center gap-1.5 text-purple-900 font-bold">
                <Sparkles className="w-4 h-4 text-purple-600" /> Executive Cover Brief
              </div>
              <p className="text-purple-950 font-medium leading-relaxed">{generatedDraft.executiveSummary}</p>
            </div>
          )}

          {/* Proposed Property Assets Table */}
          <div className="space-y-3">
            <h4 className="font-bold text-xs text-slate-900 uppercase tracking-wider">Proposed Property Options</h4>
            
            <div className="border border-slate-200 rounded-2xl overflow-hidden text-xs">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-200 font-bold text-slate-700">
                    <th className="p-3">Asset & Location</th>
                    <th className="p-3">Offered / Carpet Area</th>
                    <th className="p-3">Asking Price</th>
                    <th className="p-3 text-right">Offered Rate</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {selectedPropsList.map(prop => (
                    <tr key={prop.id}>
                      <td className="p-3 font-medium text-slate-900">
                        <div className="font-bold">{prop.title}</div>
                        <div className="text-[10px] text-slate-500">{prop.city}, {prop.state}</div>
                      </td>
                      <td className="p-3 text-slate-700 font-semibold">
                        {((prop.type === 'Commercial'
                          ? (prop.superBuiltUpOfferedBuildingSqFt || prop.commercialDetails?.superBuiltUpOfferedBuildingSqFt || prop.superBuiltUpAreaSqFt || prop.carpetAreaSqFt)
                          : prop.carpetAreaSqFt) || 0).toLocaleString()} sqft
                      </td>
                      <td className="p-3 text-slate-500">₹{prop.price}/sqft</td>
                      <td className="p-3 text-right font-bold text-blue-700">₹{proposedPrice}/sqft</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Commercial Term Matrix */}
          <div className="space-y-3">
            <h4 className="font-bold text-xs text-slate-900 uppercase tracking-wider flex items-center justify-between">
              <span>Commercial Term Sheet Summary</span>
              <span className="text-[10px] font-semibold text-blue-600 bg-blue-50 px-2 py-0.5 rounded border border-blue-200">Non-Binding Term Sheet</span>
            </h4>
            
            <div className="border border-slate-200 rounded-2xl overflow-hidden text-xs bg-slate-50/50">
              <table className="w-full text-left border-collapse">
                <tbody className="divide-y divide-slate-200">
                  <tr className="bg-white">
                    <td className="p-3 font-bold text-slate-700 w-1/2">Maintenance Charges (INR / Sq. ft. / Month)</td>
                    <td className="p-3 font-extrabold text-slate-900">INR {maintenanceCharges} / Sq. ft. / Month</td>
                  </tr>
                  <tr className="bg-slate-50/60">
                    <td className="p-3 font-bold text-slate-700">Car Parking Charges (INR / Slot / Month)</td>
                    <td className="p-3 font-extrabold text-slate-900">INR {(carParkingCharges || 0).toLocaleString()} / Slot / Month</td>
                  </tr>
                  <tr className="bg-white">
                    <td className="p-3 font-bold text-slate-700">Rent Escalation</td>
                    <td className="p-3 font-extrabold text-slate-900">{rentEscalation}</td>
                  </tr>
                  <tr className="bg-slate-50/60">
                    <td className="p-3 font-bold text-slate-700">Interest Free Refundable Security Deposit</td>
                    <td className="p-3 font-extrabold text-slate-900">{interestFreeSecurityDepositMonths} Months Rent</td>
                  </tr>
                  <tr className="bg-white">
                    <td className="p-3 font-bold text-slate-700">Lease Term & Lock-in Period (Years)</td>
                    <td className="p-3 font-extrabold text-slate-900">
                      Lease Term: <span className="text-blue-700">{leaseTermYears} Years</span> &nbsp;|&nbsp; Lock-in: <span className="text-blue-700">{lockInYears} Years</span>
                    </td>
                  </tr>
                  <tr className="bg-slate-50/60">
                    <td className="p-3 font-bold text-slate-700">Availability</td>
                    <td className="p-3 font-extrabold text-emerald-700 flex items-center gap-1.5">
                      <Check className="w-3.5 h-3.5 text-emerald-600" />
                      {availability}
                    </td>
                  </tr>
                  <tr className="bg-white">
                    <td className="p-3 font-bold text-slate-700">Fit-Out Rent-Free Period</td>
                    <td className="p-3 font-semibold text-slate-800">{fitoutRentFreeDays} Days Free</td>
                  </tr>
                  <tr className="bg-slate-50/60">
                    <td className="p-3 font-bold text-slate-700">Special Terms & Covenants</td>
                    <td className="p-3 font-medium text-slate-800">{specialTerms}</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          {/* Footer QR Verification & Signoff */}
          <div className="pt-6 border-t-2 border-slate-200 flex items-center justify-between text-xs text-slate-500">
            <div className="flex items-center gap-3">
              <QrCode className="w-10 h-10 text-slate-800 shrink-0" />
              <div>
                <span className="font-bold text-slate-800 block text-[11px]">Official Digital Verification</span>
                <span className="text-[10px] text-slate-400">Scan to verify authentic lease proposal credentials</span>
              </div>
            </div>

            <div className="text-right">
              <span className="font-bold text-slate-900 block">V ASSETRAA Advisory Group</span>
              <span className="text-[10px] text-slate-400">Authorized Signatory</span>
            </div>
          </div>

        </div>

      </div>

    </div>
  );
};
