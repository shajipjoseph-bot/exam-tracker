import { useEffect, useState } from 'react';
import { auth } from '../firebase';
import { BarChart3, BookOpen, Building2, TrendingUp } from 'lucide-react';

export default function Dashboard() {
  const [user, setUser] = useState(null);

  useEffect(() => {
    setUser(auth.currentUser);
  }, []);

  return (
    <div className="p-4 md:p-8">
      {/* Welcome Header */}
      <div className="mb-8">
        <h1 className="text-3xl font-bold text-slate-900 mb-2">
          Welcome, {user?.displayName?.split(' ')[0]}! 👋
        </h1>
        <p className="text-slate-600">Track your engineering admission journey</p>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
        <StatCard
          icon={BookOpen}
          label="Exams Tracking"
          value="0"
          subtext="exams added"
          color="bg-blue-500"
        />
        <StatCard
          icon={Building2}
          label="Colleges Shortlisted"
          value="0"
          subtext="colleges added"
          color="bg-green-500"
        />
        <StatCard
          icon={BarChart3}
          label="Eligibility Check"
          value="Pending"
          subtext="awaiting exam results"
          color="bg-purple-500"
        />
        <StatCard
          icon={TrendingUp}
          label="Success Rate"
          value="--"
          subtext="based on cutoffs"
          color="bg-orange-500"
        />
      </div>

      {/* Main Content */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Quick Actions */}
        <div className="lg:col-span-2 bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold text-slate-900 mb-4">Quick Actions</h2>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <ActionButton
              href="/exams"
              label="Add Exam"
              description="Start tracking your entrance exams"
              icon="📝"
            />
            <ActionButton
              href="/colleges"
              label="Browse Colleges"
              description="Explore 59 engineering colleges"
              icon="🏫"
            />
            <ActionButton
              href="/calendar"
              label="View Calendar"
              description="See all exam dates & deadlines"
              icon="📅"
            />
            <ActionButton
              href="/documents"
              label="Store Documents"
              description="Upload hall tickets & results"
              icon="📂"
            />
          </div>
        </div>

        {/* Recent Activity */}
        <div className="bg-white rounded-xl shadow-md p-6">
          <h2 className="text-xl font-bold text-slate-900 mb-4">Recent Activity</h2>
          <div className="space-y-3 text-sm text-slate-600">
            <p>👤 Account created</p>
            <p>✅ Category selected</p>
            <p>🚀 Ready to start tracking!</p>
          </div>
          <div className="mt-4 p-3 bg-blue-50 rounded-lg">
            <p className="text-sm font-medium text-blue-900">Next step: Add your first exam</p>
          </div>
        </div>
      </div>

      {/* Getting Started Guide */}
      <div className="mt-8 bg-gradient-to-r from-primary-50 to-blue-50 rounded-xl p-6 border border-primary-200">
        <h3 className="text-lg font-bold text-slate-900 mb-3">🎯 Getting Started</h3>
        <ol className="space-y-2 text-slate-700">
          <li>1. <strong>Add Exams</strong> - Select which entrance exams you're taking</li>
          <li>2. <strong>Browse Colleges</strong> - Explore 59 engineering colleges</li>
          <li>3. <strong>Check Eligibility</strong> - Enter your exam results to see which colleges you're eligible for</li>
          <li>4. <strong>Compare Options</strong> - Use our comparison tool to analyze fees vs placement</li>
          <li>5. <strong>Track Progress</strong> - Monitor deadlines and counseling updates</li>
        </ol>
      </div>
    </div>
  );
}

function StatCard({ icon: Icon, label, value, subtext, color }) {
  return (
    <div className="bg-white rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-slate-600 text-sm font-medium">{label}</h3>
        <div className={`${color} p-2 rounded-lg text-white`}>
          <Icon size={20} />
        </div>
      </div>
      <p className="text-3xl font-bold text-slate-900 mb-1">{value}</p>
      <p className="text-xs text-slate-500">{subtext}</p>
    </div>
  );
}

function ActionButton({ href, label, description, icon }) {
  return (
    <a
      href={href}
      className="p-4 border border-slate-200 rounded-lg hover:border-primary-500 hover:bg-primary-50 transition-all text-left"
    >
      <div className="text-2xl mb-2">{icon}</div>
      <h4 className="font-semibold text-slate-900">{label}</h4>
      <p className="text-sm text-slate-600">{description}</p>
    </a>
  );
}
