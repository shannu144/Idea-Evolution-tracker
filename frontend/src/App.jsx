import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { api } from './services/api';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import IdeaList from './pages/IdeaList';
import IdeaDetails from './pages/IdeaDetails';
import CreateEditIdea from './pages/CreateEditIdea';
import Analytics from './pages/Analytics';
import Login from './pages/Login';

function App() {
  const [currentUser, setCurrentUser] = useState(null);
  const [notifications, setNotifications] = useState([]);
  const [theme, setTheme] = useState('dark');
  const [loading, setLoading] = useState(true);

  // Check login session on mount
  useEffect(() => {
    async function checkSession() {
      const token = localStorage.getItem('token');
      if (token) {
        try {
          const profile = await api.getMe();
          setCurrentUser(profile);
          fetchNotifications(profile.userId);
        } catch (err) {
          console.error("Token invalid or expired. Routing to login.");
          localStorage.removeItem('token');
        }
      }
      setLoading(false);
    }
    checkSession();
  }, []);

  // Sync theme with document class
  useEffect(() => {
    const root = document.documentElement;
    if (theme === 'dark') {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }
  }, [theme]);

  const fetchNotifications = async (userId) => {
    try {
      const unread = await api.getUnreadNotifications(userId);
      setNotifications(unread);
    } catch (err) {
      console.error("Failed to sync notifications", err);
    }
  };

  const handleAuthSuccess = (authResponse) => {
    setCurrentUser({
      userId: authResponse.userId,
      username: authResponse.username,
      email: authResponse.email,
      role: authResponse.role,
      points: authResponse.points,
      streakCount: authResponse.streakCount,
      badges: authResponse.badges,
    });
    fetchNotifications(authResponse.userId);
  };

  const handleLogout = async () => {
    try {
      await api.logout();
    } catch (err) {
      console.error("Logout error", err);
    } finally {
      setCurrentUser(null);
      setNotifications([]);
      localStorage.removeItem('token');
    }
  };

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  if (loading) {
    return (
      <div style={{ 
        display: 'flex', 
        justifyContent: 'center', 
        alignItems: 'center', 
        minHeight: '100vh', 
        backgroundColor: '#030712', 
        color: '#fff' 
      }}>
        <div style={{ fontSize: '18px', fontWeight: 600 }}>Syncing security session...</div>
      </div>
    );
  }

  if (!currentUser) {
    return <Login onAuthSuccess={handleAuthSuccess} />;
  }

  return (
    <BrowserRouter>
      <div className="app-container">
        <Sidebar 
          currentUser={currentUser} 
          onLogout={handleLogout} 
          theme={theme} 
          onThemeToggle={toggleTheme} 
          notifications={notifications}
          onNotificationsClear={() => setNotifications([])}
        />
        
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard currentUser={currentUser} />} />
            <Route path="/ideas" element={<IdeaList currentUser={currentUser} />} />
            <Route path="/ideas/new" element={<CreateEditIdea currentUser={currentUser} />} />
            <Route path="/ideas/:id/edit" element={<CreateEditIdea currentUser={currentUser} />} />
            <Route path="/ideas/:id" element={<IdeaDetails currentUser={currentUser} />} />
            <Route path="/analytics" element={<Analytics />} />
            <Route path="*" element={<Navigate to="/" />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
