const express = require('express');
const Submission = require('../models/Submission');
const Assignment = require('../models/Assignment');
const Submission2 = require('../models/Submission');
const auth = require('../middleware/auth');
const router = express.Router();

// POST /api/submissions — student submits answers, auto-grade MC & fill-blank
router.post('/', auth, async (req, res) => {
  try {
    if (req.user.role !== 'student') return res.status(403).json({ message: 'Forbidden' });
    const { assignmentId, answers } = req.body;

    // Check if already submitted
    const existing = await Submission.findOne({ studentId: req.user.id, assignmentId });
    if (existing) return res.status(400).json({ message: 'Already submitted' });

    const assignment = await Assignment.findById(assignmentId);
    if (!assignment) return res.status(404).json({ message: 'Assignment not found' });

    let totalPoints = 0;
    let earnedPoints = 0;
    let hasWriting = false;

    const gradedAnswers = assignment.questions.map((q) => {
      const studentAnswer = answers.find(a => a.questionId === q._id.toString());
      const answer = studentAnswer ? studentAnswer.answer : '';
      totalPoints += q.points;

      if (q.type === 'writing') {
        hasWriting = true;
        return { questionId: q._id, answer, isCorrect: null, points: 0, writingFeedback: '', writingScore: null };
      }

      // Auto-grade MC and fill-blank
      const correct = q.correctAnswer && q.correctAnswer.toLowerCase().trim() === answer.toLowerCase().trim();
      const pts = correct ? q.points : 0;
      earnedPoints += pts;
      return { questionId: q._id, answer, isCorrect: correct, points: pts };
    });

    const score = totalPoints > 0 ? Math.round((earnedPoints / totalPoints) * 100) : 0;
    const status = hasWriting ? 'submitted' : 'graded';

    const submission = new Submission({
      studentId: req.user.id,
      assignmentId,
      answers: gradedAnswers,
      score,
      totalPoints,
      earnedPoints,
      status,
    });
    await submission.save();
    res.status(201).json(submission);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/submissions/assignment/:assignmentId — teacher: all submissions
router.get('/assignment/:assignmentId', auth, async (req, res) => {
  try {
    if (req.user.role !== 'teacher') return res.status(403).json({ message: 'Forbidden' });
    const submissions = await Submission.find({ assignmentId: req.params.assignmentId })
      .populate('studentId', 'name email group');
    res.json(submissions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/submissions/my/:assignmentId — student: own submission
router.get('/my/:assignmentId', auth, async (req, res) => {
  try {
    const submission = await Submission.findOne({ studentId: req.user.id, assignmentId: req.params.assignmentId });
    if (!submission) return res.status(404).json({ message: 'No submission found' });
    res.json(submission);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/submissions/student/:studentId — teacher: all submissions by a student
router.get('/student/:studentId', auth, async (req, res) => {
  try {
    if (req.user.role !== 'teacher') return res.status(403).json({ message: 'Forbidden' });
    const submissions = await Submission.find({ studentId: req.params.studentId })
      .populate('assignmentId', 'title');
    res.json(submissions);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// GET /api/submissions/:id — single submission details
router.get('/:id', auth, async (req, res) => {
  try {
    const submission = await Submission.findById(req.params.id)
      .populate('studentId', 'name email group')
      .populate('assignmentId');
    if (!submission) return res.status(404).json({ message: 'Not found' });
    res.json(submission);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

// PATCH /api/submissions/:id/grade — teacher grades writing answers
router.patch('/:id/grade', auth, async (req, res) => {
  try {
    if (req.user.role !== 'teacher') return res.status(403).json({ message: 'Forbidden' });
    const { feedback, writingGrades, overallFeedback } = req.body;
    // writingGrades: [{ questionId, score, feedback }]

    const submission = await Submission.findById(req.params.id).populate('assignmentId');
    if (!submission) return res.status(404).json({ message: 'Not found' });

    let earnedPoints = 0;

    submission.answers = submission.answers.map(ans => {
      // Existing auto-graded points
      if (ans.isCorrect !== null) {
        earnedPoints += ans.points;
        return ans;
      }
      // Writing grade
      const wGrade = writingGrades ? writingGrades.find(w => w.questionId === ans.questionId.toString()) : null;
      if (wGrade) {
        ans.writingScore = wGrade.score;
        ans.writingFeedback = wGrade.feedback || '';
        ans.points = wGrade.score;
        earnedPoints += wGrade.score;
      }
      return ans;
    });

    submission.earnedPoints = earnedPoints;
    submission.score = submission.totalPoints > 0 ? Math.round((earnedPoints / submission.totalPoints) * 100) : 0;
    if (overallFeedback !== undefined) submission.feedback = overallFeedback;
    submission.status = 'graded';
    await submission.save();
    res.json(submission);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
});

module.exports = router;
