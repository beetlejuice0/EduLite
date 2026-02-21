import React, { useState, useEffect } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { API } from '../context/AuthContext';
import { ArrowLeft, BookOpen, Play, Cpu, ChevronRight, CheckCircle2 } from 'lucide-react';
import toast from 'react-hot-toast';

export default function TopicSelect() {
  const { grade, subject } = useParams();
  const navigate = useNavigate();
  const [topics, setTopics] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    API.get(`/grades/${grade}/subjects/${subject}/topics`)
      .then(res => setTopics(res.data.topics))
      .catch(() => toast.error('Failed to load topics'))
      .finally(() => setLoading(false));
  }, [grade, subject]);

  const handleStartTutor = (topic) => {
    navigate('/tutor', { state: { grade: parseInt(grade), subject: decodeURIComponent(subject), topic } });
  };

  const handleStartQuiz = (topic) => {
    navigate(`/grades/${grade}/subjects/${subject}/topics/${encodeURIComponent(topic)}/quiz`);
  };

  if (loading) return (
    <div className="flex items-center justify-center h-64">
      <div className="animate-spin w-10 h-10 border-4 border-primary-500 border-t-transparent rounded-full" />
    </div>
  );

  return (
    <div className="p-6 max-w-3xl mx-auto">
      <div className="mb-8">
        <Link to={`/grades/${grade}/subjects`} className="flex items-center gap-2 text-slate-400 hover:text-white text-sm mb-4 transition-colors w-fit">
          <ArrowLeft className="w-4 h-4" />
          Back to Subjects
        </Link>
        <h1 className="text-2xl font-display font-bold text-white">{decodeURIComponent(subject)}</h1>
        <p className="text-slate-400 text-sm mt-1">Grade {grade} · {topics.length} topics</p>
      </div>

      <div className="space-y-3">
        {topics.map((topic, idx) => (
          <div
            key={topic}
            className="group flex items-center gap-4 p-4 bg-slate-900 border border-slate-800 rounded-2xl hover:border-slate-700 transition-all"
          >
            <div className="flex items-center justify-center w-9 h-9 rounded-xl bg-slate-800 text-slate-400 font-mono text-sm font-bold flex-shrink-0">
              {String(idx + 1).padStart(2, '0')}
            </div>
            
            <div className="flex-1 min-w-0">
              <h3 className="text-white font-medium text-sm truncate">{topic}</h3>
              <p className="text-slate-500 text-xs mt-0.5">Tap to learn or take a quiz</p>
            </div>

            <div className="flex items-center gap-2 flex-shrink-0">
              <button
                onClick={() => handleStartTutor(topic)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-purple-900/40 border border-purple-800/50 rounded-lg text-purple-300 text-xs font-medium hover:bg-purple-800/40 transition-colors"
                title="Learn with AI Tutor"
              >
                <Cpu className="w-3 h-3" />
                <span className="hidden sm:inline">Learn</span>
              </button>
              <button
                onClick={() => handleStartQuiz(topic)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-primary-900/40 border border-primary-800/50 rounded-lg text-primary-300 text-xs font-medium hover:bg-primary-800/40 transition-colors"
                title="Take Quiz"
              >
                <Play className="w-3 h-3" />
                <span className="hidden sm:inline">Quiz</span>
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}