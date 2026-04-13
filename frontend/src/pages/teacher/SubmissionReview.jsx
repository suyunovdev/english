import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import api from '../../api/axios';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import toast from 'react-hot-toast';
import { ArrowLeft, CheckCircle, Clock, User, Award, Edit3, Save } from 'lucide-react';

export default function SubmissionReview() {
  const { assignmentId } = useParams();
  const navigate = useNavigate();
  const { theme } = useTheme();
  const { t } = useLanguage();
  const [assignment, setAssignment] = useState(null);
  const [submissions, setSubmissions] = useState([]);
  const [selected, setSelected] = useState(null);
  const [grading, setGrading] = useState({});
  const [overallFeedback, setOverallFeedback] = useState('');
  const [saving, setSaving] = useState(false);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      api.get(`/assignments/${assignmentId}`),
      api.get(`/submissions/assignment/${assignmentId}`)
    ]).then(([aRes, sRes]) => {
      setAssignment(aRes.data);
      setSubmissions(sRes.data);
    }).catch(() => toast.error(t('noData'))).finally(() => setLoading(false));
  }, [assignmentId]);

  const selectSubmission = (sub) => {
    setSelected(sub);
    setOverallFeedback(sub.feedback || '');
    // init writing grading state
    const init = {};
    sub.answers.filter(a => a.isCorrect === null).forEach(a => {
      init[a.questionId] = { score: a.writingScore ?? 0, feedback: a.writingFeedback || '' };
    });
    setGrading(init);
  };

  const handleGrade = async () => {
    setSaving(true);
    try {
      const writingGrades = Object.entries(grading).map(([questionId, g]) => ({ questionId, score: Number(g.score), feedback: g.feedback }));
      const { data } = await api.patch(`/submissions/${selected._id}/grade`, { writingGrades, overallFeedback });
      setSubmissions(submissions.map(s => s._id === data._id ? { ...s, ...data } : s));
      setSelected({ ...selected, ...data });
      toast.success(t('gradedSuccessfully'));
    } catch {
      toast.error(t('gradingFailed'));
    } finally {
      setSaving(false);
    }
  };

  const getQuestion = (qId) => assignment?.questions?.find(q => q._id === qId);

  if (loading) return <Layout><div style={{ textAlign: 'center', padding: '80px', color: theme.textSecondary }}>{t('loading')}</div></Layout>;

  return (
    <Layout>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: '24px' }}>
        <button onClick={() => navigate('/teacher/assignments')} style={{ background: theme.bgTertiary, border: `1px solid ${theme.borderPrimary}`, borderRadius: 8, padding: '8px', cursor: 'pointer', color: theme.textSecondary }}>
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 style={{ fontSize: '22px', fontWeight: 800, color: theme.textPrimary }}>{assignment?.title}</h1>
          <p style={{ color: theme.textSecondary, fontSize: '13px' }}>{submissions.length} {t('submissions')?.toLowerCase()}</p>
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '320px 1fr', gap: '20px' }}>
        {/* Submissions List */}
        <div style={{ background: theme.bgCard, borderRadius: '16px', border: `1px solid ${theme.borderPrimary}`, boxShadow: theme.shadowCard, overflow: 'hidden' }}>
          <div style={{ padding: '16px 20px', borderBottom: `1px solid ${theme.borderPrimary}`, fontWeight: 700, fontSize: '14px', color: theme.textPrimary }}>
            {t('students')} ({submissions.length})
          </div>
          {submissions.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: theme.textSecondary, fontSize: '14px' }}>
              <Clock size={32} color={theme.borderSecondary} style={{ margin: '0 auto 12px' }} />
              {t('noSubmissionsYet')}
            </div>
          ) : (
            <div style={{ maxHeight: '70vh', overflowY: 'auto' }}>
              {submissions.map(sub => (
                <div key={sub._id} onClick={() => selectSubmission(sub)} style={{
                  padding: '14px 20px', cursor: 'pointer', borderBottom: `1px solid ${theme.borderPrimary}`,
                  background: selected?._id === sub._id ? 'rgba(59,130,246,0.1)' : 'transparent', transition: 'background 0.2s'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                    <div>
                      <p style={{ fontWeight: 600, color: theme.textPrimary, fontSize: '14px' }}>{sub.studentId?.name || t('student')}</p>
                      <p style={{ color: theme.textSecondary, fontSize: '12px' }}>{sub.studentId?.email}</p>
                    </div>
                    <div style={{ textAlign: 'right' }}>
                      <span style={{
                        padding: '3px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: 700,
                        background: sub.status === 'graded' ? 'rgba(22,163,74,0.1)' : 'rgba(217,119,6,0.1)',
                        color: sub.status === 'graded' ? '#16a34a' : '#d97706'
                      }}>{sub.status === 'graded' ? `${sub.score}%` : t('pending')}</span>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Grading Panel */}
        {selected ? (
          <div style={{ background: theme.bgCard, borderRadius: '16px', border: `1px solid ${theme.borderPrimary}`, boxShadow: theme.shadowCard, padding: '24px', maxHeight: '80vh', overflowY: 'auto' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
              <div>
                <h2 style={{ fontWeight: 700, fontSize: '16px', color: theme.textPrimary }}>{selected.studentId?.name}</h2>
                <p style={{ color: theme.textSecondary, fontSize: '13px' }}>
                  {t('score')}: <strong>{selected.score}%</strong> · {selected.earnedPoints}/{selected.totalPoints} pts · {t('status')}: <strong>{selected.status === 'graded' ? t('graded') : t('pending')}</strong>
                </p>
              </div>
            </div>

            {/* Answers */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '20px' }}>
              {selected.answers.map((ans, i) => {
                const q = getQuestion(ans.questionId);
                if (!q) return null;
                const isWriting = q.type === 'writing';
                return (
                  <div key={i} style={{
                    padding: '16px', borderRadius: '12px',
                    background: isWriting ? 'rgba(124,58,237,0.05)' : ans.isCorrect ? 'rgba(22,163,74,0.05)' : 'rgba(239,68,68,0.05)',
                    border: `1px solid ${isWriting ? 'rgba(124,58,237,0.2)' : ans.isCorrect ? 'rgba(22,163,74,0.2)' : 'rgba(239,68,68,0.2)'}`
                  }}>
                    <p style={{ fontWeight: 600, color: theme.textPrimary, fontSize: '14px', marginBottom: 8 }}>
                      Q{i + 1}: {q.question}
                    </p>
                    <div style={{ marginBottom: 8 }}>
                      <span style={{ fontSize: '12px', color: theme.textSecondary }}>{t('studentAnswer')}: </span>
                      <span style={{ fontSize: '13px', fontWeight: 600, color: theme.textPrimary }}>{ans.answer || t('empty')}</span>
                    </div>
                    {!isWriting && q.correctAnswer && (
                      <div style={{ marginBottom: 8 }}>
                        <span style={{ fontSize: '12px', color: theme.textSecondary }}>{t('correctAnswer')}: </span>
                        <span style={{ fontSize: '13px', fontWeight: 600, color: '#16a34a' }}>{q.correctAnswer}</span>
                      </div>
                    )}
                    {isWriting && (
                      <div style={{ marginTop: '12px', display: 'flex', flexDirection: 'column', gap: '8px' }}>
                        <div style={{ display: 'flex', gap: '10px', alignItems: 'center' }}>
                          <label style={{ fontSize: '13px', fontWeight: 600, color: '#7c3aed', minWidth: '60px' }}>{t('score')}</label>
                          <input type="number" min="0" max={q.points} value={grading[ans.questionId]?.score ?? 0}
                            onChange={e => setGrading(g => ({ ...g, [ans.questionId]: { ...(g[ans.questionId] || {}), score: e.target.value } }))}
                            style={{ width: 80, padding: '7px 10px', borderRadius: '8px', border: '1px solid rgba(124,58,237,0.3)', background: theme.bgInput, color: theme.textPrimary, fontSize: '14px', outline: 'none' }} />
                          <span style={{ color: '#7c3aed', fontSize: '12px' }}>/ {q.points} {t('points')}</span>
                        </div>
                        <div>
                          <label style={{ fontSize: '13px', fontWeight: 600, color: '#7c3aed' }}>{t('feedback')}</label>
                          <textarea value={grading[ans.questionId]?.feedback || ''}
                            onChange={e => setGrading(g => ({ ...g, [ans.questionId]: { ...(g[ans.questionId] || {}), feedback: e.target.value } }))}
                            placeholder="..."
                            rows={2} style={{ width: '100%', padding: '8px 12px', borderRadius: '8px', border: '1px solid rgba(124,58,237,0.3)', background: theme.bgInput, color: theme.textPrimary, fontSize: '13px', marginTop: 4, resize: 'vertical', outline: 'none' }} />
                        </div>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            {/* Overall Feedback */}
            <div style={{ marginBottom: '16px' }}>
              <label style={{ fontSize: '14px', fontWeight: 700, color: theme.textPrimary, display: 'block', marginBottom: 8 }}>{t('overallFeedback')}</label>
              <textarea value={overallFeedback} onChange={e => setOverallFeedback(e.target.value)}
                placeholder={t('overallComments')}
                rows={3} style={{ width: '100%', padding: '10px 14px', borderRadius: '10px', border: `1px solid ${theme.borderInput}`, background: theme.bgInput, color: theme.textPrimary, fontSize: '14px', resize: 'vertical', outline: 'none' }} />
            </div>

            <button onClick={handleGrade} disabled={saving} style={{
              display: 'flex', alignItems: 'center', gap: 8, padding: '12px 24px',
              background: 'linear-gradient(135deg, #10b981, #059669)', color: 'white',
              border: 'none', borderRadius: '10px', cursor: saving ? 'not-allowed' : 'pointer',
              fontWeight: 700, fontSize: '14px', opacity: saving ? 0.7 : 1
            }}>
              <Save size={16} /> {saving ? t('saving') : t('saveGrade')}
            </button>
          </div>
        ) : (
          <div style={{ background: theme.bgCard, borderRadius: '16px', border: `1px solid ${theme.borderPrimary}`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexDirection: 'column', gap: 12, color: theme.textSecondary, minHeight: '300px' }}>
            <User size={40} color={theme.borderSecondary} />
            <p>{t('selectStudent')}</p>
          </div>
        )}
      </div>
    </Layout>
  );
}
