import { useState } from 'react';
import { useColleges } from '../hooks/useColleges';
import { TrendingUp, ThumbsUp, AlertCircle } from 'lucide-react';

export default function ProbabilityCalculator() {
  const { colleges } = useColleges();
  const [userRank, setUserRank] = useState('');
  const [results, setResults] = useState(null);

  const calculateProbability = () => {
    if (!userRank) {
      alert('Please enter your rank');
      return;
    }

    const rank = parseInt(userRank, 10);
    const probabilities = colleges.map(college => {
      const cutoff = college.cutoffs?.jeeMain?.['2025']?.general || 50000;
      const difference = cutoff - rank;
      const probability = Math.max(0, Math.min(100, ((cutoff - rank) / (cutoff * 0.3)) * 100));

      let category = 'risky';
      if (probability > 80) category = 'safe';
      else if (probability > 50) category = 'moderate';

      return {
        ...college,
        cutoff,
        difference,
        probability: Math.round(probability),
        category
      };
    });

    const sorted = probabilities.sort((a, b) => b.probability - a.probability);
    setResults(sorted);
  };

  const getProbabilityColor = (probability) => {
    if (probability >= 80) return 'text-green-600 bg-green-50';
    if (probability >= 50) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  const getProbabilityBg = (probability) => {
    if (probability >= 80) return 'bg-green-200';
    if (probability >= 50) return 'bg-yellow-200';
    return 'bg-red-200';
  };

  return (
    <div className="p-4 md:p-8 pb-20">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">Probability Calculator</h1>
        <p className="text-slate-600">Calculate your probability of getting admission at each college</p>
      </div>

      {/* Input Section */}
      <div className="bg-white rounded-xl shadow-md p-6 md:p-8 mb-8">
        <div className="max-w-md">
          <label className="block text-sm font-semibold text-slate-700 mb-2">
            Enter Your Rank
          </label>
          <div className="flex gap-2">
            <input
              type="number"
              value={userRank}
              onChange={(e) => setUserRank(e.target.value)}
              placeholder="e.g., 25000"
              className="flex-1 px-4 py-3 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
              min="0"
            />
            <button
              onClick={calculateProbability}
              className="px-6 py-3 bg-primary-600 hover:bg-primary-700 text-white rounded-lg font-medium transition"
            >
              Calculate
            </button>
          </div>
        </div>
      </div>

      {/* Results */}
      {results && (
        <div className="space-y-6">
          {/* Summary Cards */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <SummaryCard
              label="Highly Likely"
              count={results.filter(r => r.probability >= 80).length}
              color="bg-green-100 text-green-900"
              icon="✓"
            />
            <SummaryCard
              label="Moderate Chance"
              count={results.filter(r => r.probability >= 50 && r.probability < 80).length}
              color="bg-yellow-100 text-yellow-900"
              icon="⚠"
            />
            <SummaryCard
              label="Risky"
              count={results.filter(r => r.probability < 50).length}
              color="bg-red-100 text-red-900"
              icon="✗"
            />
          </div>

          {/* Results Table */}
          <div className="bg-white rounded-xl shadow-md overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead className="bg-slate-50 border-b border-slate-200">
                  <tr>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">College</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">Cutoff</th>
                    <th className="px-6 py-4 text-left text-sm font-semibold text-slate-900">Margin</th>
                    <th className="px-6 py-4 text-center text-sm font-semibold text-slate-900">Probability</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  {results.map(college => (
                    <tr key={college.id} className="hover:bg-slate-50 transition">
                      <td className="px-6 py-4">
                        <div>
                          <p className="font-semibold text-slate-900">{college.name}</p>
                          <p className="text-sm text-slate-600">{college.state}</p>
                        </div>
                      </td>
                      <td className="px-6 py-4 text-slate-900">
                        {college.cutoff.toLocaleString()}
                      </td>
                      <td className="px-6 py-4 text-slate-900">
                        {college.difference >= 0 ? (
                          <span className="text-green-600 font-semibold">
                            +{college.difference.toLocaleString()}
                          </span>
                        ) : (
                          <span className="text-red-600 font-semibold">
                            {college.difference.toLocaleString()}
                          </span>
                        )}
                      </td>
                      <td className="px-6 py-4">
                        <div className="flex items-center justify-center">
                          <div className={`relative w-16 h-16 rounded-full ${getProbabilityBg(college.probability)} flex items-center justify-center`}>
                            <span className={`text-xl font-bold ${getProbabilityColor(college.probability)}`}>
                              {college.probability}%
                            </span>
                          </div>
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          {/* Info Box */}
          <div className="bg-blue-50 rounded-xl p-6 border border-blue-200">
            <h3 className="font-bold text-blue-900 mb-2 flex items-center gap-2">
              <AlertCircle size={20} />
              How are probabilities calculated?
            </h3>
            <p className="text-sm text-blue-800">
              Probability is based on how close your rank is to the college's cutoff. Higher percentage means better chances. Probabilities are estimates - actual results depend on many factors like category, branch preference, and seat availability.
            </p>
          </div>
        </div>
      )}

      {!results && (
        <div className="text-center py-16 bg-white rounded-xl shadow-md">
          <TrendingUp className="mx-auto mb-4 text-slate-400" size={48} />
          <p className="text-slate-600 text-lg">Enter your rank to calculate probabilities</p>
        </div>
      )}
    </div>
  );
}

function SummaryCard({ label, count, color, icon }) {
  return (
    <div className={`${color} rounded-xl p-6 text-center`}>
      <div className="text-3xl font-bold mb-2">{icon}</div>
      <p className="text-sm font-medium opacity-75">{label}</p>
      <p className="text-3xl font-bold">{count}</p>
    </div>
  );
}
