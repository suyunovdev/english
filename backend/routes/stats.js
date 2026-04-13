const express = require('express');
const Submission = require('../models/Submission');
const Assignment = require('../models/Assignment');
const User = require('../models/User');
const auth = require('../middleware/auth');
const router = express.Router();

// GET /api/stats — teacher dashboard stats
router.get('/', auth, async (req, res) => {
  try {
    if (req.user.role !== 'teacher') return res.status(403).json({ message: 'Forbidden' });

    const totalStudents = await User.countDocuments({ role: 'student' });
    const totalAssignments = await Assignment.countDocuments({ createdBy: req.user.id });
    
    const submissions = await Submission.find({ status: 'graded' })
      .populate('studentId', 'name')
      .populate('assignmentId', 'title')
      .sort({ updatedAt: -1 });

    const avgScore = submissions.length > 0
      ? Math.round(submissions.reduce((sum, s) => sum + s.score, 0) / submissions.length)
      : 0;

    // Last 5 submissions for recent activity
    const recentSubmissions = submissions.slice(0, 5).map(s => ({
      id: s._id,
      student: s.studentId ? s.studentId.name : 'Unknown',
      assignment: s.assignmentId ? s.assignmentId.title : 'Unknown',
      score: s.score,
      status: s.status,
      submittedAt: s.submittedAt,
    }));

    // Performance by assignment (for chart)
    const assignments = await Assignment.find({ createdBy: req.user.id });
    const performanceData = await Promise.all(assignments.map(async (a) => {
      const subs = await Submission.find({ assignmentId: a._id, status: 'graded' });
      const avg = subs.length > 0 ? Math.round(subs.reduce((sum, s) => sum + s.score, 0) / subs.length) : 0;
      return { title: a.title, avgScore: avg, submissions: subs.length };
    }));

    res.json({ totalStudents, totalAssignments, avgScore, recentSubmissions, performanceData, totalSubmissions: submissions.length });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
