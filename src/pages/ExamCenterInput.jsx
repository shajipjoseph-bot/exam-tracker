import { useState, useMemo } from 'react';
import { useExams } from '../hooks/useExams';
import { useStudentExams } from '../hooks/useStudentData';
import { MapPin, Save, RotateCcw } from 'lucide-react';

export default function ExamCenterInput() {
  const { exams } = useExams();
  const { exams: studentExams, updateExamStatus, loading } = useStudentExams();
  const [selectedExamId, setSelectedExamId] = useState(null);
  const [centerDetails, setCenterDetails] = useState({
    city: '',
    centerName: '',
    address: '',
    reportingTime: '',
  });
  const [saveMessage, setSaveMessage] = useState('');

  // Filter only offline exams that are registered
  const registeredOfflineExams = useMemo(() => {
    return exams.filter(exam => {
      const studentExam = studentExams.find(se => se.examId === exam.id);
      return exam.examType === 'offline' && studentExam && studentExam.status === 'registered';
    });
  }, [exams, studentExams]);

  // Get saved center for selected exam
  const savedCenter = useMemo(() => {
    if (!selectedExamId) return null;
    const studentExam = studentExams.find(e => e.examId === selectedExamId);
    return studentExam?.testCenter || null;
  }, [selectedExamId, studentExams]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setCenterDetails(prev => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleSaveCenter = async () => {
    if (!selectedExamId || !centerDetails.city || !centerDetails.centerName) {
      alert('Please fill in all required fields (City & Center Name)');
      return;
    }

    try {
      console.log('Saving center for exam:', selectedExamId);
      console.log('Center details:', centerDetails);

      // Update exam with test center details
      await updateExamStatus(selectedExamId, 'registered', {
        testCenter: {
          city: centerDetails.city,
          centerName: centerDetails.centerName,
          address: centerDetails.address,
          reportingTime: centerDetails.reportingTime,
          savedDate: new Date().toISOString(),
        }
      });

      setSaveMessage('✅ Test center saved successfully!');
      setTimeout(() => setSaveMessage(''), 3000);
      setCenterDetails({ city: '', centerName: '', address: '', reportingTime: '' });

    } catch (error) {
      console.error('Error saving test center:', error);
      alert('Error saving test center: ' + error.message);
    }
  };

  const handleLoadSavedCenter = () => {
    if (savedCenter) {
      setCenterDetails({
        city: savedCenter.city,
        centerName: savedCenter.centerName,
        address: savedCenter.address,
        reportingTime: savedCenter.reportingTime,
      });
    }
  };

  if (loading) {
    return (
      <div className="pb-20 sm:pb-0 flex items-center justify-center min-h-screen">
        <div className="text-center">
          <p className="text-slate-600">Loading...</p>
        </div>
      </div>
    );
  }

  return (
    <div className="pb-20 sm:pb-0">
      {/* Header */}
      <div className="bg-gradient-to-r from-blue-500 to-blue-600 text-white p-4 sm:p-6">
        <h1 className="text-2xl sm:text-3xl font-bold">Test Center Information</h1>
        <p className="text-sm sm:text-base mt-2 opacity-90">
          Enter your test center details for registered offline exams
        </p>
      </div>

      <div className="p-4 sm:p-6 md:p-8 max-w-2xl mx-auto">
        {registeredOfflineExams.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl shadow-md">
            <MapPin className="mx-auto mb-4 text-slate-400" size={48} />
            <p className="text-slate-600 text-lg">No registered offline exams yet</p>
            <p className="text-sm text-slate-400 mt-2">Register for an offline exam to add test center details</p>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Success Message */}
            {saveMessage && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4 text-green-900">
                {saveMessage}
              </div>
            )}

            {/* Exam Selection */}
            <div>
              <label className="block text-sm font-bold text-slate-900 mb-3">
                Select Exam *
              </label>
              <select
                value={selectedExamId || ''}
                onChange={(e) => {
                  setSelectedExamId(e.target.value);
                  setCenterDetails({ city: '', centerName: '', address: '', reportingTime: '' });
                }}
                className="w-full px-4 py-3 border border-slate-300 rounded-lg
                         text-base focus:outline-none focus:ring-2 focus:ring-primary-500
                         bg-white"
              >
                <option value="">-- Choose an exam --</option>
                {registeredOfflineExams.map(exam => {
                  const studentExam = studentExams.find(e => e.examId === exam.id);
                  const hasCenter = studentExam?.testCenter;
                  return (
                    <option key={exam.id} value={exam.id}>
                      {exam.name} {hasCenter ? '✓ (Center saved)' : ''}
                    </option>
                  );
                })}
              </select>
            </div>

            {selectedExamId && (
              <>
                {/* Exam Details Info */}
                {exams.find(e => e.id === selectedExamId) && (
                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    {(() => {
                      const exam = exams.find(e => e.id === selectedExamId);
                      return (
                        <div className="space-y-2 text-sm">
                          <div>
                            <span className="font-semibold text-slate-900">Exam:</span>
                            <span className="text-slate-700 ml-2">{exam.name}</span>
                          </div>
                          <div>
                            <span className="font-semibold text-slate-900">Exam Date:</span>
                            <span className="text-slate-700 ml-2">{exam.examDate.toLocaleDateString()}</span>
                          </div>
                          <div>
                            <span className="font-semibold text-slate-900">Category:</span>
                            <span className="text-slate-700 ml-2">{exam.examCategory}</span>
                          </div>
                        </div>
                      );
                    })()}
                  </div>
                )}

                {/* Show saved center alert */}
                {savedCenter && (
                  <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                    <p className="text-sm text-green-900 font-semibold mb-3">
                      ✓ You already have a center saved for this exam
                    </p>
                    <button
                      onClick={handleLoadSavedCenter}
                      className="text-sm text-green-700 hover:text-green-900 underline font-semibold"
                    >
                      Load saved details ↓
                    </button>
                  </div>
                )}

                {/* Form Fields */}
                <div className="bg-white rounded-xl shadow-md p-6 space-y-5">
                  {/* City */}
                  <div>
                    <label className="block text-sm font-bold text-slate-900 mb-2">
                      City / City Code *
                    </label>
                    <input
                      type="text"
                      name="city"
                      placeholder="e.g., Bangalore, Kochi, Delhi"
                      value={centerDetails.city}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-slate-300 rounded-lg text-base focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                  </div>

                  {/* Center Name */}
                  <div>
                    <label className="block text-sm font-bold text-slate-900 mb-2">
                      Test Center Name *
                    </label>
                    <input
                      type="text"
                      name="centerName"
                      placeholder="e.g., IIT Bangalore, CUSAT, Delhi University"
                      value={centerDetails.centerName}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-slate-300 rounded-lg text-base focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                  </div>

                  {/* Address */}
                  <div>
                    <label className="block text-sm font-bold text-slate-900 mb-2">
                      Full Address
                    </label>
                    <textarea
                      name="address"
                      placeholder="e.g., IIT Bangalore, Bengaluru, Karnataka 560012"
                      value={centerDetails.address}
                      onChange={handleInputChange}
                      rows="3"
                      className="w-full px-4 py-3 border border-slate-300 rounded-lg text-base focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                  </div>

                  {/* Reporting Time */}
                  <div>
                    <label className="block text-sm font-bold text-slate-900 mb-2">
                      Reporting Time (from admit card)
                    </label>
                    <input
                      type="time"
                      name="reportingTime"
                      value={centerDetails.reportingTime}
                      onChange={handleInputChange}
                      className="w-full px-4 py-3 border border-slate-300 rounded-lg text-base focus:outline-none focus:ring-2 focus:ring-primary-500"
                    />
                  </div>

                  {/* Info Box */}
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4 text-sm">
                    <p className="text-yellow-900">
                      <span className="font-semibold">💡 Note:</span> You'll receive your exact test center details in your admit card. Update this information once you receive it from the conducting body.
                    </p>
                  </div>

                  {/* Buttons */}
                  <div className="flex gap-3 pt-4">
                    <button
                      onClick={handleSaveCenter}
                      className="flex-1 bg-primary-600 hover:bg-primary-700 text-white py-3
                               rounded-lg font-bold transition flex items-center justify-center gap-2"
                    >
                      <Save size={18} />
                      Save Test Center
                    </button>
                    <button
                      onClick={() => {
                        setCenterDetails({ city: '', centerName: '', address: '', reportingTime: '' });
                      }}
                      className="flex-1 bg-slate-200 hover:bg-slate-300 text-slate-700 py-3
                               rounded-lg font-bold transition flex items-center justify-center gap-2"
                    >
                      <RotateCcw size={18} />
                      Clear
                    </button>
                  </div>
                </div>
              </>
            )}

            {/* Saved Centers List */}
            {studentExams.some(e => e.testCenter) && (
              <div className="mt-12 pt-12 border-t">
                <h2 className="text-xl font-bold text-slate-900 mb-6">
                  📍 Your Test Centers
                </h2>
                <div className="space-y-4">
                  {studentExams
                    .filter(e => e.testCenter)
                    .map((exam, idx) => {
                      const examData = exams.find(ex => ex.id === exam.examId);
                      if (!examData) return null;

                      return (
                        <div key={exam.examId || idx} className="bg-green-50 border border-green-200 rounded-lg p-4">
                          <h3 className="font-bold text-green-900 mb-3">
                            {examData.name}
                          </h3>
                          <div className="space-y-2 text-sm text-green-800">
                            <div className="flex items-start gap-2">
                              <span className="font-semibold">📍 City:</span>
                              <span>{exam.testCenter.city}</span>
                            </div>
                            <div className="flex items-start gap-2">
                              <span className="font-semibold">🏛️ Center:</span>
                              <span>{exam.testCenter.centerName}</span>
                            </div>
                            {exam.testCenter.address && (
                              <div className="flex items-start gap-2">
                                <span className="font-semibold">📌 Address:</span>
                                <span className="text-xs">{exam.testCenter.address}</span>
                              </div>
                            )}
                            {exam.testCenter.reportingTime && (
                              <div className="flex items-start gap-2">
                                <span className="font-semibold">⏰ Report Time:</span>
                                <span>{exam.testCenter.reportingTime}</span>
                              </div>
                            )}
                          </div>
                        </div>
                      );
                    })}
                </div>
              </div>
            )}

            {/* No saved centers message */}
            {!studentExams.some(e => e.testCenter) && (
              <div className="mt-8 p-4 bg-slate-50 border border-slate-200 rounded-lg text-center">
                <p className="text-slate-600">
                  No test centers saved yet. Select an exam above to add one.
                </p>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
