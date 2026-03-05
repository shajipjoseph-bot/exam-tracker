import { useState, useMemo } from 'react';
import { useExams } from '../hooks/useExams';
import { useColleges } from '../hooks/useColleges';
import { TrendingUp, CheckCircle, AlertCircle, Target } from 'lucide-react';

export default function ResultsAnalysis() {
  const { exams } = useExams();
  const { colleges } = useColleges();
  const [selectedExamId, setSelectedExamId] = useState('');
  const [userRank, setUserRank] = useState('');

  const selectedExam = useMemo(
    () => exams.find(e => e.id === selectedExamId),
    [exams, selectedExamId]
  );

  // Get cutoff for specific exam
  const getCutoffForExam = (college, examId) => {
    if (examId.includes('jee-main')) {
      return college.cutoffs?.jeeMain?.['2025']?.general;
    } else if (examId.includes('bitsat')) {
      return college.cutoffs?.bitsat?.['2025'];
    } else if (examId.includes('viteee')) {
      return college.cutoffs?.viteee?.['2025'];
    } else if (examId.includes('comedk')) {
      return college.cutoffs?.comedk?.['2025'];
    }
    return null;
  };

  // Check eligibility based on rank
  const eligibilityResults = useMemo(() => {
    if (!selectedExam || !userRank) return { safe: [], moderate: [], risky: [], notEligible: [] };

    const rank = parseInt(userRank, 10);
    const results = {
      safe: [],
      moderate: [],
      risky: [],
      notEligible: []
    };

    colleges.forEach(college => {
      const cutoff = getCutoffForExam(college, selectedExam.id);

      if (!cutoff) {
        results.notEligible.push({ college, reason: 'No cutoff data available' });
        return;
      }

      const difference = cutoff - rank;
      const percentage = ((cutoff - rank) / cutoff * 100);

      if (difference > 0) {
        if (percentage > 15) {
          results.safe.push({ college, cutoff, difference, percentage });
        } else if (percentage > 5) {
          results.moderate.push({ college, cutoff, difference, percentage });
        } else {
          results.risky.push({ college, cutoff, difference, percentage });
        }
      } else {
        results.notEligible.push({ college, cutoff, difference });
      }
    });

    // Sort by difference (most eligible first)
    results.safe.sort((a, b) => b.difference - a.difference);
    results.moderate.sort((a, b) => b.difference - a.difference);
    results.risky.sort((a, b) => b.difference - a.difference);

    return results;
  }, [selectedExam, userRank, colleges, getCutoffForExam]);

  const totalEligible = eligibilityResults.safe.length +
    eligibilityResults.moderate.length +
    eligibilityResults.risky.length;

  return (
    <div className="p-4 md:p-8 pb-20">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">Results Analysis</h1>
        <p className="text-slate-600">Check your eligibility for colleges based on your rank</p>
      </div>

      {/* Input Section */}
      <div className="bg-white rounded-xl shadow-md p-6 md:p-8 mb-8">
        <div className="grid md:grid-cols-2 gap-6">
          {/* Exam Selection */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Select Exam
            </label>
            <select
              value={selectedExamId}
              onChange={(e) => setSelectedExamId(e.target.value)}
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              <option value="">-- Choose an exam --</option>
              {exams.map(exam => (
                <option key={exam.id} value={exam.id}>{exam.name}</option>
              ))}
            </select>
          </div>

          {/* Rank Input */}
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">
              Your Rank
            </label>
            <input
              type="number"
              value={userRank}
              onChange={(e) => setUserRank(e.target.value)}
              placeholder="Enter your rank (e.g., 25000)"
              className="w-full px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              min="0"
            />
          </div>
        </div>
      </div>

      {/* Results */}
      {selectedExamId && userRank ? (
        <>
          {/* Summary Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-8">
            <StatCard
              icon={CheckCircle}
              label="Safe Colleges"
              value={eligibilityResults.safe.length}
              color="bg-green-500"
            />
            <StatCard
              icon={AlertCircle}
              label="Moderate"
              value={eligibilityResults.moderate.length}
              color="bg-yellow-500"
            />
            <StatCard
              icon={Target}
              label="Risky"
              value={eligibilityResults.risky.length}
              color="bg-red-500"
            />
            <StatCard
              icon={TrendingUp}
              label="Total Eligible"
              value={totalEligible}
              color="bg-blue-500"
            />
          </div>

          {/* Safe Colleges */}
          {eligibilityResults.safe.length > 0 && (
            <ResultSection
              title="✓ Safe Colleges"
              subtitle="High probability of admission"
              results={eligibilityResults.safe}
              color="green"
            />
          )}

          {/* Moderate Colleges */}
          {eligibilityResults.moderate.length > 0 && (
            <ResultSection
              title="⚠ Moderate Colleges"
              subtitle="Balanced probability of admission"
              results={eligibilityResults.moderate}
              color="yellow"
            />
          )}

          {/* Risky Colleges */}
          {eligibilityResults.risky.length > 0 && (
            <ResultSection
              title="✗ Risky Colleges"
              subtitle="Low probability of admission"
              results={eligibilityResults.risky}
              color="red"
            />
          )}

          {/* Not Eligible */}
          {eligibilityResults.notEligible.length > 0 && (
            <div className="bg-white rounded-xl shadow-md p-6 mb-8">
              <h3 className="text-lg font-bold text-slate-900 mb-4">
                Not Eligible ({eligibilityResults.notEligible.length})
              </h3>
              <div className="space-y-2">
                {eligibilityResults.notEligible.map(({ college, reason }) => (
                  <div key={college.id} className="p-4 bg-slate-50 rounded-lg border border-slate-200">
                    <p className="font-medium text-slate-900">{college.name}</p>
                    <p className="text-sm text-slate-500 mt-1">{reason}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

          {totalEligible === 0 && (
            <div className="text-center py-16 bg-white rounded-xl shadow-md">
              <AlertCircle className="mx-auto mb-4 text-slate-400" size={48} />
              <p className="text-slate-600">Unfortunately, your rank doesn't meet the cutoffs for available colleges.</p>
              <p className="text-sm text-slate-500 mt-2">Consider exploring other exams or colleges.</p>
            </div>
          )}
        </>
      ) : (
        <div className="text-center py-16 bg-white rounded-xl shadow-md">
          <Target className="mx-auto mb-4 text-slate-400" size={48} />
          <p className="text-slate-600 text-lg">Select an exam and enter your rank to see eligibility results</p>
        </div>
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

function ResultSection({ title, subtitle, results, color }) {
  const colorClasses = {
    green: { bg: 'bg-green-50', border: 'border-green-200', title: 'text-green-900' },
    yellow: { bg: 'bg-yellow-50', border: 'border-yellow-200', title: 'text-yellow-900' },
    red: { bg: 'bg-red-50', border: 'border-red-200', title: 'text-red-900' }
  };

  const classes = colorClasses[color];

  return (
    <div className={`${classes.bg} rounded-xl shadow-md p-6 mb-8 border ${classes.border}`}>
      <h3 className={`text-lg font-bold ${classes.title} mb-1`}>{title}</h3>
      <p className="text-sm text-slate-600 mb-4">{subtitle}</p>

      <div className="space-y-3">
        {results.map(({ college, cutoff, difference, percentage }) => (
          <div key={college.id} className="bg-white p-4 rounded-lg border border-slate-200">
            <div className="flex items-start justify-between mb-2">
              <div>
                <p className="font-semibold text-slate-900">{college.name}</p>
                <p className="text-sm text-slate-600">{college.city}, {college.state}</p>
              </div>
              <span className="text-sm font-bold px-3 py-1 bg-slate-100 rounded-full">
                {college.type}
              </span>
            </div>

            {cutoff && difference !== undefined && (
              <div className="mt-3 flex gap-4">
                <div>
                  <p className="text-xs text-slate-500">Cutoff Rank</p>
                  <p className="font-semibold text-slate-900">{cutoff.toLocaleString()}</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Your Rank</p>
                  <p className="font-semibold text-slate-900">Below by</p>
                </div>
                <div>
                  <p className="text-xs text-slate-500">Margin</p>
                  <p className="font-semibold text-green-600">
                    {difference.toLocaleString()} ({percentage.toFixed(1)}%)
                  </p>
                </div>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}
