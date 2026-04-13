/* frontend/src/api/axios.js - STATIC MOCK API (No backend needed) */

const delay = (ms = 400) => new Promise(resolve => setTimeout(resolve, ms));
const randId = () => Math.random().toString(36).substr(2, 9);
const getDB = () => {
    let users = [];
    try { users = JSON.parse(localStorage.getItem('db_users') || '[]'); } catch(e){}
    if (users.length === 0) {
        users = [
            { _id: 't1', name: 'Demo Teacher', email: 'teacher@demo.com', password: 'password123', role: 'teacher' },
            { _id: 's1', name: 'Demo Student', email: 'student@demo.com', password: 'password123', role: 'student', groupClass: '10A' }
        ];
        localStorage.setItem('db_users', JSON.stringify(users));
        
        const assignments = [{
            _id: 'a1', teacherId: 't1', title: 'Welcome English Quiz', deadline: new Date(Date.now() + 864000000).toISOString(),
            description: 'This is a sample assignment to demonstrate the evaluation platform.',
            questions: [
                { _id: 'q1', type: 'multiple-choice', question: 'What is the capital of England?', options: ['London', 'Paris', 'New York'], correctAnswer: 'London', points: 10 },
                { _id: 'q2', type: 'fill-blank', question: 'We use an umbrella when it [___].', correctAnswer: 'rains', points: 10 },
                { _id: 'q3', type: 'writing', question: 'Write a short paragraph introducing yourself in English.', points: 80 }
            ]
        }];
        localStorage.setItem('db_assignments', JSON.stringify(assignments));
    }
    const assignments = JSON.parse(localStorage.getItem('db_assignments') || '[]');
    const submissions = JSON.parse(localStorage.getItem('db_submissions') || '[]');
    return { users, assignments, submissions };
};
const saveDB = (key, data) => localStorage.setItem('db_' + key, JSON.stringify(data));

const reject = (msg, status=400) => Promise.reject({ response: { status, data: { message: msg } } });

