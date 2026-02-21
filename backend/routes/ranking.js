const express = require('express');
const router = express.Router();
const authMiddleware = require('../middleware/auth');
const QuizResult = require('../models/QuizResult');
const User = require('../models/User');

// Global leaderboard
router.get('/global', authMiddleware, async (req, res) => {
  try {
    const rankings = await User.find({}, 'name fullName totalScore quizzesCompleted grade')
      .sort({ totalScore: -1 })
      .limit(50);

    const ranked = rankings.map((u, i) => ({
      rank: i + 1,
      name: u.name,
      fullName: u.fullName,
      grade: u.grade,
      totalScore: u.totalScore,
      quizzesCompleted: u.quizzesCompleted,
      isCurrentUser: u._id.toString() === req.user._id.toString()
    }));

    const myRank = ranked.findIndex(r => r.isCurrentUser) + 1;
    res.json({ rankings: ranked, myRank });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Grade-wise leaderboard
router.get('/grade/:grade', authMiddleware, async (req, res) => {
  try {
    const grade = parseInt(req.params.grade);
    
    const gradeUsers = await User.find({ grade }, 'name fullName totalScore quizzesCompleted')
      .sort({ totalScore: -1 })
      .limit(30);

    const ranked = gradeUsers.map((u, i) => ({
      rank: i + 1,
      name: u.name,
      fullName: u.fullName,
      totalScore: u.totalScore,
      quizzesCompleted: u.quizzesCompleted,
      isCurrentUser: u._id.toString() === req.user._id.toString()
    }));

    res.json({ grade, rankings: ranked });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Weekly leaderboard
router.get('/weekly', authMiddleware, async (req, res) => {
  try {
    const now = new Date();
    const week = `${now.getFullYear()}-W${String(Math.ceil(now.getDate() / 7)).padStart(2, '0')}`;

    const weeklyRankings = await QuizResult.aggregate([
      { $match: { week } },
      { $group: { _id: '$userId', weeklyScore: { $sum: '$score' }, quizzes: { $sum: 1 } } },
      { $sort: { weeklyScore: -1 } },
      { $limit: 30 },
      { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user' } },
      { $unwind: '$user' },
      { $project: {
        name: '$user.name',
        fullName: '$user.fullName',
        grade: '$user.grade',
        weeklyScore: 1,
        quizzes: 1
      }}
    ]);

    const ranked = weeklyRankings.map((u, i) => ({
      rank: i + 1,
      ...u,
      isCurrentUser: u._id.toString() === req.user._id.toString()
    }));

    res.json({ week, rankings: ranked });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

// Subject leaderboard
router.get('/subject/:subject', authMiddleware, async (req, res) => {
  try {
    const subject = decodeURIComponent(req.params.subject);

    const subjectRankings = await QuizResult.aggregate([
      { $match: { subject } },
      { $group: { _id: '$userId', avgScore: { $avg: '$percentage' }, totalQuizzes: { $sum: 1 } } },
      { $sort: { avgScore: -1 } },
      { $limit: 30 },
      { $lookup: { from: 'users', localField: '_id', foreignField: '_id', as: 'user' } },
      { $unwind: '$user' },
      { $project: { name: '$user.name', fullName: '$user.fullName', grade: '$user.grade', avgScore: { $round: ['$avgScore', 1] }, totalQuizzes: 1 } }
    ]);

    const ranked = subjectRankings.map((u, i) => ({
      rank: i + 1,
      ...u,
      isCurrentUser: u._id?.toString() === req.user._id.toString()
    }));

    res.json({ subject, rankings: ranked });
  } catch (err) {
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;