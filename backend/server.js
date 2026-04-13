require('dotenv').config();
const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const { MongoMemoryServer } = require('mongodb-memory-server');

const authRoutes = require('./routes/auth');
const userRoutes = require('./routes/users');
const assignmentRoutes = require('./routes/assignments');
const submissionRoutes = require('./routes/submissions');
const statsRoutes = require('./routes/stats');

const User = require('./models/User');
const Assignment = require('./models/Assignment');
const Submission = require('./models/Submission');

const app = express();

app.use(cors({ origin: '*' }));
app.use(express.json());

app.use('/api/auth', authRoutes);
app.use('/api/users', userRoutes);
app.use('/api/assignments', assignmentRoutes);
app.use('/api/submissions', submissionRoutes);
app.use('/api/stats', statsRoutes);

app.get('/api/health', (req, res) => res.json({ status: 'ok' }));

async function seedData() {
  const teacherCount = await User.countDocuments({ role: 'teacher' });
  if (teacherCount > 0) return; // already seeded today

  console.log('🌱 Seeding demo data into memory database...');
  
  const teacher = new User({ name: 'Jane Williams', email: 'teacher@demo.com', password: 'password123', role: 'teacher' });
  await teacher.save();

  const student1 = new User({ name: 'Alex Johnson', email: 'student@demo.com', password: 'password123', role: 'student', group: 'Grade 10' });
  const student2 = new User({ name: 'Sarah Miller', email: 'sarah@demo.com', password: 'password123', role: 'student', group: 'Grade 10' });
  await student1.save();
  await student2.save();

  const d1 = new Date(); d1.setDate(d1.getDate() + 5);
  const a1 = new Assignment({
    title: 'Unit 1: Present Simple vs Continuous',
    description: 'Review the rules for present simple and continuous tenses.',
    deadline: d1,
    createdBy: teacher._id,
    questions: [
      { type: 'multiple-choice', question: 'She ___ to the gym twice a week.', options: ['go', 'goes', 'going', 'is going'], correctAnswer: 'goes', points: 20 },
      { type: 'multiple-choice', question: 'Look! It ___ outside.', options: ['rains', 'rain', 'is raining', 'raining'], correctAnswer: 'is raining', points: 20 },
      { type: 'fill-blank', question: 'I usually (drink) coffee, but today I am drinking tea. (Write the correct form)', correctAnswer: 'drink', points: 20 },
      { type: 'fill-blank', question: 'Listen! The baby is (cry) in the bedroom.', correctAnswer: 'crying', points: 20 },
      { type: 'writing', question: 'Describe your typical morning routine using the Present Simple tense. (30-50 words)', points: 20 },
    ]
  });
  await a1.save();

  const sub1 = new Submission({
    studentId: student2._id,
    assignmentId: a1._id,
    answers: a1.questions.map(q => {
      if (q.type === 'writing') return { questionId: q._id, answer: 'I wake up at 7 AM and eat breakfast.', isCorrect: null, points: 15, writingScore: 15, writingFeedback: 'Good start, but add more details.' };
      return { questionId: q._id, answer: q.correctAnswer, isCorrect: true, points: q.points };
    }),
    score: 95,
    totalPoints: 100,
    earnedPoints: 95,
    status: 'graded',
    feedback: 'Excellent work Sarah!'
  });
  await sub1.save();

  console.log('✅ Demo data seeded: login with teacher@demo.com or student@demo.com (password123)');
}

async function startServer() {
  try {
    let mongoUri = process.env.MONGODB_URI;
    
    // Attempt to connect to local/cloud URI first, fallback to MemoryServer
    try {
      await mongoose.connect(mongoUri, { serverSelectionTimeoutMS: 2000 });
      console.log('✅ Connected to existing MongoDB');
    } catch (err) {
      console.log('⚠️ Local MongoDB not found. Starting in-memory database for MVP test...');
      const mongoServer = await MongoMemoryServer.create();
      mongoUri = mongoServer.getUri();
      await mongoose.connect(mongoUri);
      console.log('✅ Connected to MongoDB Memory Server');
    }

    await seedData();

    const PORT = process.env.PORT || 5000;
    app.listen(PORT, () => console.log(`🚀 API Server running on port ${PORT}`));
  } catch (err) {
    console.error('❌ Server start failed:', err);
    process.exit(1);
  }
}

startServer();
