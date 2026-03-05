import { useState, useMemo } from 'react';
import { useColleges } from '../hooks/useColleges';
import { Plus, X, Award } from 'lucide-react';

export default function ComparisonView() {
  const { colleges } = useColleges();
  const [selectedColleges, setSelectedColleges] = useState([]);
  const [searchQuery, setSearchQuery] = useState('');

  const filteredColleges = useMemo(() => {
    return colleges.filter(c =>
      c.name.toLowerCase().includes(searchQuery.toLowerCase())
    );
  }, [colleges, searchQuery]);

  const handleAddCollege = (college) => {
    if (!selectedColleges.find(c => c.id === college.id)) {
      setSelectedColleges([...selectedColleges, college]);
    }
  };

  const handleRemoveCollege = (collegeId) => {
    setSelectedColleges(selectedColleges.filter(c => c.id !== collegeId));
  };

  return (
    <div className="p-4 md:p-8 pb-20">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">Compare Colleges</h1>
        <p className="text-slate-600">Select colleges to compare fees, cutoffs, and features</p>
      </div>

      {/* Add College Section */}
      <div className="bg-white rounded-xl shadow-md p-6 mb-8">
        <label className="block text-sm font-semibold text-slate-700 mb-3">
          Add Colleges to Compare
        </label>
        <div className="relative mb-4">
          <input
            type="text"
            placeholder="Search and select colleges..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
        </div>

        {searchQuery && filteredColleges.length > 0 && (
          <div className="max-h-48 overflow-y-auto border border-slate-200 rounded-lg">
            {filteredColleges.slice(0, 5).map(college => {
              const isSelected = selectedColleges.find(c => c.id === college.id);
              return (
                <button
                  key={college.id}
                  onClick={() => handleAddCollege(college)}
                  disabled={isSelected}
                  className={`w-full text-left p-3 border-b last:border-b-0 hover:bg-slate-50 transition ${
                    isSelected ? 'bg-slate-50 opacity-50' : ''
                  }`}
                >
                  <p className="font-medium text-slate-900">{college.name}</p>
                  <p className="text-xs text-slate-600">{college.city}, {college.state}</p>
                </button>
              );
            })}
          </div>
        )}

        {/* Selected Colleges */}
        {selectedColleges.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {selectedColleges.map(college => (
              <div
                key={college.id}
                className="inline-flex items-center gap-2 px-3 py-1 bg-primary-100 text-primary-700 rounded-full text-sm"
              >
                {college.name}
                <button
                  onClick={() => handleRemoveCollege(college.id)}
                  className="hover:text-primary-900"
                >
                  <X size={16} />
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Comparison Table */}
      {selectedColleges.length > 0 ? (
        <div className="bg-white rounded-xl shadow-md overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead className="bg-slate-50 border-b border-slate-200">
                <tr>
                  <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">Criteria</th>
                  {selectedColleges.map(college => (
                    <th
                      key={college.id}
                      className="px-6 py-4 text-left text-sm font-semibold text-slate-900 min-w-[200px]"
                    >
                      {college.name}
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200">
                {/* Basic Info */}
                <TableRow
                  label="State"
                  colleges={selectedColleges}
                  getValue={(c) => c.state}
                />
                <TableRow
                  label="Type"
                  colleges={selectedColleges}
                  getValue={(c) => c.type}
                />
                <TableRow
                  label="NIRF Ranking"
                  colleges={selectedColleges}
                  getValue={(c) => c.nirf ? `#${c.nirf}` : 'Unranked'}
                />

                {/* Intake */}
                <tr className="bg-slate-50">
                  <td colSpan={selectedColleges.length + 1} className="px-6 py-3 font-bold text-slate-900">
                    Intake Information
                  </td>
                </tr>
                <TableRow
                  label="CSE Intake"
                  colleges={selectedColleges}
                  getValue={(c) => `${c.intake?.totalCSE || 0} seats`}
                />

                {/* Fees */}
                <tr className="bg-slate-50">
                  <td colSpan={selectedColleges.length + 1} className="px-6 py-3 font-bold text-slate-900">
                    Fee Structure (Annual)
                  </td>
                </tr>
                <TableRow
                  label="General"
                  colleges={selectedColleges}
                  getValue={(c) => c.fees?.general ? `₹${(c.fees.general / 100000).toFixed(1)}L` : 'N/A'}
                />
                <TableRow
                  label="NRI Quota"
                  colleges={selectedColleges}
                  getValue={(c) => c.fees?.nriQuota ? `₹${(c.fees.nriQuota / 100000).toFixed(1)}L` : 'N/A'}
                />

                {/* Cutoffs */}
                <tr className="bg-slate-50">
                  <td colSpan={selectedColleges.length + 1} className="px-6 py-3 font-bold text-slate-900">
                    JEE Main Cutoff (2025)
                  </td>
                </tr>
                <TableRow
                  label="General Category"
                  colleges={selectedColleges}
                  getValue={(c) => {
                    const cutoff = c.cutoffs?.jeeMain?.['2025']?.general;
                    return cutoff ? `${cutoff.toLocaleString()}` : 'N/A';
                  }}
                />
              </tbody>
            </table>
          </div>
        </div>
      ) : (
        <div className="text-center py-16 bg-white rounded-xl shadow-md">
          <Award className="mx-auto mb-4 text-slate-400" size={48} />
          <p className="text-slate-600 text-lg">Select at least 2 colleges to start comparing</p>
        </div>
      )}

      {/* Tips */}
      <div className="mt-8 bg-blue-50 rounded-xl p-6 border border-blue-200">
        <h3 className="font-bold text-blue-900 mb-2">💡 Comparison Tips</h3>
        <ul className="text-sm text-blue-800 space-y-1">
          <li>✓ Compare colleges across similar criteria</li>
          <li>✓ Consider both fees and placement records</li>
          <li>✓ Check cutoff trends to predict future rankings</li>
          <li>✓ Visit official websites for detailed information</li>
        </ul>
      </div>
    </div>
  );
}

function TableRow({ label, colleges, getValue }) {
  return (
    <tr className="hover:bg-slate-50">
      <td className="px-6 py-4 font-medium text-slate-900 bg-slate-50">{label}</td>
      {colleges.map(college => (
        <td key={college.id} className="px-6 py-4 text-slate-700">
          {getValue(college)}
        </td>
      ))}
    </tr>
  );
}
