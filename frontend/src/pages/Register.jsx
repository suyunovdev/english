import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { GraduationCap, Mail, Lock, User, BookOpen, Users } from 'lucide-react';

export default function Register() {
  const [form, setForm] = useState({ name: '', email: '', password: '', role: 'student', group: '' });
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const { theme } = useTheme();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/register', form);
      login(data.user, data.token);
      toast.success(t('accountCreated'));
      navigate(data.user.role === 'teacher' ? '/teacher/dashboard' : '/student/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || t('registrationFailed'));
    } finally {
      setLoading(false);
    }
  };

  const inputStyle = {
    width: '100%', padding: '12px 14px 12px 40px',
    background: theme.bgInput, border: `1px solid ${theme.borderInput}`,
    borderRadius: '10px', color: theme.textPrimary, fontSize: '14px', outline: 'none',
    transition: 'background 0.3s ease, color 0.3s ease, border-color 0.3s ease'
  };
  const labelStyle = { color: theme.textTertiary, fontSize: '13px', fontWeight: 500, display: 'block', marginBottom: 6 };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: theme.bgLogin,
      transition: 'background 0.3s ease'
    }}>
      <div style={{
        width: '100%', maxWidth: '440px', padding: '48px 40px',
        background: theme.bgLoginCard, backdropFilter: 'blur(20px)',
        border: `1px solid ${theme.borderPrimary}`, borderRadius: '24px',
        boxShadow: theme.shadowHeavy,
        transition: 'all 0.3s ease'
      }}>
        <div style={{ textAlign: 'center', marginBottom: '32px' }}>
          <div style={{
            width: 56, height: 56, borderRadius: 16,
            background: 'linear-gradient(135deg, #10b981, #059669)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px'
          }}>
            <GraduationCap size={26} color="white" />
          </div>
          <h1 style={{ color: theme.textPrimary, fontSize: '24px', fontWeight: 700, marginBottom: 6 }}>{t('createAccount')}</h1>
          <p style={{ color: theme.textSecondary, fontSize: '14px' }}>{t('joinPlatform')}</p>
        </div>

        {/* Role Selection */}
        <div style={{ marginBottom: '20px' }}>
          <label style={labelStyle}>{t('iAmA')}</label>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px' }}>
            {[{ value: 'student', icon: Users, label: t('student') }, { value: 'teacher', icon: BookOpen, label: t('teacher') }].map(({ value, icon: Icon, label }) => (
              <button key={value} type="button" onClick={() => setForm({ ...form, role: value })} style={{
                padding: '14px', borderRadius: '10px', border: `2px solid ${form.role === value ? '#3b82f6' : theme.borderPrimary}`,
                background: form.role === value ? 'rgba(59,130,246,0.15)' : 'transparent',
                cursor: 'pointer', display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '6px',
                color: form.role === value ? '#3b82f6' : theme.textSecondary, transition: 'all 0.2s'
              }}>
                <Icon size={20} />
                <span style={{ fontSize: '13px', fontWeight: 600 }}>{label}</span>
              </button>
            ))}
          </div>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '14px' }}>
          <div>
            <label style={labelStyle}>{t('fullName')}</label>
            <div style={{ position: 'relative' }}>
              <User size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: theme.textTertiary }} />
              <input type="text" required value={form.name} onChange={e => setForm({ ...form, name: e.target.value })} placeholder="John Smith" style={inputStyle} />
            </div>
          </div>
          <div>
            <label style={labelStyle}>{t('email')}</label>
            <div style={{ position: 'relative' }}>
              <Mail size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: theme.textTertiary }} />
              <input type="email" required value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} placeholder="your@email.com" style={inputStyle} />
            </div>
          </div>
          {form.role === 'student' && (
            <div>
              <label style={labelStyle}>{t('groupClass')}</label>
              <div style={{ position: 'relative' }}>
                <Users size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: theme.textTertiary }} />
                <input type="text" value={form.group} onChange={e => setForm({ ...form, group: e.target.value })} placeholder="e.g. Group A" style={inputStyle} />
              </div>
            </div>
          )}
          <div>
            <label style={labelStyle}>{t('password')}</label>
            <div style={{ position: 'relative' }}>
              <Lock size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: theme.textTertiary }} />
              <input type="password" required value={form.password} onChange={e => setForm({ ...form, password: e.target.value })} placeholder="Min 6 characters" style={inputStyle} />
            </div>
          </div>

          <button type="submit" disabled={loading} style={{
            padding: '13px', borderRadius: '10px', border: 'none', cursor: loading ? 'not-allowed' : 'pointer',
            background: 'linear-gradient(135deg, #10b981, #059669)', color: 'white',
            fontWeight: 600, fontSize: '14px', marginTop: 4, opacity: loading ? 0.7 : 1, transition: 'all 0.2s'
          }}>
            {loading ? t('creatingAccount') : t('createAccount')}
          </button>
        </form>

        <p style={{ textAlign: 'center', color: theme.textSecondary, fontSize: '13px', marginTop: 20 }}>
          {t('alreadyHaveAccount')}{' '}
          <Link to="/login" style={{ color: '#3b82f6', fontWeight: 500, textDecoration: 'none' }}>{t('signInLink')}</Link>
        </p>
      </div>
    </div>
  );
}
