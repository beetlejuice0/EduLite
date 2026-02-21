import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, API } from '../context/AuthContext';
import { GraduationCap, Star, BookOpen, ChevronRight, Lock } from 'lucide-react';
import toast from 'react-hot-toast';

const GRADE_THEMES = [
  { color: 'from-pink-500 to-rose-600', bg: 'bg-pink-900/20', border: 'border-pink-800/40', emoji: '🌱' },
  { color: 'from-orange-500 to-amber-600', bg: 'bg-orange-900/20', border: 'border-orange-800/40', emoji: '🌿' },
  { color: 'from-yellow-500 to-orange-500', bg: 'bg-yellow-900/20', border: 'border-yellow-800/40', emoji: '🌻' },
  { color: 'from-lime-500 to-green-600', bg: 'bg-lime-900/20', border: 'border-lime-800/40', emoji: '🍀' },
  { color: 'from-emerald-500 to-teal-600', bg: 'bg-emerald-900/20', border: 'border-emerald-800/40', emoji: '🎋' },
  { color: 'from-cyan-500 to-sky-600', bg: 'bg-cyan-900/20', border: 'border-cyan-800/40', emoji: '💧' },
  { color: 'from-blue-500 to-indigo-600', bg: 'bg-blue-900/20', border: 'border-blue-800/40', emoji: '⭐' },
  { color: 'from-violet-500 to-purple-600', bg: 'bg-violet-900/20', border: 'border-violet-800/40', emoji: '🔮' },
  { color: 'from-purple-500 to-fuchsia-600', bg: 'bg-purple-900/20', border: 'border-purple-800/40', emoji: '👑' },
  { color: 'from-fuchsia-500 to-pink-600', bg: 'bg-fuchsia-900/20', border: 'border-fuchsia-800/40', emoji: '🏆' },
];

const GRADE_LABELS = [
  'Beginner Explorer', 'Curious Learner', 'Knowledge Seeker', 'Skill Builder', 'Subject Navigator',
  'Concept Master', 'Critical Thinker', 'Advanced Scholar', 'Excellence Achiever', 'Board Champion'
];

export default function GradeSelect() {
  const { user, setGrade } = useAuth();
  const navigate = useNavigate();
  const [grades, setGrades] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get('/grades')
      .then(res => setGrades(res.data.grades))
      .catch(() => toast.error('Failed to load grades'))
      .finally(() => setLoading(false));
  }, []);

  const handleSelect = async (grade) => {
    try {
      await setGrade(grade);
      navigate(`/grades/${grade}/subjects`);
    } catch {
      navigate(`/grades/${grade}/subjects`);
    }
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full" />
    </div>
  );

  return (
    <div className="p-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="mb-8">
        <div className="flex items-center gap-3 mb-2">
          <GraduationCap className="w-6 h-6 text-primary-400" />
          <h1 className="text-2xl font-display font-bold text-white">Select Your Grade</h1>
        </div>
        <p className="text-slate-400 text-sm">Choose your grade to access subjects and start learning</p>
        {user?.grade && (
          <div className="mt-3 inline-flex items-center gap-2 px-3 py-1.5 bg-primary-900/30 border border-primary-800/50 rounded-lg text-primary-300 text-xs">
            <Star className="w-3 h-3" />
            Currently in Grade {user.grade}
          </div>
        )}
      </div>

      {/* Grade Grid */}
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {grades.map((g, i) => {
          const theme = GRADE_THEMES[i];
          const isCurrentGrade = user?.grade === g.grade;

          return (
            <button
              key={g.grade}
              onClick={() => handleSelect(g.grade)}
              className={`relative group flex flex-col items-center p-5 rounded-2xl border ${theme.border} ${theme.bg} hover:scale-105 active:scale-95 transition-all duration-200 text-left ${
                isCurrentGrade ? 'ring-2 ring-primary-500 ring-offset-2 ring-offset-slate-950' : ''
              }`}
            >
              {/* Gradient top bar */}
              <div className={`absolute top-0 left-0 right-0 h-1 rounded-t-2xl bg-gradient-to-r ${theme.color}`} />

              {/* Emoji */}
              <span className="text-3xl mb-3">{theme.emoji}</span>

              {/* Grade number */}
              <div className={`text-2xl font-display font-black bg-gradient-to-r ${theme.color} bg-clip-text text-transparent`}>
                {g.grade}
              </div>

              <div className="text-white text-xs font-semibold mt-0.5">Grade {g.grade}</div>
              <div className="text-slate-500 text-[10px] text-center mt-1 leading-tight">
                {GRADE_LABELS[i]}
              </div>

              {/* Subject count */}
              <div className="flex items-center gap-1 mt-3 text-slate-400 text-[10px]">
                <BookOpen className="w-3 h-3" />
                <span>{g.subjects.length} subjects</span>
              </div>

              {/* Arrow on hover */}
              <ChevronRight className="absolute right-2 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-600 group-hover:text-slate-400 transition-colors" />

              {isCurrentGrade && (
                <div className="absolute -top-2 -right-2 w-5 h-5 bg-primary-500 rounded-full flex items-center justify-center">
                  <Star className="w-3 h-3 text-white" fill="white" />
                </div>
              )}
            </button>
          );
        })}
      </div>
    </div>
  );
}