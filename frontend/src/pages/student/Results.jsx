import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import api from '../../api/axios';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { ArrowLeft, CheckCircle, XCircle, Clock, Award, MessageSquare } from 'lucide-react';

export default function Results() {
  const { theme, isDark } = useTheme();
  const { t } = useLanguage();
  const { assignmentId } = useParams();
  const navigate = useNavigate();
  const [submission, setSubmission] = useState(null);
  const [assignment, setAssignment] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get(`/submissions/my/${assignmentId}`),
      api.get(`/assignments/${assignmentId}`)
    ]).then(([sRes, aRes]) => {
      setSubmission(sRes.data);
      setAssignment(aRes.data);
    }).catch(() => {}).finally(() => setLoading(false));
  }, [assignmentId]);

  const getQuestion = (qId) => assignment?.questions?.find(q => q._id === qId);
  const score = submission?.score ?? 0;
  const scoreColor = score >= 70 ? '#16a34a' : score >= 50 ? '#d97706' : '#dc2626';
  const scoreBg = isDark ? (score >= 70 ? 'rgba(22,163,74,0.1)' : score >= 50 ? 'rgba(217,119,6,0.1)' : 'rgba(239,68,68,0.1)') : (score >= 70 ? '#f0fdf4' : score >= 50 ? '#fffbeb' : '#fef2f2');

  if (loading) return <Layout><div style={{ textAlign: 'center', padding: '80px', color: theme.textSecondary }}>{t('loadingResults')}</div></Layout>;

  return (
    <Layout>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: '24px' }}>
        <button onClick={() => navigate('/student/dashboard')} style={{ background: theme.bgTertiary, border: `1px solid ${theme.borderPrimary}`, borderRadius: 8, padding: '8px', cursor: 'pointer', color: theme.textSecondary }}>
          <ArrowLeft size={18} />
        </button>
        <h1 style={{ fontSize: '22px', fontWeight: 800, color: theme.textPrimary }}>{t('results')}: {assignment?.title}</h1>
      </div>

      {/* Score Card */}
      <div style={{
        background: `linear-gradient(135deg, ${scoreBg}, ${isDark ? theme.bgCard : 'white'})`,
        border: `2px solid ${scoreColor}30`,
        borderRadius: '20px', padding: '32px', marginBottom: '24px', textAlign: 'center',
        boxShadow: theme.shadowCard
      }}>
        <div style={{ fontSize: '72px', fontWeight: 900, color: scoreColor, lineHeight: 1 }}>{score}%</div>
        <p style={{ color: theme.textSecondary, marginTop: 8, fontSize: '15px', fontWeight: 500 }}>
          {submission?.earnedPoints} / {submission?.totalPoints} {t('pointsEarned')}
        </p>
        <div style={{ display: 'flex', justifyContent: 'center', gap: '24px', marginTop: '16px' }}>
          <div style={{ textAlign: 'center' }}>
            <p style={{ fontSize: '13px', color: theme.textSecondary }}>{t('status')}</p>
            <span style={{
              padding: '4px 14px', borderRadius: '20px', fontWeight: 700, fontSize: '13px',
              background: submission?.status === 'graded' ? 'rgba(22,163,74,0.1)' : 'rgba(217,119,6,0.1)',
              color: submission?.status === 'graded' ? '#16a34a' : '#d97706'
            }}>
              {submission?.status === 'graded' ? `✅ ${t('graderStatus')}` : `⏳ ${t('pendingStatus')}`}
            </span>
          </div>
        </div>

        {/* Score message */}
        <p style={{ marginTop: '16px', fontSize: '16px', fontWeight: 600, color: scoreColor }}>
          {score >= 90 ? t('excellentWork') : score >= 70 ? t('goodJob') : score >= 50 ? t('keepPracticing') : t('reviewAgain')}
        </p>
      </div>

      {/* Teacher feedback */}
      {submission?.feedback && (
        <div style={{ background: theme.bgCard, borderRadius: '16px', padding: '20px', marginBottom: '20px', boxShadow: theme.shadowCard, border: `1px solid ${theme.borderPrimary}` }}>
          <div style={{ display: 'flex', gap: '10px', alignItems: 'center', marginBottom: '10px' }}>
            <MessageSquare size={18} color="#3b82f6" />
            <h3 style={{ fontWeight: 700, color: theme.textPrimary, fontSize: '15px' }}>{t('teacherFeedback')}</h3>
          </div>
          <p style={{ color: theme.textSecondary, fontSize: '14px', lineHeight: 1.6, fontStyle: 'italic' }}>&quot;{submission.feedback}&quot;</p>
        </div>
      )}

      {/* Answer Review */}
      <h2 style={{ fontSize: '16px', fontWeight: 700, color: theme.textPrimary, marginBottom: '14px' }}>{t('answerReview')}</h2>
      <div style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
        {submission?.answers?.map((ans, i) => {
          const q = getQuestion(ans.questionId);
          if (!q) return null;
          const isWriting = q.type === 'writing';
          const correct = ans.isCorrect === true;
          const incorrect = ans.isCorrect === false;

          return (
            <div key={i} style={{
              background: theme.bgCard, borderRadius: '14px', padding: '20px',
              boxShadow: theme.shadowCard,
              border: `1px solid ${isWriting ? 'rgba(124,58,237,0.3)' : correct ? 'rgba(22,163,74,0.3)' : 'rgba(239,68,68,0.3)'}`
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '10px' }}>
                <p style={{ fontWeight: 700, color: theme.textPrimary, fontSize: '14px', flex: 1, paddingRight: 12 }}>
                  Q{i + 1}: {q.question}
                </p>
                <div style={{ display: 'flex', alignItems: 'center', gap: 6, flexShrink: 0 }}>
                  {isWriting ? (
                    <Clock size={16} color="#7c3aed" />
                  ) : correct ? (
                    <CheckCircle size={16} color="#16a34a" />
                  ) : (
                    <XCircle size={16} color="#dc2626" />
                  )}
                  <span style={{ fontSize: '13px', fontWeight: 700, color: isWriting ? '#7c3aed' : correct ? '#16a34a' : '#dc2626' }}>
                    {isWriting ? (ans.writingScore !== null ? `${ans.writingScore}/${q.points} ${t('points')}` : t('awaitingGrade')) : (correct ? `+${q.points} ${t('points')}` : `0 ${t('points')}`)}
                  </span>
                </div>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                  <span style={{ fontSize: '12px', color: theme.textSecondary, minWidth: '110px' }}>{t('yourAnswer')}:</span>
                  <span style={{ fontSize: '13px', color: theme.textPrimary, fontWeight: 500 }}>{ans.answer || t('noAnswer')}</span>
                </div>
                {!isWriting && q.correctAnswer && (
                  <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start' }}>
                    <span style={{ fontSize: '12px', color: theme.textSecondary, minWidth: '110px' }}>{t('correctAnswer')}:</span>
                    <span style={{ fontSize: '13px', color: '#16a34a', fontWeight: 600 }}>{q.correctAnswer}</span>
                  </div>
                )}
                {isWriting && ans.writingFeedback && (
                  <div style={{ marginTop: 8, padding: '10px 14px', background: 'rgba(124,58,237,0.05)', borderRadius: '8px', border: '1px solid rgba(124,58,237,0.2)' }}>
                    <p style={{ fontSize: '12px', color: '#7c3aed', fontWeight: 600, marginBottom: 4 }}>{t('teacherComment')}:</p>
                    <p style={{ fontSize: '13px', color: theme.textPrimary, fontStyle: 'italic' }}>&quot;{ans.writingFeedback}&quot;</p>
                  </div>
                )}
              </div>
            </div>
          );
        })}
      </div>
    </Layout>
  );
}
