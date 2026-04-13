import { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import api from '../api/axios';
import toast from 'react-hot-toast';
import { GraduationCap, Mail, Lock, Eye, EyeOff } from 'lucide-react';

export default function Login() {
  const [form, setForm] = useState({ email: '', password: '' });
  const [showPw, setShowPw] = useState(false);
  const [loading, setLoading] = useState(false);
  const { login } = useAuth();
  const { theme } = useTheme();
  const { t } = useLanguage();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    try {
      const { data } = await api.post('/auth/login', form);
      login(data.user, data.token);
      toast.success(`${t('welcomeBack')}, ${data.user.name}!`);
      navigate(data.user.role === 'teacher' ? '/teacher/dashboard' : '/student/dashboard');
    } catch (err) {
      toast.error(err.response?.data?.message || t('loginFailed'));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{
      minHeight: '100vh', display: 'flex', alignItems: 'center', justifyContent: 'center',
      background: theme.bgLogin,
      position: 'relative', overflow: 'hidden',
      transition: 'background 0.3s ease'
    }}>
      {/* Background decoration */}
      <div style={{
        position: 'absolute', top: '-200px', right: '-200px', width: '600px', height: '600px',
        borderRadius: '50%', background: 'radial-gradient(circle, rgba(59,130,246,0.12), transparent)',
        pointerEvents: 'none'
      }} />
      <div style={{
        position: 'absolute', bottom: '-200px', left: '-200px', width: '600px', height: '600px',
        borderRadius: '50%', background: 'radial-gradient(circle, rgba(99,102,241,0.10), transparent)',
        pointerEvents: 'none'
      }} />

      <div style={{
        width: '100%', maxWidth: '420px', padding: '48px 40px',
        background: theme.bgLoginCard, backdropFilter: 'blur(20px)',
        border: `1px solid ${theme.borderPrimary}`, borderRadius: '24px',
        boxShadow: theme.shadowHeavy,
        transition: 'all 0.3s ease'
      }}>
        {/* Logo */}
        <div style={{ textAlign: 'center', marginBottom: '36px' }}>
          <div style={{
            width: 56, height: 56, borderRadius: 16,
            background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', margin: '0 auto 16px'
          }}>
            <GraduationCap size={26} color="white" />
          </div>
          <h1 style={{ color: theme.textPrimary, fontSize: '26px', fontWeight: 700, marginBottom: 6 }}>{t('welcomeBack')}</h1>
          <p style={{ color: theme.textSecondary, fontSize: '14px' }}>{t('signInSubtitle')}</p>
        </div>

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
          {/* Email */}
          <div>
            <label style={{ color: theme.textTertiary, fontSize: '13px', fontWeight: 500, display: 'block', marginBottom: 6 }}>{t('email')}</label>
            <div style={{ position: 'relative' }}>
              <Mail size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: theme.textTertiary }} />
              <input
                type="email" required value={form.email}
                onChange={e => setForm({ ...form, email: e.target.value })}
                placeholder="your@email.com"
                style={{
                  width: '100%', padding: '12px 14px 12px 40px',
                  background: theme.bgInput, border: `1px solid ${theme.borderInput}`,
                  borderRadius: '10px', color: theme.textPrimary, fontSize: '14px', outline: 'none',
                  transition: 'background 0.3s ease, color 0.3s ease, border-color 0.3s ease'
                }}
              />
            </div>
          </div>

          {/* Password */}
          <div>
            <label style={{ color: theme.textTertiary, fontSize: '13px', fontWeight: 500, display: 'block', marginBottom: 6 }}>{t('password')}</label>
            <div style={{ position: 'relative' }}>
              <Lock size={16} style={{ position: 'absolute', left: 14, top: '50%', transform: 'translateY(-50%)', color: theme.textTertiary }} />
              <input
                type={showPw ? 'text' : 'password'} required value={form.password}
                onChange={e => setForm({ ...form, password: e.target.value })}
                placeholder="••••••••"
                style={{
                  width: '100%', padding: '12px 44px 12px 40px',
                  background: theme.bgInput, border: `1px solid ${theme.borderInput}`,
                  borderRadius: '10px', color: theme.textPrimary, fontSize: '14px', outline: 'none',
                  transition: 'background 0.3s ease, color 0.3s ease, border-color 0.3s ease'
                }}
              />
              <button type="button" onClick={() => setShowPw(!showPw)} style={{
                position: 'absolute', right: 14, top: '50%', transform: 'translateY(-50%)',
                background: 'none', border: 'none', cursor: 'pointer', color: theme.textTertiary
              }}>
                {showPw ? <EyeOff size={16} /> : <Eye size={16} />}
              </button>
            </div>
          </div>

          <button type="submit" disabled={loading} style={{
            padding: '13px', borderRadius: '10px', border: 'none', cursor: loading ? 'not-allowed' : 'pointer',
            background: 'linear-gradient(135deg, #3b82f6, #6366f1)', color: 'white',
            fontWeight: 600, fontSize: '14px', marginTop: 4,
            opacity: loading ? 0.7 : 1, transition: 'all 0.2s'
          }}>
            {loading ? t('signingIn') : t('signIn')}
          </button>
        </form>

        {/* Demo credentials */}
        <div style={{
          marginTop: 20, padding: '12px 16px',
          background: 'rgba(3b,130,246,0.05)', border: `1px solid ${theme.borderPrimary}`,
          borderRadius: '10px'
        }}>
          <p style={{ color: theme.textPrimary, fontSize: '12px', fontWeight: 600, marginBottom: 4 }}>{t('demoAccounts')}</p>
          <p style={{ color: theme.textSecondary, fontSize: '12px' }}>{t('demoTeacher')}</p>
          <p style={{ color: theme.textSecondary, fontSize: '12px' }}>{t('demoStudent')}</p>
        </div>

        <p style={{ textAlign: 'center', color: theme.textSecondary, fontSize: '13px', marginTop: 20 }}>
          {t('dontHaveAccount')}{' '}
          <Link to="/register" style={{ color: '#3b82f6', fontWeight: 500, textDecoration: 'none' }}>{t('createOne')}</Link>
        </p>
      </div>
    </div>
  );
}
