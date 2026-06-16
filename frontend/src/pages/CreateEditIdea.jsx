import React, { useState } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../services/api';
import { ArrowLeft, Lightbulb, Save } from 'lucide-react';

export default function CreateEditIdea({ currentUser }) {
  const navigate = useNavigate();

  // Form states
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [tags, setTags] = useState('');
  const [description, setDescription] = useState('');
  const [confidenceScore, setConfidenceScore] = useState(50);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !summary.trim() || !description.trim()) {
      setError("Please fill in all required fields.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    try {
      const payload = {
        title,
        summary,
        tags,
        description,
        confidenceScore,
        userId: currentUser?.id || 1, // Fallback to 1 if user context is missing
      };
      
      const createdIdea = await api.createIdea(payload);
      navigate(`/ideas/${createdIdea.id}`);
    } catch (err) {
      console.error("Failed to create idea", err);
      if (err.response && err.response.data && err.response.data.errors) {
        // Collect server side validations
        const errorMsgs = Object.values(err.response.data.errors).join(', ');
        setError(`Validation error: ${errorMsgs}`);
      } else {
        setError(err.response?.data?.message || "Failed to save. Make sure your inputs are valid.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="animated-fade" style={{ maxWidth: '800px', margin: '0 auto' }}>
      {/* Back button */}
      <Link to="/ideas" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'hsl(var(--muted-foreground))', textDecoration: 'none', marginBottom: '24px', fontSize: '14px', fontWeight: 500 }}>
        <ArrowLeft size={16} /> Back to Portfolio
      </Link>

      <div className="glass-card" style={{ padding: '32px' }}>
        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '24px' }}>
          <div className="stat-icon" style={{ backgroundColor: 'rgba(139, 92, 246, 0.15)', color: 'hsl(var(--primary))' }}>
            <Lightbulb size={24} />
          </div>
          <div>
            <h1 style={{ fontSize: '24px' }}>Inception Board</h1>
            <p style={{ fontSize: '13px', color: 'hsl(var(--muted-foreground))' }}>Record a new concept. This will initialize Version 1 of its history.</p>
          </div>
        </div>

        {error && (
          <div style={{ padding: '12px', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', borderRadius: 'var(--radius)', fontSize: '13px', fontWeight: 600, marginBottom: '20px' }}>
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Title */}
          <div className="form-group">
            <label className="form-label">Idea Title *</label>
            <input 
              type="text" 
              className="form-control" 
              placeholder="e.g. AI-driven Smart Irrigation System" 
              value={title}
              onChange={e => setTitle(e.target.value)}
              required
            />
          </div>

          {/* Summary */}
          <div className="form-group">
            <label className="form-label">Elevator Summary (Short & crisp explanation) *</label>
            <input 
              type="text" 
              className="form-control" 
              placeholder="A brief 1-2 sentence description of the concept and core value proposition." 
              value={summary}
              onChange={e => setSummary(e.target.value)}
              maxLength={255}
              required
            />
          </div>

          {/* Tags */}
          <div className="form-group">
            <label className="form-label">Categories / Tags (comma-separated)</label>
            <input 
              type="text" 
              className="form-control" 
              placeholder="e.g. IoT, GreenTech, Agriculture" 
              value={tags}
              onChange={e => setTags(e.target.value)}
            />
          </div>

          <div style={{ borderTop: '1px solid hsl(var(--border))', margin: '30px 0' }}></div>

          <h3 style={{ fontSize: '16px', marginBottom: '16px' }}>Version 1.0 Details</h3>

          {/* Version Description */}
          <div className="form-group">
            <label className="form-label">Concept Outline (Full detailed explanation) *</label>
            <textarea 
              className="form-control" 
              placeholder="State the core hypothesis, features, problems it solves, and details of how it will work..." 
              value={description}
              onChange={e => setDescription(e.target.value)}
              required
            />
          </div>

          {/* Confidence rating slider */}
          <div className="form-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label className="form-label">Initial Confidence score</label>
              <span style={{ fontSize: '16px', fontWeight: 700, color: 'hsl(var(--primary))' }}>{confidenceScore}%</span>
            </div>
            <input 
              type="range" 
              min="0" 
              max="100" 
              className="form-control"
              value={confidenceScore}
              onChange={e => setConfidenceScore(parseInt(e.target.value))}
              style={{ padding: 0, height: '8px', background: 'hsl(var(--secondary))', cursor: 'pointer' }}
            />
            <p style={{ fontSize: '11px', color: 'hsl(var(--muted-foreground))', marginTop: '6px' }}>
              Rate how confident you are in this idea based on current research, assumptions, and validation.
            </p>
          </div>

          {/* Action buttons */}
          <div style={{ display: 'flex', gap: '12px', marginTop: '32px' }}>
            <button type="submit" disabled={isSubmitting} className="btn btn-primary" style={{ display: 'flex', gap: '8px' }}>
              <Save size={16} />
              <span>{isSubmitting ? 'Saving Idea...' : 'Create Idea'}</span>
            </button>
            <Link to="/ideas" className="btn btn-secondary">Cancel</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
