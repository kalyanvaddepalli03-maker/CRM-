import React, { useState } from 'react';
import { FolderGit2, FileText, Download, Plus, UploadCloud, Search } from 'lucide-react';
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

  const categories = ['All', 'Brochure', 'Title Deed', 'NOC', 'Floor Plan', 'Lease Agreement'];

  const filtered = documents.filter(d => activeCategory === 'All' || d.category === activeCategory);

  const handleUpload = (e: React.FormEvent) => {
    e.preventDefault();
    const newDoc: DocumentItem = {
      id: `doc-${Date.now()}`,
      title,
      category,
      fileSize: '4.5 MB',
      fileType: 'PDF',
      uploadDate: new Date().toISOString().split('T')[0],
      uploadedBy: 'Sarah Jenkins',
      url: '#'
    };
    onUploadDoc(newDoc);
    setShowUpload(false);
    setTitle('');
  };

  return (
    <div className="space-y-6 animate-in fade-in duration-300">
      <div className="flex justify-between items-center p-5 bg-white rounded-2xl border border-slate-200 shadow-sm">
        <div>
          <h1 className="text-xl font-bold text-slate-900">Supabase Document Vault & Storage Bucket</h1>
          <p className="text-xs text-slate-500">Encrypted cloud bucket for property floor plans, brochures, and NOC title deeds</p>
        </div>
        <button
          onClick={() => setShowUpload(true)}
          className="px-4 py-2 bg-blue-600 text-white font-bold text-xs rounded-xl shadow-md flex items-center gap-2"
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
            className={`px-3 py-1.5 rounded-xl text-xs font-semibold whitespace-nowrap transition ${activeCategory === c ? 'bg-slate-900 text-white' : 'bg-slate-100 text-slate-600'}`}
          >
            {c}
          </button>
        ))}
      </div>

      {filtered.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filtered.map(doc => (
            <div key={doc.id} className="p-4 bg-white rounded-2xl border border-slate-200 shadow-sm flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-3 rounded-2xl bg-blue-50 text-blue-600 font-bold">
                  <FileText className="w-6 h-6" />
                </div>
                <div>
                  <h3 className="font-bold text-xs text-slate-900 line-clamp-1">{doc.title}</h3>
                  <p className="text-[10px] text-slate-400">{doc.category} • {doc.fileSize} • {doc.uploadDate}</p>
                </div>
              </div>
              <button 
                onClick={() => alert(`Downloading ${doc.title}...`)}
                className="p-2 rounded-xl bg-slate-100 hover:bg-blue-50 hover:text-blue-600 text-slate-600 transition"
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
              className="px-5 py-2.5 rounded-xl bg-blue-600 hover:bg-blue-500 text-white font-bold text-xs inline-flex items-center gap-2 shadow-lg shadow-blue-600/20 transition"
            >
              <UploadCloud className="w-4 h-4" /> Upload First Document
            </button>
          </div>
        </div>
      )}

      {showUpload && (
        <div className="fixed inset-0 z-50 bg-slate-950/80 flex items-center justify-center p-4">
          <div className="bg-white w-full max-w-md rounded-2xl p-6 shadow-2xl space-y-4">
            <h3 className="font-bold text-sm text-slate-900 border-b pb-2">Upload File to Supabase Bucket</h3>
            <form onSubmit={handleUpload} className="space-y-3 text-xs">
              <div>
                <label className="font-bold block mb-1">Document Title *</label>
                <input required type="text" value={title} onChange={e => setTitle(e.target.value)} className="w-full p-2 border rounded-xl" />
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
              <div className="pt-2 flex justify-end gap-2">
                <button type="button" onClick={() => setShowUpload(false)} className="px-3 py-2 bg-slate-100 rounded-xl font-bold">Cancel</button>
                <button type="submit" className="px-4 py-2 bg-blue-600 text-white rounded-xl font-bold">Upload File</button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
