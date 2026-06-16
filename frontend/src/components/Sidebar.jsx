import React from 'react';
import { NavLink } from 'react-router-dom';
import { Lightbulb, LayoutDashboard, ListFilter, PlusCircle, BarChart3, Sun, Moon, Sparkles } from 'lucide-react';

export default function Sidebar({ users, currentUser, onUserChange, theme, onThemeToggle }) {
  return (
    <aside className="sidebar">
      <div className="sidebar-brand">
        <Sparkles size={24} />
        <span>Idea Evolution</span>
      </div>

      <nav className="sidebar-nav">
        <NavLink to="/" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <LayoutDashboard size={18} />
          <span>Dashboard</span>
        </NavLink>
        <NavLink to="/ideas" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`} end>
          <ListFilter size={18} />
          <span>Ideas List</span>
        </NavLink>
        <NavLink to="/ideas/new" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <PlusCircle size={18} />
          <span>New Idea</span>
        </NavLink>
        <NavLink to="/analytics" className={({ isActive }) => `nav-item ${isActive ? 'active' : ''}`}>
          <BarChart3 size={18} />
          <span>Analytics & Stats</span>
        </NavLink>
      </nav>

      <div className="sidebar-footer">
        <div className="form-group" style={{ marginBottom: 0 }}>
          <label className="form-label" style={{ fontSize: '11px' }}>Switch Active User</label>
          <select 
            className="user-selector" 
            value={currentUser?.id || ''} 
            onChange={(e) => {
              const selected = users.find(u => u.id === parseInt(e.target.value));
              if (selected) onUserChange(selected);
            }}
          >
            {users.map(u => (
              <option key={u.id} value={u.id}>
                {u.username} ({u.email.split('@')[0]})
              </option>
            ))}
          </select>
        </div>

        <button 
          onClick={onThemeToggle} 
          className="btn btn-secondary" 
          style={{ width: '100%', padding: '10px', display: 'flex', gap: '8px', justifyContent: 'center' }}
        >
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
        </button>
      </div>
    </aside>
  );
}
