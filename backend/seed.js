require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');
const Assignment = require('./models/Assignment');
const Submission = require('./models/Submission');

async function seed() {
  try {
    console.log('Connecting to DB...');
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('DB connected. Clearing old data...');

    await User.deleteMany({});
    await Assignment.deleteMany({});
    await Submission.deleteMany({});

    console.log('Creating demo teacher...');
    const teacher = new User({ name: 'Jane Williams', email: 'teacher@demo.com', password: 'password123', role: 'teacher' });
    await teacher.save();

    console.log('Creating demo students...');
    const student1 = new User({ name: 'Alex Johnson', email: 'student@demo.com', password: 'password123', role: 'student', group: 'Advanced EN' });
    const student2 = new User({ name: 'Sarah Miller', email: 'sarah@demo.com', password: 'password123', role: 'student', group: 'Advanced EN' });
    await student1.save();
    await student2.save();

    console.log('Creating assignments...');
    const date1 = new Date();
    date1.setDate(date1.getDate() + 5);

    const assignment1 = new Assignment({
      title: 'Unit 1: Present Simple vs Continuous',
      description: 'Review the rules for present simple and continuous tenses.',
      deadline: date1,
      createdBy: teacher._id,
      questions: [
        { type: 'multiple-choice', question: 'She ___ to the gym twice a week.', options: ['go', 'goes', 'going', 'is going'], correctAnswer: 'goes', points: 20 },
        { type: 'multiple-choice', question: 'Look! It ___ outside.', options: ['rains', 'rain', 'is raining', 'raining'], correctAnswer: 'is raining', points: 20 },
        { type: 'fill-blank', question: 'I usually (drink) coffee, but today I am drinking tea.', correctAnswer: 'drink', points: 20 },
        { type: 'fill-blank', question: 'Listen! The baby is (cry) in the bedroom.', correctAnswer: 'crying', points: 20 },
        { type: 'writing', question: 'Describe your typical morning routine using the Present Simple tense. (30-50 words)', points: 20 },
      ]
    });
    await assignment1.save();

    console.log('Creating a demo submission...');
    const gradedAnswers = assignment1.questions.map(q => {
      if (q.type === 'multiple-choice') {
        return { questionId: q._id, answer: q.correctAnswer, isCorrect: true, points: q.points };
      }
      if (q.type === 'fill-blank') {
        if (q.correctAnswer === 'drink') return { questionId: q._id, answer: 'drink', isCorrect: true, points: q.points };
        if (q.correctAnswer === 'crying') return { questionId: q._id, answer: 'cry', isCorrect: false, points: 0 };
      }
      if (q.type === 'writing') {
        return { questionId: q._id, answer: 'I wake up at 7 AM. I brush my teeth and eat breakfast.', isCorrect: null, points: 15, writingScore: 15, writingFeedback: 'Good, but could be longer.' };
      }
    });

    const submission1 = new Submission({
      studentId: student2._id,
      assignmentId: assignment1._id,
      answers: gradedAnswers,
      score: 75,
      totalPoints: 100,
      earnedPoints: 75,
      status: 'graded',
      feedback: 'Good effort, review spelling on continuous verbs.'
    });
    await submission1.save();

    console.log('✅ Demo data seeded successfully');
    process.exit(0);
  } catch (err) {
    console.error('❌ Error seeding data:', err);
    process.exit(1);
  }
}

seed();
