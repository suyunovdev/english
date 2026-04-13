import { useState, useEffect } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import api from '../../api/axios';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import toast from 'react-hot-toast';
import { ArrowLeft, Send, Clock, BookOpen } from 'lucide-react';

export default function SolveAssignment() {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const { id } = useParams();
  const navigate = useNavigate();
  const [assignment, setAssignment] = useState(null);
  const [answers, setAnswers] = useState({});
  const [loading, setLoading] = useState(true);
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    api.get(`/assignments/${id}`).then(r => {
      setAssignment(r.data);
      const init = {};
      r.data.questions.forEach(q => { init[q._id] = ''; });
      setAnswers(init);
    }).catch(() => toast.error(t('assignmentNotFound'))).finally(() => setLoading(false));
  }, [id]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    // Check all answered
    const unanswered = Object.values(answers).filter(a => !a.trim()).length;
    if (unanswered > 0) {
      const ok = confirm(`${t('youHave')} ${unanswered} ${t('unansweredWarning')}`);
      if (!ok) return;
    }
    setSubmitting(true);
    try {
      await api.post('/submissions', {
        assignmentId: id,
        answers: Object.entries(answers).map(([questionId, answer]) => ({ questionId, answer }))
      });
      toast.success(t('submittedSuccessfully'));
      navigate('/student/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || t('submissionFailed'));
    } finally {
      setSubmitting(false);
    }
  };

  const inputStyle = { width: '100%', padding: '10px 14px', borderRadius: '8px', border: `2px solid ${theme.borderInput}`, background: theme.bgInput, fontSize: '14px', color: theme.textPrimary, outline: 'none', transition: 'border-color 0.2s' };

  if (loading) return <Layout><div style={{ textAlign: 'center', padding: '80px', color: theme.textSecondary }}>{t('loadingAssignment')}</div></Layout>;
  if (!assignment) return <Layout><div style={{ padding: '40px', color: '#dc2626' }}>{t('assignmentNotFound')}</div></Layout>;

  const deadline = new Date(assignment.deadline);
  const isExpired = deadline < new Date();

  return (
    <Layout>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: '24px' }}>
        <button onClick={() => navigate('/student/dashboard')} style={{ background: theme.bgTertiary, border: `1px solid ${theme.borderPrimary}`, borderRadius: 8, padding: '8px', cursor: 'pointer', color: theme.textSecondary }}>
          <ArrowLeft size={18} />
        </button>
        <div style={{ flex: 1 }}>
          <h1 style={{ fontSize: '22px', fontWeight: 800, color: theme.textPrimary }}>{assignment.title}</h1>
          <div style={{ display: 'flex', gap: 16, marginTop: 4 }}>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: theme.textSecondary, fontSize: '13px' }}>
              <BookOpen size={13} color="#3b82f6" /> {assignment.questions.length} {t('questions')}
            </span>
            <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: isExpired ? '#dc2626' : theme.textSecondary, fontSize: '13px' }}>
              <Clock size={13} color={isExpired ? '#dc2626' : '#10b981'} />
              {t('due')}: {deadline.toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' })}
            </span>
          </div>
        </div>
      </div>

      {assignment.description && (
        <div style={{ padding: '14px 18px', background: 'rgba(59,130,246,0.1)', borderRadius: '12px', marginBottom: '20px', border: '1px solid rgba(59,130,246,0.2)' }}>
          <p style={{ color: '#1e40af', fontSize: '14px' }}>{assignment.description}</p>
        </div>
      )}

      {isExpired && (
        <div style={{ padding: '14px 18px', background: 'rgba(239,68,68,0.1)', borderRadius: '12px', marginBottom: '20px', border: '1px solid rgba(239,68,68,0.2)' }}>
          <p style={{ color: '#dc2626', fontSize: '14px', fontWeight: 600 }}>{t('deadlineWarning')}</p>
        </div>
      )}

      <form onSubmit={handleSubmit}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '24px' }}>
          {assignment.questions.map((q, i) => (
            <div key={q._id} style={{ background: theme.bgCard, borderRadius: '14px', padding: '22px', boxShadow: theme.shadowCard, border: `1px solid ${theme.borderPrimary}` }}>
              <div style={{ display: 'flex', gap: '12px', marginBottom: '16px', alignItems: 'flex-start' }}>
                <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'linear-gradient(135deg, #3b82f6, #6366f1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: 12, fontWeight: 700, flexShrink: 0, marginTop: 1 }}>{i + 1}</div>
                <p style={{ fontWeight: 600, color: theme.textPrimary, fontSize: '15px', lineHeight: 1.5 }}>{q.question}</p>
              </div>

              <div style={{ paddingLeft: '40px' }}>
                {q.type === 'multiple-choice' && (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {q.options?.filter(o => o?.trim()).map((opt, oi) => (
                      <label key={oi} style={{
                        display: 'flex', alignItems: 'center', gap: '10px',
                        padding: '10px 14px', borderRadius: '8px', cursor: 'pointer',
                        background: answers[q._id] === opt ? 'rgba(59,130,246,0.1)' : theme.bgInput,
                        border: `2px solid ${answers[q._id] === opt ? '#3b82f6' : theme.borderInput}`,
                        transition: 'all 0.2s'
                      }}>
                        <input type="radio" name={q._id} value={opt}
                          checked={answers[q._id] === opt}
                          onChange={() => setAnswers({ ...answers, [q._id]: opt })}
                          style={{ accentColor: '#3b82f6', width: 16, height: 16 }} />
                        <span style={{ fontSize: '14px', color: theme.textPrimary, fontWeight: answers[q._id] === opt ? 600 : 400 }}>{opt}</span>
                      </label>
                    ))}
                  </div>
                )}

                {q.type === 'fill-blank' && (
                  <input type="text" value={answers[q._id]} onChange={e => setAnswers({ ...answers, [q._id]: e.target.value })}
                    placeholder={t('typeAnswer')}
                    style={inputStyle}
                    onFocus={e => e.target.style.borderColor = '#3b82f6'}
                    onBlur={e => e.target.style.borderColor = theme.borderInput}
                  />
                )}

                {q.type === 'writing' && (
                  <>
                    <textarea value={answers[q._id]} onChange={e => setAnswers({ ...answers, [q._id]: e.target.value })}
                      placeholder={t('writeAnswer')}
                      rows={4} style={{ ...inputStyle, resize: 'vertical' }}
                      onFocus={e => e.target.style.borderColor = '#7c3aed'}
                      onBlur={e => e.target.style.borderColor = theme.borderInput}
                    />
                    <p style={{ color: theme.textSecondary, fontSize: '12px', marginTop: 4 }}>{t('manuallyGraded')}</p>
                  </>
                )}
              </div>

              <div style={{ paddingLeft: '40px', marginTop: '10px' }}>
                <span style={{
                  padding: '2px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 600,
                  background: q.type === 'multiple-choice' ? 'rgba(59,130,246,0.1)' : q.type === 'fill-blank' ? 'rgba(22,163,74,0.1)' : 'rgba(124,58,237,0.1)',
                  color: q.type === 'multiple-choice' ? '#3b82f6' : q.type === 'fill-blank' ? '#16a34a' : '#7c3aed',
                }}>
                  {q.type === 'multiple-choice' ? t('multipleChoiceFull') : q.type === 'fill-blank' ? t('fillInTheBlank') : t('shortWriting')} · {q.points} {t('points')}
                </span>
              </div>
            </div>
          ))}
        </div>

        <button type="submit" disabled={submitting || isExpired} style={{
          display: 'flex', alignItems: 'center', gap: 8, padding: '14px 32px',
          background: isExpired ? theme.borderSecondary : 'linear-gradient(135deg, #3b82f6, #6366f1)', color: 'white',
          border: 'none', borderRadius: '12px', cursor: (submitting || isExpired) ? 'not-allowed' : 'pointer',
          fontWeight: 700, fontSize: '15px', opacity: submitting ? 0.7 : 1,
          boxShadow: isExpired ? 'none' : '0 4px 14px rgba(59,130,246,0.4)'
        }}>
          <Send size={16} /> {submitting ? t('submitting') : isExpired ? t('deadlinePassed') : t('submitAssignment')}
        </button>
      </form>
    </Layout>
  );
}
