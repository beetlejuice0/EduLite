import React, { useState, useEffect, useRef } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { API } from '../context/AuthContext';
import { useAuth } from '../context/AuthContext';
import {
  Send, Cpu, Wifi, WifiOff, BookOpen, MessageSquare,
  Loader, AlertCircle, ClipboardCheck, CheckCircle,
  XCircle, ChevronRight, RotateCcw, Star
} from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import toast from 'react-hot-toast';

function DiagramRenderer({ description }) {
  const lower = description.toLowerCase();
  if (lower.includes('food chain') || lower.includes('producer')) {
    const items = description.match(/[A-Z][a-z]+(?:\s[a-z]+)*/g) || ['Sun','Plant','Herbivore','Carnivore'];
    return (
      <div className="bg-slate-900 border border-green-800/40 rounded-xl p-4 my-3">
        <p className="text-green-400 text-xs font-semibold mb-3">Food Chain</p>
        <div className="flex items-center gap-2 flex-wrap">
          {items.slice(0,5).map((item,i,arr)=>(
            <React.Fragment key={i}>
              <div className="px-3 py-1.5 bg-green-900/40 border border-green-700/50 rounded-lg text-green-300 text-xs">{item}</div>
              {i<arr.length-1&&<span className="text-slate-500">→</span>}
            </React.Fragment>
          ))}
        </div>
      </div>
    );
  }
  if (lower.includes('cycle')) {
    return (
      <div className="bg-slate-900 border border-blue-800/40 rounded-xl p-4 my-3">
        <p className="text-blue-400 text-xs font-semibold mb-2">Cycle Diagram</p>
        <p className="text-slate-300 text-xs">{description}</p>
      </div>
    );
  }
  return (
    <div className="bg-slate-900 border border-primary-800/40 rounded-xl p-4 my-3">
      <p className="text-primary-400 text-xs font-semibold mb-2">Diagram</p>
      <p className="text-slate-300 text-xs leading-relaxed">{description}</p>
    </div>
  );
}

function PostTutorQuiz({ grade, subject, topic, lesson, quizAnalysis, onComplete }) {
  const [questions, setQuestions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [answers, setAnswers] = useState({});
  const [current, setCurrent] = useState(0);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    const lessonContent = lesson ? JSON.stringify(lesson).slice(0,600) : '';
    API.post('/quiz/post-tutor/generate', { grade, subject, topic, lessonContent, quizAnalysis })
      .then(res => setQuestions(res.data.questions))
      .catch(() => toast.error('Failed to generate test'))
      .finally(() => setLoading(false));
  }, []);

  const handleAnswer = (opt) => {
    if (answers[current] !== undefined) return;
    setAnswers(prev => ({ ...prev, [current]: opt }));
  };

  const handleSubmit = async () => {
    setSubmitting(true);
    const questionsWithAnswers = questions.map((q,i) => ({
      question: q.question, options: q.options, correctAnswer: q.correctAnswer,
      userAnswer: answers[i] || null, isCorrect: answers[i] === q.correctAnswer
    }));
    try {
      const res = await API.post('/quiz/submit', {
        grade, subject, topic, quizType: 'post-tutor',
        questions: questionsWithAnswers, timeTaken: 0
      });
      onComplete(res.data);
    } catch { toast.error('Submit failed'); }
    finally { setSubmitting(false); }
  };

  if (loading) return (
    <div className="flex items-center gap-3 py-6 text-slate-400">
      <Loader className="w-4 h-4 animate-spin" />
      <span className="text-sm">Generating post-lesson test...</span>
    </div>
  );

  if (!questions.length) return <p className="text-slate-400 text-sm">Could not load test.</p>;

  const q = questions[current];
  const answered = answers[current];

  return (
    <div className="space-y-4">
      <div className="flex items-center justify-between">
        <span className="text-slate-400 text-xs">{current+1}/{questions.length}</span>
        <div className="w-28 bg-slate-800 rounded-full h-1.5">
          <div className="bg-primary-500 h-1.5 rounded-full transition-all" style={{width:`${((current+1)/questions.length)*100}%`}} />
        </div>
      </div>
      <div className="p-4 bg-slate-800 rounded-xl">
        <p className="text-white text-sm font-medium">{q.question}</p>
      </div>
      <div className="space-y-2">
        {q.options.map((opt,i) => {
          const sel = answered===opt, correct=opt===q.correctAnswer, show=answered!==undefined;
          let cls='w-full flex items-center gap-3 p-3 rounded-xl border text-sm text-left transition-all ';
          if(!show) cls+='border-slate-700 text-slate-300 hover:border-primary-600/50 cursor-pointer';
          else if(correct) cls+='border-green-600/60 bg-green-900/20 text-green-300';
          else if(sel) cls+='border-red-600/60 bg-red-900/20 text-red-300';
          else cls+='border-slate-800 text-slate-500';
          return (
            <button key={i} onClick={()=>handleAnswer(opt)} disabled={show} className={cls}>
              <span className="text-xs font-bold text-slate-500 w-5">{['A','B','C','D'][i]}</span>
              {opt}
              {show&&correct&&<CheckCircle className="w-4 h-4 text-green-400 ml-auto"/>}
              {show&&sel&&!correct&&<XCircle className="w-4 h-4 text-red-400 ml-auto"/>}
            </button>
          );
        })}
      </div>
      {answered&&q.explanation&&(
        <div className="p-3 bg-blue-900/20 border border-blue-800/40 rounded-xl">
          <p className="text-blue-300 text-xs">{q.explanation}</p>
        </div>
      )}
      <div className="flex gap-2">
        {current>0&&<button onClick={()=>setCurrent(c=>c-1)} className="flex-1 py-2.5 bg-slate-800 text-white rounded-xl text-sm">Back</button>}
        {current<questions.length-1
          ? <button onClick={()=>setCurrent(c=>c+1)} disabled={!answered} className="flex-1 py-2.5 bg-primary-600 disabled:opacity-40 text-white rounded-xl text-sm">Next</button>
          : <button onClick={handleSubmit} disabled={submitting} className="flex-1 py-2.5 bg-green-600 text-white rounded-xl text-sm font-semibold flex items-center justify-center gap-2">
              {submitting?<Loader className="w-4 h-4 animate-spin"/>:<><ClipboardCheck className="w-4 h-4"/>Submit Test</>}
            </button>
        }
      </div>
    </div>
  );
}

