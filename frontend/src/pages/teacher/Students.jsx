import { useState, useEffect } from 'react';
import Layout from '../../components/Layout';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import api from '../../api/axios';
import toast from 'react-hot-toast';
import { UserPlus, Trash2, Users, X, Mail, User, BookOpen } from 'lucide-react';

export default function Students() {
  const { theme } = useTheme();
  const { t } = useLanguage();
  const [students, setStudents] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', group: '', password: 'password123' });
  const [submitting, setSubmitting] = useState(false);

  const fetchStudents = () => {
    api.get('/users').then(r => setStudents(r.data)).catch(() => toast.error(t('failedLoadStudents'))).finally(() => setLoading(false));
  };

  useEffect(fetchStudents, []);

  const handleAdd = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const { data } = await api.post('/users', form);
      setStudents([...students, data]);
      setShowModal(false);
      setForm({ name: '', email: '', group: '', password: 'password123' });
      toast.success(t('studentAdded'));
    } catch (err) {
      toast.error(err.response?.data?.message || t('failedAddStudent'));
    } finally {
      setSubmitting(false);
    }
  };

  const handleDelete = async (id, name) => {
    if (!confirm(`${t('remove')} ${name}?`)) return;
    try {
      await api.delete(`/users/${id}`);
      setStudents(students.filter(s => s._id !== id));
      toast.success(t('studentRemoved'));
    } catch {
      toast.error(t('failedRemoveStudent'));
    }
  };

  const inputStyle = {
    width: '100%', padding: '10px 14px 10px 38px', borderRadius: '8px', fontSize: '14px',
    background: theme.bgInput, border: `1px solid ${theme.borderInput}`, outline: 'none', color: theme.textPrimary,
  };

  return (
    <Layout>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '28px' }}>
        <div>
          <h1 style={{ fontSize: '26px', fontWeight: 800, color: theme.textPrimary, marginBottom: 4 }}>{t('students')}</h1>
          <p style={{ color: theme.textSecondary, fontSize: '14px' }}>{students.length} {t('studentsEnrolled')}</p>
        </div>
        <button onClick={() => setShowModal(true)} style={{
          display: 'flex', alignItems: 'center', gap: 8, padding: '10px 18px',
          background: 'linear-gradient(135deg, #3b82f6, #6366f1)', color: 'white',
          borderRadius: '10px', border: 'none', cursor: 'pointer', fontWeight: 600, fontSize: '14px'
        }}>
          <UserPlus size={16} /> {t('addStudent')}
        </button>
      </div>

      {/* Table */}
      <div style={{ background: theme.bgCard, borderRadius: '16px', boxShadow: theme.shadowCard, border: `1px solid ${theme.borderPrimary}`, overflow: 'hidden' }}>
        <table style={{ width: '100%', borderCollapse: 'collapse' }}>
          <thead>
            <tr style={{ background: theme.tableHeader, borderBottom: `1px solid ${theme.borderPrimary}` }}>
              {[t('student'), t('email'), t('group'), t('actions')].map(h => (
                <th key={h} style={{ padding: '14px 20px', textAlign: 'left', fontSize: '12px', fontWeight: 600, color: theme.textSecondary, textTransform: 'uppercase', letterSpacing: '0.05em' }}>{h}</th>
              ))}
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={4} style={{ textAlign: 'center', padding: '48px', color: theme.textTertiary }}>{t('loading')}</td></tr>
            ) : students.length === 0 ? (
              <tr><td colSpan={4} style={{ textAlign: 'center', padding: '48px' }}>
                <Users size={40} color={theme.borderSecondary} style={{ margin: '0 auto 12px' }} />
                <p style={{ color: theme.textTertiary }}>{t('noStudentsYet')}</p>
              </td></tr>
            ) : students.map((s, i) => (
              <tr key={s._id} style={{ borderBottom: `1px solid ${theme.borderPrimary}`, background: i % 2 === 0 ? theme.bgCard : theme.tableRowAlt }}>
                <td style={{ padding: '16px 20px' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                    <div style={{
                      width: 36, height: 36, borderRadius: '50%',
                      background: `hsl(${(s.name.charCodeAt(0) * 97) % 360}, 65%, 55%)`,
                      display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 700, fontSize: 14
                    }}>
                      {s.name.charAt(0).toUpperCase()}
                    </div>
                    <span style={{ fontWeight: 600, color: theme.textPrimary, fontSize: '14px' }}>{s.name}</span>
                  </div>
                </td>
                <td style={{ padding: '16px 20px', color: theme.textSecondary, fontSize: '13px' }}>{s.email}</td>
                <td style={{ padding: '16px 20px' }}>
                  {s.group ? (
                    <span style={{ padding: '3px 10px', borderRadius: '20px', background: 'rgba(59,130,246,0.1)', color: '#3b82f6', fontSize: '12px', fontWeight: 600 }}>{s.group}</span>
                  ) : <span style={{ color: theme.textTertiary, fontSize: '13px' }}>—</span>}
                </td>
                <td style={{ padding: '16px 20px' }}>
                  <button onClick={() => handleDelete(s._id, s.name)} style={{
                    display: 'flex', alignItems: 'center', gap: 6, padding: '7px 12px',
                    background: 'rgba(239,68,68,0.1)', color: '#ef4444', border: '1px solid rgba(239,68,68,0.2)',
                    borderRadius: '8px', cursor: 'pointer', fontSize: '13px', fontWeight: 500
                  }}>
                    <Trash2 size={13} /> {t('remove')}
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Add Student Modal */}
      {showModal && (
        <div style={{
          position: 'fixed', inset: 0, background: theme.bgModal, display: 'flex',
          alignItems: 'center', justifyContent: 'center', zIndex: 200, backdropFilter: 'blur(4px)'
        }}>
          <div style={{ background: theme.bgCard, borderRadius: '20px', padding: '32px', width: '100%', maxWidth: '440px', boxShadow: theme.shadowHeavy, border: `1px solid ${theme.borderPrimary}` }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
              <h2 style={{ fontSize: '18px', fontWeight: 700, color: theme.textPrimary }}>{t('addNewStudent')}</h2>
              <button onClick={() => setShowModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: theme.textSecondary }}><X size={20} /></button>
            </div>
            <form onSubmit={handleAdd} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
              {[
                { label: t('fullName'), field: 'name', icon: User, type: 'text', placeholder: 'Jane Smith' },
                { label: t('email'), field: 'email', icon: Mail, type: 'email', placeholder: 'jane@example.com' },
                { label: t('group'), field: 'group', icon: BookOpen, type: 'text', placeholder: 'e.g. Group B' },
                { label: t('password'), field: 'password', icon: null, type: 'text', placeholder: t('defaultPassword') },
              ].map(({ label, field, icon: Icon, type, placeholder }) => (
                <div key={field}>
                  <label style={{ fontSize: '13px', fontWeight: 600, color: theme.textSecondary, display: 'block', marginBottom: 6 }}>{label}</label>
                  <div style={{ position: 'relative' }}>
                    {Icon && <Icon size={15} style={{ position: 'absolute', left: 12, top: '50%', transform: 'translateY(-50%)', color: theme.textTertiary }} />}
                    <input type={type} value={form[field]} onChange={e => setForm({ ...form, [field]: e.target.value })}
                      placeholder={placeholder} required={field !== 'group'}
                      style={{ ...inputStyle, paddingLeft: Icon ? '38px' : '14px' }} />
                  </div>
                </div>
              ))}
              <div style={{ display: 'flex', gap: 10, marginTop: 4 }}>
                <button type="button" onClick={() => setShowModal(false)} style={{
                  flex: 1, padding: '11px', borderRadius: '10px', border: `1px solid ${theme.borderInput}`,
                  background: theme.bgInput, cursor: 'pointer', fontWeight: 600, color: theme.textPrimary, fontSize: '14px'
                }}>{t('cancel')}</button>
                <button type="submit" disabled={submitting} style={{
                  flex: 1, padding: '11px', borderRadius: '10px', border: 'none',
                  background: 'linear-gradient(135deg, #3b82f6, #6366f1)', color: 'white',
                  cursor: submitting ? 'not-allowed' : 'pointer', fontWeight: 600, fontSize: '14px', opacity: submitting ? 0.7 : 1
                }}>
                  {submitting ? t('adding') : t('addStudent')}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </Layout>
  );
}
