import React, { useState } from 'react';
import { FileText, Download, UploadCloud, CheckCircle2, Info } from 'lucide-react';
import { DocumentItem } from '../../types';

interface DocumentVaultProps {
  documents: DocumentItem[];
  onUploadDoc: (doc: DocumentItem) => void;
}

export const DocumentVault: React.FC<DocumentVaultProps> = ({
  documents,
  onUploadDoc
}) => {
  const [activeCategory, setActiveCategory] = useState<string>('All');
  const [showUpload, setShowUpload] = useState(false);
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState<any>('Brochure');
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [notice, setNotice] = useState<string | null>(null);

  const categories = ['All', 'Brochure', 'Title Deed', 'NOC', 'Floor Plan', 'Lease Agreement'];

  const filtered = documents.filter(d => activeCategory === 'All' || d.category === activeCategory);

  const showNotice = (msg: string) => {
    setNotice(msg);
    setTimeout(() => setNotice(null), 4000);
  };

  const formatFileSize = (bytes: number) => {
    if (bytes >= 1024 * 1024) return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  };

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedTitle = title.trim();
    if (!cleanedTitle) return;

    const finalize = (fileUrl: string, sizeLabel: string, fileType: string) => {
      const newDoc: DocumentItem = {
        id: `doc-${Date.now()}`,
        title: cleanedTitle,
        category,
        fileSize: sizeLabel,
        fileType,
        uploadDate: new Date().toISOString().split('T')[0],
        uploadedBy: 'Workspace User',
        url: fileUrl
      };
      onUploadDoc(newDoc);
      setShowUpload(false);
      setTitle('');
      setSelectedFile(null);
      showNotice(`Saved "${cleanedTitle}" to V ASSETRAA Document Vault.`);
    };

    if (selectedFile) {
      const ext = selectedFile.name.split('.').pop()?.toUpperCase() || 'FILE';
      if (selectedFile.size <= 1024 * 512) {
        const reader = new FileReader();
        reader.onload = () => finalize(String(reader.result || '#'), formatFileSize(selectedFile.size), ext);
        reader.onerror = () => finalize('#', formatFileSize(selectedFile.size), ext);
        reader.readAsDataURL(selectedFile);
      } else {
        finalize('#', formatFileSize(selectedFile.size), ext);
      }
    } else {
      finalize('#', '—', 'PDF');
    }
  };

  const handleDownload = (docItem: DocumentItem) => {
    if (docItem.url && docItem.url !== '#') {
      const a = document.createElement('a');
      a.href = docItem.url;
      a.download = docItem.title;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      return;
    }

    const summary = [
      `V ASSETRAA Document Record`,
      `Title: ${docItem.title}`,
      `Category: ${docItem.category}`,
      `File Type: ${docItem.fileType}`,
      `File Size: ${docItem.fileSize}`,
      `Uploaded: ${docItem.uploadDate}`
    ].join('\n');
    const blob = new Blob([summary], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${docItem.title.replace(/[^a-zA-Z0-9_-]+/g, '_')}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showNotice(`Downloaded record summary for "${docItem.title}".`);
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      {notice && (
        <div className="fixed top-5 right-5 z-50 bg-slate-900 text-white px-4 py-3 rounded-2xl shadow-xl border border-emerald-500/40 text-xs font-bold flex items-center gap-2">
          <CheckCircle2 className="w-4 h-4 text-emerald-400" />
          <span>{notice}</span>
        </div>
      )}

      <div className="flex justify-between items-center p-5 bg-white rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-slate-900">V ASSETRAA Document Vault</h1>
          <p className="text-xs text-slate-500">Centralized repository for property floor plans, brochures, NOCs, and title deeds</p>
        </div>
        <button
          onClick={() => setShowUpload(true)}
          className="px-4 py-2 bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-2 cursor-pointer"
        >
          <UploadCloud className="w-4 h-4" />
          Upload Document
        </button>
      </div>

      <div className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm flex items-center gap-2 overflow-x-auto">
        {categories.map(c => (
          <button
            key={c}
            onClick={() => setActiveCategory(c)}
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition cursor-pointer ${activeCategory === c ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'}`}
          >
            {c}
          </button>
        ))}
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map(doc => (
            <div key={doc.id} className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between gap-2">
              <div className="flex items-center gap-3 min-w-0">
                <div className="p-3 rounded-2xl bg-blue-50 text-blue-600 font-bold shrink-0">
                  <FileText className="w-6 h-6" />
                </div>
                <div className="min-w-0">
                  <h3 className="font-bold text-xs text-slate-900 line-clamp-1">{doc.title}</h3>
                  <p className="text-[10px] text-slate-400">{doc.category} • {doc.fileSize} • {doc.uploadDate}</p>
                </div>
              </div>
              <button
                onClick={() => handleDownload(doc)}
                className="p-2 rounded-xl bg-slate-100 hover:bg-blue-50 hover:text-blue-600 text-slate-600 transition shrink-0 cursor-pointer"
                title="Download document"
              >
                <Download className="w-4 h-4" />
              </button>
            </div>
          ))}
        </div>
      ) : (
        <div className="p-12 text-center bg-white rounded-2xl border border-slate-200/80 shadow-sm space-y-3">
          <div className="w-14 h-14 rounded-full bg-blue-50 text-blue-600 flex items-center justify-center mx-auto">
            <FileText className="w-7 h-7" />
          </div>
          <h3 className="text-base font-bold text-slate-800">
            {activeCategory !== 'All' ? `No ${activeCategory} files found` : 'No Documents Uploaded Yet'}
          </h3>
          <p className="text-xs text-slate-500 max-w-md mx-auto leading-relaxed">
            Store property brochures, sanctioned plans, NOCs, clear title deeds, and signed lease agreements.
          </p>
          <div className="pt-2">
            <button
              onClick={() => setShowUpload(true)}
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs inline-flex items-center gap-2 shadow-lg shadow-blue-600/20 transition cursor-pointer"
            >
              <UploadCloud className="w-4 h-4" /> Upload First Document
            </button>
          </div>
        </div>
      )}

      {showUpload && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl p-6 shadow-2xl space-y-4">
            <h3 className="font-bold text-sm text-slate-900 border-b pb-2">Upload to V ASSETRAA Document Vault</h3>
            <form onSubmit={handleUpload} className="space-y-3 text-xs">
              <div>
                <label className="font-bold block mb-1">Document Title *</label>
                <input required type="text" value={title} onChange={e => setTitle(e.target.value)} className="w-full p-2 border rounded-xl" placeholder="e.g. One Horizon Floor Plan" />
              </div>
              <div>
                <label className="font-bold block mb-1">Category</label>
                <select value={category} onChange={e => setCategory(e.target.value as any)} className="w-full p-2 border rounded-xl font-bold">
                  <option value="Brochure">Brochure</option>
                  <option value="Title Deed">Title Deed</option>
                  <option value="NOC">NOC</option>
                  <option value="Floor Plan">Floor Plan</option>
                  <option value="Lease Agreement">Lease Agreement</option>
                </select>
              </div>
              <div>
                <label className="font-bold block mb-1">Attach File (Optional)</label>
                <input
                  type="file"
                  onChange={e => setSelectedFile(e.target.files?.[0] || null)}
                  className="w-full p-2 border rounded-xl bg-slate-50 text-[11px]"
                />
                <p className="text-[10px] text-slate-400 mt-1 flex items-center gap-1">
                  <Info className="w-3 h-3" /> Files up to 512 KB are stored directly for instant download.
                </p>
              </div>
              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setShowUpload(false)} className="px-3 py-2 bg-slate-100 rounded-xl font-bold cursor-pointer">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-xl font-bold cursor-pointer">Save Document</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
