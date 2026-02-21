import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { API } from '../context/AuthContext';
import { useAuth } from '../context/AuthContext';
import {
  AreaChart, Area, BarChart, Bar, XAxis, YAxis, Tooltip,
  ResponsiveContainer, PieChart, Pie, Cell
} from 'recharts';
import { LayoutDashboard, TrendingUp, BookOpen, Zap, Trophy, Target, Clock, Star } from 'lucide-react';

const COLORS = ['#0ea5e9', '#a855f7', '#22c55e', '#f97316', '#eab308', '#ef4444'];

export default function Dashboard() {
  const { user } = useAuth();
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/dashboard')
      .then(res => setData(res.data))
      .catch(() => {})
      .finally(() => setLoading(false));
  }, []);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full" />
    </div>
  );

  const stats = data?.stats || {};
  const recentResults = data?.recentResults || [];
  const subjectPerformance = data?.subjectPerformance || [];
  const weeklyProgress = data?.weeklyProgress || [];

  const StatCard = ({ icon: Icon, label, value, sub, color = 'text-primary-400', bg = 'bg-primary-900/20', border = 'border-primary-800/40' }) => (
    <div className={`${bg} border ${border} rounded-2xl p-5`}>
      <div className="flex items-start justify-between">
        <div>
          <p className="text-slate-400 text-xs mb-1">{label}</p>
          <p className={`text-2xl font-display font-black ${color}`}>{value}</p>
          {sub && <p className="text-slate-500 text-xs mt-1">{sub}</p>}
        </div>
        <div className={`w-9 h-9 ${bg} border ${border} rounded-xl flex items-center justify-center`}>
          <Icon className={`w-4 h-4 ${color}`} />
        </div>
      </div>
    </div>
  );

  return (
    <div className="p-6 max-w-5xl mx-auto space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-display font-bold text-white">Dashboard</h1>
          <p className="text-slate-400 text-sm mt-0.5">
            Welcome back, <span className="text-primary-400">{user?.name}</span>!
            {user?.grade && <span className="ml-1">· Grade {user.grade}</span>}
          </p>
        </div>
        <Link to="/grades" className="flex items-center gap-2 px-4 py-2 bg-primary-600 hover:bg-primary-500 text-white rounded-xl text-sm font-medium transition-colors">
          <BookOpen className="w-4 h-4" />
          Study Now
        </Link>
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <StatCard icon={Zap} label="Total Score" value={stats.totalScore || 0} color="text-yellow-400" bg="bg-yellow-900/20" border="border-yellow-800/40" />
        <StatCard icon={BookOpen} label="Quizzes Done" value={stats.totalQuizzes || 0} sub="quizzes completed" />
        <StatCard icon={TrendingUp} label="Avg Score" value={`${stats.avgScore || 0}%`} color="text-green-400" bg="bg-green-900/20" border="border-green-800/40" />
        <StatCard icon={Trophy} label="Topics Covered" value={data?.topicsCompleted || 0} color="text-purple-400" bg="bg-purple-900/20" border="border-purple-800/40" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Weekly Progress Chart */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <h3 className="text-white font-semibold text-sm mb-4 flex items-center gap-2">
            <TrendingUp className="w-4 h-4 text-primary-400" />
            Weekly Progress
          </h3>
          {weeklyProgress.length > 0 ? (
            <ResponsiveContainer width="100%" height={160}>
              <AreaChart data={weeklyProgress}>
                <defs>
                  <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#0ea5e9" stopOpacity={0.3} />
                    <stop offset="95%" stopColor="#0ea5e9" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <XAxis dataKey="_id" tick={{ fill: '#64748b', fontSize: 10 }} />
                <YAxis tick={{ fill: '#64748b', fontSize: 10 }} />
                <Tooltip
                  contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', fontSize: '12px' }}
                />
                <Area type="monotone" dataKey="avgScore" stroke="#0ea5e9" fill="url(#colorScore)" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-40 flex items-center justify-center text-slate-500 text-sm">
              No data yet. Take some quizzes!
            </div>
          )}
        </div>

        {/* Subject Performance */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
          <h3 className="text-white font-semibold text-sm mb-4 flex items-center gap-2">
            <Target className="w-4 h-4 text-green-400" />
            Subject Performance
          </h3>
          {subjectPerformance.length > 0 ? (
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={subjectPerformance} layout="vertical">
                <XAxis type="number" domain={[0, 100]} tick={{ fill: '#64748b', fontSize: 10 }} />
                <YAxis type="category" dataKey="_id" tick={{ fill: '#94a3b8', fontSize: 10 }} width={80} />
                <Tooltip
                  contentStyle={{ background: '#1e293b', border: '1px solid #334155', borderRadius: '8px', fontSize: '12px' }}
                />
                <Bar dataKey="avgScore" fill="#0ea5e9" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="h-40 flex items-center justify-center text-slate-500 text-sm">
              No subject data yet.
            </div>
          )}
        </div>
      </div>

      {/* Recent Quiz Results */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
        <h3 className="text-white font-semibold text-sm mb-4 flex items-center gap-2">
          <Clock className="w-4 h-4 text-slate-400" />
          Recent Quiz Results
        </h3>
        {recentResults.length > 0 ? (
          <div className="space-y-2">
            {recentResults.slice(0, 6).map((r) => (
              <div key={r._id} className="flex items-center gap-3 p-3 bg-slate-800/50 rounded-xl">
                <div className={`w-10 h-10 rounded-lg flex items-center justify-center text-sm font-bold flex-shrink-0 ${
                  r.percentage >= 75 ? 'bg-green-900/50 text-green-400' :
                  r.percentage >= 50 ? 'bg-yellow-900/50 text-yellow-400' :
                  'bg-red-900/50 text-red-400'
                }`}>
                  {r.percentage}%
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-white text-sm font-medium truncate">{r.topic}</p>
                  <p className="text-slate-400 text-xs">{r.subject} · Grade {r.grade}</p>
                </div>
                <div className="text-slate-500 text-xs flex-shrink-0">
                  {new Date(r.createdAt).toLocaleDateString()}
                </div>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-slate-500 text-sm">
            <BookOpen className="w-8 h-8 mx-auto mb-2 opacity-30" />
            <p>No quizzes taken yet. <Link to="/grades" className="text-primary-400">Start learning!</Link></p>
          </div>
        )}
      </div>
    </div>
  );
}