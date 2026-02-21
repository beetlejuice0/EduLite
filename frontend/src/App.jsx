import React from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Toaster } from 'react-hot-toast';
import { AuthProvider, useAuth } from './context/AuthContext';

// Pages
import Register from './pages/Register';
import Login from './pages/Login';
import ForgotPassword from './pages/ForgotPassword';
import ResetPassword from './pages/ResetPassword';
import GradeSelect from './pages/GradeSelect';
import SubjectSelect from './pages/SubjectSelect';
import TopicSelect from './pages/TopicSelect';
import Quiz from './pages/Quiz';
import QuizResults from './pages/QuizResults';
import Tutor from './pages/Tutor';
import Dashboard from './pages/Dashboard';
import WeeklyQuiz from './pages/WeeklyQuiz';
import Rankings from './pages/Rankings';
import Layout from './components/Layout';

const PrivateRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return (
    <div className="min-h-screen bg-slate-900 flex items-center justify-center">
      <div className="animate-spin w-12 h-12 border-4 border-primary-500 border-t-transparent rounded-full" />
    </div>
  );
  return user ? children : <Navigate to="/login" replace />;
};

const PublicRoute = ({ children }) => {
  const { user, loading } = useAuth();
  if (loading) return null;
  return !user ? children : <Navigate to="/grades" replace />;
};

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Toaster
          position="top-right"
          toastOptions={{
            style: { background: '#1e293b', color: '#f1f5f9', border: '1px solid #334155' },
            success: { iconTheme: { primary: '#22c55e', secondary: '#1e293b' } },
            error: { iconTheme: { primary: '#ef4444', secondary: '#1e293b' } }
          }}
        />
        <Routes>
          <Route path="/" element={<Navigate to="/login" replace />} />
          
          {/* Public routes */}
          <Route path="/register" element={<PublicRoute><Register /></PublicRoute>} />
          <Route path="/login" element={<PublicRoute><Login /></PublicRoute>} />
          <Route path="/forgot-password" element={<PublicRoute><ForgotPassword /></PublicRoute>} />
          <Route path="/reset-password/:token" element={<PublicRoute><ResetPassword /></PublicRoute>} />

          {/* Protected routes */}
          <Route path="/" element={<PrivateRoute><Layout /></PrivateRoute>}>
            <Route path="grades" element={<GradeSelect />} />
            <Route path="grades/:grade/subjects" element={<SubjectSelect />} />
            <Route path="grades/:grade/subjects/:subject/topics" element={<TopicSelect />} />
            <Route path="grades/:grade/subjects/:subject/topics/:topic/quiz" element={<Quiz />} />
            <Route path="quiz-results" element={<QuizResults />} />
            <Route path="tutor" element={<Tutor />} />
            <Route path="dashboard" element={<Dashboard />} />
            <Route path="weekly-quiz" element={<WeeklyQuiz />} />
            <Route path="rankings" element={<Rankings />} />
          </Route>
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}