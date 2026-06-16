import React, { useEffect, useState } from 'react';
import { api } from '../services/api';
import { ResponsiveContainer, BarChart, Bar, XAxis, YAxis, Tooltip } from 'recharts';
import { BarChart3, Database, Globe, RefreshCw, Server } from 'lucide-react';

export default function Analytics() {
  const [stats, setStats] = useState([]);
  const [loading, setLoading] = useState(true);

  async function fetchStats() {
    setLoading(true);
    try {
      const data = await api.getStats();
      // Sort stats by request count descending
      const sorted = data.sort((a, b) => b.requestCount - a.requestCount);
      setStats(sorted);
    } catch (err) {
      console.error("Failed to load endpoint statistics", err);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    fetchStats();
  }, []);

  const getMethodColor = (method) => {
    switch (method.toUpperCase()) {
      case 'GET': return '#10b981'; // Green
      case 'POST': return '#3b82f6'; // Blue
      case 'PUT': return '#f59e0b'; // Orange
      case 'DELETE': return '#ef4444'; // Red
      default: return 'hsl(var(--muted-foreground))';
    }
  };

  return (
    <div className="animated-fade">
      {/* Header */}
      <div className="header-actions">
        <div>
          <h1 style={{ fontSize: '32px', marginBottom: '8px' }}>Analytics & System Performance</h1>
          <p style={{ color: 'hsl(var(--muted-foreground))' }}>Real-time REST API statistics and backend metrics captured by the Handler Interceptor.</p>
        </div>
        <button onClick={fetchStats} className="btn btn-secondary" style={{ display: 'flex', gap: '8px' }}>
          <RefreshCw size={16} />
          <span>Refresh Metrics</span>
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '24px', marginBottom: '32px', alignItems: 'start' }}>
        
        {/* API Stats Visualized */}
        <div className="glass-card">
          <h2 style={{ fontSize: '20px', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <BarChart3 size={20} style={{ color: 'hsl(var(--primary))' }} />
            API Requests by Endpoint Template
          </h2>
          {stats.length === 0 ? (
            <div style={{ padding: '48px', textAlign: 'center', color: 'hsl(var(--muted-foreground))' }}>
              No API stats recorded yet. Intercepting incoming requests...
            </div>
          ) : (
            <div style={{ width: '100%', height: '360px' }}>
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={stats} layout="vertical" margin={{ left: 24, right: 10 }}>
                  <XAxis type="number" stroke="hsl(var(--muted-foreground))" fontSize={11} allowDecimals={false} />
                  <YAxis 
                    dataKey="endpoint" 
                    type="category" 
                    stroke="hsl(var(--muted-foreground))" 
                    fontSize={10} 
                    width={180} 
                    tickFormatter={(val) => val.replace('/api', '')}
                  />
                  <Tooltip 
                    cursor={{ fill: 'rgba(139, 92, 246, 0.05)' }}
                    formatter={(value, name, props) => [value, `Requests (${props.payload.method})`]}
                  />
                  <Bar dataKey="requestCount" fill="hsl(var(--primary))" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          )}
        </div>

        {/* Database & Console Stats */}
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', gap: '20px' }}>
          <h2 style={{ fontSize: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <Database size={20} style={{ color: '#3b82f6' }} />
            System Resources
          </h2>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
            <div style={{ padding: '16px', border: '1px solid hsl(var(--border))', borderRadius: 'var(--radius)' }}>
              <h3 style={{ fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <Server size={16} /> Embedded DB Console
              </h3>
              <p style={{ fontSize: '12px', color: 'hsl(var(--muted-foreground))', marginBottom: '12px' }}>
                Access the raw SQL console for the embedded H2 Database to verify queries, tables, and seed indexes.
              </p>
              <a 
                href="http://localhost:8080/h2-console" 
                target="_blank" 
                rel="noreferrer" 
                className="btn btn-secondary" 
                style={{ width: '100%', textDecoration: 'none', padding: '8px', fontSize: '13px' }}
              >
                Open H2 Console
              </a>
              <div style={{ fontSize: '11px', color: 'hsl(var(--muted-foreground))', marginTop: '8px', lineHeight: '1.4' }}>
                <strong>JDBC URL:</strong> <code>jdbc:h2:mem:ideadb</code><br />
                <strong>User:</strong> <code>sa</code>, <strong>Password:</strong> (none)
              </div>
            </div>

            <div style={{ padding: '16px', border: '1px solid hsl(var(--border))', borderRadius: 'var(--radius)' }}>
              <h3 style={{ fontSize: '15px', display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '4px' }}>
                <Globe size={16} /> REST API Gateway
              </h3>
              <p style={{ fontSize: '12px', color: 'hsl(var(--muted-foreground))' }}>
                HTTP Request intercepts run completely in the background, updating counters synchronously. Real-time updates reflect without database restarts.
              </p>
            </div>
          </div>
        </div>
      </div>

      {/* Stats Table */}
      <div className="glass-card">
        <h2 style={{ fontSize: '20px', marginBottom: '20px' }}>API Call Log Ledger</h2>
        {loading ? (
          <div style={{ padding: '24px', textAlign: 'center', color: 'hsl(var(--muted-foreground))' }}>Fetching stats ledger...</div>
        ) : stats.length === 0 ? (
          <div style={{ padding: '24px', textAlign: 'center', color: 'hsl(var(--muted-foreground))' }}>No logs recorded. Make some requests first!</div>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table style={{ width: '100%', borderCollapse: 'collapse', textAlign: 'left', fontSize: '14px' }}>
              <thead>
                <tr style={{ borderBottom: '2px solid hsl(var(--border))', paddingBottom: '12px' }}>
                  <th style={{ padding: '12px 8px', color: 'hsl(var(--muted-foreground))', fontWeight: 600 }}>HTTP Method</th>
                  <th style={{ padding: '12px 8px', color: 'hsl(var(--muted-foreground))', fontWeight: 600 }}>Endpoint Pattern</th>
                  <th style={{ padding: '12px 8px', color: 'hsl(var(--muted-foreground))', fontWeight: 600, textAlign: 'right' }}>Total Requests</th>
                </tr>
              </thead>
              <tbody>
                {stats.map((stat) => (
                  <tr key={stat.id} style={{ borderBottom: '1px solid hsl(var(--border))' }}>
                    <td style={{ padding: '12px 8px' }}>
                      <span style={{ 
                        fontSize: '11px', 
                        fontWeight: 800, 
                        color: getMethodColor(stat.method), 
                        backgroundColor: `${getMethodColor(stat.method)}15`, 
                        padding: '4px 8px', 
                        borderRadius: '4px',
                        display: 'inline-block',
                        minWidth: '55px',
                        textAlign: 'center'
                      }}>
                        {stat.method}
                      </span>
                    </td>
                    <td style={{ padding: '12px 8px' }}>
                      <code>{stat.endpoint}</code>
                    </td>
                    <td style={{ padding: '12px 8px', textAlign: 'right', fontWeight: 700 }}>
                      {stat.requestCount}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
