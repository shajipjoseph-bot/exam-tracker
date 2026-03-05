import { useState } from 'react';
import { CheckCircle, Clock, AlertCircle, FileCheck } from 'lucide-react';

const COUNSELING_ROUNDS = [
  {
    id: 1,
    round: 'Round 1',
    exam: 'JEE Main',
    startDate: '2026-06-15',
    endDate: '2026-06-25',
    status: 'upcoming',
    notes: 'Registration opening soon'
  },
  {
    id: 2,
    round: 'Round 2',
    exam: 'JEE Main',
    startDate: '2026-07-01',
    endDate: '2026-07-10',
    status: 'upcoming',
    notes: 'Based on Round 1 results'
  },
  {
    id: 3,
    round: 'Special Round',
    exam: 'JEE Main',
    startDate: '2026-07-15',
    endDate: '2026-07-20',
    status: 'upcoming',
    notes: 'Vacant seats allotment'
  },
];

export default function CounselingTracker() {
  const [counselings, setCounselings] = useState(COUNSELING_ROUNDS);
  const [selectedRound, setSelectedRound] = useState(null);

  const getStatusIcon = (status) => {
    switch (status) {
      case 'completed':
        return <CheckCircle className="text-green-600" size={24} />;
      case 'ongoing':
        return <Clock className="text-blue-600" size={24} />;
      case 'upcoming':
        return <AlertCircle className="text-orange-600" size={24} />;
      default:
        return <Clock size={24} />;
    }
  };

  const getStatusBadge = (status) => {
    const badges = {
      completed: 'bg-green-100 text-green-800',
      ongoing: 'bg-blue-100 text-blue-800',
      upcoming: 'bg-orange-100 text-orange-800'
    };
    return badges[status] || 'bg-slate-100 text-slate-800';
  };

  const getStatusLabel = (status) => {
    return status.charAt(0).toUpperCase() + status.slice(1);
  };

  return (
    <div className="p-4 md:p-8 pb-20">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">Counseling Tracker</h1>
        <p className="text-slate-600">Monitor counseling rounds and important dates</p>
      </div>

      {/* Timeline */}
      <div className="space-y-6 max-w-4xl">
        {counselings.map((counseling, index) => (
          <div key={counseling.id}>
            {/* Timeline Item */}
            <div className="bg-white rounded-xl shadow-md p-6 border-l-4 border-primary-600">
              <div className="flex items-start gap-4">
                {/* Timeline Icon */}
                <div className="flex-shrink-0">
                  {getStatusIcon(counseling.status)}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="text-lg font-bold text-slate-900">{counseling.round}</h3>
                    <span className={`text-xs font-bold px-3 py-1 rounded-full ${getStatusBadge(counseling.status)}`}>
                      {getStatusLabel(counseling.status)}
                    </span>
                  </div>

                  <p className="text-sm text-slate-600 mb-3">{counseling.exam} Counseling</p>

                  <div className="grid md:grid-cols-2 gap-4 mb-4">
                    <div>
                      <p className="text-xs text-slate-500">Start Date</p>
                      <p className="font-semibold text-slate-900">
                        📅 {new Date(counseling.startDate).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric'
                        })}
                      </p>
                    </div>
                    <div>
                      <p className="text-xs text-slate-500">End Date</p>
                      <p className="font-semibold text-slate-900">
                        📅 {new Date(counseling.endDate).toLocaleDateString('en-US', {
                          month: 'short',
                          day: 'numeric',
                          year: 'numeric'
                        })}
                      </p>
                    </div>
                  </div>

                  <p className="text-sm text-slate-600 mb-3">💡 {counseling.notes}</p>

                  <div className="flex gap-2">
                    <button
                      onClick={() => setSelectedRound(selectedRound === counseling.id ? null : counseling.id)}
                      className="text-sm px-4 py-2 bg-primary-100 hover:bg-primary-200 text-primary-700 rounded-lg transition"
                    >
                      {selectedRound === counseling.id ? 'Hide Details' : 'View Details'}
                    </button>
                    <button className="text-sm px-4 py-2 bg-blue-100 hover:bg-blue-200 text-blue-700 rounded-lg transition">
                      Set Reminder
                    </button>
                  </div>
                </div>
              </div>

              {/* Expandable Details */}
              {selectedRound === counseling.id && (
                <div className="mt-4 pt-4 border-t border-slate-200">
                  <div className="bg-slate-50 rounded-lg p-4 space-y-3">
                    <div className="flex items-center gap-2">
                      <FileCheck size={18} className="text-slate-600" />
                      <span className="text-sm text-slate-700">
                        <strong>Documents Required:</strong> Hall Ticket, 10th/12th Mark Sheet, Category Certificate
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <AlertCircle size={18} className="text-slate-600" />
                      <span className="text-sm text-slate-700">
                        <strong>Registration:</strong> Online registration required before counseling starts
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <Clock size={18} className="text-slate-600" />
                      <span className="text-sm text-slate-700">
                        <strong>Timeline:</strong> Choice filling → Seat allotment → Reporting
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Timeline Connector */}
            {index < counselings.length - 1 && (
              <div className="flex justify-center py-2">
                <div className="w-1 h-8 bg-slate-300"></div>
              </div>
            )}
          </div>
        ))}
      </div>

      {/* Info Card */}
      <div className="mt-12 bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-6 border border-blue-200">
        <h3 className="font-bold text-blue-900 mb-3">📌 Counseling Tips</h3>
        <ul className="text-sm text-blue-800 space-y-2">
          <li>✓ Fill your choice list carefully - order matters!</li>
          <li>✓ Keep all documents ready before counseling starts</li>
          <li>✓ Attend report on time or you may lose your seat</li>
          <li>✓ Check official website for seat allotment results</li>
          <li>✓ Don't miss option entry deadlines - you can't retract</li>
        </ul>
      </div>
    </div>
  );
}
