const mongoose = require('mongoose');

const questionSchema = new mongoose.Schema({
  type: { type: String, enum: ['multiple-choice', 'fill-blank', 'writing'], required: true },
  question: { type: String, required: true },
  options: [String], // for multiple-choice
  correctAnswer: { type: String, default: '' }, // for MC and fill-blank
  points: { type: Number, default: 10 },
});

const assignmentSchema = new mongoose.Schema({
  title: { type: String, required: true },
  description: { type: String, default: '' },
  deadline: { type: Date, required: true },
  questions: [questionSchema],
  createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
}, { timestamps: true });

module.exports = mongoose.model('Assignment', assignmentSchema);
