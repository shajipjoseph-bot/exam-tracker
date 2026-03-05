import { useState, useMemo } from 'react';
import { useColleges } from '../hooks/useColleges';
import { useStudentColleges } from '../hooks/useStudentData';
import { Plus, Trash2, Search, MapPin, Award, Users } from 'lucide-react';

export default function CollegeBrowser() {
  const { colleges: allColleges, loading: collegesLoading } = useColleges();
  const { colleges: studentColleges, addCollege, removeCollege } = useStudentColleges();
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);
  const [selectedState, setSelectedState] = useState('');
  const [selectedType, setSelectedType] = useState('');

  const trackedCollegeIds = useMemo(() =>
    new Set(studentColleges.map(c => c.collegeId)),
    [studentColleges]
  );

  const filteredColleges = useMemo(() => {
    let result = allColleges;

    if (searchQuery) {
      result = result.filter(c =>
        c.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (selectedState) {
      result = result.filter(c => c.state === selectedState);
    }

    if (selectedType) {
      result = result.filter(c => c.type === selectedType);
    }

    return result;
  }, [allColleges, searchQuery, selectedState, selectedType]);

  const handleAddCollege = async (collegeId) => {
    try {
      const college = allColleges.find(c => c.id === collegeId);
      await addCollege(collegeId, { notes: college.name });
      setShowAddModal(false);
    } catch (error) {
      console.error('Error adding college:', error);
      alert('Failed to add college');
    }
  };

  const handleRemoveCollege = async (collegeId) => {
    if (window.confirm('Remove this college from your shortlist?')) {
      try {
        await removeCollege(collegeId);
      } catch (error) {
        console.error('Error removing college:', error);
      }
    }
  };

  // Get unique states and types for filters
  const states = [...new Set(allColleges.map(c => c.state))].sort();
  const types = [...new Set(allColleges.map(c => c.type))].sort();

  if (collegesLoading) return <LoadingState />;

  return (
    <div className="p-4 md:p-8 pb-20">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900">College Browser</h1>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 text-white rounded-lg transition-all shadow-lg"
          >
            <Plus size={20} />
            Add College
          </button>
        </div>
        <p className="text-slate-600">Explore engineering colleges and build your shortlist</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 gap-4 mb-8">
        <StatCard icon={Users} label="Shortlisted" value={trackedCollegeIds.size} color="bg-blue-500" />
        <StatCard icon={Award} label="Available" value={allColleges.length} color="bg-purple-500" />
        <StatCard icon={MapPin} label="States" value={states.length} color="bg-green-500" />
      </div>

      {/* Search and Filters */}
      <div className="mb-6 space-y-4">
        {/* Search */}
        <div className="relative">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
          <input
            type="text"
            placeholder="Search colleges..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-12 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery('')}
              className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400"
            >
              ✕
            </button>
          )}
        </div>

        {/* Filters */}
        <div className="flex gap-2 flex-wrap">
          {/* State Filter */}
          <select
            value={selectedState}
            onChange={(e) => setSelectedState(e.target.value)}
            className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm font-medium"
          >
            <option value="">All States</option>
            {states.map(state => (
              <option key={state} value={state}>{state}</option>
            ))}
          </select>

          {/* Type Filter */}
          <select
            value={selectedType}
            onChange={(e) => setSelectedType(e.target.value)}
            className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500 text-sm font-medium"
          >
            <option value="">All Types</option>
            {types.map(type => (
              <option key={type} value={type}>{type}</option>
            ))}
          </select>

          {/* Clear Filters */}
          {(selectedState || selectedType || searchQuery) && (
            <button
              onClick={() => {
                setSelectedState('');
                setSelectedType('');
                setSearchQuery('');
              }}
              className="px-4 py-2 bg-slate-100 hover:bg-slate-200 text-slate-700 rounded-lg text-sm font-medium transition"
            >
              Clear Filters
            </button>
          )}
        </div>
      </div>

      {/* Result Count */}
      {searchQuery && (
        <p className="text-sm text-slate-600 mb-4">
          Showing {filteredColleges.length} {filteredColleges.length === 1 ? 'college' : 'colleges'} found
        </p>
      )}

      {/* Colleges Grid */}
      {filteredColleges.length === 0 ? (
        <EmptyState />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredColleges.map(college => {
            const isTracking = trackedCollegeIds.has(college.id);

            return (
              <CollegeCard
                key={college.id}
                college={college}
                isTracking={isTracking}
                onAdd={() => handleAddCollege(college.id)}
                onRemove={() => handleRemoveCollege(college.id)}
              />
            );
          })}
        </div>
      )}

      {/* Modal */}
      {showAddModal && (
        <AddCollegeModal
          allColleges={allColleges}
          trackedCollegeIds={trackedCollegeIds}
          onAdd={handleAddCollege}
          onClose={() => setShowAddModal(false)}
        />
      )}
    </div>
  );
}

