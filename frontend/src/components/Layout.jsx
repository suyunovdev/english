import Sidebar from './Sidebar';
import { Toaster } from 'react-hot-toast';
import { useTheme } from '../context/ThemeContext';

export default function Layout({ children }) {
  const { theme } = useTheme();

  return (
    <div style={{ display: 'flex', minHeight: '100vh', background: theme.bgPrimary, transition: 'background 0.3s ease' }}>
      <Toaster position="top-right" toastOptions={{ duration: 3000 }} />
      <Sidebar />
      <main style={{ marginLeft: '260px', flex: 1, padding: '32px', minHeight: '100vh', transition: 'background 0.3s ease' }}>
        {children}
      </main>
    </div>
  );
}
