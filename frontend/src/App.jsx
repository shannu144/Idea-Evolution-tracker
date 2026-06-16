import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { api } from './services/api';
import Sidebar from './components/Sidebar';
import Dashboard from './pages/Dashboard';
import IdeaList from './pages/IdeaList';
import IdeaDetails from './pages/IdeaDetails';
import CreateEditIdea from './pages/CreateEditIdea';
import Analytics from './pages/Analytics';

function App() {
  const [users, setUsers] = useState([]);
  const [currentUser, setCurrentUser] = useState(null);
  const [theme, setTheme] = useState('dark');

  // Load sample users from backend on startup
  useEffect(() => {
    async function loadUsers() {
      try {
        const uList = await api.getUsers();
        setUsers(uList);
        if (uList.length > 0) {
          setCurrentUser(uList[0]); // Default to first user
        }
      } catch (err) {
        console.error("Failed to load initial users. Starting backend server check.", err);
      }
    }
    loadUsers();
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

  const toggleTheme = () => {
    setTheme(prev => (prev === 'dark' ? 'light' : 'dark'));
  };

  return (
    <BrowserRouter>
      <div className="app-container">
        <Sidebar 
          users={users} 
          currentUser={currentUser} 
          onUserChange={setCurrentUser} 
          theme={theme} 
          onThemeToggle={toggleTheme} 
        />
        
        <main className="main-content">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/ideas" element={<IdeaList />} />
            <Route path="/ideas/new" element={<CreateEditIdea currentUser={currentUser} />} />
            <Route path="/ideas/:id" element={<IdeaDetails currentUser={currentUser} />} />
            <Route path="/analytics" element={<Analytics />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

export default App;
