/**
 * Dashboard Page — Premium SaaS analytics dashboard
 * Light theme with gradient accents, card-based layout, charts, and data table
 */
import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { dashboardService } from '../services/dashboardService';
import { useAuth } from '../hooks/useAuth';
import {
  Users, UserCheck, UserX, Clock, TrendingUp, TrendingDown,
  ArrowUpRight, Briefcase, MessageSquare, Activity, BarChart3,
  ChevronRight, Calendar,
} from 'lucide-react';
import toast from 'react-hot-toast';

export default function DashboardPage() {
  const [stats, setStats] = useState(null);
  const [analytics, setAnalytics] = useState(null);
  const [loading, setLoading] = useState(true);
  const { user } = useAuth();
  const navigate = useNavigate();

  useEffect(() => { fetchData(); }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [s, a] = await Promise.all([
        dashboardService.getStats(),
        dashboardService.getAnalytics(),
      ]);
      setStats(s);
      setAnalytics(a);
    } catch {
      toast.error('Failed to load dashboard');
    } finally {
      setLoading(false);
    }
  };

  const greeting = () => {
    const h = new Date().getHours();
    return h < 12 ? 'Good morning' : h < 17 ? 'Good afternoon' : 'Good evening';
  };

  const statCards = stats ? [
    { label: 'Total Users', value: stats.total_users, icon: Users, gradient: 'from-indigo-500 to-purple-600', light: 'bg-indigo-50', text: 'text-indigo-600' },
    { label: 'Accepted', value: stats.accepted_users, icon: UserCheck, gradient: 'from-emerald-500 to-teal-600', light: 'bg-emerald-50', text: 'text-emerald-600' },
    { label: 'Rejected', value: stats.rejected_users, icon: UserX, gradient: 'from-rose-500 to-pink-600', light: 'bg-rose-50', text: 'text-rose-600' },
    { label: 'Pending', value: stats.pending_users, icon: Clock, gradient: 'from-amber-500 to-orange-500', light: 'bg-amber-50', text: 'text-amber-600' },
  ] : [];

  const recentDailyRows = analytics?.daily_registrations?.slice(-7).reverse() || [];
  const chartData = analytics?.daily_registrations?.slice(-14) || [];
  const chartMax = Math.max(...chartData.map((d) => d.count), 1);
  const lineChartPoints = chartData
    .map((item, i) => {
      const x = (i / Math.max(chartData.length - 1, 1)) * 100;
      const y = 100 - (item.count / chartMax) * 100;
      return `${x},${Math.max(6, y)}`;
    })
    .join(' ');

  return (
    <div className="space-y-6">
      <div className="relative overflow-hidden rounded-2xl bg-linear-to-r from-[#2943d4] via-primary-600 to-[#6d3df2] p-5 sm:p-6 lg:p-7 shadow-lg shadow-indigo-900/10">
        <div className="absolute -top-20 -right-20 w-56 h-56 rounded-full bg-white/10" />
        <div className="absolute -bottom-12 left-1/3 w-36 h-36 rounded-full bg-white/10" />
        <div className="relative z-10 flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h1 className="text-xl sm:text-2xl font-bold text-white">
              {greeting()}, {user?.username || 'Admin'}
            </h1>
            <p className="text-sm text-indigo-100 mt-1">
              Here is your platform performance overview for today.
            </p>
          </div>
          <div className="inline-flex items-center gap-2 text-sm text-indigo-100 bg-white/10 rounded-xl px-3 py-2">
            <Calendar className="w-4 h-4" />
            <span>{new Date().toLocaleDateString('en-IN', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' })}</span>
          </div>
        </div>
      </div>

      <div>
        <div className="mb-3">
          <h2 className="text-base font-bold text-surface-900">Overview</h2>
          <p className="text-sm text-surface-500">Key performance metrics at a glance.</p>
        </div>
        <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-4 gap-4">
        {loading ? (
          Array.from({ length: 4 }).map((_, i) => (
            <div key={i} className="skeleton h-[120px] rounded-xl" />
          ))
        ) : (
          statCards.map((card, i) => (
            <div key={card.label} className="card card-lift p-4 sm:p-5" style={{ animationDelay: `${i * 70}ms`, animation: 'slide-up 0.4s ease-out forwards', opacity: 0 }}>
              <div className="flex items-start justify-between mb-3">
                <div className={`w-10 h-10 rounded-xl bg-linear-to-br ${card.gradient} flex items-center justify-center shadow-sm`}>
                  <card.icon className="w-5 h-5 text-white" />
                </div>
                <ArrowUpRight className={`w-4 h-4 ${card.text} opacity-70`} />
              </div>
              <p className="text-3xl font-bold text-surface-900 leading-none">{card.value}</p>
              <p className="text-xs font-medium text-surface-500 mt-2">{card.label}</p>
            </div>
          ))
        )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        <button onClick={() => navigate('/applications')} className="card card-lift flex items-center gap-4 p-4 sm:p-5 text-left group cursor-pointer focus-ring">
          <div className="w-11 h-11 rounded-xl bg-linear-to-br from-blue-500 to-indigo-600 flex items-center justify-center shadow-sm shrink-0">
            <Briefcase className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-surface-900">Job Applications</p>
            <p className="text-xs text-surface-500 mt-0.5">Review and manage submissions</p>
          </div>
          <ChevronRight className="w-5 h-5 text-surface-300 group-hover:text-primary-500 group-hover:translate-x-1 transition-all shrink-0" />
        </button>

        <button onClick={() => navigate('/contacts')} className="card card-lift flex items-center gap-4 p-4 sm:p-5 text-left group cursor-pointer focus-ring">
          <div className="w-11 h-11 rounded-xl bg-linear-to-br from-violet-500 to-purple-600 flex items-center justify-center shadow-sm shrink-0">
            <MessageSquare className="w-5 h-5 text-white" />
          </div>
          <div className="flex-1 min-w-0">
            <p className="text-sm font-semibold text-surface-900">Contact Messages</p>
            <p className="text-xs text-surface-500 mt-0.5">View and respond to inquiries</p>
          </div>
          <ChevronRight className="w-5 h-5 text-surface-300 group-hover:text-primary-500 group-hover:translate-x-1 transition-all shrink-0" />
        </button>
      </div>

      {analytics && (
        <>
          <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
            <div className="card p-4 sm:p-5 xl:col-span-2">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-indigo-50 flex items-center justify-center">
                    <Activity className="w-5 h-5 text-indigo-600" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-surface-900">Activity Trend</h3>
                    <p className="text-xs text-surface-500">Last 14 days registrations</p>
                  </div>
                </div>
                <span className="text-xs font-semibold px-2.5 py-1 rounded-lg text-indigo-700 bg-indigo-50">
                  Active users (7d): {analytics.active_users_7d}
                </span>
              </div>

              <div className="h-[190px] rounded-xl border border-surface-100 bg-surface-50/70 p-4">
                <svg viewBox="0 0 100 100" preserveAspectRatio="none" className="w-full h-full">
                  <defs>
                    <linearGradient id="lineArea" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#6366f1" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="#6366f1" stopOpacity="0.02" />
                    </linearGradient>
                  </defs>
                  <polyline
                    fill="none"
                    stroke="#e2e8f0"
                    strokeWidth="1.5"
                    points="0,80 100,80"
                  />
                  <polygon
                    fill="url(#lineArea)"
                    points={`0,100 ${lineChartPoints} 100,100`}
                  />
                  <polyline
                    fill="none"
                    stroke="#4f46e5"
                    strokeWidth="2.8"
                    points={lineChartPoints}
                  />
                </svg>
              </div>
            </div>

            <div className="card p-4 sm:p-5">
              <div className="flex items-center justify-between mb-5">
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-emerald-50 flex items-center justify-center">
                    <TrendingUp className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <h3 className="text-sm font-semibold text-surface-900">Conversion Rate</h3>
                    <p className="text-xs text-surface-500">Accepted vs total users</p>
                  </div>
                </div>
                <span className={`flex items-center gap-1 text-xs font-semibold px-2 py-1 rounded-lg ${
                  analytics.growth_percentage >= 0 ? 'text-emerald-700 bg-emerald-50' : 'text-rose-700 bg-rose-50'
                }`}>
                  {analytics.growth_percentage >= 0 ? <TrendingUp className="w-3 h-3" /> : <TrendingDown className="w-3 h-3" />}
                  {Math.abs(analytics.growth_percentage)}%
                </span>
              </div>

              <p className="text-4xl font-bold text-surface-900 mb-4">{analytics.conversion_rate}%</p>
              <div className="relative w-full h-3 bg-surface-100 rounded-full overflow-hidden mb-2">
                <div className="absolute inset-y-0 left-0 bg-linear-to-r from-indigo-500 to-violet-500 rounded-full transition-all duration-1000" style={{ width: `${Math.min(analytics.conversion_rate, 100)}%` }} />
              </div>
              <div className="flex justify-between text-[10px] text-surface-400">
                <span>0%</span>
                <span>100%</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 xl:grid-cols-3 gap-4">
            <div className="card p-4 sm:p-5">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-amber-50 flex items-center justify-center">
                  <BarChart3 className="w-5 h-5 text-amber-600" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-surface-900">Status Distribution</h3>
                  <p className="text-xs text-surface-500">Accepted, rejected, pending</p>
                </div>
              </div>
              <div className="space-y-3">
                {[
                  { label: 'Accepted', value: analytics.accept_reject_ratio.accepted, color: 'bg-emerald-500', text: 'text-emerald-700', bg: 'bg-emerald-50' },
                  { label: 'Rejected', value: analytics.accept_reject_ratio.rejected, color: 'bg-rose-500', text: 'text-rose-700', bg: 'bg-rose-50' },
                  { label: 'Pending', value: analytics.accept_reject_ratio.pending, color: 'bg-amber-500', text: 'text-amber-700', bg: 'bg-amber-50' },
                ].map((item) => (
                  <div key={item.label} className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className={`w-2.5 h-2.5 rounded-full ${item.color}`} />
                      <span className="text-xs font-medium text-surface-600">{item.label}</span>
                    </div>
                    <span className={`text-xs font-bold px-2.5 py-1 rounded-md ${item.text} ${item.bg}`}>{item.value}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="card p-4 sm:p-5 xl:col-span-2">
              <div className="flex items-center gap-3 mb-5">
                <div className="w-10 h-10 rounded-xl bg-violet-50 flex items-center justify-center">
                  <BarChart3 className="w-5 h-5 text-violet-600" />
                </div>
                <div>
                  <h3 className="text-sm font-semibold text-surface-900">Monthly Growth</h3>
                  <p className="text-xs text-surface-500">Registrations in the last 6 months</p>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                {analytics.monthly_growth.map((month) => {
                  const max = Math.max(...analytics.monthly_growth.map((m) => m.count), 1);
                  const pct = ((month.count / max) * 100).toFixed(0);
                  return (
                    <div key={month.month} className="rounded-xl border border-surface-200 p-3">
                      <div className="flex items-center justify-between mb-1.5">
                        <span className="text-xs font-medium text-surface-600">{month.month}</span>
                        <span className="text-xs font-bold text-surface-900">{month.count}</span>
                      </div>
                      <div className="w-full h-2 bg-surface-100 rounded-full overflow-hidden">
                        <div className="h-full bg-linear-to-r from-violet-500 to-indigo-500 rounded-full transition-all duration-700" style={{ width: `${pct}%` }} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          <div className="card p-4 sm:p-5">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-sm font-semibold text-surface-900">Recent Daily Activity</h3>
              <span className="text-xs text-surface-500">Last 7 days</span>
            </div>
            <div className="table-shell overflow-x-auto">
              <table>
                <thead>
                  <tr>
                    <th>Date</th>
                    <th>Registrations</th>
                    <th>Status</th>
                  </tr>
                </thead>
                <tbody>
                  {recentDailyRows.map((row) => (
                    <tr key={row.date}>
                      <td>{new Date(row.date).toLocaleDateString('en-IN', { month: 'short', day: 'numeric', year: 'numeric' })}</td>
                      <td>{row.count}</td>
                      <td>
                        <span className={`inline-flex items-center rounded-md px-2 py-1 text-xs font-semibold ${row.count > 0 ? 'bg-emerald-50 text-emerald-700' : 'bg-surface-100 text-surface-600'}`}>
                          {row.count > 0 ? 'Active' : 'No Activity'}
                        </span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
