import { useState, useMemo } from 'react';
import { useExams, formatExamDate, isDeadlinePassed } from '../hooks/useExams';
import { useStudentExams } from '../hooks/useStudentData';
import { Plus, Trash2, Check, Clock, AlertCircle, Search } from 'lucide-react';

export default function ExamTracker() {
  const { exams: allExams, loading: examsLoading } = useExams();
  const { exams: studentExams, addExam, removeExam, updateExamStatus } = useStudentExams();
  const [activeTab, setActiveTab] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [showAddModal, setShowAddModal] = useState(false);

  const trackedExamIds = useMemo(() =>
    new Set(studentExams.map(e => e.examId)),
    [studentExams]
  );

  const filteredExams = useMemo(() => {
    let result = allExams;

    if (searchQuery) {
      result = result.filter(e =>
        e.name.toLowerCase().includes(searchQuery.toLowerCase())
      );
    }

    if (activeTab === 'tracking') {
      result = result.filter(e => trackedExamIds.has(e.id));
    } else if (activeTab === 'completed') {
      result = result.filter(e => {
        const studentExam = studentExams.find(se => se.examId === e.id);
        return studentExam && studentExam.status === 'result';
      });
    }

    return result;
  }, [allExams, searchQuery, activeTab, trackedExamIds, studentExams]);

  const handleAddExam = async (examId) => {
    try {
      const exam = allExams.find(e => e.id === examId);
      await addExam(examId, { notes: exam.name });
      setShowAddModal(false);
    } catch (error) {
      console.error('Error adding exam:', error);
      alert('Failed to add exam');
    }
  };

  const handleRemoveExam = async (examId) => {
    if (window.confirm('Remove this exam from tracking?')) {
      try {
        await removeExam(examId);
      } catch (error) {
        console.error('Error removing exam:', error);
      }
    }
  };

  const handleUpdateStatus = async (examId, newStatus) => {
    try {
      await updateExamStatus(examId, newStatus);
    } catch (error) {
      console.error('Error updating status:', error);
    }
  };

  if (examsLoading) return <LoadingState />;

  return (
    <div className="p-4 md:p-8 pb-20">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center justify-between mb-4">
          <h1 className="text-3xl md:text-4xl font-bold text-slate-900">Exam Tracker</h1>
          <button
            onClick={() => setShowAddModal(true)}
            className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 text-white rounded-lg transition-all shadow-lg"
          >
            <Plus size={20} />
            Add Exam
          </button>
        </div>
        <p className="text-slate-600">Track your entrance exams and manage deadlines</p>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
        <StatCard icon={Clock} label="Tracking" value={trackedExamIds.size} color="bg-blue-500" />
        <StatCard icon={Check} label="Completed" value={studentExams.filter(e => e.status === 'result').length} color="bg-green-500" />
        <StatCard icon={AlertCircle} label="Upcoming" value={allExams.filter(e => e.examDate && !isDeadlinePassed(e.examDate)).length} color="bg-orange-500" />
        <StatCard icon={Search} label="Available" value={allExams.length} color="bg-purple-500" />
      </div>

      {/* Search */}
      <div className="mb-6 relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-slate-400" size={20} />
        <input
          type="text"
          placeholder="Search exams..."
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

      {/* Tabs */}
      <div className="flex gap-2 mb-8 border-b border-slate-200">
        {[
          { id: 'all', label: 'All Exams', icon: '📋' },
          { id: 'tracking', label: 'Tracking', icon: '✓' },
          { id: 'completed', label: 'Completed', icon: '✅' },
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            className={`px-4 py-3 font-medium border-b-2 transition-colors ${
              activeTab === tab.id
                ? 'border-primary-600 text-primary-600'
                : 'border-transparent text-slate-600 hover:text-slate-900'
            }`}
          >
            {tab.icon} {tab.label}
          </button>
        ))}
      </div>

      {/* Exams Grid */}
      {filteredExams.length === 0 ? (
        <EmptyState activeTab={activeTab} searchQuery={searchQuery} />
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredExams.map(exam => {
            const studentExam = studentExams.find(e => e.examId === exam.id);
            const isTracking = trackedExamIds.has(exam.id);

            return (
              <ExamCard
                key={exam.id}
                exam={exam}
                studentExam={studentExam}
                isTracking={isTracking}
                onAdd={() => handleAddExam(exam.id)}
                onRemove={() => handleRemoveExam(exam.id)}
                onUpdateStatus={handleUpdateStatus}
              />
            );
          })}
        </div>
      )}

      {/* Modal */}
      {showAddModal && (
        <AddExamModal
          allExams={allExams}
          trackedExamIds={trackedExamIds}
          onAdd={handleAddExam}
          onClose={() => setShowAddModal(false)}
        />
      )}
    </div>
  );
}

