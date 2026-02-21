import React from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { Trophy, Star, Target, AlertCircle, Lightbulb, ChevronRight, BookOpen, Cpu, RotateCcw } from 'lucide-react';

export default function QuizResults() {
  const location = useLocation();
  const navigate = useNavigate();
  const { result } = location.state || {};

  if (!result) return (
    <div className="flex items-center justify-center h-64">
      <p className="text-slate-400">No results found. <Link to="/grades" className="text-primary-400">Go to Grades</Link></p>
    </div>
  );

  const { score, percentage, quizResult, geminiAnalysis } = result;
  const grade = quizResult?.grade;
  const subject = quizResult?.subject;
  const topic = quizResult?.topic;

  const getGrade = (pct) => {
    if (pct >= 90) return { label: 'Excellent!', color: 'text-green-400', bg: 'bg-green-900/30', emoji: '🏆' };
    if (pct >= 75) return { label: 'Great Job!', color: 'text-blue-400', bg: 'bg-blue-900/30', emoji: '⭐' };
    if (pct >= 60) return { label: 'Good Work!', color: 'text-yellow-400', bg: 'bg-yellow-900/30', emoji: '👍' };
    if (pct >= 40) return { label: 'Keep Trying!', color: 'text-orange-400', bg: 'bg-orange-900/30', emoji: '💪' };
    return { label: 'Need More Practice', color: 'text-red-400', bg: 'bg-red-900/30', emoji: '📚' };
  };

  const gradeInfo = getGrade(percentage);

  return (
    <div className="p-4 max-w-2xl mx-auto">
      {/* Score card */}
      <div className={`${gradeInfo.bg} border border-slate-700 rounded-2xl p-8 mb-6 text-center`}>
        <div className="text-5xl mb-3">{gradeInfo.emoji}</div>
        <div className={`text-4xl font-display font-black ${gradeInfo.color} mb-1`}>{percentage}%</div>
        <div className={`text-lg font-semibold ${gradeInfo.color} mb-2`}>{gradeInfo.label}</div>
        <p className="text-slate-400 text-sm">
          {score} out of {quizResult?.totalQuestions} correct
          {quizResult?.timeTaken && ` · ${Math.floor(quizResult.timeTaken / 60)}m ${quizResult.timeTaken % 60}s`}
        </p>
        <div className="mt-4 text-xs text-slate-500">{topic} · {subject} · Grade {grade}</div>
      </div>

      {/* Gemini Analysis */}
      {geminiAnalysis && (
        <div className="space-y-4 mb-6">
          {/* Overall feedback */}
          {geminiAnalysis.overallFeedback && (
            <div className="p-4 bg-slate-900 border border-slate-800 rounded-2xl">
              <div className="flex items-center gap-2 mb-2">
                <Cpu className="w-4 h-4 text-purple-400" />
                <span className="text-purple-300 text-xs font-semibold uppercase tracking-wide">AI Analysis</span>
              </div>
              <p className="text-slate-300 text-sm leading-relaxed">{geminiAnalysis.overallFeedback}</p>
            </div>
          )}

          {/* Strengths & Weaknesses */}
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {geminiAnalysis.strengths?.length > 0 && (
              <div className="p-4 bg-green-900/20 border border-green-800/40 rounded-xl">
                <div className="flex items-center gap-2 mb-3">
                  <Star className="w-4 h-4 text-green-400" />
                  <span className="text-green-300 text-xs font-semibold uppercase tracking-wide">Strengths</span>
                </div>
                <ul className="space-y-1.5">
                  {geminiAnalysis.strengths.map((s, i) => (
                    <li key={i} className="text-slate-300 text-xs flex items-start gap-2">
                      <span className="text-green-500 mt-0.5 flex-shrink-0">✓</span>
                      {s}
                    </li>
                  ))}
                </ul>
              </div>
            )}
            {geminiAnalysis.weaknesses?.length > 0 && (
              <div className="p-4 bg-red-900/20 border border-red-800/40 rounded-xl">
                <div className="flex items-center gap-2 mb-3">
                  <AlertCircle className="w-4 h-4 text-red-400" />
                  <span className="text-red-300 text-xs font-semibold uppercase tracking-wide">Areas to Improve</span>
                </div>
                <ul className="space-y-1.5">
                  {geminiAnalysis.weaknesses.map((w, i) => (
                    <li key={i} className="text-slate-300 text-xs flex items-start gap-2">
                      <span className="text-red-400 mt-0.5 flex-shrink-0">!</span>
                      {w}
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Suggestions */}
          {geminiAnalysis.suggestions?.length > 0 && (
            <div className="p-4 bg-blue-900/20 border border-blue-800/40 rounded-xl">
              <div className="flex items-center gap-2 mb-3">
                <Lightbulb className="w-4 h-4 text-blue-400" />
                <span className="text-blue-300 text-xs font-semibold uppercase tracking-wide">Study Suggestions</span>
              </div>
              <ul className="space-y-2">
                {geminiAnalysis.suggestions.map((s, i) => (
                  <li key={i} className="text-slate-300 text-xs flex items-start gap-2">
                    <span className="text-blue-400 font-bold flex-shrink-0">{i + 1}.</span>
                    {s}
                  </li>
                ))}
              </ul>
            </div>
          )}

          {/* Next topics */}
          {geminiAnalysis.nextTopics?.length > 0 && (
            <div className="p-4 bg-purple-900/20 border border-purple-800/40 rounded-xl">
              <div className="flex items-center gap-2 mb-3">
                <BookOpen className="w-4 h-4 text-purple-400" />
                <span className="text-purple-300 text-xs font-semibold uppercase tracking-wide">What to Study Next</span>
              </div>
              <div className="flex flex-wrap gap-2">
                {geminiAnalysis.nextTopics.map((t, i) => (
                  <span key={i} className="px-2 py-1 bg-purple-900/40 border border-purple-800/50 rounded-lg text-purple-300 text-xs">
                    {t}
                  </span>
                ))}
              </div>
            </div>
          )}
        </div>
      )}

      {/* Actions */}
      <div className="grid grid-cols-2 gap-3">
        <button
          onClick={() => navigate(`/grades/${grade}/subjects/${encodeURIComponent(subject)}/topics/${encodeURIComponent(topic)}/quiz`)}
          className="flex items-center justify-center gap-2 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-sm font-medium transition-colors"
        >
          <RotateCcw className="w-4 h-4" />
          Retake
        </button>
        <button
          onClick={() => navigate('/tutor', { state: { grade, subject, topic, quizAnalysis: geminiAnalysis } })}
          className="flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-purple-600 to-fuchsia-600 text-white rounded-xl text-sm font-medium transition-colors"
        >
          <Cpu className="w-4 h-4" />
          Learn More
        </button>
        <button
          onClick={() => navigate(`/grades/${grade}/subjects/${encodeURIComponent(subject)}/topics`)}
          className="flex items-center justify-center gap-2 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-sm font-medium transition-colors col-span-2"
        >
          <ChevronRight className="w-4 h-4" />
          Back to Topics
        </button>
      </div>
    </div>
  );
}