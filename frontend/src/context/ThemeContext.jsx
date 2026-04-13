import { createContext, useContext, useState, useEffect } from 'react';

const ThemeContext = createContext(null);

const themes = {
  light: {
    // Backgrounds
    bgPrimary: '#f8fafc',
    bgSecondary: '#ffffff',
    bgTertiary: '#f1f5f9',
    bgCard: '#ffffff',
    bgCardHover: '#f8fafc',
    bgInput: '#ffffff',
    bgModal: 'rgba(0,0,0,0.5)',
    bgSidebar: 'linear-gradient(180deg, #1e293b 0%, #0f172a 100%)',
    bgLogin: 'linear-gradient(135deg, #0f172a 0%, #1e293b 50%, #0f172a 100%)',
    bgLoginCard: 'rgba(255,255,255,0.03)',

    // Text
    textPrimary: '#0f172a',
    textSecondary: '#64748b',
    textTertiary: '#94a3b8',
    textMuted: '#374151',

    // Borders
    borderPrimary: '#f1f5f9',
    borderSecondary: '#e2e8f0',
    borderInput: '#e2e8f0',

    // Shadows
    shadowCard: '0 4px 16px rgba(0,0,0,0.06)',
    shadowCardHover: '0 8px 24px rgba(0,0,0,0.1)',
    shadowHeavy: '0 25px 50px rgba(0,0,0,0.5)',

    // Scrollbar
    scrollTrack: '#f1f5f9',
    scrollThumb: '#cbd5e1',
    scrollThumbHover: '#94a3b8',

    // Table
    tableRowAlt: '#fafbff',
    tableHeader: '#f8fafc',
  },
  dark: {
    // Backgrounds
    bgPrimary: '#0f172a',
    bgSecondary: '#1e293b',
    bgTertiary: '#334155',
    bgCard: '#1e293b',
    bgCardHover: '#253348',
    bgInput: '#1e293b',
    bgModal: 'rgba(0,0,0,0.7)',
    bgSidebar: 'linear-gradient(180deg, #0c1222 0%, #070d1a 100%)',
    bgLogin: 'linear-gradient(135deg, #030712 0%, #111827 50%, #030712 100%)',
    bgLoginCard: 'rgba(255,255,255,0.04)',

    // Text
    textPrimary: '#f1f5f9',
    textSecondary: '#94a3b8',
    textTertiary: '#64748b',
    textMuted: '#cbd5e1',

    // Borders
    borderPrimary: '#1e293b',
    borderSecondary: '#334155',
    borderInput: '#475569',

    // Shadows
    shadowCard: '0 4px 16px rgba(0,0,0,0.3)',
    shadowCardHover: '0 8px 24px rgba(0,0,0,0.4)',
    shadowHeavy: '0 25px 50px rgba(0,0,0,0.7)',

    // Scrollbar
    scrollTrack: '#1e293b',
    scrollThumb: '#475569',
    scrollThumbHover: '#64748b',

    // Table
    tableRowAlt: '#162032',
    tableHeader: '#162032',
  }
};

export function ThemeProvider({ children }) {
  const [mode, setMode] = useState(() => {
    try { return localStorage.getItem('theme') || 'light'; } catch { return 'light'; }
  });

  const toggleTheme = () => {
    setMode(prev => {
      const next = prev === 'light' ? 'dark' : 'light';
      localStorage.setItem('theme', next);
      return next;
    });
  };

  const theme = themes[mode];

  useEffect(() => {
    document.body.style.backgroundColor = theme.bgPrimary;
    document.body.style.color = theme.textPrimary;
  }, [theme]);

  return (
    <ThemeContext.Provider value={{ mode, theme, toggleTheme, isDark: mode === 'dark' }}>
      {children}
    </ThemeContext.Provider>
  );
}

export const useTheme = () => useContext(ThemeContext);
