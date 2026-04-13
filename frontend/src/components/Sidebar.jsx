import { NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { useTheme } from '../context/ThemeContext';
import { useLanguage } from '../context/LanguageContext';
import {
  LayoutDashboard, Users, BookOpen, PlusCircle, ClipboardList, LogOut, GraduationCap, Sun, Moon, Globe
} from 'lucide-react';

export default function Sidebar() {
  const { user, logout, isTeacher } = useAuth();
  const { mode, theme, toggleTheme, isDark } = useTheme();
  const { lang, t, toggleLanguage } = useLanguage();
  const navigate = useNavigate();

  const teacherLinks = [
    { to: '/teacher/dashboard', icon: LayoutDashboard, label: t('dashboard') },
    { to: '/teacher/students', icon: Users, label: t('students') },
    { to: '/teacher/assignments', icon: BookOpen, label: t('assignments') },
    { to: '/teacher/assignments/new', icon: PlusCircle, label: t('newAssignment') },
  ];

  const studentLinks = [
    { to: '/student/dashboard', icon: LayoutDashboard, label: t('dashboard') },
    { to: '/student/assignments', icon: ClipboardList, label: t('myAssignments') },
  ];

  const links = isTeacher ? teacherLinks : studentLinks;

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <aside style={{
      width: '260px', minHeight: '100vh',
      background: isDark
        ? 'linear-gradient(180deg, #0c1222 0%, #070d1a 100%)'
        : 'linear-gradient(180deg, #1e293b 0%, #0f172a 100%)',
      display: 'flex', flexDirection: 'column', position: 'fixed', left: 0, top: 0, zIndex: 50,
      boxShadow: '4px 0 20px rgba(0,0,0,0.15)', transition: 'background 0.3s ease'
    }}>
      {/* Logo */}
      <div style={{ padding: '28px 24px 20px', borderBottom: '1px solid rgba(255,255,255,0.08)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: 40, height: 40, borderRadius: 10, background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
            display: 'flex', alignItems: 'center', justifyContent: 'center'
          }}>
            <GraduationCap size={22} color="white" />
          </div>
          <div>
            <p style={{ color: 'white', fontWeight: 700, fontSize: '15px', lineHeight: 1.2 }}>{t('appName')}</p>
            <p style={{ color: '#64748b', fontSize: '11px' }}>{t('appSubtitle')}</p>
          </div>
        </div>
      </div>

      {/* User info */}
      <div style={{ padding: '16px 24px', borderBottom: '1px solid rgba(255,255,255,0.06)' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          <div style={{
            width: 36, height: 36, borderRadius: '50%',
            background: 'linear-gradient(135deg, #10b981, #059669)',
            display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 600, fontSize: 14
          }}>
            {user?.name?.charAt(0)?.toUpperCase()}
          </div>
          <div>
            <p style={{ color: 'white', fontSize: '13px', fontWeight: 500 }}>{user?.name}</p>
            <p style={{ color: '#94a3b8', fontSize: '11px', textTransform: 'capitalize' }}>{user?.role === 'teacher' ? t('teacher') : t('student')}</p>
          </div>
        </div>
      </div>

      {/* Navigation */}
      <nav style={{ flex: 1, padding: '16px 12px', display: 'flex', flexDirection: 'column', gap: '4px' }}>
        {links.map(({ to, icon: Icon, label }) => (
          <NavLink
            key={to}
            to={to}
            style={({ isActive }) => ({
              display: 'flex', alignItems: 'center', gap: '12px',
              padding: '10px 14px', borderRadius: '10px', textDecoration: 'none',
              color: isActive ? 'white' : '#94a3b8',
              background: isActive ? 'linear-gradient(135deg, rgba(59,130,246,0.25), rgba(99,102,241,0.15))' : 'transparent',
              borderLeft: isActive ? '3px solid #3b82f6' : '3px solid transparent',
              fontWeight: isActive ? 600 : 400,
              fontSize: '14px',
              transition: 'all 0.2s ease',
            })}
          >
            <Icon size={18} />
            {label}
          </NavLink>
        ))}
      </nav>

      {/* Theme & Language Controls */}
      <div style={{ padding: '12px 12px 4px', borderTop: '1px solid rgba(255,255,255,0.06)' }}>
        {/* Theme Toggle */}
        <button
          onClick={toggleTheme}
          style={{
            width: '100%', display: 'flex', alignItems: 'center', gap: '12px',
            padding: '10px 14px', borderRadius: '10px', border: 'none', cursor: 'pointer',
            color: '#94a3b8', background: 'rgba(148,163,184,0.08)', fontSize: '13px', fontWeight: 500,
            transition: 'all 0.2s ease', marginBottom: '6px'
          }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(148,163,184,0.15)'}
          onMouseLeave={e => e.currentTarget.style.background = 'rgba(148,163,184,0.08)'}
        >
          {isDark ? <Sun size={16} /> : <Moon size={16} />}
          {isDark ? t('lightMode') : t('darkMode')}
        </button>

        {/* Language Toggle */}
        <button
          onClick={toggleLanguage}
          style={{
            width: '100%', display: 'flex', alignItems: 'center', gap: '12px',
            padding: '10px 14px', borderRadius: '10px', border: 'none', cursor: 'pointer',
            color: '#94a3b8', background: 'rgba(148,163,184,0.08)', fontSize: '13px', fontWeight: 500,
            transition: 'all 0.2s ease',
          }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(148,163,184,0.15)'}
          onMouseLeave={e => e.currentTarget.style.background = 'rgba(148,163,184,0.08)'}
        >
          <Globe size={16} />
          {lang === 'en' ? '🇺🇿 O\'zbekcha' : '🇬🇧 English'}
        </button>
      </div>

      {/* Logout */}
      <div style={{ padding: '8px 12px 16px' }}>
        <button
          onClick={handleLogout}
          style={{
            width: '100%', display: 'flex', alignItems: 'center', gap: '12px',
            padding: '10px 14px', borderRadius: '10px', border: 'none', cursor: 'pointer',
            color: '#f87171', background: 'rgba(239,68,68,0.08)', fontSize: '14px', fontWeight: 500,
            transition: 'all 0.2s ease',
          }}
          onMouseEnter={e => e.currentTarget.style.background = 'rgba(239,68,68,0.15)'}
          onMouseLeave={e => e.currentTarget.style.background = 'rgba(239,68,68,0.08)'}
        >
          <LogOut size={18} />
          {t('logout')}
        </button>
      </div>
    </aside>
  );
}
