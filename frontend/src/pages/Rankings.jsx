import React, { useState, useEffect } from 'react';
import { API } from '../context/AuthContext';
import { useAuth } from '../context/AuthContext';
import { Trophy, Medal, Star, Crown, TrendingUp, Users, Calendar } from 'lucide-react';

export default function Rankings() {
  const { user } = useAuth();
  const [tab, setTab] = useState('global');
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchRankings = async (type) => {
    setLoading(true);
    try {
      let res;
      if (type === 'global') res = await API.get('/ranking/global');
      else if (type === 'weekly') res = await API.get('/ranking/weekly');
      else if (type === 'grade') res = await API.get(`/ranking/grade/${user?.grade || 1}`);
      setData(res.data);
    } catch {
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { fetchRankings(tab); }, [tab]);

  const getRankIcon = (rank) => {
    if (rank === 1) return <Crown className="w-5 h-5 text-yellow-400" />;
    if (rank === 2) return <Medal className="w-5 h-5 text-slate-300" />;
    if (rank === 3) return <Medal className="w-5 h-5 text-amber-600" />;
    return <span className="text-slate-500 font-mono text-sm w-5 text-center">#{rank}</span>;
  };

  const getRankBg = (rank, isCurrent) => {
    if (isCurrent) return 'bg-primary-900/30 border-primary-700/50';
    if (rank === 1) return 'bg-yellow-900/20 border-yellow-800/40';
    if (rank === 2) return 'bg-slate-800/50 border-slate-700';
    if (rank === 3) return 'bg-amber-900/20 border-amber-800/40';
    return 'bg-slate-900 border-slate-800';
  };

  const rankings = data?.rankings || [];

  const tabs = [
    { id: 'global', label: 'Global', icon: Users },
    { id: 'weekly', label: 'This Week', icon: Calendar },
    { id: 'grade', label: `Grade ${user?.grade || ''}`, icon: Star },
  ];

  return (
    <div className="p-6 max-w-2xl mx-auto">
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <Trophy className="w-6 h-6 text-yellow-400" />
          <h1 className="text-2xl font-display font-bold text-white">Rankings</h1>
        </div>
        <p className="text-slate-400 text-sm">Compete and see how you rank among other students</p>
      </div>

      {/* My rank banner */}
      {data?.myRank && (
        <div className="mb-6 p-4 bg-primary-900/30 border border-primary-800/50 rounded-2xl flex items-center gap-4">
          <div className="w-12 h-12 bg-primary-600 rounded-xl flex items-center justify-center">
            <TrendingUp className="w-6 h-6 text-white" />
          </div>
          <div>
            <p className="text-primary-300 text-xs font-semibold uppercase tracking-wide">Your Rank</p>
            <p className="text-white font-display font-black text-2xl">#{data.myRank}</p>
          </div>
        </div>
      )}

      {/* Tabs */}
      <div className="flex bg-slate-900 rounded-xl p-1 mb-6 border border-slate-800">
        {tabs.map(({ id, label, icon: Icon }) => (
          <button
            key={id}
            onClick={() => setTab(id)}
            className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all ${
              tab === id ? 'bg-primary-600 text-white' : 'text-slate-400 hover:text-white'
            }`}
          >
            <Icon className="w-3.5 h-3.5" />
            <span className="hidden sm:inline">{label}</span>
          </button>
        ))}
      </div>

      {loading ? (
        <div className="flex items-center justify-center h-32">
          <div className="animate-spin w-8 h-8 border-4 border-primary-500 border-t-transparent rounded-full" />
        </div>
      ) : (
        <div className="space-y-2">
          {rankings.length === 0 ? (
            <div className="text-center py-12 text-slate-500">
              <Trophy className="w-10 h-10 mx-auto mb-2 opacity-30" />
              <p className="text-sm">No rankings yet. Be the first!</p>
            </div>
          ) : (
            rankings.map((r) => (
              <div
                key={r.rank}
                className={`flex items-center gap-4 p-4 rounded-2xl border transition-all ${getRankBg(r.rank, r.isCurrentUser)}`}
              >
                <div className="flex items-center justify-center w-8 flex-shrink-0">
                  {getRankIcon(r.rank)}
                </div>

                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-primary-500 to-accent-purple flex items-center justify-center text-white font-bold text-sm flex-shrink-0">
                  {r.name?.charAt(0)?.toUpperCase()}
                </div>

                <div className="flex-1 min-w-0">
                  <p className={`font-medium text-sm truncate ${r.isCurrentUser ? 'text-primary-300' : 'text-white'}`}>
                    {r.fullName || r.name}
                    {r.isCurrentUser && <span className="ml-2 text-xs text-primary-400">(You)</span>}
                  </p>
                  <p className="text-slate-500 text-xs">
                    {r.grade && `Grade ${r.grade} · `}
                    {r.quizzes || r.quizzesCompleted || 0} quizzes
                  </p>
                </div>

                <div className="text-right flex-shrink-0">
                  <p className={`font-display font-bold ${r.rank <= 3 ? 'text-yellow-400' : 'text-white'}`}>
                    {r.weeklyScore || r.totalScore || 0}
                  </p>
                  <p className="text-slate-500 text-xs">points</p>
                </div>
              </div>
            ))
          )}
        </div>
      )}
    </div>
  );
}