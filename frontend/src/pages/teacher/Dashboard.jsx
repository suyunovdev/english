import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import Layout from '../../components/Layout';
import api from '../../api/axios';
import { useAuth } from '../../context/AuthContext';
import { useTheme } from '../../context/ThemeContext';
import { useLanguage } from '../../context/LanguageContext';
import { Bar } from 'react-chartjs-2';
import { Chart as ChartJS, CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend } from 'chart.js';
import { Users, BookOpen, TrendingUp, Clock, Award, ArrowRight } from 'lucide-react';

ChartJS.register(CategoryScale, LinearScale, BarElement, Title, Tooltip, Legend);

const card = (color, bgCard, borderPrimary) => ({
  padding: '24px', borderRadius: '16px', background: bgCard, border: `1px solid ${borderPrimary}`,
  boxShadow: '0 4px 16px rgba(0,0,0,0.06)',
});

export default function TeacherDashboard() {
  const { user } = useAuth();
  const { theme, isDark } = useTheme();
  const { t } = useLanguage();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    api.get('/stats').then(r => setStats(r.data)).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const chartData = {
    labels: stats?.performanceData?.map(p => p.title.substring(0, 20)) || [],
    datasets: [{
      label: t('avgScore'),
      data: stats?.performanceData?.map(p => p.avgScore) || [],
      backgroundColor: 'rgba(59,130,246,0.7)',
      borderColor: '#3b82f6',
      borderWidth: 2,
      borderRadius: 8,
    }]
  };

  const chartOptions = {
    responsive: true,
    plugins: {
      legend: { display: false },
      title: { display: false },
    },
    scales: {
      y: { beginAtZero: true, max: 100, grid: { color: theme.borderPrimary }, ticks: { color: theme.textSecondary } },
      x: { grid: { display: false }, ticks: { color: theme.textSecondary, font: { size: 11 } } }
    }
  };

  if (loading) return (
    <Layout>
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '60vh' }}>
        <div style={{ textAlign: 'center' }}>
          <div style={{ width: 40, height: 40, borderRadius: '50%', border: '3px solid #3b82f6', borderTopColor: 'transparent', animation: 'spin 1s linear infinite', margin: '0 auto 12px' }} />
          <p style={{ color: theme.textSecondary }}>{t('loadingDashboard')}</p>
        </div>
      </div>
    </Layout>
  );

  return (
    <Layout>
      <style>{`@keyframes spin { to { transform: rotate(360deg); } }`}</style>
      {/* Header */}
      <div style={{ marginBottom: '32px' }}>
        <h1 style={{ fontSize: '28px', fontWeight: 800, color: theme.textPrimary, marginBottom: '6px' }}>
          {t('goodMorning')}, {user?.name?.split(' ')[0]}! 👋
        </h1>
        <p style={{ color: theme.textSecondary, fontSize: '15px' }}>{t('classToday')}</p>
      </div>

      {/* Stats Cards */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '32px' }}>
        {[
          { label: t('totalStudents'), value: stats?.totalStudents ?? 0, icon: Users, color: '#3b82f6' },
          { label: t('assignments'), value: stats?.totalAssignments ?? 0, icon: BookOpen, color: '#10b981' },
          { label: t('avgClassScore'), value: `${stats?.avgScore ?? 0}%`, icon: TrendingUp, color: '#f59e0b' },
          { label: t('totalSubmissions'), value: stats?.totalSubmissions ?? 0, icon: Award, color: '#8b5cf6' },
        ].map(({ label, value, icon: Icon, color }) => (
          <div key={label} style={card(color, theme.bgCard, theme.borderPrimary)}>
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '12px' }}>
              <p style={{ color: theme.textSecondary, fontSize: '13px', fontWeight: 500 }}>{label}</p>
              <div style={{ width: 36, height: 36, borderRadius: 10, background: `${color}${isDark ? '30' : '20'}`, display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
                <Icon size={18} color={color} />
              </div>
            </div>
            <p style={{ fontSize: '32px', fontWeight: 800, color: theme.textPrimary }}>{value}</p>
          </div>
        ))}
      </div>

      {/* Chart + Recent Activity */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 380px', gap: '20px' }}>
        {/* Chart */}
        <div style={{ background: theme.bgCard, borderRadius: '16px', padding: '24px', boxShadow: theme.shadowCard, border: `1px solid ${theme.borderPrimary}` }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
            <h2 style={{ fontSize: '16px', fontWeight: 700, color: theme.textPrimary }}>{t('classPerformance')}</h2>
          </div>
          {stats?.performanceData?.length > 0 ? (
            <Bar data={chartData} options={chartOptions} />
          ) : (
            <div style={{ height: 200, display: 'flex', alignItems: 'center', justifyContent: 'center', color: theme.textTertiary, flexDirection: 'column', gap: 8 }}>
              <TrendingUp size={32} color={theme.borderSecondary} />
              <p>{t('noGradedSubmissions')}</p>
            </div>
          )}
        </div>

        {/* Recent Submissions */}
        <div style={{ background: theme.bgCard, borderRadius: '16px', padding: '24px', boxShadow: theme.shadowCard, border: `1px solid ${theme.borderPrimary}` }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '20px' }}>
            <h2 style={{ fontSize: '16px', fontWeight: 700, color: theme.textPrimary }}>{t('recentSubmissions')}</h2>
            <Link to="/teacher/assignments" style={{ color: '#3b82f6', fontSize: '13px', textDecoration: 'none', display: 'flex', alignItems: 'center', gap: 4, fontWeight: 500 }}>
              {t('viewAll')} <ArrowRight size={12} />
            </Link>
          </div>
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            {stats?.recentSubmissions?.length > 0 ? stats.recentSubmissions.map(sub => (
              <div key={sub.id} style={{
                display: 'flex', alignItems: 'center', gap: '12px',
                padding: '10px 12px', borderRadius: '10px', background: theme.bgTertiary
              }}>
                <div style={{
                  width: 36, height: 36, borderRadius: '50%', flexShrink: 0,
                  background: 'linear-gradient(135deg, #3b82f6, #6366f1)',
                  display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white', fontWeight: 600, fontSize: 13
                }}>
                  {sub.student?.charAt(0)}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <p style={{ fontWeight: 600, fontSize: '13px', color: theme.textPrimary, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{sub.student}</p>
                  <p style={{ color: theme.textSecondary, fontSize: '11px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{sub.assignment}</p>
                </div>
                <div style={{
                  padding: '3px 10px', borderRadius: '20px', fontSize: '12px', fontWeight: 700,
                  background: sub.score >= 70 ? (isDark ? 'rgba(22,163,74,0.2)' : '#f0fdf4') : sub.score >= 50 ? (isDark ? 'rgba(217,119,6,0.2)' : '#fffbeb') : (isDark ? 'rgba(220,38,38,0.2)' : '#fef2f2'),
                  color: sub.score >= 70 ? '#16a34a' : sub.score >= 50 ? '#d97706' : '#dc2626',
                }}>
                  {sub.score}%
                </div>
              </div>
            )) : (
              <div style={{ textAlign: 'center', padding: '24px', color: theme.textTertiary }}>
                <Clock size={28} color={theme.borderSecondary} style={{ margin: '0 auto 8px' }} />
                <p style={{ fontSize: '13px' }}>{t('noSubmissionsYet')}</p>
              </div>
            )}
          </div>
        </div>
      </div>
    </Layout>
  );
}
