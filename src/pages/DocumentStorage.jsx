import { useState } from 'react';
import { Upload, FileText, Download, Trash2, Plus } from 'lucide-react';

const DOCUMENT_TYPES = [
  { id: 'hall-ticket', label: '🎫 Hall Tickets', description: 'Exam admission tickets' },
  { id: 'result', label: '📊 Results', description: 'Exam result certificates' },
  { id: 'answer-key', label: '📝 Answer Keys', description: 'Official answer keys' },
  { id: 'admit-card', label: '🆔 Admit Card', description: 'Counseling admit cards' },
  { id: 'documents', label: '📄 Documents', description: 'Other important docs' },
];

export default function DocumentStorage() {
  const [documents, setDocuments] = useState([
    { id: 1, type: 'hall-ticket', name: 'JEE Main Admit Card', date: '2026-03-01', size: '2.4 MB' },
    { id: 2, type: 'result', name: 'JEE Main Result', date: '2026-05-26', size: '1.8 MB' },
  ]);
  const [selectedType, setSelectedType] = useState('');

  const filteredDocs = selectedType
    ? documents.filter(doc => doc.type === selectedType)
    : documents;

  const handleAddDocument = () => {
    alert('Upload feature - in production, integrate with Firebase Storage');
  };

  const handleDeleteDocument = (id) => {
    if (window.confirm('Delete this document?')) {
      setDocuments(documents.filter(doc => doc.id !== id));
    }
  };

  const totalSize = documents.reduce((sum, doc) => {
    const size = parseFloat(doc.size);
    return sum + size;
  }, 0);

  return (
    <div className="p-4 md:p-8 pb-20">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">Document Storage</h1>
        <p className="text-slate-600">Upload and organize your important exam documents</p>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
        <StatCard label="Total Documents" value={documents.length} icon="📄" />
        <StatCard label="Storage Used" value={`${totalSize.toFixed(1)} MB`} icon="💾" />
        <StatCard label="Document Types" value={DOCUMENT_TYPES.length} icon="📂" />
      </div>

      {/* Upload Area */}
      <div className="bg-white rounded-xl shadow-md p-8 mb-8 border-2 border-dashed border-slate-300">
        <div className="text-center">
          <Upload size={48} className="mx-auto mb-4 text-slate-400" />
          <h3 className="text-lg font-bold text-slate-900 mb-2">Upload Documents</h3>
          <p className="text-slate-600 mb-6">Drag and drop your files or click to browse</p>
          <button
            onClick={handleAddDocument}
            className="inline-flex items-center gap-2 px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium transition"
          >
            <Plus size={20} />
            Add Document
          </button>
        </div>
      </div>

      {/* Document Type Tabs */}
      <div className="mb-6 flex gap-2 flex-wrap">
        <button
          onClick={() => setSelectedType('')}
          className={`px-4 py-2 rounded-lg font-medium transition ${
            selectedType === ''
              ? 'bg-primary-600 text-white'
              : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
          }`}
        >
          All Documents ({documents.length})
        </button>
        {DOCUMENT_TYPES.map(type => {
          const count = documents.filter(doc => doc.type === type.id).length;
          return (
            <button
              key={type.id}
              onClick={() => setSelectedType(type.id)}
              className={`px-4 py-2 rounded-lg font-medium transition ${
                selectedType === type.id
                  ? 'bg-primary-600 text-white'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
              }`}
            >
              {type.label.split(' ')[0]} ({count})
            </button>
          );
        })}
      </div>

      {/* Documents List */}
      <div className="bg-white rounded-xl shadow-md overflow-hidden">
        {filteredDocs.length === 0 ? (
          <div className="p-8 text-center text-slate-600">
            <FileText size={48} className="mx-auto mb-4 text-slate-300" />
            <p>No documents uploaded yet</p>
          </div>
        ) : (
          <div className="divide-y divide-slate-200">
            {filteredDocs.map(doc => {
              const docType = DOCUMENT_TYPES.find(t => t.id === doc.type);
              return (
                <div key={doc.id} className="p-6 hover:bg-slate-50 transition flex items-center justify-between">
                  <div className="flex items-center gap-4 flex-1">
                    <div className="text-3xl">{docType?.label.split(' ')[0]}</div>
                    <div>
                      <h3 className="font-semibold text-slate-900">{doc.name}</h3>
                      <p className="text-sm text-slate-600">
                        {doc.date} • {doc.size}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => alert('Download feature - connect to Firebase Storage')}
                      className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition"
                      title="Download"
                    >
                      <Download size={20} />
                    </button>
                    <button
                      onClick={() => handleDeleteDocument(doc.id)}
                      className="p-2 text-red-600 hover:bg-red-50 rounded-lg transition"
                      title="Delete"
                    >
                      <Trash2 size={20} />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Info Box */}
      <div className="mt-8 bg-blue-50 rounded-xl p-6 border border-blue-200">
        <h3 className="font-bold text-blue-900 mb-2">💡 Pro Tip</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>✓ Store all important documents in one place</li>
          <li>✓ Keep organized by document type</li>
          <li>✓ Access documents anytime, anywhere</li>
          <li>✓ Never lose important hall tickets or results</li>
        </ul>
      </div>
    </div>
  );
}

function StatCard({ label, value, icon }) {
  return (
    <div className="bg-white rounded-xl shadow-md p-4 border border-slate-200">
      <div className="flex items-center gap-3">
        <div className="text-2xl">{icon}</div>
        <div>
          <p className="text-xs text-slate-600">{label}</p>
          <p className="text-lg font-bold text-slate-900">{value}</p>
        </div>
      </div>
    </div>
  );
}
