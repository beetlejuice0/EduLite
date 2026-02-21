const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const QuizResult = require('../models/QuizResult');
const User = require('../models/User');

router.get('/', authMiddleware, async (req, res) => {
  try {
    const userId = req.user._id;
    
    // Recent quiz results
    const recentResults = await QuizResult.find({ userId })
      .sort({ createdAt: -1 })
      .limit(10);

    // Subject-wise performance
    const subjectPerformance = await QuizResult.aggregate([
      { $match: { userId } },
      { $group: {
        _id: '$subject',
        avgScore: { $avg: '$percentage' },
        totalQuizzes: { $sum: 1 },
        lastAttempt: { $max: '$createdAt' }
      }}
    ]);

    // Weekly progress (last 8 weeks)
    const weeklyProgress = await QuizResult.aggregate([
      { $match: { userId } },
      { $group: {
        _id: '$week',
        avgScore: { $avg: '$percentage' },
        quizCount: { $sum: 1 }
      }},
      { $sort: { _id: 1 } },
      { $limit: 8 }
    ]);

    // Topic completion
    const topicCompletion = await QuizResult.aggregate([
      { $match: { userId } },
      { $group: { _id: { subject: '$subject', topic: '$topic' }, bestScore: { $max: '$percentage' } } }
    ]);

    const user = await User.findById(userId).select('-password');

    res.json({
      user,
      stats: {
        totalQuizzes: user.quizzesCompleted,
        totalScore: user.totalScore,
        streak: user.streak,
        avgScore: recentResults.length > 0
          ? Math.round(recentResults.reduce((a, b) => a + b.percentage, 0) / recentResults.length)
          : 0
      },
      recentResults,
      subjectPerformance,
      weeklyProgress,
      topicsCompleted: topicCompletion.length
    });
  } catch (err) {
    res.status(500).json({ message: 'Server error', error: err.message });
  }
});

module.exports = router;