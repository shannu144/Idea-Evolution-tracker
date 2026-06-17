import React, { useState } from 'react';
import { api } from '../services/api';
import { Sparkles, Mail, Lock, User, LogIn, UserPlus } from 'lucide-react';

export default function Login({ onAuthSuccess }) {
  const [isRegister, setIsRegister] = useState(false);
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!username.trim() || !password.trim() || (isRegister && !email.trim())) {
      setError("Please fill in all fields.");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      let data;
      if (isRegister) {
        data = await api.register({ username, email, password });
      } else {
        data = await api.login({ username, password });
      }

      // Store token locally
      localStorage.setItem('token', data.token);
      
      // Notify App root
      onAuthSuccess(data);
    } catch (err) {
      console.error("Authentication error", err);
      setError(err.response?.data?.message || err.response?.data?.error || "Auth failed. Please check credentials.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ 
      display: 'flex', 
      justifyContent: 'center', 
      alignItems: 'center', 
      minHeight: '100vh', 
      background: 'radial-gradient(circle at center, #1e1b4b 0%, #030712 100%)',
      padding: '24px'
    }}>
      <div className="glass-card animated-fade" style={{ 
        width: '100%', 
        maxWidth: '440px', 
        padding: '40px', 
        boxShadow: '0 0 50px rgba(139, 92, 246, 0.2)',
        border: '1px solid rgba(139, 92, 246, 0.2)',
        backgroundColor: 'rgba(3, 7, 18, 0.8)'
      }}>
        {/* Brand */}
        <div style={{ textAlign: 'center', marginBottom: '36px' }}>
          <div style={{ 
            display: 'inline-flex', 
            alignItems: 'center', 
            justifyContent: 'center',
            backgroundColor: 'rgba(139, 92, 246, 0.15)', 
            color: 'hsl(var(--primary))', 
            padding: '16px',
            borderRadius: '50%',
            marginBottom: '16px'
          }}>
            <Sparkles size={36} />
          </div>
          <h1 style={{ fontSize: '28px', fontWeight: 800, letterSpacing: '-0.02em', background: 'linear-gradient(135deg, #a78bfa, #ec4899)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
            Idea Evolution Tracker
          </h1>
          <p style={{ color: 'hsl(var(--muted-foreground))', fontSize: '13px', marginTop: '6px' }}>
            {isRegister ? 'Register your account to begin evolving ideas' : 'Sign in to access your dashboard and concepts'}
          </p>
        </div>

        {error && (
          <div style={{ 
            padding: '12px', 
            backgroundColor: 'rgba(239, 68, 68, 0.15)', 
            color: '#ef4444', 
            borderRadius: 'var(--radius)', 
            fontSize: '13px', 
            fontWeight: 600, 
            marginBottom: '20px',
            textAlign: 'center'
          }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          {/* Username */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Username</label>
            <div style={{ position: 'relative' }}>
              <input
                type="text"
                className="form-control"
                placeholder="e.g. dev_alice"
                value={username}
                onChange={e => setUsername(e.target.value)}
                style={{ width: '100%', paddingLeft: '40px' }}
                required
              />
              <User size={16} style={{ position: 'absolute', left: '14px', top: '14px', color: 'hsl(var(--muted-foreground))' }} />
            </div>
          </div>

          {/* Email (only on signup) */}
          {isRegister && (
            <div className="form-group" style={{ marginBottom: 0 }}>
              <label className="form-label">Email Address</label>
              <div style={{ position: 'relative' }}>
                <input
                  type="email"
                  className="form-control"
                  placeholder="e.g. alice@evolution.com"
                  value={email}
                  onChange={e => setEmail(e.target.value)}
                  style={{ width: '100%', paddingLeft: '40px' }}
                  required
                />
                <Mail size={16} style={{ position: 'absolute', left: '14px', top: '14px', color: 'hsl(var(--muted-foreground))' }} />
              </div>
            </div>
          )}

          {/* Password */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Password</label>
            <div style={{ position: 'relative' }}>
              <input
                type="password"
                className="form-control"
                placeholder="••••••••"
                value={password}
                onChange={e => setPassword(e.target.value)}
                style={{ width: '100%', paddingLeft: '40px' }}
                required
              />
              <Lock size={16} style={{ position: 'absolute', left: '14px', top: '14px', color: 'hsl(var(--muted-foreground))' }} />
            </div>
          </div>

          <button 
            type="submit" 
            disabled={loading} 
            className="btn btn-primary" 
            style={{ width: '100%', marginTop: '12px', padding: '14px' }}
          >
            {loading ? (
              <span>Authenticating...</span>
            ) : (
              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
                {isRegister ? <UserPlus size={16} /> : <LogIn size={16} />}
                {isRegister ? 'Create Account' : 'Sign In'}
              </span>
            )}
          </button>
        </form>

        <div style={{ textAlign: 'center', marginTop: '24px', fontSize: '13px' }}>
          <span style={{ color: 'hsl(var(--muted-foreground))' }}>
            {isRegister ? 'Already have an account? ' : "Don't have an account? "}
          </span>
          <button 
            onClick={() => { setIsRegister(!isRegister); setError(null); }}
            style={{ 
              background: 'none', 
              border: 'none', 
              color: 'hsl(var(--primary))', 
              fontWeight: 600, 
              cursor: 'pointer',
              textDecoration: 'underline',
              padding: 0
            }}
          >
            {isRegister ? 'Sign In' : 'Create Account'}
          </button>
        </div>
      </div>
    </div>
  );
}
