import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { auth } from '../firebase';
import { Users, Check } from 'lucide-react';

const categories = [
  {
    id: 'general',
    label: 'General (Indian Resident)',
    description: 'Indian citizen living in India',
    color: 'from-blue-500 to-cyan-500',
    benefits: [
      '₹1.2L - 2.8L per year tuition',
      'Regular JOSAA counseling',
      'No currency conversion',
    ]
  },
  {
    id: 'kerala',
    label: 'Kerala Domicile',
    description: 'Kerala resident studying abroad',
    color: 'from-green-500 to-emerald-500',
    benefits: [
      'Same as General for most colleges',
      'Special Kerala counseling',
      'Preference in some colleges',
    ]
  },
  {
    id: 'dasa',
    label: 'DASA (Non-Resident Indian)',
    description: 'NRI paying in USD',
    color: 'from-purple-500 to-pink-500',
    benefits: [
      '$8,000 - $12,000 per year',
      'Direct admission available',
      'Special DASA counseling',
    ]
  },
  {
    id: 'ciwg',
    label: 'CIWG (GCC Parent)',
    description: 'Parent working in GCC countries',
    color: 'from-orange-500 to-red-500',
    benefits: [
      '₹1.4L - 3L per year',
      'Save vs DASA option',
      'Separate counseling',
    ]
  },
  {
    id: 'nri-quota',
    label: 'NRI Quota',
    description: 'NRI through quota admission',
    color: 'from-indigo-500 to-blue-500',
    benefits: [
      '₹1.5L - 3L per year',
      'Management quota seats',
      'Direct approach to colleges',
    ]
  },
  {
    id: 'nri-direct',
    label: 'NRI Direct',
    description: 'Direct payment to college',
    color: 'from-rose-500 to-pink-500',
    benefits: [
      '₹2.5L - 6L per year',
      'Private colleges preferred',
      'Immediate admission',
    ]
  },
];

export default function CategorySelector({ setUserCategory }) {
  const navigate = useNavigate();
  const [selectedCategories, setSelectedCategories] = useState([]);

  const handleToggleCategory = (categoryId) => {
    if (selectedCategories.includes(categoryId)) {
      setSelectedCategories(selectedCategories.filter(c => c !== categoryId));
    } else {
      setSelectedCategories([...selectedCategories, categoryId]);
    }
  };

  const handleConfirm = () => {
    if (selectedCategories.length === 0) {
      alert('Please select at least one category');
      return;
    }

    // Save to localStorage
    const userId = auth.currentUser?.uid;
    if (userId) {
      localStorage.setItem(`user_${userId}_categories`, JSON.stringify(selectedCategories));
      localStorage.setItem(`user_${userId}_category_set`, 'true');
    }

    setUserCategory(selectedCategories[0]); // Set primary category
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-slate-100 md:ml-0 pt-20 md:pt-0">
      <div className="max-w-7xl mx-auto px-4 py-8 md:py-12">
        {/* Header */}
        <div className="text-center mb-12">
          <div className="flex items-center justify-center gap-2 mb-4">
            <Users className="w-8 h-8 text-primary-600" />
          </div>
          <h1 className="text-4xl font-bold text-slate-900 mb-2">Select Your Category</h1>
          <p className="text-lg text-slate-600 max-w-2xl mx-auto">
            Choose your admission category to see relevant fees, cutoffs, and counseling details. You can compare multiple categories.
          </p>
        </div>

        {/* Category Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-12">
          {categories.map((category) => (
            <div
              key={category.id}
              onClick={() => handleToggleCategory(category.id)}
              className={`p-6 rounded-xl cursor-pointer transition-all transform hover:scale-105 ${
                selectedCategories.includes(category.id)
                  ? 'ring-2 ring-offset-2 ring-primary-500 shadow-lg'
                  : 'shadow-md hover:shadow-lg'
              } bg-white`}
            >
              {/* Header with gradient */}
              <div className={`bg-gradient-to-r ${category.color} rounded-lg p-4 mb-4 text-white`}>
                <div className="flex items-start justify-between">
                  <div>
                    <h3 className="font-bold text-lg">{category.label}</h3>
                    <p className="text-sm text-white/90">{category.description}</p>
                  </div>
                  {selectedCategories.includes(category.id) && (
                    <div className="bg-white rounded-full p-1">
                      <Check className="w-5 h-5 text-primary-600" />
                    </div>
                  )}
                </div>
              </div>

              {/* Benefits */}
              <ul className="space-y-2">
                {category.benefits.map((benefit, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm text-slate-700">
                    <div className="w-1.5 h-1.5 rounded-full bg-primary-500 mt-1.5 flex-shrink-0"></div>
                    <span>{benefit}</span>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* Selected Summary */}
        {selectedCategories.length > 0 && (
          <div className="bg-white rounded-xl shadow-lg p-6 mb-6">
            <h3 className="font-semibold text-slate-900 mb-3">Selected Categories ({selectedCategories.length})</h3>
            <div className="flex flex-wrap gap-2 mb-4">
              {selectedCategories.map(catId => {
                const cat = categories.find(c => c.id === catId);
                return (
                  <span
                    key={catId}
                    className="inline-flex items-center gap-2 px-4 py-2 bg-primary-100 text-primary-800 rounded-full text-sm font-medium"
                  >
                    {cat.label}
                    <button
                      onClick={() => handleToggleCategory(catId)}
                      className="text-primary-800 hover:text-primary-900 font-bold"
                    >
                      ×
                    </button>
                  </span>
                );
              })}
            </div>
            <p className="text-sm text-slate-600">
              You can compare different categories and see relevant cutoffs and fees for each.
            </p>
          </div>
        )}

        {/* Action Buttons */}
        <div className="flex gap-4 justify-center">
          <button
            onClick={handleConfirm}
            disabled={selectedCategories.length === 0}
            className="px-8 py-3 bg-gradient-to-r from-primary-600 to-primary-700 hover:from-primary-700 hover:to-primary-800 disabled:from-slate-300 disabled:to-slate-400 text-white font-semibold rounded-lg transition-all shadow-lg hover:shadow-xl"
          >
            Continue with Selected Categories
          </button>
        </div>

        {/* Info Box */}
        <div className="mt-12 bg-blue-50 border border-blue-200 rounded-xl p-6">
          <h4 className="font-semibold text-blue-900 mb-2">💡 What's the difference?</h4>
          <p className="text-blue-800 text-sm">
            Your category determines your fee structure, cutoff ranks, and counseling process. Most students fall under General, Kerala Domicile, DASA, or CIWG. Select all that apply to you and we'll help you find the best option!
          </p>
        </div>
      </div>
    </div>
  );
}
