import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { 
  ResponsiveContainer, PieChart, Pie, Cell, BarChart, Bar, XAxis, YAxis, Tooltip, Legend 
} from 'recharts';
import { 
  Lightbulb, ShieldAlert, Award, TrendingUp, FlaskConical, PlayCircle, CheckCircle2, AlertTriangle, ArrowRight 
} from 'lucide-react';

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [improved, setImproved] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function fetchData() {
      try {
        const [statsData, improvedData] = await Promise.all([
          api.getDashboardStats(),
          api.getMostImproved()
        ]);
        setStats(statsData);
        setImproved(improvedData);
      } catch (err) {
        console.error("Error loading dashboard data", err);
      } finally {
        setLoading(false);
      }
    }
    fetchData();
  }, []);

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <div style={{ fontSize: '18px', fontWeight: 600, color: 'hsl(var(--muted-foreground))' }}>Loading insights...</div>
      </div>
    );
  }

  // Parse chart data
  const statusChartData = stats ? Object.entries(stats.statusDistribution).map(([name, value]) => ({
    name, value
  })) : [];

  const tagChartData = stats ? Object.entries(stats.tagDistribution)
    .map(([name, value]) => ({ name, value }))
    .sort((a, b) => b.value - a.value)
    .slice(0, 8) : []; // Top 8 tags

  const experimentChartData = stats ? [
    { name: 'Success', value: stats.successExperiments, color: '#10b981' },
    { name: 'Failure', value: stats.failureExperiments, color: '#ef4444' },
    { name: 'In Progress', value: stats.progressExperiments, color: '#f59e0b' }
  ].filter(item => item.value > 0) : [];

  const COLORS = ['#8b5cf6', '#3b82f6', '#10b981', '#f59e0b', '#ec4899', '#14b8a6'];

  return (
    <div className="animated-fade">
      <div className="header-actions">
        <div>
          <h1 style={{ fontSize: '32px', marginBottom: '8px' }}>Executive Dashboard</h1>
          <p style={{ color: 'hsl(var(--muted-foreground))' }}>Overview of the evolution, experiments, and growth of your concepts.</p>
        </div>
      </div>

      {/* Metrics Row */}
      <div className="dashboard-grid">
        <div className="glass-card stat-widget">
          <div>
            <p style={{ fontSize: '14px', color: 'hsl(var(--muted-foreground))', fontWeight: 500 }}>Total Ideas</p>
            <h3 style={{ fontSize: '36px', marginTop: '4px' }}>{stats?.totalIdeas}</h3>
          </div>
          <div className="stat-icon" style={{ backgroundColor: 'rgba(139, 92, 246, 0.15)', color: 'hsl(var(--primary))' }}>
            <Lightbulb size={24} />
          </div>
        </div>

        <div className="glass-card stat-widget">
          <div>
            <p style={{ fontSize: '14px', color: 'hsl(var(--muted-foreground))', fontWeight: 500 }}>Avg Confidence</p>
            <h3 style={{ fontSize: '36px', marginTop: '4px' }}>{stats?.averageConfidence}%</h3>
          </div>
          <div className="stat-icon" style={{ backgroundColor: 'rgba(59, 130, 246, 0.15)', color: '#3b82f6' }}>
            <TrendingUp size={24} />
          </div>
        </div>

        <div className="glass-card stat-widget">
          <div>
            <p style={{ fontSize: '14px', color: 'hsl(var(--muted-foreground))', fontWeight: 500 }}>Experiments Run</p>
            <h3 style={{ fontSize: '36px', marginTop: '4px' }}>{stats?.totalExperiments}</h3>
          </div>
          <div className="stat-icon" style={{ backgroundColor: 'rgba(245, 158, 11, 0.15)', color: '#f59e0b' }}>
            <FlaskConical size={24} />
          </div>
        </div>

        <div className="glass-card stat-widget">
          <div>
            <p style={{ fontSize: '14px', color: 'hsl(var(--muted-foreground))', fontWeight: 500 }}>Experiment Success</p>
            <h3 style={{ fontSize: '36px', marginTop: '4px' }}>{stats?.experimentSuccessRate}%</h3>
          </div>
          <div className="stat-icon" style={{ backgroundColor: 'rgba(16, 185, 129, 0.15)', color: '#10b981' }}>
            <Award size={24} />
          </div>
        </div>
      </div>

      {/* Leaderboard and Pie Chart Row */}
      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '24px', marginBottom: '32px' }}>
        {/* Leaderboard */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column' }}>
          <h2 style={{ fontSize: '20px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Award size={20} style={{ color: 'hsl(var(--primary))' }} />
            Most Improved Ideas (Confidence Growth)
          </h2>
          {improved.length === 0 ? (
            <div style={{ flexGrow: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'hsl(var(--muted-foreground))' }}>
              Create multiple versions for ideas to view growth metrics.
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              {improved.map((idea, index) => (
                <div key={idea.id} style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '12px', border: '1px solid hsl(var(--border))', borderRadius: 'var(--radius)' }}>
                  <div>
                    <h4 style={{ fontSize: '15px' }}>{idea.title}</h4>
                    <p style={{ fontSize: '12px', color: 'hsl(var(--muted-foreground))' }}>
                      Version {idea.currentVersionNumber} • Current Confidence: {idea.currentConfidenceScore}%
                    </p>
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                    <span style={{ fontSize: '14px', fontWeight: 700, color: '#10b981', backgroundColor: 'rgba(16, 185, 129, 0.1)', padding: '6px 12px', borderRadius: '20px' }}>
                      +{idea.confidenceGrowth}%
                    </span>
                    <Link to={`/ideas/${idea.id}`} className="btn btn-secondary" style={{ padding: '8px' }}>
                      <ArrowRight size={16} />
                    </Link>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Experiment outcomes */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center' }}>
          <h2 style={{ fontSize: '20px', marginBottom: '16px', alignSelf: 'flex-start' }}>Experiment Outcomes</h2>
          {experimentChartData.length === 0 ? (
            <div style={{ flexGrow: 1, display: 'flex', justifyContent: 'center', alignItems: 'center', color: 'hsl(var(--muted-foreground))' }}>
              No experiments recorded.
            </div>
          ) : (
            <div style={{ width: '100%', height: '220px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={experimentChartData}
                    cx="50%"
                    cy="50%"
                    innerRadius={60}
                    outerRadius={80}
                    paddingAngle={5}
                    dataKey="value"
                  >
                    {experimentChartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.color} />
                    ))}
                  </Pie>
                  <Tooltip />
                  <Legend verticalAlign="bottom" height={36} />
                </PieChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>
      </div>

      {/* Bar charts Row */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(400px, 1fr))', gap: '24px' }}>
        {/* Status Distribution */}
        <div className="glass-card">
          <h2 style={{ fontSize: '20px', marginBottom: '20px' }}>Idea Status Distribution</h2>
          <div style={{ width: '100%', height: '260px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={statusChartData}>
                <XAxis dataKey="name" stroke="hsl(var(--muted-foreground))" fontSize={12} />
                <YAxis stroke="hsl(var(--muted-foreground))" fontSize={12} allowDecimals={false} />
                <Tooltip cursor={{ fill: 'rgba(139, 92, 246, 0.05)' }} />
                <Bar dataKey="value" name="Ideas Count" fill="hsl(var(--primary))" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        {/* Top Tags */}
        <div className="glass-card">
          <h2 style={{ fontSize: '20px', marginBottom: '20px' }}>Top Categories (Tags)</h2>
          <div style={{ width: '100%', height: '260px' }}>
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={tagChartData} layout="vertical">
                <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={12} allowDecimals={false} />
                <YAxis dataKey="name" type="category" stroke="hsl(var(--muted-foreground))" fontSize={12} width={80} />
                <Tooltip cursor={{ fill: 'rgba(59, 130, 246, 0.05)' }} />
                <Bar dataKey="value" name="Ideas count" fill="#3b82f6" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
