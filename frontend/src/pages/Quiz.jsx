import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { API } from '../context/AuthContext';
import { ArrowLeft, Clock, CheckCircle, XCircle, ChevronRight, Brain, AlertCircle } from 'lucide-react';
import toast from 'react-hot-toast';

export default function Quiz() {
  const { grade, subject, topic } = useParams();
  const navigate = useNavigate();
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [current, setCurrent] = useState(0);
  const [answers, setAnswers] = useState({});
  const [timeElapsed, setTimeElapsed] = useState(0);
  const [quizDone, setQuizDone] = useState(false);

  useEffect(() => {
    const decodedSubject = decodeURIComponent(subject);
    const decodedTopic = decodeURIComponent(topic);

    API.post('/quiz/generate', {
      grade: parseInt(grade),
      subject: decodedSubject,
      topic: decodedTopic,
      numQuestions: 10
    })
      .then(res => setQuestions(res.data.questions))
      .catch(err => {
        toast.error('Failed to generate quiz');
        navigate(-1);
      })
      .finally(() => setLoading(false));
  }, [grade, subject, topic]);

  useEffect(() => {
    if (!loading && !quizDone) {
      const interval = setInterval(() => setTimeElapsed(t => t + 1), 1000);
      return () => clearInterval(interval);
    }
  }, [loading, quizDone]);

  const handleAnswer = (option) => {
    if (answers[current] !== undefined) return;
    setAnswers(prev => ({ ...prev, [current]: option }));
  };

  const handleSubmit = useCallback(async () => {
    if (Object.keys(answers).length < questions.length) {
      const unanswered = questions.length - Object.keys(answers).length;
      if (!window.confirm(`${unanswered} question(s) unanswered. Submit anyway?`)) return;
    }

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
        grade: parseInt(grade),
        subject: decodeURIComponent(subject),
        topic: decodeURIComponent(topic),
        quizType: 'topic',
        questions: questionsWithAnswers,
        timeTaken: timeElapsed
      });
      navigate('/quiz-results', { state: { result: res.data } });
    } catch (err) {
      toast.error('Failed to submit quiz');
      setSubmitting(false);
    }
  }, [answers, questions, grade, subject, topic, timeElapsed, navigate]);

  const formatTime = (s) => `${Math.floor(s / 60)}:${String(s % 60).padStart(2, '0')}`;

  if (loading) return (
    <div className="flex flex-col items-center justify-center h-64 gap-4">
      <div className="w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full animate-spin" />
      <p className="text-slate-400 text-sm">Generating quiz with AI...</p>
    </div>
  );

  if (questions.length === 0) return (
    <div className="flex items-center justify-center h-64">
      <p className="text-slate-400">No questions generated. <Link to={-1} className="text-primary-400">Go back</Link></p>
    </div>
  );

  const q = questions[current];
  const answered = answers[current];
  const progress = ((current) / questions.length) * 100;

  return (
    <div className="p-4 max-w-2xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <Link to={`/grades/${grade}/subjects/${subject}/topics`} className="text-slate-400 hover:text-white transition-colors">
          <ArrowLeft className="w-5 h-5" />
        </Link>
        <div className="text-center">
          <p className="text-white font-semibold text-sm">{decodeURIComponent(topic)}</p>
          <p className="text-slate-500 text-xs">{decodeURIComponent(subject)} · Grade {grade}</p>
        </div>
        <div className="flex items-center gap-2 text-slate-400 text-sm">
          <Clock className="w-4 h-4" />
          <span className="font-mono">{formatTime(timeElapsed)}</span>
        </div>
      </div>

      {/* Progress bar */}
      <div className="mb-6">
        <div className="flex justify-between text-xs text-slate-500 mb-2">
          <span>Question {current + 1} of {questions.length}</span>
          <span>{Object.keys(answers).length} answered</span>
        </div>
        <div className="w-full bg-slate-800 rounded-full h-1.5">
          <div
            className="bg-gradient-to-r from-primary-600 to-primary-400 h-1.5 rounded-full transition-all duration-500"
            style={{ width: `${((current + 1) / questions.length) * 100}%` }}
          />
        </div>
      </div>

      {/* Question */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 mb-6">
        <div className="flex items-start gap-3">
          <div className="w-8 h-8 rounded-lg bg-primary-900/50 border border-primary-800/50 flex items-center justify-center flex-shrink-0 text-primary-400 text-sm font-bold">
            {current + 1}
          </div>
          <p className="text-white font-medium leading-relaxed">{q.question}</p>
        </div>
      </div>

      {/* Options */}
      <div className="space-y-3 mb-6">
        {q.options.map((option, i) => {
          const isSelected = answered === option;
          const isCorrect = option === q.correctAnswer;
          const showResult = answered !== undefined;

          let className = 'w-full flex items-center gap-3 p-4 rounded-xl border text-left transition-all ';
          if (!showResult) {
            className += 'border-slate-700 bg-slate-900 text-slate-300 hover:border-primary-600/50 hover:bg-primary-900/10 cursor-pointer';
          } else if (isCorrect) {
            className += 'border-green-600/60 bg-green-900/20 text-green-300';
          } else if (isSelected && !isCorrect) {
            className += 'border-red-600/60 bg-red-900/20 text-red-300';
          } else {
            className += 'border-slate-800 bg-slate-900/50 text-slate-500';
          }

          return (
            <button key={i} onClick={() => handleAnswer(option)} className={className} disabled={showResult}>
              <div className={`w-7 h-7 rounded-lg flex items-center justify-center text-xs font-bold flex-shrink-0 ${
                !showResult ? 'bg-slate-800 text-slate-400' :
                isCorrect ? 'bg-green-800 text-green-300' :
                isSelected ? 'bg-red-800 text-red-300' : 'bg-slate-800 text-slate-600'
              }`}>
                {['A', 'B', 'C', 'D'][i]}
              </div>
              <span className="text-sm flex-1">{option}</span>
              {showResult && isCorrect && <CheckCircle className="w-4 h-4 text-green-400 flex-shrink-0" />}
              {showResult && isSelected && !isCorrect && <XCircle className="w-4 h-4 text-red-400 flex-shrink-0" />}
            </button>
          );
        })}
      </div>

      {/* Explanation after answer */}
      {answered && q.explanation && (
        <div className="mb-6 p-4 bg-blue-900/20 border border-blue-800/40 rounded-xl">
          <div className="flex items-start gap-2">
            <Brain className="w-4 h-4 text-blue-400 mt-0.5 flex-shrink-0" />
            <div>
              <p className="text-blue-300 text-xs font-semibold mb-1">Explanation</p>
              <p className="text-slate-300 text-sm">{q.explanation}</p>
            </div>
          </div>
        </div>
      )}

      {/* Navigation */}
      <div className="flex gap-3">
        {current > 0 && (
          <button
            onClick={() => setCurrent(c => c - 1)}
            className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-white rounded-xl text-sm font-medium transition-colors"
          >
            Previous
          </button>
        )}
        {current < questions.length - 1 ? (
          <button
            onClick={() => setCurrent(c => c + 1)}
            disabled={!answered}
            className="flex-1 flex items-center justify-center gap-2 py-3 bg-primary-600 hover:bg-primary-500 disabled:opacity-40 text-white rounded-xl text-sm font-medium transition-colors"
          >
            Next <ChevronRight className="w-4 h-4" />
          </button>
        ) : (
          <button
            onClick={handleSubmit}
            disabled={submitting}
            className="flex-1 flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-green-600 to-emerald-500 hover:from-green-500 hover:to-emerald-400 text-white rounded-xl text-sm font-semibold transition-all"
          >
            {submitting ? (
              <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
            ) : (
              <>Submit Quiz <CheckCircle className="w-4 h-4" /></>
            )}
          </button>
        )}
      </div>

      {/* Quick nav dots */}
      <div className="flex justify-center gap-1.5 mt-6 flex-wrap">
        {questions.map((_, i) => (
          <button
            key={i}
            onClick={() => setCurrent(i)}
            className={`w-2 h-2 rounded-full transition-all ${
              i === current ? 'bg-primary-400 w-4' :
              answers[i] !== undefined ? 'bg-green-500' : 'bg-slate-700'
            }`}
          />
        ))}
      </div>
    </div>
  );
}