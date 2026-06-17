import React, { useState } from 'react';
import { NavLink } from 'react-router-dom';
import { 
  Lightbulb, LayoutDashboard, ListFilter, PlusCircle, BarChart3, 
  Sun, Moon, Sparkles, LogOut, Award, Flame, Bell, CheckSquare 
} from 'lucide-react';
import { api } from '../services/api';

export default function Sidebar({ 
  currentUser, onLogout, theme, onThemeToggle, notifications, onNotificationsClear 
}) {
  const [showNotifDropdown, setShowNotifDropdown] = useState(false);

  const handleClearAllNotifs = async () => {
    try {
      await api.markAllNotificationsRead(currentUser.userId);
      onNotificationsClear();
      setShowNotifDropdown(false);
    } catch (err) {
      console.error("Failed to clear notifications", err);
    }
  };

  const badgeList = currentUser?.badges ? currentUser.badges.split(',').filter(b => b) : [];

  return (
    <aside className="sidebar" style={{ width: '280px' }}>
      <div className="sidebar-brand">
        <Sparkles size={24} />
        <span>Idea Evolution</span>
      </div>

      {/* User Gamification & Stats Card */}
      <div style={{ 
        padding: '16px', 
        backgroundColor: 'hsl(var(--secondary))', 
        borderRadius: 'var(--radius)', 
        marginBottom: '24px',
        border: '1px solid hsl(var(--border))'
      }}>
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '8px' }}>
          <span style={{ fontWeight: 700, fontSize: '15px' }}>@{currentUser?.username}</span>
          <span style={{ 
            fontSize: '9px', 
            fontWeight: 800, 
            backgroundColor: currentUser?.role === 'ADMIN' ? 'rgba(139, 92, 246, 0.2)' : 'rgba(59, 130, 246, 0.2)', 
            color: currentUser?.role === 'ADMIN' ? 'hsl(var(--primary))' : '#3b82f6',
            padding: '2px 6px',
            borderRadius: '4px',
            textTransform: 'uppercase'
          }}>
            {currentUser?.role}
          </span>
        </div>

        {/* Gamification Stats */}
        <div style={{ display: 'flex', gap: '16px', marginTop: '12px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', fontWeight: 600 }}>
            <Award size={16} style={{ color: 'hsl(var(--primary))' }} />
            <span>{currentUser?.points || 0} pts</span>
          </div>
          {currentUser?.streakCount > 0 && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '13px', fontWeight: 600, color: '#f59e0b' }}>
              <Flame size={16} fill="#f59e0b" stroke="none" />
              <span>{currentUser.streakCount} day streak</span>
            </div>
          )}
        </div>

        {/* Badges preview */}
        {badgeList.length > 0 && (
          <div style={{ display: 'flex', flexWrap: 'wrap', gap: '4px', marginTop: '12px', borderTop: '1px solid hsl(var(--border))', paddingTop: '10px' }}>
            {badgeList.map((badge, idx) => (
              <span key={idx} style={{ 
                fontSize: '9px', 
                fontWeight: 600, 
                backgroundColor: 'hsl(var(--card))', 
                color: 'hsl(var(--foreground))',
                padding: '2px 6px',
                borderRadius: '4px',
                border: '1px solid hsl(var(--border))'
              }}>
                🎖️ {badge.trim()}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Navigation Links */}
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

      {/* Footer controls: Notifications, theme toggle & logout */}
      <div className="sidebar-footer">
        
        {/* Notifications button */}
        <div style={{ position: 'relative' }}>
          <button 
            onClick={() => setShowNotifDropdown(!showNotifDropdown)}
            className="btn btn-secondary"
            style={{ 
              width: '100%', 
              padding: '10px', 
              display: 'flex', 
              gap: '8px', 
              justifyContent: 'center',
              position: 'relative'
            }}
          >
            <Bell size={16} />
            <span>Alerts</span>
            {notifications?.length > 0 && (
              <span style={{ 
                position: 'absolute', 
                top: '-6px', 
                right: '10px', 
                backgroundColor: 'hsl(var(--destructive))', 
                color: 'white', 
                fontSize: '10px', 
                fontWeight: 800,
                padding: '2px 6px',
                borderRadius: '50%'
              }}>
                {notifications.length}
              </span>
            )}
          </button>

          {/* Notifications Dropdown */}
          {showNotifDropdown && (
            <div className="glass-card" style={{ 
              position: 'absolute', 
              bottom: '48px', 
              left: 0, 
              width: '280px', 
              maxHeight: '320px', 
              overflowY: 'auto',
              zIndex: 100, 
              padding: '16px',
              boxShadow: '0 -10px 30px rgba(0,0,0,0.2)'
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '12px', borderBottom: '1px solid hsl(var(--border))', paddingBottom: '8px' }}>
                <span style={{ fontWeight: 700, fontSize: '13px' }}>Unread Alerts ({notifications?.length || 0})</span>
                {notifications?.length > 0 && (
                  <button onClick={handleClearAllNotifs} style={{ background: 'none', border: 'none', color: 'hsl(var(--primary))', fontSize: '11px', cursor: 'pointer', fontWeight: 600 }}>
                    Clear All
                  </button>
                )}
              </div>
              {notifications?.length === 0 ? (
                <div style={{ padding: '16px 0', textAlign: 'center', color: 'hsl(var(--muted-foreground))', fontSize: '12px' }}>
                  No new notifications.
                </div>
              ) : (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                  {notifications.map((notif) => (
                    <div key={notif.id} style={{ 
                      fontSize: '11px', 
                      lineHeight: '1.4', 
                      padding: '8px', 
                      backgroundColor: 'hsl(var(--secondary))', 
                      borderRadius: '4px',
                      border: '1px solid hsl(var(--border))'
                    }}>
                      {notif.message}
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>

        <button 
          onClick={onThemeToggle} 
          className="btn btn-secondary" 
          style={{ width: '100%', padding: '10px', display: 'flex', gap: '8px', justifyContent: 'center' }}
        >
          {theme === 'dark' ? <Sun size={16} /> : <Moon size={16} />}
          <span>{theme === 'dark' ? 'Light Mode' : 'Dark Mode'}</span>
        </button>

        <button 
          onClick={onLogout} 
          className="btn btn-danger" 
          style={{ width: '100%', padding: '10px', display: 'flex', gap: '8px', justifyContent: 'center' }}
        >
          <LogOut size={16} />
          <span>Sign Out</span>
        </button>
      </div>
    </aside>
  );
}
