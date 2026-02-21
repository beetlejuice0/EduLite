import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { API } from '../context/AuthContext';
import { ArrowLeft, BookOpen, FlaskConical, Globe, Calculator, Languages, ChevronRight } from 'lucide-react';
import toast from 'react-hot-toast';

const SUBJECT_CONFIG = {
  Mathematics: { icon: Calculator, color: 'from-blue-500 to-cyan-500', bg: 'bg-blue-900/20', border: 'border-blue-800/40', desc: 'Numbers, shapes, and logic' },
  English: { icon: BookOpen, color: 'from-purple-500 to-fuchsia-500', bg: 'bg-purple-900/20', border: 'border-purple-800/40', desc: 'Language, literature, and writing' },
  Science: { icon: FlaskConical, color: 'from-green-500 to-emerald-500', bg: 'bg-green-900/20', border: 'border-green-800/40', desc: 'Explore the natural world' },
  'Social Studies': { icon: Globe, color: 'from-orange-500 to-amber-500', bg: 'bg-orange-900/20', border: 'border-orange-800/40', desc: 'History, geography, civics' },
  Hindi: { icon: Languages, color: 'from-rose-500 to-pink-500', bg: 'bg-rose-900/20', border: 'border-rose-800/40', desc: 'हिंदी भाषा और साहित्य' },
};

const DEFAULT_CONFIG = { icon: BookOpen, color: 'from-slate-500 to-slate-400', bg: 'bg-slate-800/30', border: 'border-slate-700/40', desc: 'Explore this subject' };

export default function SubjectSelect() {
  const { grade } = useParams();
  const navigate = useNavigate();
  const [subjects, setSubjects] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get(`/grades/${grade}/subjects`)
      .then(res => setSubjects(res.data.subjects))
      .catch(() => toast.error('Failed to load subjects'))
      .finally(() => setLoading(false));
  }, [grade]);

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full" />
    </div>
  );

  return (
    <div className="p-6 max-w-4xl mx-auto">
      <div className="mb-8">
        <Link to="/grades" className="flex items-center gap-2 text-slate-400 hover:text-white text-sm mb-4 transition-colors w-fit">
          <ArrowLeft className="w-4 h-4" />
          Back to Grades
        </Link>
        <h1 className="text-2xl font-display font-bold text-white">Grade {grade} Subjects</h1>
        <p className="text-slate-400 text-sm mt-1">Select a subject to explore topics</p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
        {subjects.map(subject => {
          const config = SUBJECT_CONFIG[subject] || DEFAULT_CONFIG;
          const Icon = config.icon;

          return (
            <button
              key={subject}
              onClick={() => navigate(`/grades/${grade}/subjects/${encodeURIComponent(subject)}/topics`)}
              className={`group flex flex-col p-5 rounded-2xl border ${config.border} ${config.bg} hover:scale-[1.02] active:scale-[0.98] transition-all text-left`}
            >
              <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${config.color} flex items-center justify-center mb-4`}>
                <Icon className="w-6 h-6 text-white" />
              </div>
              <div className="flex items-start justify-between">
                <div>
                  <h3 className="text-white font-semibold font-display">{subject}</h3>
                  <p className="text-slate-400 text-xs mt-1">{config.desc}</p>
                </div>
                <ChevronRight className="w-5 h-5 text-slate-600 group-hover:text-slate-400 transition-colors mt-0.5 flex-shrink-0" />
              </div>
            </button>
          );
        })}
      </div>
    </div>
  );
}