export default function Tutor() {
  const location = useLocation();
  const navigate = useNavigate();
  const { user } = useAuth();
  const init = location.state || {};

  const [mode, setMode] = useState('online');
  const [offlineAvailable, setOfflineAvailable] = useState(false);
  const [grade, setGrade] = useState(init.grade || user?.grade || 1);
  const [subject, setSubject] = useState(init.subject || '');
  const [topic, setTopic] = useState(init.topic || '');
  const quizAnalysis = init.quizAnalysis || null;

  const [lesson, setLesson] = useState(null);
  const [lessonLoading, setLessonLoading] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const [activeTab, setActiveTab] = useState('lesson');
  const [postTestResult, setPostTestResult] = useState(null);
  const messagesEndRef = useRef(null);

  useEffect(()=>{
    API.get('/tutor/offline/status').then(r=>setOfflineAvailable(r.data.phi3Available)).catch(()=>{});
  },[]);

  useEffect(()=>{
    messagesEndRef.current?.scrollIntoView({behavior:'smooth'});
  },[messages]);

  useEffect(()=>{
    if(grade&&subject&&topic) loadLesson();
  },[]);

  const loadLesson = async () => {
    setLessonLoading(true); setLesson(null); setMessages([]); setPostTestResult(null); setActiveTab('lesson');
    try {
      const res = await API.post('/tutor/online/teach',{grade,subject,topic,quizAnalysis});
      setLesson(res.data.lesson);
      setMessages([{role:'assistant',content:`Hi! 👋 Lesson on **${topic}** is ready!${quizAnalysis?' Personalized from your quiz results.':''} Ask me anything or take the post-lesson test!`}]);
    } catch { toast.error('Failed to load lesson. Check Gemini API key.'); }
    finally { setLessonLoading(false); }
  };

  const sendMessage = async () => {
    if(!input.trim()||chatLoading) return;
    if(!subject||!topic) return toast.error('Load a topic first');
    const userMsg={role:'user',content:input};
    setMessages(prev=>[...prev,userMsg]); setInput(''); setChatLoading(true);
    try {
      const ep=mode==='online'?'/tutor/online/chat':'/tutor/offline/chat';
      const res=await API.post(ep,{grade,subject,topic,message:input,history:messages.slice(-10),quizAnalysis});
      setMessages(prev=>[...prev,{role:'assistant',content:res.data.response}]);
    } catch(err) {
      setMessages(prev=>[...prev,{role:'assistant',content:`❌ ${err.response?.data?.message||'Unavailable'}`}]);
    } finally { setChatLoading(false); }
  };

  const tabs=[
    {id:'lesson',label:'Lesson',icon:BookOpen},
    {id:'chat',label:'Ask Tutor',icon:MessageSquare},
    {id:'test',label:'Test Me',icon:ClipboardCheck},
  ];

  return (
    <div className="flex flex-col h-full p-4 max-w-4xl mx-auto gap-4">
      {/* Config */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4 flex-shrink-0">
        <div className="flex flex-wrap items-center gap-3 mb-3">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-purple-400"/>
            <span className="text-white font-semibold text-sm">AI Tutor</span>
          </div>
          <div className="flex bg-slate-800 rounded-lg p-0.5 ml-auto">
            <button onClick={()=>setMode('online')} className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${mode==='online'?'bg-primary-600 text-white':'text-slate-400 hover:text-white'}`}>
              <Wifi className="w-3 h-3"/> Online
            </button>
            <button onClick={()=>{if(!offlineAvailable)return toast.error('Run: ollama pull phi3');setMode('offline');}}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${mode==='offline'?'bg-slate-600 text-white':'text-slate-400'} ${!offlineAvailable?'opacity-40 cursor-not-allowed':'hover:text-white'}`}>
              <WifiOff className="w-3 h-3"/> Offline{!offlineAvailable&&' ⚠'}
            </button>
          </div>
        </div>
        <div className="grid grid-cols-3 gap-2">
          <div>
            <label className="text-[10px] text-slate-500 mb-1 block uppercase tracking-wide">Grade</label>
            <select value={grade} onChange={e=>setGrade(parseInt(e.target.value))} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2 py-1.5 text-white text-xs focus:outline-none">
              {Array.from({length:10},(_,i)=><option key={i+1} value={i+1}>Grade {i+1}</option>)}
            </select>
          </div>
          <div>
            <label className="text-[10px] text-slate-500 mb-1 block uppercase tracking-wide">Subject</label>
            <input value={subject} onChange={e=>setSubject(e.target.value)} placeholder="Mathematics" className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2 py-1.5 text-white text-xs focus:outline-none focus:border-primary-600"/>
          </div>
          <div>
            <label className="text-[10px] text-slate-500 mb-1 block uppercase tracking-wide">Topic</label>
            <div className="flex gap-1">
              <input value={topic} onChange={e=>setTopic(e.target.value)} placeholder="Fractions" className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-2 py-1.5 text-white text-xs focus:outline-none focus:border-primary-600"/>
              <button onClick={loadLesson} disabled={!subject||!topic||lessonLoading} className="px-2.5 py-1.5 bg-primary-600 hover:bg-primary-500 text-white rounded-lg text-xs disabled:opacity-50 font-bold">
                {lessonLoading?'...':'Go'}
              </button>
            </div>
          </div>
        </div>
        {quizAnalysis&&<div className="mt-2 flex items-center gap-2 px-2 py-1.5 bg-blue-900/20 border border-blue-800/30 rounded-lg text-blue-300 text-xs"><Star className="w-3 h-3"/>Personalized from your quiz — focusing on weak areas</div>}
        {mode==='offline'&&<div className="mt-2 flex items-center gap-2 text-xs text-amber-400"><AlertCircle className="w-3 h-3"/>Offline: Text only via phi-3</div>}
      </div>

      {/* Tabs */}
      {(lesson||lessonLoading)&&(
        <div className="flex bg-slate-900 border border-slate-800 rounded-xl p-1 flex-shrink-0">
          {tabs.map(({id,label,icon:Icon})=>(
            <button key={id} onClick={()=>setActiveTab(id)}
              className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-xs font-semibold transition-all ${activeTab===id?'bg-primary-600 text-white':'text-slate-400 hover:text-white'}`}>
              <Icon className="w-3.5 h-3.5"/>{label}
              {id==='test'&&postTestResult&&<span className="w-2 h-2 rounded-full bg-green-400 ml-1"/>}
            </button>
          ))}
        </div>
      )}

      {/* LESSON TAB */}
      {activeTab==='lesson'&&(
        <div className="flex-1 overflow-y-auto bg-slate-900 border border-slate-800 rounded-2xl">
          {lessonLoading ? (
            <div className="flex flex-col items-center justify-center h-48 gap-3">
              <Loader className="w-6 h-6 animate-spin text-primary-400"/>
              <p className="text-slate-400 text-sm">Generating personalized lesson...</p>
            </div>
          ) : lesson ? (
            <div className="p-5 space-y-5">
              <h2 className="text-white font-display font-bold text-lg">{lesson.title}</h2>
              {lesson.introduction&&<p className="text-slate-300 text-sm leading-relaxed">{lesson.introduction}</p>}
              {lesson.sections?.map((s,i)=>(
                <div key={i} className="border-l-2 border-primary-700/60 pl-4">
                  <h3 className="text-primary-300 font-semibold text-sm mb-2">{s.heading}</h3>
                  <p className="text-slate-300 text-sm leading-relaxed">{s.content}</p>
                  {s.example&&<div className="mt-2 p-3 bg-slate-800/60 border border-slate-700/50 rounded-lg"><p className="text-xs text-slate-500 font-semibold mb-1">EXAMPLE</p><p className="text-slate-300 text-sm">{s.example}</p></div>}
                  {s.diagram&&<DiagramRenderer description={s.diagram}/>}
                </div>
              ))}
              {lesson.keyPoints?.length>0&&(
                <div className="p-4 bg-yellow-900/20 border border-yellow-800/40 rounded-xl">
                  <p className="text-yellow-300 text-xs font-bold uppercase tracking-wide mb-3">Key Points</p>
                  <ul className="space-y-1.5">{lesson.keyPoints.map((p,i)=><li key={i} className="flex items-start gap-2 text-slate-300 text-sm"><span className="text-yellow-500 mt-0.5">•</span>{p}</li>)}</ul>
                </div>
              )}
              {lesson.summary&&<div className="p-4 bg-primary-900/20 border border-primary-800/40 rounded-xl"><p className="text-primary-300 text-xs font-bold uppercase tracking-wide mb-2">Summary</p><p className="text-slate-300 text-sm leading-relaxed">{lesson.summary}</p></div>}
              <button onClick={()=>setActiveTab('test')} className="w-full flex items-center justify-center gap-2 py-3 bg-gradient-to-r from-green-600 to-emerald-500 text-white font-semibold rounded-xl text-sm">
                <ClipboardCheck className="w-4 h-4"/>Take Post-Lesson Test
              </button>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-48 text-slate-500 text-sm">
              <Cpu className="w-10 h-10 mb-3 opacity-30"/>
              <p>Enter subject and topic above, then click Go</p>
            </div>
          )}
        </div>
      )}

      {/* CHAT TAB */}
      {activeTab==='chat'&&(
        <div className="flex-1 flex flex-col bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden min-h-64">
          <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-800 flex-shrink-0">
            <MessageSquare className="w-4 h-4 text-slate-400"/>
            <span className="text-slate-300 text-sm font-medium">Ask Your Tutor</span>
            <span className={`ml-auto text-xs px-2 py-0.5 rounded-full ${mode==='online'?'bg-primary-900/50 text-primary-300':'bg-slate-700 text-slate-300'}`}>
              {mode==='online'?'✨ Gemini':'🖥 phi-3'}
            </span>
          </div>
          <div className="flex-1 overflow-y-auto p-4 space-y-3">
            {messages.length===0&&<div className="text-center py-8 text-slate-500 text-sm"><MessageSquare className="w-8 h-8 mx-auto mb-2 opacity-30"/><p>Load a topic, then ask anything</p></div>}
            {messages.map((msg,i)=>(
              <div key={i} className={`flex ${msg.role==='user'?'justify-end':'justify-start'}`}>
                <div className={`max-w-[85%] px-4 py-2.5 rounded-2xl text-sm ${msg.role==='user'?'bg-primary-600 text-white rounded-tr-sm':'bg-slate-800 text-slate-200 rounded-tl-sm'}`}>
                  {msg.role==='assistant'?<div className="prose prose-invert prose-sm max-w-none"><ReactMarkdown>{msg.content}</ReactMarkdown></div>:msg.content}
                </div>
              </div>
            ))}
            {chatLoading&&<div className="flex justify-start"><div className="bg-slate-800 px-4 py-3 rounded-2xl rounded-tl-sm"><div className="flex gap-1">{[0,1,2].map(i=><div key={i} className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{animationDelay:`${i*0.15}s`}}/>)}</div></div></div>}
            <div ref={messagesEndRef}/>
          </div>
          <div className="p-3 border-t border-slate-800 flex-shrink-0">
            <div className="flex gap-2">
              <input value={input} onChange={e=>setInput(e.target.value)} onKeyDown={e=>e.key==='Enter'&&!e.shiftKey&&sendMessage()} disabled={!topic} placeholder={topic?`Ask about ${topic}...`:'Load a topic first...'} className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-primary-600 disabled:opacity-50"/>
              <button onClick={sendMessage} disabled={!input.trim()||chatLoading||!topic} className="px-3 py-2.5 bg-primary-600 hover:bg-primary-500 disabled:opacity-40 text-white rounded-xl transition-colors">
                <Send className="w-4 h-4"/>
              </button>
            </div>
          </div>
        </div>
      )}

      {/* TEST TAB */}
      {activeTab==='test'&&(
        <div className="flex-1 overflow-y-auto bg-slate-900 border border-slate-800 rounded-2xl p-5">
          {postTestResult ? (
            <div className="space-y-5">
              <div className={`text-center p-6 rounded-xl ${postTestResult.percentage>=75?'bg-green-900/30 border border-green-800/40':'bg-amber-900/30 border border-amber-800/40'}`}>
                <div className="text-4xl font-display font-black mb-1 text-white">{postTestResult.percentage}%</div>
                <p className={`text-sm font-semibold ${postTestResult.percentage>=75?'text-green-300':'text-amber-300'}`}>
                  {postTestResult.percentage>=90?'🏆 Excellent mastery!':postTestResult.percentage>=75?'⭐ Great job!':postTestResult.percentage>=50?'📚 Keep practicing':'💪 Review the lesson again'}
                </p>
              </div>
              {postTestResult.geminiAnalysis?.overallFeedback&&<div className="p-4 bg-slate-800 rounded-xl"><p className="text-slate-400 text-xs font-semibold mb-2">AI FEEDBACK</p><p className="text-slate-300 text-sm">{postTestResult.geminiAnalysis.overallFeedback}</p></div>}
              <div className="grid grid-cols-2 gap-3">
                <button onClick={()=>{setPostTestResult(null);setActiveTab('lesson');}} className="py-3 bg-slate-800 text-white rounded-xl text-sm flex items-center justify-center gap-2"><RotateCcw className="w-4 h-4"/>Review Lesson</button>
                <button onClick={()=>navigate('/quiz-results',{state:{result:postTestResult}})} className="py-3 bg-primary-600 text-white rounded-xl text-sm flex items-center justify-center gap-2">Full Analysis<ChevronRight className="w-4 h-4"/></button>
              </div>
            </div>
          ) : lesson ? (
            <div>
              <div className="mb-5">
                <h3 className="text-white font-semibold flex items-center gap-2"><ClipboardCheck className="w-4 h-4 text-green-400"/>Post-Lesson Test</h3>
                <p className="text-slate-400 text-xs mt-1">8 questions based on what you just learned. AI will analyze your results.</p>
              </div>
              <PostTutorQuiz grade={grade} subject={subject} topic={topic} lesson={lesson} quizAnalysis={quizAnalysis} onComplete={setPostTestResult}/>
            </div>
          ) : (
            <div className="flex flex-col items-center justify-center h-40 text-slate-500 text-sm">
              <p>Load a lesson first</p>
              <button onClick={()=>setActiveTab('lesson')} className="mt-3 text-primary-400 text-xs hover:underline">Go to Lesson →</button>
            </div>
          )}
        </div>
      )}
    </div>
  );
}