const api = {
    get: async (url) => {
        await delay();
        const db = getDB();
        const me = localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')) : null;

        if (url === '/users') return { data: db.users.filter(u => u.role === 'student') };
        if (url === '/assignments') return { data: db.assignments };
        if (url === '/stats') {
           const students = db.users.filter(u => u.role === 'student');
           const recent = db.submissions.slice(-5).map(s => ({...s, student: db.users.find(u=>u._id===s.studentId), assignment: db.assignments.find(a=>a._id===s.assignmentId)}));
           let sum=0, cnt=0;
           db.submissions.forEach(s => { if(s.status==='graded'){ sum+=s.score; cnt++; } });
           const classPerformance = db.assignments.map(a => {
               const subs = db.submissions.filter(s=>s.assignmentId===a._id && s.status==='graded');
               return { assignment: a.title, avgScore: subs.length ? Math.round(subs.reduce((acc,s)=>acc+s.score,0)/subs.length) : 0 };
           });
           return { data: { totalStudents: students.length, totalSubmissions: db.submissions.length, avgClassScore: cnt?Math.round(sum/cnt):0, recentSubmissions: recent, classPerformance } };
        }
        if (url.startsWith('/assignments/')) {
           const id = url.split('/')[2];
           const a = db.assignments.find(x => x._id === id);
           if (!a) return reject('Not found', 404);
           return { data: a };
        }
        if (url.startsWith('/submissions/my/')) {
           const id = url.split('/')[3];
           const s = db.submissions.find(x => x.assignmentId === id && x.studentId === me?._id);
           return { data: s || '' };
        }
        if (url.startsWith('/submissions/assignment/')) {
           const id = url.split('/')[3];
           const subs = db.submissions.filter(x => x.assignmentId === id).map(s => ({...s, student: db.users.find(u=>u._id===s.studentId)}));
           return { data: subs };
        }
        return reject('Not found endpoints', 404);
    },
    post: async (url, data) => {
       await delay();
       const db = getDB();
       const me = localStorage.getItem('user') ? JSON.parse(localStorage.getItem('user')) : null;

       if (url === '/auth/login') {
           const u = db.users.find(x => x.email === data.email && x.password === data.password);
           if (!u) return reject('Invalid credentials', 401);
           return { data: { token: 'mock-static-token', user: u } };
       }
       if (url === '/auth/register') {
           if (db.users.find(x => x.email === data.email)) return reject('Email exists');
           const u = { _id: randId(), ...data };
           db.users.push(u); saveDB('users', db.users);
           return { data: { token: 'mock-static-token', user: u } };
       }
       if (url === '/users') { // add student
           if (db.users.find(x => x.email === data.email)) return reject('Email exists');
           const u = { _id: randId(), ...data, password: 'password123', role: 'student' };
           db.users.push(u); saveDB('users', db.users);
           return { data: u };
       }
       if (url === '/assignments') {
           const a = { _id: randId(), teacherId: me?._id, createdAt: new Date().toISOString(), ...data };
           db.assignments.push(a); saveDB('assignments', db.assignments);
           return { data: a };
       }
       if (url === '/submissions') {
           const assgn = db.assignments.find(a => a._id === data.assignmentId);
           if (!assgn) return reject('Assignment not found');
           if (db.submissions.find(s => s.assignmentId === assgn._id && s.studentId === me?._id)) return reject('Already submitted');
           
           let earned = 0, total = 0;
           const answers = data.answers.map(ans => {
               const q = assgn.questions.find(x => x._id === ans.questionId);
               total += q?.points || 0;
               if (!q || q.type === 'writing') return { ...ans, writingScore: null, isCorrect: null };
               const correct = q.correctAnswer?.trim().toLowerCase() === ans.answer?.trim().toLowerCase();
               if (correct) earned += q.points;
               return { ...ans, isCorrect: correct };
           });
           const requireManual = assgn.questions.some(q => q.type === 'writing');
           const sub = {
               _id: randId(), studentId: me?._id, assignmentId: data.assignmentId,
               answers, status: requireManual ? 'pending' : 'graded',
               score: requireManual ? 0 : Math.round((earned/total)*100),
               earnedPoints: earned, totalPoints: total, submittedAt: new Date().toISOString()
           };
           db.submissions.push(sub); saveDB('submissions', db.submissions);
           return { data: sub };
       }
       return reject('Not found', 404);
    },
    put: async (url, data) => {
       await delay();
       const db = getDB();
       if (url.startsWith('/assignments/')) {
           const id = url.split('/')[2];
           const idx = db.assignments.findIndex(x => x._id === id);
           if (idx !== -1) {
               db.assignments[idx] = { ...db.assignments[idx], ...data };
               saveDB('assignments', db.assignments);
               return { data: db.assignments[idx] };
           }
       }
       return reject('Not found', 404);
    },
    patch: async (url, data) => {
       await delay();
       const db = getDB();
       if (url.includes('/grade')) { // submissions/id/grade
           const id = url.split('/')[2];
           const sub = db.submissions.find(x => x._id === id);
           if (!sub) return reject('Submission not found');
           const assgn = db.assignments.find(a => a._id === sub.assignmentId);
           
           let earned = 0;
           sub.answers = sub.answers.map(ans => {
               const q = assgn.questions.find(x => x._id === ans.questionId);
               if (data.writingGrades && data.writingGrades[ans.questionId] !== undefined) {
                  const ws = Number(data.writingGrades[ans.questionId]);
                  earned += ws;
                  return { ...ans, writingScore: ws, isCorrect: ws > 0 };
               }
               if (ans.isCorrect && q) earned += q.points;
               return ans;
           });
           sub.earnedPoints = earned;
           sub.feedback = data.overallFeedback;
           sub.status = 'graded';
           sub.score = Math.round((sub.earnedPoints / sub.totalPoints) * 100);
           saveDB('submissions', db.submissions);
           return { data: sub };
       }
       return reject('Not found', 404);
    },
    delete: async (url) => {
       await delay();
       const db = getDB();
       if (url.startsWith('/users/')) {
           const id = url.split('/')[2];
           db.users = db.users.filter(x => x._id !== id);
           saveDB('users', db.users);
           return { data: { success: true } };
       }
       if (url.startsWith('/assignments/')) {
           const id = url.split('/')[2];
           db.assignments = db.assignments.filter(x => x._id !== id);
           db.submissions = db.submissions.filter(x => x.assignmentId !== id);
           saveDB('assignments', db.assignments);
           saveDB('submissions', db.submissions);
           return { data: { success: true } };
       }
       return reject('Not found', 404);
    }
};

export default api;
