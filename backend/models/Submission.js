const mongoose = require('mongoose');

const answerSchema = new mongoose.Schema({
  questionId: { type: mongoose.Schema.Types.ObjectId, required: true },
  answer: { type: String, default: '' },
  isCorrect: { type: Boolean, default: null },
  points: { type: Number, default: 0 },
  writingFeedback: { type: String, default: '' },
  writingScore: { type: Number, default: null },
});

const submissionSchema = new mongoose.Schema({
  studentId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  assignmentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Assignment', required: true },
  answers: [answerSchema],
  score: { type: Number, default: 0 },         // percentage 0-100
  totalPoints: { type: Number, default: 0 },
  earnedPoints: { type: Number, default: 0 },
  feedback: { type: String, default: '' },       // overall teacher feedback
  status: { type: String, enum: ['submitted', 'graded'], default: 'submitted' },
  submittedAt: { type: Date, default: Date.now },
}, { timestamps: true });

module.exports = mongoose.model('Submission', submissionSchema);
