const mongoose = require('mongoose');

const quizResultSchema = new mongoose.Schema({
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  grade: { type: Number, required: true },
  subject: { type: String, required: true },
  topic: { type: String, required: true },
  quizType: { type: String, enum: ['topic', 'weekly', 'post-tutor'], default: 'topic' },
  questions: [{
    question: String,
    options: [String],
    correctAnswer: String,
    userAnswer: String,
    isCorrect: Boolean
  }],
  score: { type: Number, required: true },
  totalQuestions: { type: Number, required: true },
  percentage: { type: Number, required: true },
  timeTaken: { type: Number }, // seconds
  geminiAnalysis: {
    strengths: [String],
    weaknesses: [String],
    suggestions: [String],
    overallFeedback: String,
    nextTopics: [String]
  },
  week: String // for weekly quizzes e.g. "2024-W01"
}, { timestamps: true });

module.exports = mongoose.model('QuizResult', quizResultSchema);