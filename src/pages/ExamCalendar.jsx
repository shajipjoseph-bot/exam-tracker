import { useState, useMemo } from 'react';
import { useExams, formatExamDate, isDeadlinePassed } from '../hooks/useExams';
import { Calendar, AlertCircle, Clock } from 'lucide-react';

export default function ExamCalendar() {
  const { exams } = useExams();
  const [selectedMonth, setSelectedMonth] = useState(new Date().getMonth());
  const [selectedYear, setSelectedYear] = useState(new Date().getFullYear());

  const currentDate = new Date();
  const monthNames = [
    'January', 'February', 'March', 'April', 'May', 'June',
    'July', 'August', 'September', 'October', 'November', 'December'
  ];

  // Group exams by exam date
  const examsInMonth = useMemo(() => {
    return exams.filter(exam => {
      if (!exam.examDate) return false;
      const examDate = new Date(exam.examDate);
      return examDate.getMonth() === selectedMonth && examDate.getFullYear() === selectedYear;
    }).sort((a, b) => new Date(a.examDate) - new Date(b.examDate));
  }, [exams, selectedMonth, selectedYear]);

  const upcomingDeadlines = useMemo(() => {
    return exams.filter(exam => {
      if (!exam.registrationDeadline) return false;
      const deadline = new Date(exam.registrationDeadline);
      return deadline > currentDate && !isDeadlinePassed(deadline);
    }).sort((a, b) => new Date(a.registrationDeadline) - new Date(b.registrationDeadline));
  }, [exams]);

  const months = [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11];
  const years = [2026, 2027];

  return (
    <div className="p-4 md:p-8 pb-20">
      {/* Header */}
      <div className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-2">Exam Calendar</h1>
        <p className="text-slate-600">View all exam dates and registration deadlines</p>
      </div>

      {/* Month/Year Selector */}
      <div className="bg-white rounded-xl shadow-md p-6 mb-8">
        <div className="flex gap-4 flex-wrap">
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Month</label>
            <select
              value={selectedMonth}
              onChange={(e) => setSelectedMonth(parseInt(e.target.value))}
              className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              {months.map(month => (
                <option key={month} value={month}>{monthNames[month]}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="block text-sm font-semibold text-slate-700 mb-2">Year</label>
            <select
              value={selectedYear}
              onChange={(e) => setSelectedYear(parseInt(e.target.value))}
              className="px-4 py-2 border border-slate-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-primary-500"
            >
              {years.map(year => (
                <option key={year} value={year}>{year}</option>
              ))}
            </select>
          </div>
        </div>
      </div>

      <div className="grid lg:grid-cols-3 gap-8">
        {/* Exams in Selected Month */}
        <div className="lg:col-span-2">
          <div className="bg-white rounded-xl shadow-md p-6">
            <h2 className="text-xl font-bold text-slate-900 mb-4 flex items-center gap-2">
              <Calendar size={24} />
              Exams in {monthNames[selectedMonth]} {selectedYear}
            </h2>

            {examsInMonth.length === 0 ? (
              <p className="text-slate-600 py-8 text-center">No exams scheduled for this month</p>
            ) : (
              <div className="space-y-3">
                {examsInMonth.map(exam => (
                  <div key={exam.id} className="p-4 border border-slate-200 rounded-lg hover:bg-slate-50 transition">
                    <div className="flex items-start justify-between mb-2">
                      <div>
                        <h3 className="font-semibold text-slate-900">{exam.name}</h3>
                        <p className="text-sm text-slate-600">{exam.conductingBody}</p>
                      </div>
                      <span className="text-xs px-2 py-1 bg-blue-100 text-blue-700 rounded">
                        {exam.mode}
                      </span>
                    </div>
                    <div className="flex gap-4 text-sm text-slate-600">
                      <span>📅 {formatExamDate(exam.examDate)}</span>
                      {exam.fee > 0 && <span>💰 ₹{exam.fee}</span>}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Right Sidebar */}
        <div className="space-y-6">
          {/* Urgent Deadlines */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="font-bold text-slate-900 mb-4 flex items-center gap-2">
              <AlertCircle size={20} className="text-red-500" />
              Upcoming Deadlines
            </h3>
            {upcomingDeadlines.slice(0, 3).length === 0 ? (
              <p className="text-sm text-slate-600">No upcoming deadlines</p>
            ) : (
              <div className="space-y-3">
                {upcomingDeadlines.slice(0, 3).map(exam => (
                  <div key={exam.id} className="p-3 bg-red-50 rounded-lg border border-red-200">
                    <p className="text-sm font-medium text-slate-900 truncate">{exam.name}</p>
                    <p className="text-xs text-red-600 mt-1">
                      {formatExamDate(exam.registrationDeadline)}
                    </p>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Stats */}
          <div className="bg-white rounded-xl shadow-md p-6">
            <h3 className="font-bold text-slate-900 mb-4">Stats</h3>
            <div className="space-y-2 text-sm">
              <p className="text-slate-600">📝 Total Exams: <span className="font-bold">{exams.length}</span></p>
              <p className="text-slate-600">🔔 Upcoming: <span className="font-bold">{upcomingDeadlines.length}</span></p>
              <p className="text-slate-600">📅 This Month: <span className="font-bold">{examsInMonth.length}</span></p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