function ExamCard({ exam, studentExam, isTracking, onAdd, onRemove, onUpdateStatus }) {
  const savedTestCenter = studentExam?.testCenter || null;

  return (
    <div className={`p-6 rounded-xl border transition-all ${
      isTracking
        ? 'border-primary-300 bg-gradient-to-br from-primary-50 to-white shadow-lg'
        : 'border-slate-200 bg-white shadow-md hover:shadow-lg'
    }`}>
      <div className="flex items-start justify-between mb-4">
        <div>
          <h3 className="text-lg font-bold text-slate-900">{exam.name}</h3>
          <p className="text-sm text-slate-600">{exam.conductingBody}</p>
        </div>
        {isTracking && (
          <button onClick={onRemove} className="p-2 text-red-600 hover:bg-red-50 rounded-lg">
            <Trash2 size={18} />
          </button>
        )}
      </div>

      <div className="space-y-3 mb-4">
        {exam.registrationDeadline && (
          <InfoRow icon="📅" label="Deadline" value={formatExamDate(exam.registrationDeadline)} />
        )}
        {exam.examDate && (
          <InfoRow icon="📆" label="Exam Date" value={formatExamDate(exam.examDate)} />
        )}
        {exam.examType && (
          <div className={`px-3 py-2 rounded-lg text-sm font-medium ${
            exam.examType === 'offline'
              ? 'bg-blue-50 text-blue-900 border border-blue-200'
              : 'bg-green-50 text-green-900 border border-green-200'
          }`}>
            {exam.examType === 'offline' ? '📍 Offline Exam' : '💻 Online Exam'}

            {/* Show saved test center if exists */}
            {exam.examType === 'offline' && savedTestCenter ? (
              <div className="mt-2 pt-2 border-t border-current opacity-75 text-xs space-y-1">
                <p className="font-semibold">✓ Test Center:</p>
                <p>{savedTestCenter.city} - {savedTestCenter.centerName}</p>
                {savedTestCenter.reportingTime && (
                  <p>⏰ Report: {savedTestCenter.reportingTime}</p>
                )}
              </div>
            ) : exam.examType === 'offline' && (
              <p className="text-xs mt-1 opacity-75">Select center after registration</p>
            )}
          </div>
        )}
      </div>

      {isTracking && studentExam ? (
        <div className="flex gap-2 flex-wrap">
          {['registered', 'appeared', 'result'].map(status => (
            <button
              key={status}
              onClick={() => onUpdateStatus(studentExam.id, status)}
              className={`px-3 py-1 rounded-full text-xs font-medium ${
                studentExam.status === status
                  ? 'bg-primary-600 text-white'
                  : 'bg-slate-100 text-slate-600 hover:bg-slate-200'
              }`}
            >
              {status === 'registered' && '📝'}
              {status === 'appeared' && '✍️'}
              {status === 'result' && '✅'}
              {' ' + status}
            </button>
          ))}
        </div>
      ) : (
        <button
          onClick={onAdd}
          className="w-full px-4 py-2 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium transition-colors"
        >
          <Plus size={18} className="inline mr-2" />
          Add to Tracking
        </button>
      )}
    </div>
  );
}

function InfoRow({ icon, label, value }) {
  return (
    <div className="flex gap-3">
      <span>{icon}</span>
      <div>
        <p className="text-xs text-slate-500">{label}</p>
        <p className="text-sm font-medium text-slate-900">{value}</p>
      </div>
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

function AddExamModal({ allExams, trackedExamIds, onAdd, onClose }) {
  const [searchQuery, setSearchQuery] = useState('');
  const availableExams = allExams.filter(
    exam => !trackedExamIds.has(exam.id) &&
      exam.name.toLowerCase().includes(searchQuery.toLowerCase())
  );

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-2xl max-w-md w-full max-h-[80vh] overflow-y-auto shadow-2xl">
        <div className="sticky top-0 bg-white border-b p-6 flex justify-between items-center">
          <h2 className="text-2xl font-bold">Add Exam</h2>
          <button onClick={onClose} className="text-2xl text-slate-400">×</button>
        </div>

        <div className="p-6 border-b">
          <input
            type="text"
            placeholder="Search exams..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            autoFocus
          />
        </div>

        <div className="p-6 space-y-2">
          {availableExams.length === 0 ? (
            <p className="text-center text-slate-500 py-8">No exams to add</p>
          ) : (
            availableExams.map(exam => (
              <button
                key={exam.id}
                onClick={() => onAdd(exam.id)}
                className="w-full text-left p-4 border border-slate-200 rounded-lg hover:border-primary-400 hover:bg-primary-50 transition-all"
              >
                <p className="font-medium text-slate-900">{exam.name}</p>
                <p className="text-sm text-slate-500">{exam.conductingBody}</p>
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
        <div className="grid grid-cols-4 gap-4">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="h-20 bg-slate-100 rounded-lg"></div>
          ))}
        </div>
      </div>
    </div>
  );
}

function EmptyState({ activeTab, searchQuery }) {
  let message = '';
  if (searchQuery) {
    message = 'No exams found';
  } else if (activeTab === 'tracking') {
    message = 'Click "Add Exam" to start tracking!';
  } else if (activeTab === 'completed') {
    message = 'No completed exams yet';
  }

  return (
    <div className="text-center py-16">
      <p className="text-slate-600">{message}</p>
    </div>
  );
}
