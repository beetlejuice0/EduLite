import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth, API } from '../context/AuthContext';
import { Calendar, Play, Loader, BookOpen } from 'lucide-react';
import toast from 'react-hot-toast';

const SUBJECTS_BY_GRADE = {
  1: ['Mathematics', 'English', 'Science', 'Social Studies', 'Hindi'],
  2: ['Mathematics', 'English', 'Science', 'Social Studies', 'Hindi'],
  3: ['Mathematics', 'English', 'Science', 'Social Studies', 'Hindi'],
  4: ['Mathematics', 'English', 'Science', 'Social Studies', 'Hindi'],
  5: ['Mathematics', 'English', 'Science', 'Social Studies', 'Hindi'],
  6: ['Mathematics', 'English', 'Science', 'Social Studies', 'Hindi'],
  7: ['Mathematics', 'English', 'Science', 'Social Studies', 'Hindi'],
  8: ['Mathematics', 'English', 'Science', 'Social Studies', 'Hindi'],
  9: ['Mathematics', 'English', 'Science', 'Social Studies', 'Hindi'],
  10: ['Mathematics', 'English', 'Science', 'Social Studies', 'Hindi'],
};

export default function WeeklyQuiz() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [grade, setGrade] = useState(user?.grade || 1);
  const [selectedSubject, setSelectedSubject] = useState('');
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(false);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [stage, setStage] = useState('select'); // select | quiz

  const startQuiz = async () => {
    if (!selectedSubject) return toast.error('Please select a subject');
    setLoading(true);
    try {
      const res = await API.post('/quiz/weekly/generate', { grade, subject: selectedSubject });
      setQuestions(res.data.questions);
      setAnswers({});
      setCurrent(0);
      setStage('quiz');
    } catch {
      toast.error('Failed to generate weekly quiz');
    } finally {
      setLoading(false);
    }
  };

  const handleAnswer = (option) => {
    if (answers[current] !== undefined) return;
    setAnswers(prev => ({ ...prev, [current]: option }));
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    const questionsWithAnswers = questions.map((q, i) => ({
      question: q.question,
      options: q.options,
      correctAnswer: q.correctAnswer,
      userAnswer: answers[i] || null,
      isCorrect: answers[i] === q.correctAnswer
    }));

    try {
      const res = await API.post('/quiz/submit', {
        grade,
        subject: selectedSubject,
        topic: `Weekly Review - ${selectedSubject}`,
        quizType: 'weekly',
        questions: questionsWithAnswers,
        timeTaken: 0
      });
      navigate('/quiz-results', { state: { result: res.data } });
    } catch {
      toast.error('Failed to submit');
      setSubmitting(false);
    }
  };

  if (stage === 'select') {
    return (
      <div className="p-6 max-w-2xl mx-auto">
        <div className="mb-8">
          <div className="flex items-center gap-3 mb-2">
            <Calendar className="w-6 h-6 text-primary-400" />
            <h1 className="text-2xl font-display font-bold text-white">Weekly Quiz</h1>
          </div>
          <p className="text-slate-400 text-sm">Test your knowledge across a full subject weekly</p>
        </div>

        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-6">
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">Select Grade</label>
            <select
              value={grade}
              onChange={e => setGrade(parseInt(e.target.value))}
              className="w-full bg-slate-800 border border-slate-700 rounded-xl px-4 py-3 text-white focus:outline-none focus:border-primary-500"
            >
              {Array.from({ length: 10 }, (_, i) => (
                <option key={i + 1} value={i + 1}>Grade {i + 1}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-slate-300 mb-3">Select Subject</label>
            <div className="grid grid-cols-2 gap-3">
              {(SUBJECTS_BY_GRADE[grade] || []).map(sub => (
                <button
                  key={sub}
                  onClick={() => setSelectedSubject(sub)}
                  className={`p-3 rounded-xl border text-sm font-medium transition-all ${
                    selectedSubject === sub
                      ? 'border-primary-500 bg-primary-900/30 text-primary-300'
                      : 'border-slate-700 bg-slate-800/50 text-slate-400 hover:border-slate-600 hover:text-white'
                  }`}
                >
                  {sub}
                </button>
              ))}
            </div>
          </div>

          <button
            onClick={startQuiz}
            disabled={loading || !selectedSubject}
            className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-primary-600 to-primary-500 text-white font-semibold rounded-xl disabled:opacity-40 transition-all"
          >
            {loading ? <Loader className="w-5 h-5 animate-spin" /> : <><Play className="w-4 h-4" /> Start Weekly Quiz</>}
          </button>
        </div>
      </div>
    );
  }

  // Quiz stage
  const q = questions[current];
  const answered = answers[current];

  return (
    <div className="p-4 max-w-2xl mx-auto">
      <div className="flex items-center justify-between mb-6">
        <h1 className="text-white font-display font-bold">{selectedSubject} Weekly Quiz</h1>
        <span className="text-slate-400 text-sm">{current + 1}/{questions.length}</span>
      </div>

      <div className="w-full bg-slate-800 rounded-full h-1.5 mb-6">
        <div
          className="bg-gradient-to-r from-primary-600 to-primary-400 h-1.5 rounded-full transition-all"
          style={{ width: `${((current + 1) / questions.length) * 100}%` }}
        />
      </div>

      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-4">
        <p className="text-white font-medium">{q.question}</p>
      </div>

      <div className="space-y-3 mb-6">
        {q.options.map((option, i) => {
          const isSelected = answered === option;
          const isCorrect = option === q.correctAnswer;
          const showResult = answered !== undefined;
          
          let cls = 'w-full flex items-center gap-3 p-4 rounded-xl border text-left transition-all ';
          if (!showResult) cls += 'border-slate-700 bg-slate-900 text-slate-300 hover:border-primary-600/50 cursor-pointer';
          else if (isCorrect) cls += 'border-green-600/60 bg-green-900/20 text-green-300';
          else if (isSelected) cls += 'border-red-600/60 bg-red-900/20 text-red-300';
          else cls += 'border-slate-800 text-slate-500';

          return (
            <button key={i} onClick={() => handleAnswer(option)} disabled={showResult} className={cls}>
              <span className="text-xs font-bold text-slate-500 w-6 flex-shrink-0">{['A','B','C','D'][i]}</span>
              <span className="text-sm">{option}</span>
            </button>
          );
        })}
      </div>

      <div className="flex gap-3">
        {current > 0 && (
          <button onClick={() => setCurrent(c => c - 1)} className="flex-1 py-3 bg-slate-800 text-white rounded-xl text-sm">Previous</button>
        )}
        {current < questions.length - 1 ? (
          <button onClick={() => setCurrent(c => c + 1)} disabled={!answered} className="flex-1 py-3 bg-primary-600 disabled:opacity-40 text-white rounded-xl text-sm font-medium">
            Next
          </button>
        ) : (
          <button onClick={handleSubmit} disabled={submitting} className="flex-1 py-3 bg-green-600 text-white rounded-xl text-sm font-semibold">
            {submitting ? 'Submitting...' : 'Submit Quiz'}
          </button>
        )}
      </div>
    </div>
  );
}