function CollegeCard({ college, isTracking, onAdd, onRemove }) {
  return (
    <div
      className={`p-6 rounded-xl border transition-all ${
        isTracking
          ? 'border-primary-300 bg-gradient-to-br from-primary-50 to-white shadow-lg'
          : 'border-slate-200 bg-white shadow-md hover:shadow-lg'
      }`}
    >
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900">{college.name}</h3>
          <div className="flex items-center gap-2 mt-1">
            <span className="text-xs px-2 py-1 bg-slate-100 text-slate-700 rounded">
              {college.type}
            </span>
            {college.nirf && (
              <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded">
                NIRF #{college.nirf}
              </span>
            )}
          </div>
        </div>
        {isTracking && (
          <button onClick={onRemove} className="p-2 text-red-600 hover:bg-red-50 rounded-lg">
            <Trash2 size={18} />
          </button>
        )}
      </div>

      <div className="space-y-2 mb-4 text-sm">
        <div className="flex items-center gap-2 text-slate-600">
          <MapPin size={16} />
          <span>{college.city}, {college.state}</span>
        </div>
        {college.intake?.totalCSE > 0 && (
          <div className="flex items-center gap-2 text-slate-600">
            <Users size={16} />
            <span>CSE Intake: {college.intake.totalCSE}</span>
          </div>
        )}
      </div>

      {isTracking ? (
        <button className="w-full px-4 py-2 bg-primary-600 text-white rounded-lg font-medium transition">
          ✓ Added to Shortlist
        </button>
      ) : (
        <button
          onClick={onAdd}
          className="w-full px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium transition-colors"
        >
          <Plus size={18} className="inline mr-2" />
          Add to Shortlist
        </button>
      )}
    </div>
  );
}

function StatCard({ icon: Icon, label, value, color }) {
  return (
    <div className="bg-white rounded-xl shadow-md p-4 hover:shadow-lg transition-shadow">
      <div className="flex items-center justify-between">
        <div>
          <p className="text-slate-600 text-xs font-medium">{label}</p>
          <p className="text-2xl font-bold text-slate-900 mt-1">{value}</p>
        </div>
        <div className={`${color} p-3 rounded-lg text-white`}>
          <Icon size={20} />
        </div>
      </div>
    </div>
  );
}

function AddCollegeModal({ allColleges, trackedCollegeIds, onAdd, onClose }) {
  const [searchQuery, setSearchQuery] = useState('');
  const availableColleges = allColleges.filter(
    college => !trackedCollegeIds.has(college.id) &&
      college.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full max-h-[80vh] overflow-y-auto shadow-2xl">
        <div className="sticky top-0 bg-white border-b p-6 flex justify-between items-center">
          <h2 className="text-2xl font-bold">Add College</h2>
          <button onClick={onClose} className="text-2xl text-slate-400">×</button>
        </div>

        <div className="p-6 border-b">
          <input
            type="text"
            placeholder="Search colleges..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            autoFocus
          />
        </div>

        <div className="p-6 space-y-2">
          {availableColleges.length === 0 ? (
            <p className="text-center text-slate-500 py-8">No colleges to add</p>
          ) : (
            availableColleges.map(college => (
              <button
                key={college.id}
                onClick={() => onAdd(college.id)}
                className="w-full text-left p-4 border border-slate-200 rounded-lg hover:border-primary-400 hover:bg-primary-50 transition-all"
              >
                <p className="font-medium text-slate-900">{college.name}</p>
                <p className="text-sm text-slate-500">{college.city}, {college.state} • {college.type}</p>
              </button>
            ))
          )}
        </div>
      </div>
    </div>
  );
}

function LoadingState() {
  return (
    <div className="p-4 md:p-8">
      <div className="animate-pulse space-y-4">
        <div className="h-8 bg-slate-200 rounded w-1/3"></div>
        <div className="grid grid-cols-3 gap-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-20 bg-slate-100 rounded-lg"></div>
          ))}
        </div>
      </div>
    </div>
  );
}

function EmptyState() {
  return (
    <div className="text-center py-16">
      <p className="text-slate-600">No colleges found matching your criteria</p>
    </div>
  );
}
