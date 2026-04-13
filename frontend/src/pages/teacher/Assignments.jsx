import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import api from '../../api/axios';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import toast from 'react-hot-toast';
import { BookOpen, Plus, Eye, Pencil, Trash2, Calendar, Clock, Users, ChevronRight } from 'lucide-react';

export default function Assignments() {
  const { theme, isDark } = useTheme();
  const { t } = useLanguage();
  const [assignments, setAssignments] = useState([]);
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/assignments').then(r => setAssignments(r.data)).catch(() => toast.error(t('noData'))).finally(() => setLoading(false));
  }, []);

  const handleDelete = async (id, title) => {
    if (!confirm(`${t('delete')} "${title}"?`)) return;
    try {
      await api.delete(`/assignments/${id}`);
      setAssignments(assignments.filter(a => a._id !== id));
      toast.success(t('assignmentDeleted'));
    } catch {
      toast.error(t('deleteFailed'));
    }
  };

  const formatDate = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const isExpired = (d) => new Date(d) < new Date();

  return (
    <Layout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: 800, color: theme.textPrimary, marginBottom: 4 }}>{t('assignments')}</h1>
          <p style={{ color: theme.textSecondary, fontSize: '14px' }}>{assignments.length} {t('assignmentsTotal')}</p>
        </div>
        <Link to="/teacher/assignments/new" style={{
          display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px',
          background: 'linear-gradient(135deg, #3b82f6, #6366f1)', color: 'white',
          borderRadius: '10px', textDecoration: 'none', fontWeight: 600, fontSize: '14px'
        }}>
          <Plus size={16} /> {t('newAssignment')}
        </Link>
      </div>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '60px', color: theme.textSecondary }}>{t('loading')}</div>
      ) : assignments.length === 0 ? (
        <div style={{ textAlign: 'center', padding: '80px', background: theme.bgCard, borderRadius: '16px', border: `1px solid ${theme.borderPrimary}` }}>
          <BookOpen size={48} color={theme.borderSecondary} style={{ margin: '0 auto 16px' }} />
          <h3 style={{ color: theme.textPrimary, fontWeight: 700, marginBottom: 8 }}>{t('noAssignmentsYet')}</h3>
          <p style={{ color: theme.textSecondary, marginBottom: 20 }}>{t('createFirst')}</p>
          <Link to="/teacher/assignments/new" style={{
            display: 'inline-flex', alignItems: 'center', gap: 8, padding: '10px 20px',
            background: 'linear-gradient(135deg, #3b82f6, #6366f1)', color: 'white',
            borderRadius: '10px', textDecoration: 'none', fontWeight: 600, fontSize: '14px'
          }}>
            <Plus size={16} /> {t('createAssignment')}
          </Link>
        </div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(340px, 1fr))', gap: '20px' }}>
          {assignments.map(a => (
            <div key={a._id} style={{
              background: theme.bgCard, borderRadius: '16px', padding: '24px',
              boxShadow: theme.shadowCard, border: `1px solid ${theme.borderPrimary}`,
              transition: 'transform 0.2s, box-shadow 0.2s',
              cursor: 'default',
            }}
              onMouseEnter={e => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = theme.shadowCardHover; }}
              onMouseLeave={e => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = theme.shadowCard; }}
            >
              {/* Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                <div style={{ flex: 1 }}>
                  <h3 style={{ fontWeight: 700, color: theme.textPrimary, fontSize: '16px', marginBottom: 4, lineHeight: 1.3 }}>{a.title}</h3>
                  {a.description && <p style={{ color: theme.textSecondary, fontSize: '13px', lineHeight: 1.4, marginBottom: 8 }}>{a.description.substring(0, 80)}{a.description.length > 80 ? '...' : ''}</p>}
                </div>
              </div>

              {/* Meta */}
              <div style={{ display: 'flex', gap: '16px', marginBottom: '16px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: theme.textSecondary, fontSize: '12px' }}>
                  <BookOpen size={13} color="#3b82f6" />
                  <span>{a.questions?.length || 0} {t('questions')}</span>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: 5, color: theme.textSecondary, fontSize: '12px' }}>
                  <Calendar size={13} color={isExpired(a.deadline) ? '#dc2626' : '#10b981'} />
                  <span style={{ color: isExpired(a.deadline) ? '#dc2626' : theme.textSecondary }}>
                    {isExpired(a.deadline) ? `${t('expired')}: ` : `${t('due')}: `}{formatDate(a.deadline)}
                  </span>
                </div>
              </div>

              {/* Question type badges */}
              <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: '16px' }}>
                {[...new Set(a.questions?.map(q => q.type) || [])].map(type => (
                  <span key={type} style={{
                    padding: '3px 10px', borderRadius: '20px', fontSize: '11px', fontWeight: 600,
                    background: type === 'multiple-choice' ? 'rgba(59,130,246,0.1)' : type === 'fill-blank' ? 'rgba(22,163,74,0.1)' : 'rgba(147,51,234,0.1)',
                    color: type === 'multiple-choice' ? '#3b82f6' : type === 'fill-blank' ? '#16a34a' : '#9333ea',
                  }}>
                    {type === 'multiple-choice' ? t('multipleChoice') : type === 'fill-blank' ? t('fillBlank') : t('writing')}
                  </span>
                ))}
              </div>

              {/* Actions */}
              <div style={{ display: 'flex', gap: '8px', borderTop: `1px solid ${theme.borderPrimary}`, paddingTop: '14px' }}>
                <button onClick={() => navigate(`/teacher/submissions/${a._id}`)} style={{
                  flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                  padding: '8px', borderRadius: '8px', background: 'rgba(59,130,246,0.1)', color: '#3b82f6',
                  border: '1px solid rgba(59,130,246,0.2)', cursor: 'pointer', fontSize: '12px', fontWeight: 600
                }}>
                  <Eye size={13} /> {t('submissions')}
                </button>
                <button onClick={() => navigate(`/teacher/assignments/edit/${a._id}`)} style={{
                  flex: 1, display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
                  padding: '8px', borderRadius: '8px', background: 'rgba(22,163,74,0.1)', color: '#16a34a',
                  border: '1px solid rgba(22,163,74,0.2)', cursor: 'pointer', fontSize: '12px', fontWeight: 600
                }}>
                  <Pencil size={13} /> {t('edit')}
                </button>
                <button onClick={() => handleDelete(a._id, a.title)} style={{
                  padding: '8px 12px', borderRadius: '8px', background: 'rgba(239,68,68,0.1)', color: '#ef4444',
                  border: '1px solid rgba(239,68,68,0.2)', cursor: 'pointer'
                }}>
                  <Trash2 size={13} />
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </Layout>
  );
}
