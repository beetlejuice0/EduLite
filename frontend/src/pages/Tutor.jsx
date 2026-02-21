import React, { useState, useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { API } from '../context/AuthContext';
import { useAuth } from '../context/AuthContext';
import { Send, Cpu, Wifi, WifiOff, BookOpen, ChevronDown, ChevronUp, MessageSquare, Loader, AlertCircle } from 'lucide-react';
import ReactMarkdown from 'react-markdown';
import toast from 'react-hot-toast';

export default function Tutor() {
  const location = useLocation();
  const { user } = useAuth();
  const initialState = location.state || {};

  const [mode, setMode] = useState('online'); // 'online' | 'offline'
  const [offlineAvailable, setOfflineAvailable] = useState(false);

  // Config
  const [grade, setGrade] = useState(initialState.grade || user?.grade || 1);
  const [subject, setSubject] = useState(initialState.subject || '');
  const [topic, setTopic] = useState(initialState.topic || '');
  const quizAnalysis = initialState.quizAnalysis || null;

  // Lesson state
  const [lesson, setLesson] = useState(null);
  const [lessonLoading, setLessonLoading] = useState(false);
  const [lessonExpanded, setLessonExpanded] = useState(true);

  // Chat state
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [chatLoading, setChatLoading] = useState(false);
  const messagesEndRef = useRef(null);

  useEffect(() => {
    API.get('/tutor/offline/status')
      .then(res => setOfflineAvailable(res.data.phi3Available))
      .catch(() => {});
  }, []);

  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  useEffect(() => {
    if (grade && subject && topic) {
      loadLesson();
    }
  }, [grade, subject, topic]);

  const loadLesson = async () => {
    setLessonLoading(true);
    setLesson(null);
    setMessages([]);
    try {
      const res = await API.post('/tutor/online/teach', { grade, subject, topic, quizAnalysis });
      setLesson(res.data.lesson);
      // Welcome message
      setMessages([{
        role: 'assistant',
        content: `Hi! I've prepared a lesson on **${topic}** for you. Read through the lesson above, then ask me anything! 😊`
      }]);
    } catch (err) {
      toast.error('Failed to load lesson');
    } finally {
      setLessonLoading(false);
    }
  };

  const sendMessage = async () => {
    if (!input.trim() || chatLoading) return;
    if (!grade || !subject || !topic) return toast.error('Please select grade, subject and topic first');

    const userMsg = { role: 'user', content: input };
    const newMessages = [...messages, userMsg];
    setMessages(newMessages);
    setInput('');
    setChatLoading(true);

    try {
      const endpoint = mode === 'online' ? '/tutor/online/chat' : '/tutor/offline/chat';
      const res = await API.post(endpoint, {
        grade, subject, topic,
        message: input,
        history: newMessages.slice(0, -1).slice(-10), // last 10 messages for context
        quizAnalysis
      });
      setMessages(prev => [...prev, { role: 'assistant', content: res.data.response }]);
    } catch (err) {
      const errorMsg = err.response?.data?.message || 'Tutor unavailable';
      setMessages(prev => [...prev, { role: 'assistant', content: `❌ ${errorMsg}` }]);
    } finally {
      setChatLoading(false);
    }
  };

  return (
    <div className="h-full flex flex-col p-4 max-w-4xl mx-auto gap-4">
      {/* Config Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-4">
        <div className="flex flex-wrap items-center gap-3">
          <div className="flex items-center gap-2">
            <Cpu className="w-4 h-4 text-purple-400" />
            <span className="text-white font-medium text-sm">AI Tutor</span>
          </div>

          {/* Mode toggle */}
          <div className="flex bg-slate-800 rounded-lg p-0.5 ml-auto">
            <button
              onClick={() => setMode('online')}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${mode === 'online' ? 'bg-primary-600 text-white' : 'text-slate-400 hover:text-white'}`}
            >
              <Wifi className="w-3 h-3" />
              Online
            </button>
            <button
              onClick={() => {
                if (!offlineAvailable) return toast.error('Offline mode requires Ollama with phi3. Run: ollama run phi3');
                setMode('offline');
              }}
              className={`flex items-center gap-1.5 px-3 py-1.5 rounded-md text-xs font-medium transition-all ${mode === 'offline' ? 'bg-slate-600 text-white' : 'text-slate-400 hover:text-white'} ${!offlineAvailable ? 'opacity-50' : ''}`}
            >
              <WifiOff className="w-3 h-3" />
              Offline {!offlineAvailable && '(unavailable)'}
            </button>
          </div>
        </div>

        {/* Topic selector */}
        <div className="grid grid-cols-3 gap-2 mt-3">
          <div>
            <label className="text-xs text-slate-500 mb-1 block">Grade</label>
            <select
              value={grade}
              onChange={e => setGrade(parseInt(e.target.value))}
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2 py-1.5 text-white text-xs focus:outline-none"
            >
              {Array.from({ length: 10 }, (_, i) => (
                <option key={i + 1} value={i + 1}>Grade {i + 1}</option>
              ))}
            </select>
          </div>
          <div>
            <label className="text-xs text-slate-500 mb-1 block">Subject</label>
            <input
              value={subject}
              onChange={e => setSubject(e.target.value)}
              placeholder="e.g. Mathematics"
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-2 py-1.5 text-white text-xs focus:outline-none focus:border-primary-600"
            />
          </div>
          <div>
            <label className="text-xs text-slate-500 mb-1 block">Topic</label>
            <div className="flex gap-1">
              <input
                value={topic}
                onChange={e => setTopic(e.target.value)}
                placeholder="e.g. Fractions"
                className="flex-1 bg-slate-800 border border-slate-700 rounded-lg px-2 py-1.5 text-white text-xs focus:outline-none focus:border-primary-600"
              />
              <button
                onClick={loadLesson}
                disabled={!grade || !subject || !topic || lessonLoading}
                className="px-2 py-1.5 bg-primary-600 hover:bg-primary-500 text-white rounded-lg text-xs disabled:opacity-50 transition-colors"
              >
                Load
              </button>
            </div>
          </div>
        </div>

        {mode === 'offline' && (
          <div className="mt-2 flex items-center gap-2 text-xs text-amber-400">
            <AlertCircle className="w-3 h-3" />
            Offline mode: Text only, powered by phi-3 on your machine
          </div>
        )}
        {quizAnalysis && (
          <div className="mt-2 flex items-center gap-2 text-xs text-blue-400">
            <BookOpen className="w-3 h-3" />
            Personalized based on your quiz results
          </div>
        )}
      </div>

      {/* Lesson Panel */}
      {(lessonLoading || lesson) && (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
          <button
            onClick={() => setLessonExpanded(!lessonExpanded)}
            className="w-full flex items-center justify-between p-4 text-left hover:bg-slate-800/50 transition-colors"
          >
            <div className="flex items-center gap-2">
              <BookOpen className="w-4 h-4 text-blue-400" />
              <span className="text-white font-medium text-sm">{lesson?.title || 'Lesson'}</span>
            </div>
            {lessonExpanded ? <ChevronUp className="w-4 h-4 text-slate-400" /> : <ChevronDown className="w-4 h-4 text-slate-400" />}
          </button>

          {lessonExpanded && (
            <div className="px-4 pb-4">
              {lessonLoading ? (
                <div className="flex items-center gap-3 py-4 text-slate-400">
                  <Loader className="w-4 h-4 animate-spin" />
                  <span className="text-sm">Generating personalized lesson...</span>
                </div>
              ) : lesson && (
                <div className="space-y-4 text-sm">
                  {lesson.introduction && (
                    <p className="text-slate-300 leading-relaxed">{lesson.introduction}</p>
                  )}
                  {lesson.sections?.map((section, i) => (
                    <div key={i} className="border-l-2 border-primary-700 pl-4">
                      <h4 className="text-primary-300 font-semibold mb-1">{section.heading}</h4>
                      <p className="text-slate-300 mb-1">{section.content}</p>
                      {section.example && (
                        <p className="text-slate-400 text-xs italic">Example: {section.example}</p>
                      )}
                      {section.diagram && (
                        <div className="mt-2 p-2 bg-slate-800 rounded-lg text-xs text-blue-300">
                          📊 {section.diagram}
                        </div>
                      )}
                    </div>
                  ))}
                  {lesson.keyPoints?.length > 0 && (
                    <div className="p-3 bg-yellow-900/20 border border-yellow-800/40 rounded-xl">
                      <p className="text-yellow-300 text-xs font-semibold mb-2">Key Points</p>
                      {lesson.keyPoints.map((p, i) => (
                        <p key={i} className="text-slate-300 text-xs mb-1">• {p}</p>
                      ))}
                    </div>
                  )}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Chat */}
      <div className="flex-1 flex flex-col bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden min-h-64">
        <div className="flex items-center gap-2 px-4 py-3 border-b border-slate-800">
          <MessageSquare className="w-4 h-4 text-slate-400" />
          <span className="text-slate-300 text-sm font-medium">Ask Your Tutor</span>
          <span className={`ml-auto text-xs px-2 py-0.5 rounded-full ${mode === 'online' ? 'bg-primary-900/50 text-primary-300' : 'bg-slate-700 text-slate-300'}`}>
            {mode === 'online' ? '✨ Gemini' : '🖥 phi-3'}
          </span>
        </div>

        {/* Messages */}
        <div className="flex-1 overflow-y-auto p-4 space-y-3">
          {messages.length === 0 && (
            <div className="text-center py-8 text-slate-500 text-sm">
              <Cpu className="w-8 h-8 mx-auto mb-2 opacity-30" />
              <p>Select a topic and click Load to start learning</p>
            </div>
          )}
          {messages.map((msg, i) => (
            <div key={i} className={`flex ${msg.role === 'user' ? 'justify-end' : 'justify-start'}`}>
              <div className={`max-w-[85%] px-4 py-2.5 rounded-2xl text-sm ${
                msg.role === 'user'
                  ? 'bg-primary-600 text-white rounded-tr-sm'
                  : 'bg-slate-800 text-slate-200 rounded-tl-sm'
              }`}>
                {msg.role === 'assistant' ? (
                  <div className="prose prose-invert prose-sm max-w-none">
                    <ReactMarkdown>{msg.content}</ReactMarkdown>
                  </div>
                ) : msg.content}
              </div>
            </div>
          ))}
          {chatLoading && (
            <div className="flex justify-start">
              <div className="bg-slate-800 px-4 py-2.5 rounded-2xl rounded-tl-sm flex items-center gap-2">
                <div className="flex gap-1">
                  {[0, 1, 2].map(i => (
                    <div key={i} className="w-1.5 h-1.5 bg-slate-400 rounded-full animate-bounce" style={{ animationDelay: `${i * 0.1}s` }} />
                  ))}
                </div>
              </div>
            </div>
          )}
          <div ref={messagesEndRef} />
        </div>

        {/* Input */}
        <div className="p-3 border-t border-slate-800">
          <div className="flex gap-2">
            <input
              value={input}
              onChange={e => setInput(e.target.value)}
              onKeyDown={e => e.key === 'Enter' && !e.shiftKey && sendMessage()}
              placeholder={`Ask about ${topic || 'your topic'}...`}
              className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-4 py-2.5 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-primary-600 transition-colors"
            />
            <button
              onClick={sendMessage}
              disabled={!input.trim() || chatLoading}
              className="px-3 py-2.5 bg-primary-600 hover:bg-primary-500 disabled:opacity-40 text-white rounded-xl transition-colors"
            >
              <Send className="w-4 h-4" />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}