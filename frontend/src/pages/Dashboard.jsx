import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { 
  ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, Legend 
} from 'recharts';
import { 
  Lightbulb, ShieldAlert, Award, TrendingUp, FlaskConical, PlayCircle, 
  CheckCircle2, AlertTriangle, ArrowRight, Plus, Users, Trash2, RotateCcw, Clock 
} from 'lucide-react';

export default function Dashboard({ currentUser }) {
  const [stats, setStats] = useState(null);
  const [improved, setImproved] = useState([]);
  const [usersList, setUsersList] = useState([]);
  const [activities, setActivities] = useState([]);
  const [recycleBin, setRecycleBin] = useState([]);
  const [loading, setLoading] = useState(true);

  // Quick Add Modal state
  const [showModal, setShowModal] = useState(false);
  const [quickTitle, setQuickTitle] = useState('');
  const [quickSummary, setQuickSummary] = useState('');
  const [quickTags, setQuickTags] = useState('');
  const [quickDesc, setQuickDesc] = useState('');
  const [quickConf, setQuickConf] = useState(50);
  const [quickCategory, setQuickCategory] = useState('SaaS');
  const [quickSubmitting, setQuickSubmitting] = useState(false);

  const loadDashboardData = async () => {
    try {
      const [statsData, improvedData, usersData, activitiesData] = await Promise.all([
        api.getDashboardStats(),
        api.getMostImproved(),
        api.getUsers(),
        api.getGlobalActivities()
      ]);
      setStats(statsData);
      setImproved(improvedData);
      // Sort users by points descending for leaderboard
      setUsersList(usersData.sort((a, b) => b.points - a.points));
      setActivities(activitiesData.slice(0, 8)); // Top 8 logs

      if (currentUser?.role === 'ADMIN') {
        const binData = await api.getRecycleBin({ size: 10 });
        setRecycleBin(binData.content);
      }
    } catch (err) {
      console.error("Error loading dashboard metrics", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadDashboardData();
  }, [currentUser]);

  const handleQuickAdd = async (e) => {
    e.preventDefault();
    if (!quickTitle.trim() || !quickSummary.trim() || !quickDesc.trim()) return;
    setQuickSubmitting(true);
    try {
      await api.createIdea({
        title: quickTitle,
        summary: quickSummary,
        tags: quickTags,
        description: quickDesc,
        confidenceScore: quickConf,
        category: quickCategory,
        userId: currentUser.userId
      });
      // Clear and close
      setQuickTitle('');
      setQuickSummary('');
      setQuickTags('');
      setQuickDesc('');
      setQuickConf(50);
      setShowModal(false);
      
      // Reload dashboard
      await loadDashboardData();
    } catch (err) {
      console.error("Failed to quick-add idea", err);
    } finally {
      setQuickSubmitting(false);
    }
  };

  const handleRestoreIdea = async (id) => {
    try {
      await api.restoreFromRecycleBin(id);
      await loadDashboardData();
    } catch (err) {
      console.error("Failed to restore idea", err);
    }
  };

  const handlePurgeIdea = async (id) => {
    if (window.confirm("Permanently purge this idea? This cannot be undone.")) {
      try {
        await api.purgeIdea(id);
        await loadDashboardData();
      } catch (err) {
        console.error("Failed to purge idea", err);
      }
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <div style={{ fontSize: '18px', fontWeight: 600, color: 'hsl(var(--muted-foreground))' }}>Assembling analytics boards...</div>
      </div>
    );
  }

  // Charts mapping
  const statusChartData = stats ? Object.entries(stats.statusDistribution).map(([name, value]) => ({
    name, value
  })) : [];

  const tagChartData = stats ? Object.entries(stats.tagDistribution)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 6) : [];

  const experimentChartData = stats ? [
    { name: 'Success', value: stats.successExperiments, color: '#10b981' },
    { name: 'Failure', value: stats.failureExperiments, color: '#ef4444' },
    { name: 'In Progress', value: stats.progressExperiments, color: '#f59e0b' }
  ].filter(item => item.value > 0) : [];

  return (
    <div className="animated-fade">
      {/* Header Panel */}
      <div className="header-actions">
        <div>
          <h1 style={{ fontSize: '32px', marginBottom: '8px' }}>Executive Workspace</h1>
          <p style={{ color: 'hsl(var(--muted-foreground))' }}>Welcome back, @{currentUser?.username}. Track evolutionary changes and test hypotheses.</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={() => setShowModal(true)} className="btn btn-primary" style={{ display: 'flex', gap: '8px' }}>
            <Plus size={16} />
            <span>Quick-Add Concept</span>
          </button>
        </div>
      </div>

      {/* Quick Add Modal */}
      {showModal && (
        <div style={{ 
          position: 'fixed', 
          top: 0, 
          left: 0, 
          width: '100%', 
          height: '100%', 
          backgroundColor: 'rgba(3,7,18,0.6)', 
          backdropFilter: 'blur(4px)',
          display: 'flex', 
          justifyContent: 'center', 
          alignItems: 'center', 
          zIndex: 1000 
        }}>
          <div className="glass-card animated-fade" style={{ width: '100%', maxWidth: '600px', backgroundColor: 'hsl(var(--card))', padding: '32px' }}>
            <h2 style={{ fontSize: '20px', marginBottom: '20px' }}>Inception Memo (Quick Add)</h2>
            <form onSubmit={handleQuickAdd}>
              <div className="form-group">
                <label className="form-label">Idea Title *</label>
                <input type="text" className="form-control" placeholder="e.g. AI Autonomous Waste Sorter" value={quickTitle} onChange={e => setQuickTitle(e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Summary *</label>
                <input type="text" className="form-control" placeholder="A brief sentence of the concept." value={quickSummary} onChange={e => setQuickSummary(e.target.value)} required />
              </div>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                <div className="form-group">
                  <label className="form-label">Category</label>
                  <select className="form-control" value={quickCategory} onChange={e => setQuickCategory(e.target.value)}>
                    <option value="SaaS">SaaS</option>
                    <option value="Hardware">Hardware</option>
                    <option value="Mobile">Mobile App</option>
                    <option value="Fintech">Fintech</option>
                    <option value="GreenTech">GreenTech</option>
                  </select>
                </div>
                <div className="form-group">
                  <label className="form-label">Tags (comma-separated)</label>
                  <input type="text" className="form-control" placeholder="e.g. AI, Green" value={quickTags} onChange={e => setQuickTags(e.target.value)} />
                </div>
              </div>
              <div className="form-group">
                <label className="form-label">First Version Description *</label>
                <textarea className="form-control" placeholder="Describe the core features..." value={quickDesc} onChange={e => setQuickDesc(e.target.value)} required />
              </div>
              <div className="form-group">
                <label className="form-label">Confidence Score: {quickConf}%</label>
                <input type="range" className="form-control" min="0" max="100" value={quickConf} onChange={e => setQuickConf(parseInt(e.target.value))} style={{ padding: 0, height: '6px' }} />
              </div>
              <div style={{ display: 'flex', gap: '12px', marginTop: '24px' }}>
                <button type="submit" disabled={quickSubmitting} className="btn btn-primary">
                  {quickSubmitting ? 'Creating...' : 'Save Draft'}
                </button>
                <button type="button" onClick={() => setShowModal(false)} className="btn btn-secondary">Cancel</button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Metrics Row */}
      <div className="dashboard-grid">
        <div className="glass-card stat-widget">
          <div>
            <p style={{ fontSize: '13px', color: 'hsl(var(--muted-foreground))', fontWeight: 500 }}>Global Ideas</p>
            <h3 style={{ fontSize: '32px', marginTop: '4px' }}>{stats?.totalIdeas}</h3>
          </div>
          <div className="stat-icon" style={{ backgroundColor: 'rgba(139, 92, 246, 0.15)', color: 'hsl(var(--primary))' }}>
            <Lightbulb size={20} />
          </div>
        </div>

        <div className="glass-card stat-widget">
          <div>
            <p style={{ fontSize: '13px', color: 'hsl(var(--muted-foreground))', fontWeight: 500 }}>Confidence Index</p>
            <h3 style={{ fontSize: '32px', marginTop: '4px' }}>{stats?.averageConfidence}%</h3>
          </div>
          <div className="stat-icon" style={{ backgroundColor: 'rgba(59, 130, 246, 0.15)', color: '#3b82f6' }}>
            <TrendingUp size={20} />
          </div>
        </div>

        <div className="glass-card stat-widget">
          <div>
            <p style={{ fontSize: '13px', color: 'hsl(var(--muted-foreground))', fontWeight: 500 }}>Experiments</p>
            <h3 style={{ fontSize: '32px', marginTop: '4px' }}>{stats?.totalExperiments}</h3>
          </div>
          <div className="stat-icon" style={{ backgroundColor: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b' }}>
            <FlaskConical size={20} />
          </div>
        </div>

        <div className="glass-card stat-widget">
          <div>
            <p style={{ fontSize: '13px', color: 'hsl(var(--muted-foreground))', fontWeight: 500 }}>Success Ratio</p>
            <h3 style={{ fontSize: '32px', marginTop: '4px' }}>{stats?.experimentSuccessRate}%</h3>
          </div>
          <div className="stat-icon" style={{ backgroundColor: 'rgba(16, 185, 129, 0.15)', color: '#10b981' }}>
            <Award size={20} />
          </div>
        </div>
      </div>

      {/* Main split dashboard panels */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '24px', marginBottom: '32px', alignItems: 'start' }}>
        
        {/* Left Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Most Improved Leaderboard */}
          <div className="glass-card">
            <h2 style={{ fontSize: '18px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <TrendingUp size={18} style={{ color: 'hsl(var(--primary))' }} />
              Most Improved Concept Evolutions
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {improved.map((idea) => (
                <div key={idea.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px', border: '1px solid hsl(var(--border))', borderRadius: 'var(--radius)' }}>
                  <div>
                    <h4 style={{ fontSize: '14px', fontWeight: 600 }}>{idea.title}</h4>
                    <p style={{ fontSize: '11px', color: 'hsl(var(--muted-foreground))' }}>
                      Stage: {idea.maturityStage} • Confidence: {idea.currentConfidenceScore}%
                    </p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ fontSize: '12px', fontWeight: 700, color: '#10b981', backgroundColor: 'rgba(16, 185, 129, 0.1)', padding: '4px 10px', borderRadius: '20px' }}>
                      +{idea.confidenceGrowth}%
                    </span>
                    <Link to={`/ideas/${idea.id}`} className="btn btn-secondary" style={{ padding: '6px' }}>
                      <ArrowRight size={14} />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Gamification Points Leaderboard */}
          <div className="glass-card">
            <h2 style={{ fontSize: '18px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Users size={18} style={{ color: '#3b82f6' }} />
              Contributor Points Rankings
            </h2>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
              {usersList.map((user, idx) => (
                <div key={user.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px', backgroundColor: user.username === currentUser.username ? 'rgba(139, 92, 246, 0.05)' : 'transparent', border: user.username === currentUser.username ? '1px solid hsl(var(--primary))' : '1px solid hsl(var(--border))', borderRadius: 'var(--radius)' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                    <span style={{ fontSize: '14px', fontWeight: 800, color: idx === 0 ? '#f59e0b' : 'hsl(var(--muted-foreground))', width: '20px' }}>
                      #{idx + 1}
                    </span>
                    <div>
                      <span style={{ fontSize: '13px', fontWeight: 700 }}>@{user.username}</span>
                      <div style={{ display: 'flex', gap: '4px', marginTop: '2px' }}>
                        {user.badges && user.badges.split(',').slice(0, 2).map((badge, bIdx) => (
                          <span key={bIdx} style={{ fontSize: '8px', padding: '1px 4px', backgroundColor: 'hsl(var(--secondary))', borderRadius: '3px', border: '1px solid hsl(var(--border))' }}>
                            🎖️ {badge.trim()}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>
                  <span style={{ fontSize: '13px', fontWeight: 700, color: 'hsl(var(--primary))' }}>{user.points} pts</span>
                </div>
              ))}
            </div>
          </div>

          {/* Admin Recycle Bin */}
          {currentUser?.role === 'ADMIN' && recycleBin.length > 0 && (
            <div className="glass-card" style={{ border: '1px solid rgba(239, 68, 68, 0.2)' }}>
              <h2 style={{ fontSize: '18px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px', color: '#ef4444' }}>
                <Trash2 size={18} />
                Recycle Bin Soft-Deletes
              </h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {recycleBin.map((idea) => (
                  <div key={idea.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '10px', border: '1px solid hsl(var(--border))', borderRadius: 'var(--radius)' }}>
                    <div>
                      <h4 style={{ fontSize: '13px', fontWeight: 600 }}>{idea.title}</h4>
                      <p style={{ fontSize: '10px', color: 'hsl(var(--muted-foreground))' }}>Deleted by @{idea.username}</p>
                    </div>
                    <div style={{ display: 'flex', gap: '8px' }}>
                      <button onClick={() => handleRestoreIdea(idea.id)} className="btn btn-secondary" style={{ padding: '6px 10px', fontSize: '11px', display: 'flex', gap: '4px' }}>
                        <RotateCcw size={12} />
                        <span>Restore</span>
                      </button>
                      <button onClick={() => handlePurgeIdea(idea.id)} className="btn btn-danger" style={{ padding: '6px 10px', fontSize: '11px', display: 'flex', gap: '4px' }}>
                        <Trash2 size={12} />
                        <span>Purge</span>
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>

        {/* Right Column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Pie Chart Experiment outcomes */}
          <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
            <h2 style={{ fontSize: '18px', marginBottom: '12px', alignSelf: 'flex-start' }}>Experiments Validation outcomes</h2>
            {experimentChartData.length === 0 ? (
              <div style={{ padding: '36px 0', color: 'hsl(var(--muted-foreground))', fontSize: '13px', fontStyle: 'italic' }}>
                No active trials recorded.
              </div>
            ) : (
              <div style={{ width: '100%', height: '180px' }}>
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie data={experimentChartData} cx="50%" cy="50%" innerRadius={50} outerRadius={68} paddingAngle={4} dataKey="value">
                      {experimentChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                    <Legend verticalAlign="bottom" height={30} iconSize={10} style={{ fontSize: '10px' }} />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          {/* Tag Category Breakdown */}
          <div className="glass-card">
            <h2 style={{ fontSize: '18px', marginBottom: '16px' }}>Popular Tag Categories</h2>
            <div style={{ width: '100%', height: '180px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={tagChartData}>
                  <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={10} />
                  <YAxis stroke="hsl(var(--muted-foreground))" fontSize={10} allowDecimals={false} />
                  <Tooltip />
                  <Bar dataKey="value" fill="#3b82f6" radius={[3, 3, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Audit Activity Log Feed */}
          <div className="glass-card">
            <h2 style={{ fontSize: '18px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Clock size={18} />
              Recent Activity Feed
            </h2>
            {activities.length === 0 ? (
              <p style={{ color: 'hsl(var(--muted-foreground))', fontSize: '12px', fontStyle: 'italic' }}>No audit activities recorded.</p>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {activities.map((act) => (
                  <div key={act.id} style={{ display: 'flex', gap: '10px', fontSize: '12px', borderBottom: '1px dashed hsl(var(--border))', paddingBottom: '8px' }}>
                    <div style={{ fontSize: '14px', marginTop: '2px' }}>⚡</div>
                    <div>
                      <p style={{ fontWeight: 600, lineHeight: '1.4' }}>{act.action}</p>
                      <span style={{ fontSize: '10px', color: 'hsl(var(--muted-foreground))' }}>
                        by @{act.username} • {new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>

      </div>
    </div>
  );
}
