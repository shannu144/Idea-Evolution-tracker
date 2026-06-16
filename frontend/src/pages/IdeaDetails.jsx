import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../services/api';
import { 
  ArrowLeft, Star, Trash2, Edit2, Play, CheckCircle2, XCircle, Clock, Plus, CornerDownRight, MessageSquare 
} from 'lucide-react';

export default function IdeaDetails({ currentUser }) {
  const { id } = useParams();
  const navigate = useNavigate();
  const [idea, setIdea] = useState(null);
  const [loading, setLoading] = useState(true);
  const [selectedVersion, setSelectedVersion] = useState(null);

  // Forms state
  const [showVersionForm, setShowVersionForm] = useState(false);
  const [newDesc, setNewDesc] = useState('');
  const [newConf, setNewConf] = useState(50);
  const [newChangeLog, setNewChangeLog] = useState('');

  const [showExperimentForm, setShowExperimentForm] = useState(false);
  const [expTitle, setExpTitle] = useState('');
  const [expDesc, setExpDesc] = useState('');
  const [expOutcome, setExpOutcome] = useState('IN_PROGRESS');

  const [commentContent, setCommentContent] = useState('');

  const loadIdea = useCallback(async () => {
    try {
      const data = await api.getIdea(id);
      setIdea(data);
      // Automatically select the latest version by default if not set
      if (data.versions && data.versions.length > 0) {
        // If we already have a selected version, try to find it in the refreshed list, otherwise pick latest
        const latest = data.versions[data.versions.length - 1];
        if (selectedVersion) {
          const found = data.versions.find(v => v.id === selectedVersion.id);
          setSelectedVersion(found || latest);
        } else {
          setSelectedVersion(latest);
        }
      }
    } catch (err) {
      console.error("Failed to load idea details", err);
    } finally {
      setLoading(false);
    }
  }, [id, selectedVersion]);

  useEffect(() => {
    loadIdea();
  }, [id]);

  const handleBookmarkToggle = async () => {
    setIdea(prev => ({ ...prev, isBookmarked: !prev.isBookmarked }));
    try {
      await api.toggleBookmark(id);
    } catch (err) {
      console.error("Failed to toggle bookmark", err);
      loadIdea();
    }
  };

  const handleDeleteIdea = async () => {
    if (window.confirm("Are you sure you want to delete this idea and all of its evolution history?")) {
      try {
        await api.deleteIdea(idea.id);
        navigate('/ideas');
      } catch (err) {
        console.error("Failed to delete idea", err);
      }
    }
  };

  const handleEvolve = async (e) => {
    e.preventDefault();
    if (!newDesc.trim() || !newChangeLog.trim()) return;

    try {
      const updated = await api.evolveIdea(idea.id, {
        description: newDesc,
        confidenceScore: newConf,
        changeLog: newChangeLog
      });
      setNewDesc('');
      setNewConf(50);
      setNewChangeLog('');
      setShowVersionForm(false);
      
      // Update local state
      setIdea(updated);
      const latest = updated.versions[updated.versions.length - 1];
      setSelectedVersion(latest);
    } catch (err) {
      console.error("Failed to evolve idea", err);
    }
  };

  const handleUndoVersion = async () => {
    if (idea.versions.length <= 1) {
      alert("Cannot undo the only version of an idea.");
      return;
    }

    if (window.confirm("Are you sure you want to undo the latest version? This will permanently delete it and roll back to the previous version.")) {
      try {
        const updated = await api.undoLatestVersion(idea.id);
        setIdea(updated);
        const latest = updated.versions[updated.versions.length - 1];
        setSelectedVersion(latest);
      } catch (err) {
        console.error("Failed to undo version", err);
      }
    }
  };

  const handleAddExperiment = async (e) => {
    e.preventDefault();
    if (!expTitle.trim() || !selectedVersion) return;

    try {
      const created = await api.addExperiment(selectedVersion.id, {
        title: expTitle,
        description: expDesc,
        outcome: expOutcome,
        startDate: new Date().toISOString().split('T')[0]
      });

      setExpTitle('');
      setExpDesc('');
      setExpOutcome('IN_PROGRESS');
      setShowExperimentForm(false);
      
      // Reload idea to update local list
      await loadIdea();
    } catch (err) {
      console.error("Failed to add experiment", err);
    }
  };

  const handleUpdateExperimentOutcome = async (expId, outcome) => {
    // Find experiment
    const currentExp = selectedVersion.experiments.find(exp => exp.id === expId);
    if (!currentExp) return;

    try {
      await api.updateExperiment(expId, {
        title: currentExp.title,
        description: currentExp.description,
        outcome: outcome,
        startDate: currentExp.startDate,
        endDate: outcome === 'IN_PROGRESS' ? null : new Date().toISOString().split('T')[0]
      });
      await loadIdea();
    } catch (err) {
      console.error("Failed to update experiment outcome", err);
    }
  };

  const handleDeleteExperiment = async (expId) => {
    if (window.confirm("Delete this experiment?")) {
      try {
        await api.deleteExperiment(expId);
        await loadIdea();
      } catch (err) {
        console.error("Failed to delete experiment", err);
      }
    }
  };

  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentContent.trim()) return;

    try {
      await api.addComment(idea.id, {
        content: commentContent,
        authorName: currentUser?.username || 'anonymous'
      });
      setCommentContent('');
      await loadIdea();
    } catch (err) {
      console.error("Failed to add comment", err);
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <div style={{ fontSize: '18px', fontWeight: 600, color: 'hsl(var(--muted-foreground))' }}>Retrieving timeline history...</div>
      </div>
    );
  }

  if (!idea) {
    return (
      <div className="glass-card" style={{ textAlign: 'center', padding: '48px' }}>
        <h2>Idea Not Found</h2>
        <Link to="/ideas" className="btn btn-secondary" style={{ marginTop: '16px' }}>
          <ArrowLeft size={16} /> Back to List
        </Link>
      </div>
    );
  }

  const getConfidenceColor = (score) => {
    if (score >= 75) return '#10b981';
    if (score >= 45) return '#f59e0b';
    return '#ef4444';
  };

  return (
    <div className="animated-fade">
      {/* Back link */}
      <Link to="/ideas" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'hsl(var(--muted-foreground))', textDecoration: 'none', marginBottom: '24px', fontSize: '14px', fontWeight: 500 }}>
        <ArrowLeft size={16} /> Back to Portfolio
      </Link>

      {/* Title block */}
      <div className="glass-card" style={{ padding: '32px', marginBottom: '24px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginBottom: '12px' }}>
              <span className={`badge badge-${idea.status.toLowerCase()}`}>{idea.status}</span>
              <span style={{ fontSize: '13px', color: 'hsl(var(--muted-foreground))' }}>Owned by @{idea.username}</span>
            </div>
            <h1 style={{ fontSize: '32px', marginBottom: '8px' }}>{idea.title}</h1>
            <p style={{ fontSize: '16px', color: 'hsl(var(--muted-foreground))', lineHeight: '1.6' }}>{idea.summary}</p>
          </div>
          
          <div style={{ display: 'flex', gap: '8px' }}>
            <button onClick={handleBookmarkToggle} className="btn btn-secondary" style={{ padding: '10px' }}>
              <Star size={20} fill={idea.isBookmarked ? '#f59e0b' : 'none'} stroke={idea.isBookmarked ? '#f59e0b' : 'currentColor'} />
            </button>
            <button onClick={handleDeleteIdea} className="btn btn-danger" style={{ padding: '10px' }}>
              <Trash2 size={20} />
            </button>
          </div>
        </div>

        {idea.tags && (
          <div style={{ display: 'flex', gap: '8px', marginTop: '20px' }}>
            {idea.tags.split(',').map((t, idx) => (
              <span key={idx} style={{ fontSize: '12px', fontWeight: 600, backgroundColor: 'hsl(var(--secondary))', padding: '4px 12px', borderRadius: '4px' }}>
                #{t.trim()}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Main split grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '300px 1fr', gap: '24px', marginBottom: '32px', alignItems: 'start' }}>
        
        {/* Timeline Panel */}
        <div className="glass-card" style={{ padding: '20px' }}>
          <h2 style={{ fontSize: '18px', marginBottom: '16px' }}>Versions Timeline</h2>
          <div className="timeline-container">
            {idea.versions.map((v) => (
              <div 
                key={v.id} 
                className={`timeline-item ${selectedVersion?.id === v.id ? 'active' : ''}`}
                onClick={() => setSelectedVersion(v)}
              >
                <div className="timeline-marker"></div>
                <div className="timeline-content" style={{ padding: '12px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '13px' }}>
                    <span>Version v{v.versionNumber}</span>
                    <span style={{ color: getConfidenceColor(v.confidenceScore) }}>{v.confidenceScore}%</span>
                  </div>
                  <p style={{ fontSize: '11px', color: 'hsl(var(--muted-foreground))', marginTop: '4px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {v.changeLog}
                  </p>
                </div>
              </div>
            ))}
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '16px', borderTop: '1px solid hsl(var(--border))', paddingTop: '16px' }}>
            <button onClick={() => setShowVersionForm(!showVersionForm)} className="btn btn-primary" style={{ width: '100%', padding: '10px' }}>
              <Plus size={16} />
              <span>Evolve (New Version)</span>
            </button>
            <button onClick={handleUndoVersion} className="btn btn-secondary" style={{ width: '100%', padding: '10px' }}>
              <span>Undo Latest Version</span>
            </button>
          </div>
        </div>

        {/* Selected Version Detail Panel */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
          
          {/* Evolve Form Overlay */}
          {showVersionForm && (
            <div className="glass-card" style={{ border: '1px solid hsl(var(--primary))' }}>
              <h2 style={{ fontSize: '20px', marginBottom: '16px' }}>Add New Version (Evolve Concept)</h2>
              <form onSubmit={handleEvolve}>
                <div className="form-group">
                  <label className="form-label">Changelog (What evolved in this version?)</label>
                  <input 
                    type="text" 
                    className="form-control" 
                    placeholder="e.g. Completed initial pricing surveys, updated prototype layout" 
                    value={newChangeLog} 
                    onChange={e => setNewChangeLog(e.target.value)} 
                    required 
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Evolution Description (Snapshot of full description)</label>
                  <textarea 
                    className="form-control" 
                    placeholder="Describe the full concept features and current assumptions at this version..."
                    value={newDesc} 
                    onChange={e => setNewDesc(e.target.value)} 
                    required 
                  />
                </div>
                <div className="form-group">
                  <label className="form-label">Confidence Score: {newConf}%</label>
                  <input 
                    type="range" 
                    min="0" 
                    max="100" 
                    className="form-control" 
                    value={newConf} 
                    onChange={e => setNewConf(parseInt(e.target.value))} 
                    style={{ padding: 0, height: '8px', background: 'hsl(var(--secondary))', cursor: 'pointer' }}
                  />
                </div>
                <div style={{ display: 'flex', gap: '12px', marginTop: '16px' }}>
                  <button type="submit" className="btn btn-primary">Save New Version</button>
                  <button type="button" onClick={() => setShowVersionForm(false)} className="btn btn-secondary">Cancel</button>
                </div>
              </form>
            </div>
          )}

          {/* Active Version Content */}
          {selectedVersion && (
            <div className="glass-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', borderBottom: '1px solid hsl(var(--border))', paddingBottom: '16px', marginBottom: '20px' }}>
                <div>
                  <h2 style={{ fontSize: '22px' }}>Version v{selectedVersion.versionNumber} Detail</h2>
                  <p style={{ fontSize: '13px', color: 'hsl(var(--muted-foreground))' }}>
                    Changelog: <strong style={{ color: 'hsl(var(--foreground))' }}>{selectedVersion.changeLog}</strong>
                  </p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '16px' }}>
                  <div style={{ textAlign: 'right' }}>
                    <div style={{ fontSize: '11px', color: 'hsl(var(--muted-foreground))', fontWeight: 600 }}>CONFIDENCE RATING</div>
                    <div style={{ fontSize: '24px', fontWeight: 800, color: getConfidenceColor(selectedVersion.confidenceScore) }}>
                      {selectedVersion.confidenceScore}%
                    </div>
                  </div>
                  <div className="confidence-badge-lg" style={{ borderColor: getConfidenceColor(selectedVersion.confidenceScore), color: getConfidenceColor(selectedVersion.confidenceScore) }}>
                    {selectedVersion.confidenceScore}
                  </div>
                </div>
              </div>

              <div style={{ marginBottom: '24px' }}>
                <h3 style={{ fontSize: '15px', color: 'hsl(var(--muted-foreground))', marginBottom: '8px', textTransform: 'uppercase', letterSpacing: '0.05em' }}>Description snapshot</h3>
                <p style={{ whiteSpace: 'pre-wrap', lineHeight: '1.6', fontSize: '15px' }}>{selectedVersion.description}</p>
              </div>

              {/* Experiments Subpanel */}
              <div style={{ borderTop: '1px solid hsl(var(--border))', paddingTop: '20px' }}>
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
                  <h3 style={{ fontSize: '18px' }}>Experiments ({selectedVersion.experiments?.length || 0})</h3>
                  <button onClick={() => setShowExperimentForm(!showExperimentForm)} className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '12px' }}>
                    <Plus size={14} />
                    <span>Run Experiment</span>
                  </button>
                </div>

                {/* Experiment Form overlay */}
                {showExperimentForm && (
                  <div className="glass-card" style={{ border: '1px dashed hsl(var(--border))', marginBottom: '16px', backgroundColor: 'hsl(var(--secondary))' }}>
                    <h4 style={{ fontSize: '15px', marginBottom: '12px' }}>New Experiment on Version v{selectedVersion.versionNumber}</h4>
                    <form onSubmit={handleAddExperiment}>
                      <div className="form-group">
                        <label className="form-label">Hypothesis Title</label>
                        <input 
                          type="text" 
                          className="form-control" 
                          placeholder="e.g. Test if load speeds under 1.5s increases signup rates" 
                          value={expTitle} 
                          onChange={e => setExpTitle(e.target.value)} 
                          required 
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Experiment Description</label>
                        <textarea 
                          className="form-control" 
                          placeholder="Outline methodology, audience size, and what metrics determine Success." 
                          value={expDesc} 
                          onChange={e => setExpDesc(e.target.value)} 
                        />
                      </div>
                      <div className="form-group">
                        <label className="form-label">Initial Outcome</label>
                        <select className="form-control" value={expOutcome} onChange={e => setExpOutcome(e.target.value)}>
                          <option value="IN_PROGRESS">In Progress</option>
                          <option value="SUCCESS">Success</option>
                          <option value="FAILURE">Failure</option>
                        </select>
                      </div>
                      <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                        <button type="submit" className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '13px' }}>Start Experiment</button>
                        <button type="button" onClick={() => setShowExperimentForm(false)} className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '13px' }}>Cancel</button>
                      </div>
                    </form>
                  </div>
                )}

                {/* Experiments list */}
                {!selectedVersion.experiments || selectedVersion.experiments.length === 0 ? (
                  <p style={{ color: 'hsl(var(--muted-foreground))', fontSize: '13px', fontStyle: 'italic' }}>
                    No validation experiments have been run for this version yet.
                  </p>
                ) : (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                    {selectedVersion.experiments.map((exp) => (
                      <div key={exp.id} style={{ border: '1px solid hsl(var(--border))', padding: '16px', borderRadius: 'var(--radius)' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px' }}>
                          <h4 style={{ fontSize: '15px', fontWeight: 600 }}>{exp.title}</h4>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <span className={`badge badge-${exp.outcome.toLowerCase()}`}>{exp.outcome}</span>
                            <button onClick={() => handleDeleteExperiment(exp.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'hsl(var(--destructive))' }}>
                              <Trash2 size={14} />
                            </button>
                          </div>
                        </div>
                        {exp.description && (
                          <p style={{ fontSize: '13px', color: 'hsl(var(--muted-foreground))', marginBottom: '12px' }}>{exp.description}</p>
                        )}
                        
                        {/* Outcome switcher */}
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px', borderTop: '1px solid hsl(var(--border))', paddingTop: '10px', fontSize: '12px' }}>
                          <span style={{ fontWeight: 600, color: 'hsl(var(--muted-foreground))' }}>Update Outcome:</span>
                          <button 
                            onClick={() => handleUpdateExperimentOutcome(exp.id, 'SUCCESS')}
                            className="btn btn-secondary" 
                            style={{ padding: '4px 8px', fontSize: '11px', backgroundColor: exp.outcome === 'SUCCESS' ? 'rgba(16,185,129,0.1)' : 'transparent', color: exp.outcome === 'SUCCESS' ? '#10b981' : 'inherit' }}
                          >
                            Success
                          </button>
                          <button 
                            onClick={() => handleUpdateExperimentOutcome(exp.id, 'FAILURE')}
                            className="btn btn-secondary" 
                            style={{ padding: '4px 8px', fontSize: '11px', backgroundColor: exp.outcome === 'FAILURE' ? 'rgba(239,68,68,0.1)' : 'transparent', color: exp.outcome === 'FAILURE' ? '#ef4444' : 'inherit' }}
                          >
                            Failure
                          </button>
                          <button 
                            onClick={() => handleUpdateExperimentOutcome(exp.id, 'IN_PROGRESS')}
                            className="btn btn-secondary" 
                            style={{ padding: '4px 8px', fontSize: '11px', backgroundColor: exp.outcome === 'IN_PROGRESS' ? 'rgba(245,158,11,0.1)' : 'transparent', color: exp.outcome === 'IN_PROGRESS' ? '#f59e0b' : 'inherit' }}
                          >
                            In Progress
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          )}

          {/* Comments Discussion Section */}
          <div className="glass-card">
            <h2 style={{ fontSize: '18px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <MessageSquare size={18} />
              Feedback & Discussion ({idea.comments?.length || 0})
            </h2>

            {/* Comment form */}
            <form onSubmit={handleAddComment} style={{ marginBottom: '20px' }}>
              <div className="form-group">
                <textarea 
                  className="form-control" 
                  placeholder="Ask a question or add research feedback to this idea..."
                  value={commentContent} 
                  onChange={e => setCommentContent(e.target.value)}
                  style={{ minHeight: '80px' }}
                  required 
                />
              </div>
              <button type="submit" className="btn btn-secondary" style={{ display: 'flex', gap: '8px', padding: '8px 16px' }}>
                <span>Post Comment</span>
              </button>
            </form>

            {/* Comments list */}
            {idea.comments && idea.comments.length > 0 ? (
              <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                {idea.comments.map((comment) => (
                  <div key={comment.id} style={{ display: 'flex', gap: '12px', paddingBottom: '16px', borderBottom: '1px solid hsl(var(--border))' }}>
                    <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: 'hsl(var(--secondary))', color: 'hsl(var(--primary))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '14px' }}>
                      {comment.authorName.charAt(0).toUpperCase()}
                    </div>
                    <div style={{ flexGrow: 1 }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
                        <span style={{ fontWeight: 600, fontSize: '13px' }}>@{comment.authorName}</span>
                        <span style={{ fontSize: '11px', color: 'hsl(var(--muted-foreground))' }}>
                          {new Date(comment.createdAt).toLocaleDateString()}
                        </span>
                      </div>
                      <p style={{ fontSize: '13px', lineHeight: '1.5', color: 'hsl(var(--foreground))' }}>{comment.content}</p>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <p style={{ color: 'hsl(var(--muted-foreground))', fontSize: '13px', fontStyle: 'italic' }}>
                No discussions yet. Be the first to leave comments.
              </p>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
