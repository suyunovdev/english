import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import Layout from '../../components/Layout';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { BookOpen, Clock, CheckCircle, ArrowRight, Calendar } from 'lucide-react';

export default function StudentDashboard() {
  const { user } = useAuth();
  const { theme } = useTheme();
  const { t } = useLanguage();
  const [assignments, setAssignments] = useState([]);
  const [submissions, setSubmissions] = useState({});
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();

  useEffect(() => {
    api.get('/assignments').then(async r => {
      setAssignments(r.data);
      // Load submission status for each assignment
      const subMap = {};
      await Promise.all(r.data.map(async a => {
        try {
          const sub = await api.get(`/submissions/my/${a._id}`);
          subMap[a._id] = sub.data;
        } catch { /* not submitted */ }
      }));
      setSubmissions(subMap);
    }).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const formatDate = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric', year: 'numeric' });
  const isExpired = (d) => new Date(d) < new Date();

  const submitted = assignments.filter(a => submissions[a._id]);
  const pending = assignments.filter(a => !submissions[a._id] && !isExpired(a.deadline));
  const avgScore = submitted.length > 0 ? Math.round(submitted.reduce((s, a) => s + (submissions[a._id]?.score || 0), 0) / submitted.length) : 0;

  return (
    <Layout>
      <div style={{ marginBottom: '28px' }}>
        <h1 style={{ fontSize: '26px', fontWeight: 800, color: theme.textPrimary, marginBottom: 6 }}>{t('hello')}, {user?.name?.split(' ')[0]}! 📚</h1>
        <p style={{ color: theme.textSecondary, fontSize: '14px' }}>{t('trackProgress')}</p>
      </div>

      {/* Stats */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '16px', marginBottom: '28px' }}>
        {[
          { label: t('assignments'), value: assignments.length, color: '#3b82f6', bg: 'rgba(59,130,246,0.1)', icon: BookOpen },
          { label: t('submitted'), value: submitted.length, color: '#10b981', bg: 'rgba(16,185,129,0.1)', icon: CheckCircle },
          { label: t('avgScore'), value: `${avgScore}%`, color: '#f59e0b', bg: 'rgba(245,158,11,0.1)', icon: ArrowRight },
        ].map(({ label, value, color, bg, icon: Icon }) => (
          <div key={label} style={{ padding: '20px', borderRadius: '14px', background: theme.bgCard, border: `1px solid ${theme.borderPrimary}`, boxShadow: theme.shadowCard }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 }}>
              <p style={{ color: theme.textSecondary, fontSize: '13px', fontWeight: 500 }}>{label}</p>
              <div style={{ background: bg, padding: '6px', borderRadius: '8px', display: 'flex' }}><Icon size={18} color={color} /></div>
            </div>
            <p style={{ fontSize: '28px', fontWeight: 800, color: theme.textPrimary }}>{value}</p>
          </div>
        ))}
      </div>

      {/* Pending assignments */}
      <h2 style={{ fontSize: '16px', fontWeight: 700, color: theme.textPrimary, marginBottom: '14px' }}>
        {pending.length > 0 ? `📋 ${t('pending')} (${pending.length})` : t('allCaughtUp')}
      </h2>

      {loading ? (
        <div style={{ textAlign: 'center', padding: '48px', color: theme.textSecondary }}>{t('loading')}</div>
      ) : (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '16px' }}>
          {assignments.map(a => {
            const sub = submissions[a._id];
            const expired = isExpired(a.deadline);
            return (
              <div key={a._id} style={{
                background: theme.bgCard, borderRadius: '14px', padding: '20px',
                boxShadow: theme.shadowCard, border: `1px solid ${theme.borderPrimary}`,
              }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: 10 }}>
                  <h3 style={{ fontWeight: 700, color: theme.textPrimary, fontSize: '15px', flex: 1, paddingRight: 8 }}>{a.title}</h3>
                  {sub ? (
                    <span style={{ padding: '3px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: 700, background: 'rgba(22,163,74,0.1)', color: '#16a34a', whiteSpace: 'nowrap' }}>
                      {sub.score}%
                    </span>
                  ) : expired ? (
                    <span style={{ padding: '3px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: 700, background: 'rgba(239,68,68,0.1)', color: '#dc2626', whiteSpace: 'nowrap' }}>{t('expired')}</span>
                  ) : (
                    <span style={{ padding: '3px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: 700, background: 'rgba(217,119,6,0.1)', color: '#d97706', whiteSpace: 'nowrap' }}>{t('pending')}</span>
                  )}
                </div>
                <div style={{ display: 'flex', gap: 14, marginBottom: 14 }}>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: theme.textSecondary, fontSize: '12px' }}>
                    <BookOpen size={12} color="#3b82f6" /> {a.questions?.length || 0} {t('questions')?.toLowerCase()}
                  </span>
                  <span style={{ display: 'flex', alignItems: 'center', gap: 4, color: expired ? '#dc2626' : theme.textSecondary, fontSize: '12px' }}>
                    <Calendar size={12} color={expired ? '#dc2626' : '#10b981'} /> {formatDate(a.deadline)}
                  </span>
                </div>
                {sub ? (
                  <button onClick={() => navigate(`/student/results/${a._id}`)} style={{
                    width: '100%', padding: '9px', borderRadius: '8px', border: '1px solid rgba(22,163,74,0.3)',
                    background: 'rgba(22,163,74,0.1)', color: '#16a34a', cursor: 'pointer', fontWeight: 600, fontSize: '13px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6
                  }}>
                    <CheckCircle size={14} /> {t('viewResults')}
                  </button>
                ) : !expired ? (
                  <button onClick={() => navigate(`/student/solve/${a._id}`)} style={{
                    width: '100%', padding: '9px', borderRadius: '8px', border: 'none',
                    background: 'linear-gradient(135deg, #3b82f6, #6366f1)', color: 'white',
                    cursor: 'pointer', fontWeight: 600, fontSize: '13px',
                    display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6
                  }}>
                    {t('start')} <ArrowRight size={14} />
                  </button>
                ) : (
                  <div style={{ textAlign: 'center', color: theme.textSecondary, fontSize: '13px', padding: '9px' }}>{t('deadlinePassed')}</div>
                )}
              </div>
            );
          })}
        </div>
      )}
    </Layout>
  );
}
