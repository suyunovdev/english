import { createContext, useContext, useState } from 'react';

const LanguageContext = createContext(null);

const translations = {
  en: {
    // Common
    loading: 'Loading...',
    cancel: 'Cancel',
    save: 'Save',
    delete: 'Delete',
    remove: 'Remove',
    edit: 'Edit',
    create: 'Create',
    submit: 'Submit',
    back: 'Back',
    viewAll: 'View all',
    search: 'Search',
    actions: 'Actions',
    points: 'pts',
    questions: 'questions',
    noData: 'No data',

    // App name
    appName: 'EduGrade',
    appSubtitle: 'English Platform',

    // Auth
    welcomeBack: 'Welcome Back',
    signInSubtitle: 'Sign in to your EduGrade account',
    email: 'Email',
    password: 'Password',
    signIn: 'Sign In',
    signingIn: 'Signing in...',
    createAccount: 'Create Account',
    joinPlatform: 'Join the EduGrade platform',
    creatingAccount: 'Creating account...',
    fullName: 'Full Name',
    iAmA: 'I am a...',
    student: 'Student',
    teacher: 'Teacher',
    groupClass: 'Group / Class',
    dontHaveAccount: "Don't have an account?",
    createOne: 'Create one',
    alreadyHaveAccount: 'Already have an account?',
    signInLink: 'Sign in',
    demoAccounts: 'Demo Accounts',
    demoTeacher: 'Teacher: teacher@demo.com / password123',
    demoStudent: 'Student: student@demo.com / password123',
    loginFailed: 'Login failed',
    registrationFailed: 'Registration failed',
    accountCreated: 'Account created!',
    logout: 'Logout',

    // Sidebar
    dashboard: 'Dashboard',
    students: 'Students',
    assignments: 'Assignments',
    newAssignment: 'New Assignment',
    myAssignments: 'My Assignments',

    // Teacher Dashboard
    goodMorning: 'Good morning',
    classToday: "Here's what's happening in your class today.",
    totalStudents: 'Total Students',
    avgClassScore: 'Avg Class Score',
    totalSubmissions: 'Total Submissions',
    classPerformance: 'Class Performance by Assignment',
    recentSubmissions: 'Recent Submissions',
    noGradedSubmissions: 'No graded submissions yet',
    noSubmissionsYet: 'No submissions yet',
    loadingDashboard: 'Loading dashboard...',
    avgScore: 'Average Score (%)',

    // Students page
    studentsEnrolled: 'students enrolled',
    addStudent: 'Add Student',
    addNewStudent: 'Add New Student',
    noStudentsYet: 'No students yet. Add your first student!',
    studentAdded: 'Student added!',
    studentRemoved: 'Student removed',
    failedLoadStudents: 'Failed to load students',
    failedAddStudent: 'Failed to add student',
    failedRemoveStudent: 'Failed to remove student',
    confirmRemove: 'Remove',
    adding: 'Adding...',
    group: 'Group',
    defaultPassword: 'Default: password123',

    // Assignments
    assignmentsTotal: 'assignments total',
    noAssignmentsYet: 'No assignments yet',
    createFirst: 'Create your first assignment to get started',
    createAssignment: 'Create Assignment',
    editAssignment: 'Edit Assignment',
    assignmentDeleted: 'Assignment deleted',
    deleteFailed: 'Delete failed',
    expired: 'Expired',
    due: 'Due',
    submissions: 'Submissions',
    multipleChoice: 'MC',
    fillBlank: 'Fill-blank',
    writing: 'Writing',
    fillInDetails: 'Fill in the details below',
    assignmentDetails: 'Assignment Details',
    title: 'Title',
    deadline: 'Deadline',
    description: 'Description',
    optionalDescription: 'Optional description for students...',
    question: 'Question',
    questionText: 'Question Text',
    answerOptions: 'Answer Options',
    correctAnswer: 'Correct Answer',
    theExactCorrectAnswer: 'The exact correct answer',
    addQuestion: 'Add Question',
    updateAssignment: 'Update Assignment',
    saving: 'Saving...',
    assignmentCreated: 'Assignment created!',
    assignmentUpdated: 'Assignment updated!',
    saveFailed: 'Save failed',
    addAtLeastOneQuestion: 'Add at least one question',
    clickCircle: '💡 Click the circle next to the correct option to mark it',
    useBlank: '✏️ Use [___] in the question text to mark the blank (optional)',
    writingGradedManually: '📝 Writing tasks are graded manually by you after submission',
    multipleChoiceFull: 'Multiple Choice',
    fillInTheBlank: 'Fill in the Blank',
    shortWriting: 'Short Writing',

    // Submission Review
    selectStudent: 'Select a student to review their submission',
    pending: 'Pending',
    graded: 'Graded',
    score: 'Score',
    status: 'Status',
    feedback: 'Feedback',
    overallFeedback: 'Overall Feedback',
    overallComments: 'Overall comments for the student...',
    saveGrade: 'Save Grade',
    gradedSuccessfully: 'Graded successfully!',
    gradingFailed: 'Grading failed',
    studentAnswer: 'Student answer',
    empty: '(empty)',

    // Student Dashboard
    hello: 'Hello',
    trackProgress: 'Track your assignments and progress here.',
    submitted: 'Submitted',
    pendingCount: 'Pending',
    allCaughtUp: '✅ All caught up!',
    start: 'Start',
    viewResults: 'View Results',
    deadlinePassed: 'Deadline passed',

    // Solve Assignment
    typeAnswer: 'Type your answer here...',
    writeAnswer: 'Write your answer here (minimum 2-3 sentences recommended)...',
    manuallyGraded: '✏️ This will be manually graded by your teacher',
    unansweredWarning: 'unanswered question(s). Submit anyway?',
    youHave: 'You have',
    submitAssignment: 'Submit Assignment',
    submitting: 'Submitting...',
    submittedSuccessfully: 'Submitted successfully!',
    submissionFailed: 'Submission failed',
    assignmentNotFound: 'Assignment not found',
    loadingAssignment: 'Loading assignment...',
    deadlineWarning: '⚠️ The deadline for this assignment has passed.',

    // Results
    results: 'Results',
    loadingResults: 'Loading results...',
    pointsEarned: 'points earned',
    graderStatus: 'Graded',
    pendingStatus: 'Pending',
    excellentWork: '🎉 Excellent work!',
    goodJob: '👍 Good job!',
    keepPracticing: '📘 Keep practicing!',
    reviewAgain: '💪 Review and try again!',
    teacherFeedback: 'Teacher Feedback',
    answerReview: 'Answer Review',
    yourAnswer: 'Your answer',
    noAnswer: '(no answer)',
    awaitingGrade: 'Awaiting grade',
    teacherComment: 'Teacher comment',

    // Theme toggle
    darkMode: 'Dark Mode',
    lightMode: 'Light Mode',

    // Language
    language: 'Language',
  },
  uz: {
    // Common
    loading: 'Yuklanmoqda...',
    cancel: 'Bekor qilish',
    save: 'Saqlash',
    delete: "O'chirish",
    remove: 'Olib tashlash',
    edit: 'Tahrirlash',
    create: 'Yaratish',
    submit: 'Yuborish',
    back: 'Orqaga',
    viewAll: 'Hammasini ko\'rish',
    search: 'Qidirish',
    actions: 'Harakatlar',
    points: 'ball',
    questions: 'savol',
    noData: "Ma'lumot yo'q",

    // App name
    appName: 'EduGrade',
    appSubtitle: 'Ingliz tili platformasi',

    // Auth
    welcomeBack: 'Qaytganingiz bilan!',
    signInSubtitle: 'EduGrade hisobingizga kiring',
    email: 'Email',
    password: 'Parol',
    signIn: 'Kirish',
    signingIn: 'Kirilmoqda...',
    createAccount: 'Hisob yaratish',
    joinPlatform: 'EduGrade platformasiga qo\'shiling',
    creatingAccount: 'Hisob yaratilmoqda...',
    fullName: 'To\'liq ism',
    iAmA: 'Men...',
    student: 'Talaba',
    teacher: 'O\'qituvchi',
    groupClass: 'Guruh / Sinf',
    dontHaveAccount: 'Hisobingiz yo\'qmi?',
    createOne: 'Yarating',
    alreadyHaveAccount: 'Hisobingiz bormi?',
    signInLink: 'Kirish',
    demoAccounts: 'Demo hisoblar',
    demoTeacher: 'O\'qituvchi: teacher@demo.com / password123',
    demoStudent: 'Talaba: student@demo.com / password123',
    loginFailed: 'Kirish muvaffaqiyatsiz',
    registrationFailed: 'Ro\'yxatdan o\'tish muvaffaqiyatsiz',
    accountCreated: 'Hisob yaratildi!',
    logout: 'Chiqish',

    // Sidebar
    dashboard: 'Bosh sahifa',
    students: 'Talabalar',
    assignments: 'Topshiriqlar',
    newAssignment: 'Yangi topshiriq',
    myAssignments: 'Mening topshiriqlarim',

    // Teacher Dashboard
    goodMorning: 'Xayrli kun',
    classToday: 'Bugun sinfingizda nima bo\'layotganini ko\'ring.',
    totalStudents: 'Jami talabalar',
    avgClassScore: "O'rtacha ball",
    totalSubmissions: 'Jami javoblar',
    classPerformance: 'Topshiriq bo\'yicha sinf natijasi',
    recentSubmissions: 'So\'nggi javoblar',
    noGradedSubmissions: 'Baholangan javoblar yo\'q',
    noSubmissionsYet: 'Hali javob yo\'q',
    loadingDashboard: 'Bosh sahifa yuklanmoqda...',
    avgScore: 'O\'rtacha ball (%)',

    // Students page
    studentsEnrolled: 'talaba ro\'yxatda',
    addStudent: 'Talaba qo\'shish',
    addNewStudent: 'Yangi talaba qo\'shish',
    noStudentsYet: 'Hali talabalar yo\'q. Birinchi talabani qo\'shing!',
    studentAdded: 'Talaba qo\'shildi!',
    studentRemoved: 'Talaba olib tashlandi',
    failedLoadStudents: 'Talabalarni yuklash muvaffaqiyatsiz',
    failedAddStudent: 'Talaba qo\'shish muvaffaqiyatsiz',
    failedRemoveStudent: 'Talabani olib tashlash muvaffaqiyatsiz',
    confirmRemove: 'Olib tashlash',
    adding: 'Qo\'shilmoqda...',
    group: 'Guruh',
    defaultPassword: 'Standart: password123',

    // Assignments
    assignmentsTotal: 'jami topshiriq',
    noAssignmentsYet: 'Hali topshiriqlar yo\'q',
    createFirst: 'Boshlash uchun birinchi topshiriqni yarating',
    createAssignment: 'Topshiriq yaratish',
    editAssignment: 'Topshiriqni tahrirlash',
    assignmentDeleted: 'Topshiriq o\'chirildi',
    deleteFailed: 'O\'chirish muvaffaqiyatsiz',
    expired: 'Muddati o\'tgan',
    due: 'Muddat',
    submissions: 'Javoblar',
    multipleChoice: 'TT',
    fillBlank: 'Bo\'sh joy',
    writing: 'Yozma',
    fillInDetails: 'Quyidagi ma\'lumotlarni to\'ldiring',
    assignmentDetails: 'Topshiriq tafsilotlari',
    title: 'Sarlavha',
    deadline: 'Muddat',
    description: 'Tavsif',
    optionalDescription: 'Talabalar uchun ixtiyoriy tavsif...',
    question: 'Savol',
    questionText: 'Savol matni',
    answerOptions: 'Javob variantlari',
    correctAnswer: 'To\'g\'ri javob',
    theExactCorrectAnswer: 'Aniq to\'g\'ri javob',
    addQuestion: 'Savol qo\'shish',
    updateAssignment: 'Topshiriqni yangilash',
    saving: 'Saqlanmoqda...',
    assignmentCreated: 'Topshiriq yaratildi!',
    assignmentUpdated: 'Topshiriq yangilandi!',
    saveFailed: 'Saqlash muvaffaqiyatsiz',
    addAtLeastOneQuestion: 'Kamida bitta savol qo\'shing',
    clickCircle: '💡 To\'g\'ri javobni belgilash uchun doirani bosing',
    useBlank: '✏️ Bo\'sh joyni belgilash uchun [___] dan foydalaning (ixtiyoriy)',
    writingGradedManually: '📝 Yozma topshiriqlar siz tomondan baholanadi',
    multipleChoiceFull: 'Ko\'p tanlovli',
    fillInTheBlank: 'Bo\'sh joyni to\'ldiring',
    shortWriting: 'Qisqa yozma',

    // Submission Review
    selectStudent: 'Javobini ko\'rish uchun talabani tanlang',
    pending: 'Kutilmoqda',
    graded: 'Baholangan',
    score: 'Ball',
    status: 'Holat',
    feedback: 'Izoh',
    overallFeedback: 'Umumiy izoh',
    overallComments: 'Talaba uchun umumiy izohlar...',
    saveGrade: 'Bahoni saqlash',
    gradedSuccessfully: 'Muvaffaqiyatli baholandi!',
    gradingFailed: 'Baholash muvaffaqiyatsiz',
    studentAnswer: 'Talaba javobi',
    empty: '(bo\'sh)',

    // Student Dashboard
    hello: 'Salom',
    trackProgress: 'Topshiriqlaringiz va rivojlanishingizni bu yerda kuzating.',
    submitted: 'Yuborilgan',
    pendingCount: 'Kutilmoqda',
    allCaughtUp: '✅ Hammasi bajarilgan!',
    start: 'Boshlash',
    viewResults: 'Natijalarni ko\'rish',
    deadlinePassed: 'Muddat o\'tdi',

    // Solve Assignment
    typeAnswer: 'Javobingizni yozing...',
    writeAnswer: 'Javobingizni yozing (kamida 2-3 jumla tavsiya etiladi)...',
    manuallyGraded: '✏️ Bu o\'qituvchingiz tomonidan baholanadi',
    unansweredWarning: 'ta javobsiz savol bor. Baribir yuborasizmi?',
    youHave: 'Sizda',
    submitAssignment: 'Topshiriqni yuborish',
    submitting: 'Yuborilmoqda...',
    submittedSuccessfully: 'Muvaffaqiyatli yuborildi!',
    submissionFailed: 'Yuborish muvaffaqiyatsiz',
    assignmentNotFound: 'Topshiriq topilmadi',
    loadingAssignment: 'Topshiriq yuklanmoqda...',
    deadlineWarning: '⚠️ Bu topshiriq muddati o\'tgan.',

    // Results
    results: 'Natijalar',
    loadingResults: 'Natijalar yuklanmoqda...',
    pointsEarned: 'ball olindi',
    graderStatus: 'Baholangan',
    pendingStatus: 'Kutilmoqda',
    excellentWork: '🎉 Ajoyib natija!',
    goodJob: '👍 Yaxshi ish!',
    keepPracticing: '📘 Mashq qilishda davom eting!',
    reviewAgain: '💪 Qayta ko\'rib chiqing!',
    teacherFeedback: 'O\'qituvchi izohi',
    answerReview: 'Javoblarni ko\'rish',
    yourAnswer: 'Sizning javobingiz',
    noAnswer: '(javob berilmagan)',
    awaitingGrade: 'Baho kutilmoqda',
    teacherComment: 'O\'qituvchi izohi',

    // Theme toggle
    darkMode: 'Qorong\'i rejim',
    lightMode: 'Yorug\' rejim',

    // Language
    language: 'Til',
  }
};

export function LanguageProvider({ children }) {
  const [lang, setLang] = useState(() => {
    try { return localStorage.getItem('lang') || 'en'; } catch { return 'en'; }
  });

  const toggleLanguage = () => {
    setLang(prev => {
      const next = prev === 'en' ? 'uz' : 'en';
      localStorage.setItem('lang', next);
      return next;
    });
  };

  const setLanguage = (l) => {
    setLang(l);
    localStorage.setItem('lang', l);
  };

  const t = (key) => translations[lang]?.[key] || translations.en[key] || key;

  return (
    <LanguageContext.Provider value={{ lang, t, toggleLanguage, setLanguage }}>
      {children}
    </LanguageContext.Provider>
  );
}

export const useLanguage = () => useContext(LanguageContext);
