const express = require('express');
const router = express.Router();
const { GoogleGenerativeAI } = require('@google/generative-ai');
const authMiddleware = require('../middleware/auth');
const QuizResult = require('../models/QuizResult');
const User = require('../models/User');
const { checkAndAwardBadges } = require('../utils/achievements');
const { updateStreak } = require('../utils/streak');

const getGemini = () => new GoogleGenerativeAI(process.env.GEMINI_API_KEY);

router.post('/generate', authMiddleware, async (req, res) => {
  try {
    const { grade, subject, topic, numQuestions = 10 } = req.body;
    const genAI = getGemini();
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const prompt = `Generate ${numQuestions} multiple choice questions for Grade ${grade} students on the topic "${topic}" in subject "${subject}".
Return ONLY valid JSON:
{
  "questions": [
    { "question": "...", "options": ["A", "B", "C", "D"], "correctAnswer": "A", "explanation": "..." }
  ]
}
Make questions age-appropriate, clear, and educational. Mix difficulty levels.`;
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    if (!jsonMatch) throw new Error('Invalid Gemini response');
    res.json(JSON.parse(jsonMatch[0]));
  } catch (err) {
    res.status(500).json({ message: 'Failed to generate quiz', error: err.message });
  }
});

router.post('/submit', authMiddleware, async (req, res) => {
  try {
    const { grade, subject, topic, quizType, questions, timeTaken } = req.body;
    const correctCount = questions.filter(q => q.isCorrect).length;
    const score = correctCount;
    const percentage = Math.round((correctCount / questions.length) * 100);

    const genAI = getGemini();
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const wrongQ = questions.filter(q => !q.isCorrect).map(q => q.question).slice(0, 5).join(', ');
    const rightQ = questions.filter(q => q.isCorrect).map(q => q.question).slice(0, 5).join(', ');

    const analysisPrompt = `Grade ${grade} student scored ${percentage}% on "${topic}" (${subject}).
Correct: ${rightQ || 'none'}
Incorrect: ${wrongQ || 'none'}
Return ONLY JSON:
{
  "strengths": ["..."],
  "weaknesses": ["..."],
  "suggestions": ["...", "...", "..."],
  "overallFeedback": "Encouraging 2-3 sentence feedback",
  "nextTopics": ["topic1", "topic2"],
  "studyPlan": "Brief personalized study plan paragraph"
}`;

    const analysisResult = await model.generateContent(analysisPrompt);
    const analysisText = analysisResult.response.text();
    const analysisJson = analysisText.match(/\{[\s\S]*\}/);
    const geminiAnalysis = analysisJson ? JSON.parse(analysisJson[0]) : {};

    const now = new Date();
    const startOfYear = new Date(now.getFullYear(), 0, 1);
    const weekNum = Math.ceil(((now - startOfYear) / 86400000 + startOfYear.getDay() + 1) / 7);
    const week = `${now.getFullYear()}-W${String(weekNum).padStart(2, '0')}`;

    const quizResult = await QuizResult.create({
      userId: req.user._id, grade, subject, topic, quizType,
      questions, score, totalQuestions: questions.length,
      percentage, timeTaken, geminiAnalysis, week
    });

    const streak = await updateStreak(req.user._id);
    await User.findByIdAndUpdate(req.user._id, {
      $inc: { totalScore: score, quizzesCompleted: 1 },
      $push: { weeklyScores: { $each: [{ week, score: percentage, subject }], $slice: -100 } },
      lastActive: new Date()
    });

    const newBadges = await checkAndAwardBadges(req.user._id);
    res.json({ quizResult, geminiAnalysis, score, percentage, streak, newBadges });
  } catch (err) {
    console.error('Quiz submit error:', err);
    res.status(500).json({ message: 'Failed to submit quiz', error: err.message });
  }
});

router.get('/history', authMiddleware, async (req, res) => {
  try {
    const { subject, grade, limit = 20 } = req.query;
    const filter = { userId: req.user._id };
    if (subject) filter.subject = subject;
    if (grade) filter.grade = parseInt(grade);
    const results = await QuizResult.find(filter).sort({ createdAt: -1 }).limit(parseInt(limit));
    res.json({ results });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/weekly/generate', authMiddleware, async (req, res) => {
  try {
    const { grade, subject } = req.body;
    const genAI = getGemini();
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const prompt = `Generate 15 comprehensive weekly review MCQs for Grade ${grade} "${subject}". Mix easy, medium, hard.
Return ONLY valid JSON:
{ "questions": [{ "question": "...", "options": ["A","B","C","D"], "correctAnswer": "A", "explanation": "...", "difficulty": "easy" }] }`;
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    res.json(JSON.parse(jsonMatch[0]));
  } catch (err) {
    res.status(500).json({ message: 'Failed to generate weekly quiz', error: err.message });
  }
});

router.post('/post-tutor/generate', authMiddleware, async (req, res) => {
  try {
    const { grade, subject, topic, lessonContent, quizAnalysis } = req.body;
    const genAI = getGemini();
    const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
    const weakAreas = quizAnalysis?.weaknesses?.join(', ') || '';
    const prompt = `Grade ${grade} student just finished AI tutoring on "${topic}" (${subject}).
${lessonContent ? `Lesson covered: ${lessonContent.slice(0, 400)}` : ''}
${weakAreas ? `Previously weak in: ${weakAreas}` : ''}
Generate 8 post-lesson questions testing what was just taught. Focus on weak areas.
Return ONLY valid JSON:
{ "questions": [{ "question": "...", "options": ["A","B","C","D"], "correctAnswer": "A", "explanation": "..." }] }`;
    const result = await model.generateContent(prompt);
    const text = result.response.text();
    const jsonMatch = text.match(/\{[\s\S]*\}/);
    res.json(JSON.parse(jsonMatch[0]));
  } catch (err) {
    res.status(500).json({ message: 'Failed to generate post-tutor quiz', error: err.message });
  }
});

module.exports = router;