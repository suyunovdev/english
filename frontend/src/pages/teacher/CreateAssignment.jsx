import { useState, useEffect } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import Layout from '../../components/Layout';
import api from '../../api/axios';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import toast from 'react-hot-toast';
import { Plus, Trash2, ChevronDown, Save, ArrowLeft } from 'lucide-react';

const BLANK_QUESTION = { type: 'multiple-choice', question: '', options: ['', '', '', ''], correctAnswer: '', points: 10 };

export default function CreateAssignment() {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const { id } = useParams(); // edit mode if id present
  const isEdit = Boolean(id);
  const navigate = useNavigate();

  const [form, setForm] = useState({ title: '', description: '', deadline: '', questions: [{ ...BLANK_QUESTION, options: ['', '', '', ''] }] });
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (isEdit) {
      api.get(`/assignments/${id}`).then(r => {
        const a = r.data;
        setForm({
          title: a.title, description: a.description,
          deadline: a.deadline ? new Date(a.deadline).toISOString().slice(0, 16) : '',
          questions: a.questions.map(q => ({ ...q, options: q.options?.length ? q.options : ['', '', '', ''] }))
        });
      }).catch(() => toast.error(t('noData')));
    }
  }, [id]);

  const setQ = (i, field, value) => setForm(f => {
    const qs = [...f.questions];
    qs[i] = { ...qs[i], [field]: value };
    return { ...f, questions: qs };
  });

  const addQuestion = () => setForm(f => ({
    ...f, questions: [...f.questions, { ...BLANK_QUESTION, options: ['', '', '', ''] }]
  }));

  const removeQuestion = (i) => setForm(f => ({ ...f, questions: f.questions.filter((_, idx) => idx !== i) }));

  const setOption = (qi, oi, val) => setForm(f => {
    const qs = [...f.questions];
    const opts = [...(qs[qi].options || [])];
    opts[oi] = val;
    qs[qi] = { ...qs[qi], options: opts };
    return { ...f, questions: qs };
  });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (form.questions.length === 0) return toast.error(t('addAtLeastOneQuestion'));
    setSaving(true);
    try {
      const payload = {
        ...form,
        questions: form.questions.map(q => ({
          ...q,
          options: q.type === 'multiple-choice' ? q.options.filter(o => o.trim()) : [],
        }))
      };
      if (isEdit) {
        await api.put(`/assignments/${id}`, payload);
        toast.success(t('assignmentUpdated'));
      } else {
        await api.post('/assignments', payload);
        toast.success(t('assignmentCreated'));
      }
      navigate('/teacher/assignments');
    } catch (err) {
      toast.error(err.response?.data?.message || t('saveFailed'));
    } finally {
      setSaving(false);
    }
  };

  const inputStyle = { width: '100%', padding: '10px 14px', borderRadius: '8px', border: `1px solid ${theme.borderInput}`, background: theme.bgInput, fontSize: '14px', color: theme.textPrimary, outline: 'none' };
  const labelStyle = { fontSize: '13px', fontWeight: 600, color: theme.textSecondary, display: 'block', marginBottom: 6 };

  return (
    <Layout>
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: '28px' }}>
        <button onClick={() => navigate('/teacher/assignments')} style={{ background: theme.bgTertiary, border: `1px solid ${theme.borderPrimary}`, borderRadius: 8, padding: '8px', cursor: 'pointer', color: theme.textSecondary }}>
          <ArrowLeft size={18} />
        </button>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: 800, color: theme.textPrimary }}>{isEdit ? t('editAssignment') : t('createAssignment')}</h1>
          <p style={{ color: theme.textSecondary, fontSize: '14px' }}>{t('fillInDetails')}</p>
        </div>
      </div>

      <form onSubmit={handleSubmit}>
        {/* Basic Info */}
        <div style={{ background: theme.bgCard, borderRadius: '16px', padding: '24px', marginBottom: '20px', boxShadow: theme.shadowCard, border: `1px solid ${theme.borderPrimary}` }}>
          <h2 style={{ fontSize: '15px', fontWeight: 700, color: theme.textPrimary, marginBottom: '18px' }}>{t('assignmentDetails')}</h2>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px', marginBottom: '16px' }}>
            <div>
              <label style={labelStyle}>{t('title')} *</label>
              <input type="text" required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} placeholder="e.g. Present Tense" style={inputStyle} />
            </div>
            <div>
               <label style={labelStyle}>{t('deadline')} *</label>
              <input type="datetime-local" required value={form.deadline} onChange={e => setForm({ ...form, deadline: e.target.value })} style={inputStyle} />
            </div>
          </div>
          <div>
            <label style={labelStyle}>{t('description')}</label>
            <textarea value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} rows={2} placeholder={t('optionalDescription')} style={{ ...inputStyle, resize: 'vertical' }} />
          </div>
        </div>

        {/* Questions */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', marginBottom: '20px' }}>
          {form.questions.map((q, i) => (
            <div key={i} style={{ background: theme.bgCard, borderRadius: '16px', padding: '24px', boxShadow: theme.shadowCard, border: `1px solid ${theme.borderPrimary}` }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  <div style={{ width: 28, height: 28, borderRadius: '50%', background: 'linear-gradient(135deg, #3b82f6, #6366f1)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontSize: 12, fontWeight: 700 }}>{i + 1}</div>
                  <h3 style={{ fontSize: '14px', fontWeight: 700, color: theme.textPrimary }}>{t('question')} {i + 1}</h3>
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  {/* Type Selector */}
                  <select value={q.type} onChange={e => setQ(i, 'type', e.target.value)} style={{ padding: '6px 10px', background: theme.bgInput, borderRadius: '8px', border: `1px solid ${theme.borderInput}`, fontSize: '12px', color: theme.textPrimary, cursor: 'pointer' }}>
                    <option value="multiple-choice">{t('multipleChoiceFull')}</option>
                    <option value="fill-blank">{t('fillInTheBlank')}</option>
                    <option value="writing">{t('shortWriting')}</option>
                  </select>
                  <input type="number" min="1" max="100" value={q.points} onChange={e => setQ(i, 'points', Number(e.target.value))} style={{ width: 70, padding: '6px 10px', background: theme.bgInput, borderRadius: '8px', border: `1px solid ${theme.borderInput}`, fontSize: '12px', color: theme.textPrimary }} title="Points" />
                  {form.questions.length > 1 && (
                    <button type="button" onClick={() => removeQuestion(i)} style={{ padding: '6px 8px', background: 'rgba(239,68,68,0.1)', border: '1px solid rgba(239,68,68,0.2)', borderRadius: '8px', cursor: 'pointer', color: '#dc2626' }}>
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              </div>

              <div>
                <label style={labelStyle}>{t('questionText')} *</label>
                <textarea required value={q.question} onChange={e => setQ(i, 'question', e.target.value)} rows={2} placeholder="..." style={{ ...inputStyle, resize: 'vertical' }} />
              </div>

              {q.type === 'multiple-choice' && (
                <div style={{ marginTop: '16px' }}>
                  <label style={labelStyle}>{t('answerOptions')}</label>
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {(q.options || ['', '', '', '']).map((opt, oi) => (
                      <div key={oi} style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                        <div style={{
                          width: 24, height: 24, borderRadius: '50%', border: `2px solid ${q.correctAnswer === opt && opt ? '#10b981' : theme.borderInput}`,
                          background: q.correctAnswer === opt && opt ? '#10b981' : 'transparent',
                          flexShrink: 0, cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center'
                        }} onClick={() => opt && setQ(i, 'correctAnswer', opt)} title="Click to mark as correct answer">
                          {q.correctAnswer === opt && opt && <div style={{ width: 8, height: 8, borderRadius: '50%', background: 'white' }} />}
                        </div>
                        <input type="text" value={opt} onChange={e => setOption(i, oi, e.target.value)} placeholder={`Option ${String.fromCharCode(65 + oi)}`}
                          style={{ ...inputStyle, flex: 1 }} />
                      </div>
                    ))}
                    <p style={{ color: theme.textSecondary, fontSize: '12px', marginTop: 4 }}>{t('clickCircle')}</p>
                  </div>
                </div>
              )}

              {q.type === 'fill-blank' && (
                <div style={{ marginTop: '16px' }}>
                  <label style={labelStyle}>{t('correctAnswer')} *</label>
                  <input type="text" required value={q.correctAnswer} onChange={e => setQ(i, 'correctAnswer', e.target.value)} placeholder={t('theExactCorrectAnswer')} style={inputStyle} />
                  <p style={{ color: theme.textSecondary, fontSize: '12px', marginTop: 4 }}>{t('useBlank')}</p>
                </div>
              )}

              {q.type === 'writing' && (
                <div style={{ marginTop: '12px', padding: '12px', background: 'rgba(124,58,237,0.1)', borderRadius: '8px', border: '1px solid rgba(124,58,237,0.2)' }}>
                  <p style={{ color: '#7c3aed', fontSize: '12px', fontWeight: 500 }}>{t('writingGradedManually')}</p>
                </div>
              )}
            </div>
          ))}
        </div>

        <div style={{ display: 'flex', gap: '12px' }}>
          <button type="button" onClick={addQuestion} style={{
            display: 'flex', alignItems: 'center', gap: 8, padding: '12px 20px',
            background: theme.bgInput, border: `2px dashed ${theme.borderInput}`, borderRadius: '10px',
            cursor: 'pointer', color: theme.textSecondary, fontWeight: 600, fontSize: '14px', transition: 'all 0.2s'
          }}
            onMouseEnter={e => { e.currentTarget.style.borderColor = '#3b82f6'; e.currentTarget.style.color = '#3b82f6'; }}
            onMouseLeave={e => { e.currentTarget.style.borderColor = theme.borderInput; e.currentTarget.style.color = theme.textSecondary; }}
          >
            <Plus size={18} /> {t('addQuestion')}
          </button>
          <button type="submit" disabled={saving} style={{
            display: 'flex', alignItems: 'center', gap: 8, padding: '12px 28px',
            background: 'linear-gradient(135deg, #3b82f6, #6366f1)', color: 'white',
            border: 'none', borderRadius: '10px', cursor: saving ? 'not-allowed' : 'pointer',
            fontWeight: 700, fontSize: '14px', opacity: saving ? 0.7 : 1
          }}>
            <Save size={16} /> {saving ? t('saving') : (isEdit ? t('updateAssignment') : t('createAssignment'))}
          </button>
        </div>
      </form>
    </Layout>
  );
}
