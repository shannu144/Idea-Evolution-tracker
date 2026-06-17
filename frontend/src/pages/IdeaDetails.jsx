import React, { useEffect, useState, useCallback } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { api } from '../services/api';
import { 
  ArrowLeft, Star, Trash2, Edit2, Plus, CornerDownRight, MessageSquare, 
  CheckCircle2, XCircle, Clock, Trash, ArrowRight, Play, Check, ChevronRight, 
  RotateCcw, Calendar, CheckSquare, ListTodo, Clipboard, Sparkles, AlertTriangle, 
  ShieldAlert, RefreshCw, Layers
} from 'lucide-react';

// A simple regex-based markdown parser to render basic formatting safely without external dependencies
function parseMarkdown(text) {
  if (!text) return '';
  
  // Escape HTML characters to prevent XSS
  let html = text
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;");

  // Code blocks
  html = html.replace(/```([\s\S]*?)```/g, '<pre style="background: rgba(0,0,0,0.25); padding: 14px; border-radius: 6px; font-family: monospace; overflow-x: auto; margin: 12px 0; border: 1px solid hsl(var(--border));"><code>$1</code></pre>');

  // Inline code
  html = html.replace(/`([^`]+)`/g, '<code style="background: rgba(0,0,0,0.15); padding: 2px 5px; border-radius: 4px; font-family: monospace; font-size: 0.9em; border: 1px solid hsl(var(--border));">$1</code>');

  // Headers
  html = html.replace(/^### (.*$)/gim, '<h4 style="font-size: 16px; margin: 16px 0 8px 0; font-weight: 700; color: hsl(var(--foreground));">$1</h4>');
  html = html.replace(/^## (.*$)/gim, '<h3 style="font-size: 19px; margin: 20px 0 10px 0; font-weight: 700; color: hsl(var(--foreground));">$1</h3>');
  html = html.replace(/^# (.*$)/gim, '<h2 style="font-size: 24px; margin: 26px 0 12px 0; font-weight: 800; color: hsl(var(--foreground));">$1</h2>');

  // Bold
  html = html.replace(/\*\*([^*]+)\*\*/g, '<strong>$1</strong>');

  // Italics
  html = html.replace(/\*([^*]+)\*/g, '<em>$1</em>');
  html = html.replace(/_([^_]+)_/g, '<em>$1</em>');

  // Unordered list
  html = html.replace(/^\s*-\s+(.*$)/gim, '<li style="margin-left: 20px; list-style-type: disc; margin-bottom: 5px;">$1</li>');

  // Convert newlines to breaks, preserving code block contents without double breaks
  html = html.split('\n').map(line => {
    if (line.trim().startsWith('<li') || line.trim().startsWith('<h') || line.trim().startsWith('<pre') || line.trim().startsWith('</pre') || line.trim().startsWith('<code') || line.trim().startsWith('</code')) {
      return line;
    }
    return line + '<br/>';
  }).join('\n');

  return html;
}

export default function IdeaDetails({ currentUser }) {
  const { id } = useParams();
  const navigate = useNavigate();
  
  // Tab control state
  const [activeTab, setActiveTab] = useState('timeline');

  // Backend data states
  const [idea, setIdea] = useState(null);
  const [tasks, setTasks] = useState([]);
  const [milestones, setMilestones] = useState([]);
  const [activities, setActivities] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedVersion, setSelectedVersion] = useState(null);

  // Compare Tab states
  const [compareVerA, setCompareVerA] = useState(null);
  const [compareVerB, setCompareVerB] = useState(null);

  // Forms states
  // 1. Evolve Form
  const [showVersionForm, setShowVersionForm] = useState(false);
  const [newDesc, setNewDesc] = useState('');
  const [newConf, setNewConf] = useState(50);
  const [newChangeLog, setNewChangeLog] = useState('');

  // 2. Experiment Form
  const [showExperimentForm, setShowExperimentForm] = useState(false);
  const [expTitle, setExpTitle] = useState('');
  const [expDesc, setExpDesc] = useState('');
  const [expOutcome, setExpOutcome] = useState('IN_PROGRESS');
  const [expLessons, setExpLessons] = useState('');

  // 3. Task Form
  const [showTaskForm, setShowTaskForm] = useState(false);
  const [taskTitle, setTaskTitle] = useState('');
  const [taskDesc, setTaskDesc] = useState('');
  const [taskPriority, setTaskPriority] = useState('MEDIUM');
  const [taskDueDate, setTaskDueDate] = useState('');

  // 4. Milestone Form
  const [showMilestoneForm, setShowMilestoneForm] = useState(false);
  const [msTitle, setMsTitle] = useState('');
  const [msDesc, setMsDesc] = useState('');
  const [msTargetDate, setMsTargetDate] = useState('');

  // 5. Comment Form
  const [commentContent, setCommentContent] = useState('');

  // Loading & syncing function
  const loadAllData = useCallback(async () => {
    try {
      const data = await api.getIdea(id);
      setIdea(data);

      // Default version selection
      if (data.versions && data.versions.length > 0) {
        const latest = data.versions[data.versions.length - 1];
        if (selectedVersion) {
          const found = data.versions.find(v => v.id === selectedVersion.id);
          setSelectedVersion(found || latest);
        } else {
          setSelectedVersion(latest);
        }

        // Default comparison versions
        if (!compareVerA) {
          setCompareVerA(latest.versionNumber);
        }
        if (!compareVerB && data.versions.length > 1) {
          setCompareVerB(data.versions[data.versions.length - 2].versionNumber);
        } else if (!compareVerB) {
          setCompareVerB(latest.versionNumber);
        }
      }

      // Load sibling entities
      const [tasksData, milestonesData, activitiesData] = await Promise.all([
        api.getTasks(id),
        api.getMilestones(id),
        api.getIdeaActivities(id)
      ]);
      setTasks(tasksData);
      setMilestones(milestonesData);
      setActivities(activitiesData);

    } catch (err) {
      console.error("Failed to load idea details and associated records", err);
    } finally {
      setLoading(false);
    }
  }, [id, selectedVersion, compareVerA, compareVerB]);

  useEffect(() => {
    loadAllData();
  }, [id]);

  const handleBookmarkToggle = async () => {
    setIdea(prev => ({ ...prev, isBookmarked: !prev.isBookmarked }));
    try {
      await api.toggleBookmark(id);
    } catch (err) {
      console.error("Failed to toggle bookmark", err);
      loadAllData();
    }
  };

  const handleDeleteIdea = async () => {
    if (window.confirm("Are you sure you want to move this idea to the Recycle Bin? (It can be restored later)")) {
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
      
      // Select the new latest version
      const latest = updated.versions[updated.versions.length - 1];
      setSelectedVersion(latest);
      setCompareVerA(latest.versionNumber);
      if (updated.versions.length > 1) {
        setCompareVerB(updated.versions[updated.versions.length - 2].versionNumber);
      }
      
      await loadAllData();
    } catch (err) {
      console.error("Failed to evolve idea", err);
    }
  };

  const handleUndoVersion = async () => {
    if (idea.versions.length <= 1) {
      alert("Cannot undo the only version of an idea.");
      return;
    }

    if (window.confirm("Are you sure you want to delete the latest version? This rolls the timeline back to the previous version and cannot be undone.")) {
      try {
        const updated = await api.undoLatestVersion(idea.id);
        const latest = updated.versions[updated.versions.length - 1];
        setSelectedVersion(latest);
        setCompareVerA(latest.versionNumber);
        if (updated.versions.length > 1) {
          setCompareVerB(updated.versions[updated.versions.length - 2].versionNumber);
        } else {
          setCompareVerB(latest.versionNumber);
        }
        await loadAllData();
      } catch (err) {
        console.error("Failed to undo version", err);
      }
    }
  };

  const handleRestoreVersion = async (vNumber) => {
    if (window.confirm(`Restore this idea's current parameters and description to Version v${vNumber}? This will create a new version.`)) {
      try {
        const updated = await api.restoreVersion(idea.id, vNumber);
        const latest = updated.versions[updated.versions.length - 1];
        setSelectedVersion(latest);
        setActiveTab('timeline');
        await loadAllData();
      } catch (err) {
        console.error("Failed to restore version", err);
      }
    }
  };

  // Experiment Handlers
  const handleAddExperiment = async (e) => {
    e.preventDefault();
    if (!expTitle.trim() || !selectedVersion) return;

    try {
      await api.addExperiment(selectedVersion.id, {
        title: expTitle,
        description: expDesc,
        outcome: expOutcome,
        lessonsLearned: expLessons,
        startDate: new Date().toISOString().split('T')[0]
      });

      setExpTitle('');
      setExpDesc('');
      setExpLessons('');
      setExpOutcome('IN_PROGRESS');
      setShowExperimentForm(false);
      await loadAllData();
    } catch (err) {
      console.error("Failed to add experiment", err);
    }
  };

  const handleUpdateExperimentOutcome = async (expId, outcome) => {
    // Locate experiment
    let expObj = null;
    for (const v of idea.versions) {
      const found = v.experiments?.find(e => e.id === expId);
      if (found) {
        expObj = found;
        break;
      }
    }
    if (!expObj) return;

    try {
      await api.updateExperiment(expId, {
        ...expObj,
        outcome,
        endDate: outcome === 'IN_PROGRESS' ? null : new Date().toISOString().split('T')[0]
      });
      await loadAllData();
    } catch (err) {
      console.error("Failed to update experiment outcome", err);
    }
  };

  const handleSaveLessonsLearned = async (expId, text) => {
    let expObj = null;
    for (const v of idea.versions) {
      const found = v.experiments?.find(e => e.id === expId);
      if (found) {
        expObj = found;
        break;
      }
    }
    if (!expObj) return;

    try {
      await api.updateExperiment(expId, {
        ...expObj,
        lessonsLearned: text
      });
      alert("Lessons learned updated successfully!");
      await loadAllData();
    } catch (err) {
      console.error("Failed to save lessons learned", err);
    }
  };

  const handleDeleteExperiment = async (expId) => {
    if (window.confirm("Delete this experiment?")) {
      try {
        await api.deleteExperiment(expId);
        await loadAllData();
      } catch (err) {
        console.error("Failed to delete experiment", err);
      }
    }
  };

  // Task Handlers (Kanban)
  const handleAddTask = async (e) => {
    e.preventDefault();
    if (!taskTitle.trim()) return;

    try {
      await api.createTask(idea.id, {
        title: taskTitle,
        description: taskDesc,
        status: 'TODO',
        priority: taskPriority,
        dueDate: taskDueDate || null
      });

      setTaskTitle('');
      setTaskDesc('');
      setTaskPriority('MEDIUM');
      setTaskDueDate('');
      setShowTaskForm(false);
      await loadAllData();
    } catch (err) {
      console.error("Failed to create task", err);
    }
  };

  const handleUpdateTaskStatus = async (taskId, newStatus) => {
    try {
      await api.updateTaskStatus(taskId, newStatus);
      await loadAllData();
    } catch (err) {
      console.error("Failed to update task status", err);
    }
  };

  const handleDeleteTask = async (taskId) => {
    if (window.confirm("Delete this task?")) {
      try {
        await api.deleteTask(taskId);
        await loadAllData();
      } catch (err) {
        console.error("Failed to delete task", err);
      }
    }
  };

  // Drag-and-drop mechanics
  const handleDragStart = (e, taskId) => {
    e.dataTransfer.setData("taskId", taskId.toString());
  };

  const handleDrop = async (e, targetStatus) => {
    e.preventDefault();
    const taskIdStr = e.dataTransfer.getData("taskId");
    if (!taskIdStr) return;
    const taskId = parseInt(taskIdStr, 10);
    await handleUpdateTaskStatus(taskId, targetStatus);
  };

  // Milestone Handlers (Roadmap)
  const handleAddMilestone = async (e) => {
    e.preventDefault();
    if (!msTitle.trim() || !msTargetDate) return;

    try {
      await api.createMilestone(idea.id, {
        title: msTitle,
        description: msDesc,
        targetDate: msTargetDate,
        completed: false
      });

      setMsTitle('');
      setMsDesc('');
      setMsTargetDate('');
      setShowMilestoneForm(false);
      await loadAllData();
    } catch (err) {
      console.error("Failed to add milestone", err);
    }
  };

  const handleToggleMilestone = async (milestone) => {
    try {
      await api.updateMilestone(milestone.id, {
        ...milestone,
        completed: !milestone.completed
      });
      await loadAllData();
    } catch (err) {
      console.error("Failed to toggle milestone", err);
    }
  };

  const handleDeleteMilestone = async (milestoneId) => {
    if (window.confirm("Delete this milestone?")) {
      try {
        await api.deleteMilestone(milestoneId);
        await loadAllData();
      } catch (err) {
        console.error("Failed to delete milestone", err);
      }
    }
  };

  // Comment Handlers
  const handleAddComment = async (e) => {
    e.preventDefault();
    if (!commentContent.trim()) return;

    try {
      await api.addComment(idea.id, {
        content: commentContent,
        authorName: currentUser?.username || 'anonymous'
      });
      setCommentContent('');
      await loadAllData();
    } catch (err) {
      console.error("Failed to add comment", err);
    }
  };

  // Render helpers
  const getConfidenceColor = (score) => {
    if (score >= 75) return '#10b981';
    if (score >= 45) return '#f59e0b';
    return '#ef4444';
  };

  const getPriorityColor = (pr) => {
    switch(pr) {
      case 'CRITICAL': return '#ef4444';
      case 'HIGH': return '#f59e0b';
      case 'MEDIUM': return '#3b82f6';
      default: return '#10b981';
    }
  };

  if (loading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <div style={{ fontSize: '18px', fontWeight: 600, color: 'hsl(var(--muted-foreground))' }}>Retrieving evolutionary checkpoint history...</div>
      </div>
    );
  }

  if (!idea) {
    return (
      <div className="glass-card" style={{ textAlign: 'center', padding: '48px' }}>
        <h2>Concept Not Found</h2>
        <Link to="/ideas" className="btn btn-secondary" style={{ marginTop: '16px' }}>
          <ArrowLeft size={16} /> Back to Portfolio
        </Link>
      </div>
    );
  }

  // Find comparison versions details
  const verADetails = idea.versions.find(v => v.versionNumber === compareVerA) || selectedVersion;
  const verBDetails = idea.versions.find(v => v.versionNumber === compareVerB) || selectedVersion;

  return (
    <div className="animated-fade" style={{ paddingBottom: '60px' }}>
      {/* Breadcrumb back link */}
      <Link to="/ideas" style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'hsl(var(--muted-foreground))', textDecoration: 'none', marginBottom: '24px', fontSize: '14px', fontWeight: 500 }}>
        <ArrowLeft size={16} /> Back to Portfolio
      </Link>

      {/* Main Idea Header Glass Card */}
      <div className="glass-card" style={{ padding: '32px', marginBottom: '28px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px' }}>
          <div>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '12px', flexWrap: 'wrap' }}>
              <span className={`badge badge-${idea.status?.toLowerCase()}`}>{idea.status}</span>
              <span className="badge" style={{ backgroundColor: 'rgba(59, 130, 246, 0.12)', color: '#3b82f6' }}>{idea.category || 'Uncategorized'}</span>
              <span className="badge" style={{ backgroundColor: `${getPriorityColor(idea.priority)}15`, color: getPriorityColor(idea.priority) }}>{idea.priority} Priority</span>
              <span className="badge" style={{ backgroundColor: 'rgba(139, 92, 246, 0.12)', color: 'hsl(var(--primary))' }}>{idea.maturityStage?.replace('_', ' ')}</span>
              <span style={{ fontSize: '13px', color: 'hsl(var(--muted-foreground))', marginLeft: '6px' }}>Owned by @{idea.username}</span>
            </div>
            <h1 style={{ fontSize: '30px', marginBottom: '8px' }}>{idea.title}</h1>
            <p style={{ fontSize: '15.5px', color: 'hsl(var(--muted-foreground))', lineHeight: '1.6' }}>{idea.summary}</p>
          </div>
          
          <div style={{ display: 'flex', gap: '8px' }}>
            <button onClick={handleBookmarkToggle} className="btn btn-secondary" style={{ padding: '10px' }} title={idea.isBookmarked ? "Remove Bookmark" : "Bookmark Concept"}>
              <Star size={20} fill={idea.isBookmarked ? '#f59e0b' : 'none'} stroke={idea.isBookmarked ? '#f59e0b' : 'currentColor'} />
            </button>
            <Link to={`/ideas/${idea.id}/edit`} className="btn btn-secondary" style={{ padding: '10px' }} title="Edit Parameters">
              <Edit2 size={20} />
            </Link>
            <button onClick={handleDeleteIdea} className="btn btn-danger" style={{ padding: '10px' }} title="Move to Recycle Bin">
              <Trash2 size={20} />
            </button>
          </div>
        </div>

        {idea.tags && (
          <div style={{ display: 'flex', gap: '8px', marginTop: '20px', flexWrap: 'wrap' }}>
            {idea.tags.split(',').map((t, idx) => (
              <span key={idx} style={{ fontSize: '12px', fontWeight: 600, backgroundColor: 'hsl(var(--secondary))', padding: '4px 12px', borderRadius: '4px' }}>
                #{t.trim()}
              </span>
            ))}
          </div>
        )}
      </div>

      {/* Tabs Navigation */}
      <div style={{ 
        display: 'flex', 
        gap: '4px', 
        borderBottom: '1px solid hsl(var(--border))', 
        marginBottom: '28px', 
        overflowX: 'auto', 
        whiteSpace: 'nowrap',
        paddingBottom: '2px'
      }}>
        {[
          { id: 'timeline', label: 'Timeline Evolution', icon: <RotateCcw size={16} /> },
          { id: 'swot', label: 'Maturity & SWOT', icon: <Layers size={16} /> },
          { id: 'experiments', label: 'Experiments', icon: <Sparkles size={16} /> },
          { id: 'tasks', label: 'Kanban Tasks', icon: <ListTodo size={16} /> },
          { id: 'roadmap', label: 'Milestone Roadmap', icon: <Calendar size={16} /> },
          { id: 'compare', label: 'Compare Versions', icon: <RefreshCw size={16} /> }
        ].map(tab => (
          <button
            key={tab.id}
            onClick={() => setActiveTab(tab.id)}
            style={{
              display: 'inline-flex',
              alignItems: 'center',
              gap: '8px',
              padding: '12px 20px',
              border: 'none',
              background: 'none',
              fontSize: '14px',
              fontWeight: 600,
              cursor: 'pointer',
              color: activeTab === tab.id ? 'hsl(var(--primary))' : 'hsl(var(--muted-foreground))',
              borderBottom: activeTab === tab.id ? '2px solid hsl(var(--primary))' : '2px solid transparent',
              transition: 'all 0.2s ease',
              outline: 'none'
            }}
          >
            {tab.icon}
            {tab.label}
          </button>
        ))}
      </div>

      {/* TAB CONTENT GRID */}
      <div style={{ minHeight: '400px' }}>
        
        {/* ==================== TAB 1: TIMELINE ==================== */}
        {activeTab === 'timeline' && (
          <div style={{ display: 'grid', gridTemplateColumns: '280px 1fr', gap: '24px', alignItems: 'start' }}>
            {/* Version List Sidebar */}
            <div className="glass-card" style={{ padding: '20px' }}>
              <h3 style={{ fontSize: '16px', marginBottom: '16px', fontWeight: 700 }}>Version History</h3>
              <div className="timeline-container" style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
                {idea.versions.map((v) => (
                  <div 
                    key={v.id} 
                    className={`timeline-item ${selectedVersion?.id === v.id ? 'active' : ''}`}
                    onClick={() => setSelectedVersion(v)}
                    style={{
                      padding: '12px',
                      borderRadius: 'var(--radius)',
                      cursor: 'pointer',
                      border: selectedVersion?.id === v.id ? '1px solid hsl(var(--primary))' : '1px solid hsl(var(--border))',
                      backgroundColor: selectedVersion?.id === v.id ? 'rgba(139, 92, 246, 0.04)' : 'transparent',
                      transition: 'all 0.2s ease'
                    }}
                  >
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontWeight: 700, fontSize: '13px' }}>
                      <span>v{v.versionNumber}.0</span>
                      <span style={{ color: getConfidenceColor(v.confidenceScore) }}>{v.confidenceScore}%</span>
                    </div>
                    <p style={{ fontSize: '11px', color: 'hsl(var(--muted-foreground))', marginTop: '4px', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>
                      {v.changeLog}
                    </p>
                  </div>
                ))}
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '16px', borderTop: '1px solid hsl(var(--border))', paddingTop: '16px' }}>
                <button onClick={() => { setShowVersionForm(!showVersionForm); if(!showVersionForm) { setNewDesc(selectedVersion?.description || ''); } }} className="btn btn-primary" style={{ width: '100%', padding: '10px', display: 'flex', justifyContent: 'center', gap: '6px' }}>
                  <Plus size={15} />
                  <span>Evolve Version</span>
                </button>
                <button onClick={handleUndoVersion} className="btn btn-secondary" style={{ width: '100%', padding: '10px' }}>
                  Undo Latest Version
                </button>
              </div>
            </div>

            {/* Version Detail Body */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
              {/* Evolve Form Panel */}
              {showVersionForm && (
                <div className="glass-card" style={{ border: '1px solid hsl(var(--primary))' }}>
                  <h3 style={{ fontSize: '18px', marginBottom: '16px' }}>Evolve Concept (Create Version v{idea.versions.length + 1}.0)</h3>
                  <form onSubmit={handleEvolve}>
                    <div className="form-group">
                      <label className="form-label">Changelog *</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        placeholder="e.g. Revised API parameters, adjusted pricing layout from MVP feedback" 
                        value={newChangeLog} 
                        onChange={e => setNewChangeLog(e.target.value)} 
                        required 
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Concept Outline Detail *</label>
                      <textarea 
                        className="form-control" 
                        rows="6"
                        placeholder="Outline the updated specifications, logic and structures..."
                        value={newDesc} 
                        onChange={e => setNewDesc(e.target.value)} 
                        required 
                      />
                    </div>
                    <div className="form-group">
                      <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                        <label className="form-label">Confidence Score: {newConf}%</label>
                      </div>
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

              {/* Selected Version Detail Card */}
              {selectedVersion && (
                <div className="glass-card" style={{ padding: '28px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid hsl(var(--border))', paddingBottom: '16px', marginBottom: '20px', flexWrap: 'wrap', gap: '12px' }}>
                    <div>
                      <h2 style={{ fontSize: '22px' }}>Version v{selectedVersion.versionNumber}.0</h2>
                      <p style={{ fontSize: '13px', color: 'hsl(var(--muted-foreground))', marginTop: '4px' }}>
                        Change summary: <strong style={{ color: 'hsl(var(--foreground))' }}>{selectedVersion.changeLog}</strong>
                      </p>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                      <div style={{ textAlign: 'right' }}>
                        <span style={{ fontSize: '10px', color: 'hsl(var(--muted-foreground))', fontWeight: 600, letterSpacing: '0.05em' }}>CONFIDENCE SCORE</span>
                        <div style={{ fontSize: '24px', fontWeight: 800, color: getConfidenceColor(selectedVersion.confidenceScore) }}>
                          {selectedVersion.confidenceScore}%
                        </div>
                      </div>
                      <div style={{
                        width: '44px',
                        height: '44px',
                        borderRadius: '50%',
                        border: `3px solid ${getConfidenceColor(selectedVersion.confidenceScore)}`,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                        fontWeight: 800,
                        fontSize: '14px',
                        color: getConfidenceColor(selectedVersion.confidenceScore)
                      }}>
                        {selectedVersion.confidenceScore}
                      </div>
                    </div>
                  </div>

                  <div>
                    <h4 style={{ fontSize: '13px', color: 'hsl(var(--muted-foreground))', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '12px' }}>Concept Outline Specifications</h4>
                    <div style={{ 
                      backgroundColor: 'hsl(var(--secondary))', 
                      padding: '20px', 
                      borderRadius: 'var(--radius)', 
                      fontSize: '15px', 
                      lineHeight: '1.6', 
                      fontFamily: 'inherit'
                    }}>
                      <div dangerouslySetInnerHTML={{ __html: parseMarkdown(selectedVersion.description) }} />
                    </div>
                  </div>
                </div>
              )}

              {/* Discussion Board */}
              <div className="glass-card" style={{ padding: '24px' }}>
                <h3 style={{ fontSize: '18px', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <MessageSquare size={18} />
                  Feedback & Comments ({idea.comments?.length || 0})
                </h3>

                <form onSubmit={handleAddComment} style={{ marginBottom: '24px' }}>
                  <div className="form-group">
                    <textarea 
                      className="form-control" 
                      placeholder="Add research review, expert feedback, or notes on this concept..."
                      value={commentContent} 
                      onChange={e => setCommentContent(e.target.value)}
                      style={{ minHeight: '80px' }}
                      required 
                    />
                  </div>
                  <button type="submit" className="btn btn-secondary" style={{ padding: '8px 16px' }}>
                    Post Comment
                  </button>
                </form>

                {idea.comments && idea.comments.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                    {idea.comments.map((comment) => (
                      <div key={comment.id} style={{ display: 'flex', gap: '12px', paddingBottom: '16px', borderBottom: '1px solid hsl(var(--border))' }}>
                        <div style={{ width: '36px', height: '36px', borderRadius: '50%', backgroundColor: 'hsl(var(--secondary))', color: 'hsl(var(--primary))', display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 700, fontSize: '14px', flexShrink: 0 }}>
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
                  <p style={{ color: 'hsl(var(--muted-foreground))', fontSize: '13.5px', fontStyle: 'italic' }}>
                    No feedback recorded yet. Add reviews to trace external feedback logs.
                  </p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 2: MATURITY & SWOT ==================== */}
        {activeTab === 'swot' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '28px' }}>
            
            {/* Maturity Stage Stepper */}
            <div className="glass-card" style={{ padding: '24px' }}>
              <h3 style={{ fontSize: '16px', marginBottom: '20px' }}>Evolutionary Maturity Stage</h3>
              
              <div style={{ 
                display: 'flex', 
                justifyContent: 'space-between', 
                alignItems: 'center', 
                position: 'relative',
                margin: '20px 0',
                overflowX: 'auto',
                paddingBottom: '10px'
              }}>
                {/* Horizontal connector line */}
                <div style={{ 
                  position: 'absolute', 
                  top: '16px', 
                  left: '4%', 
                  right: '4%', 
                  height: '4px', 
                  backgroundColor: 'hsl(var(--border))', 
                  zIndex: 1 
                }}></div>
                
                {[
                  { name: 'CONCEPT', label: 'Concept Ideation' },
                  { name: 'PROTOTYPE', label: 'Prototype / MVP' },
                  { name: 'TESTING', label: 'Testing & Validation' },
                  { name: 'PRODUCTION', label: 'Production Ready' },
                  { name: 'COMPLETED', label: 'Completed' }
                ].map((st, idx, arr) => {
                  const stages = arr.map(a => a.name);
                  const currentIdx = stages.indexOf(idea.maturityStage || 'CONCEPT');
                  const isActive = stages.indexOf(st.name) <= currentIdx;
                  
                  return (
                    <div key={st.name} style={{ 
                      display: 'flex', 
                      flexDirection: 'column', 
                      alignItems: 'center', 
                      zIndex: 2, 
                      position: 'relative', 
                      minWidth: '120px' 
                    }}>
                      <div style={{ 
                        width: '36px', 
                        height: '36px', 
                        borderRadius: '50%', 
                        backgroundColor: isActive ? 'hsl(var(--primary))' : 'hsl(var(--card))', 
                        border: `3px solid ${isActive ? 'hsl(var(--primary))' : 'hsl(var(--border))'}`, 
                        display: 'flex', 
                        alignItems: 'center', 
                        justifyContent: 'center', 
                        color: isActive ? 'hsl(var(--primary-foreground))' : 'hsl(var(--muted-foreground))',
                        fontWeight: 700, 
                        fontSize: '13px',
                        boxShadow: isActive ? 'var(--glow)' : 'none',
                        transition: 'all 0.3s ease'
                      }}>
                        {isActive ? <Check size={16} /> : idx + 1}
                      </div>
                      <span style={{ 
                        fontSize: '12.5px', 
                        fontWeight: isActive ? 600 : 500, 
                        color: isActive ? 'hsl(var(--foreground))' : 'hsl(var(--muted-foreground))',
                        marginTop: '10px',
                        textAlign: 'center'
                      }}>
                        {st.label}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Metrics Row */}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '24px', flexWrap: 'wrap' }}>
              <div className="glass-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <span style={{ fontSize: '11px', color: 'hsl(var(--muted-foreground))', fontWeight: 600, textTransform: 'uppercase' }}>Overall Progress</span>
                <h3 style={{ fontSize: '28px', margin: '8px 0 12px 0' }}>{idea.progressPercentage || 0}%</h3>
                <div style={{ width: '100%', height: '8px', backgroundColor: 'hsl(var(--secondary))', borderRadius: '4px', overflow: 'hidden' }}>
                  <div style={{ width: `${idea.progressPercentage || 0}%`, height: '100%', backgroundColor: 'hsl(var(--primary))', borderRadius: '4px' }}></div>
                </div>
              </div>

              <div className="glass-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <span style={{ fontSize: '11px', color: 'hsl(var(--muted-foreground))', fontWeight: 600, textTransform: 'uppercase' }}>Estimated Effort</span>
                <h3 style={{ fontSize: '28px', margin: '8px 0 0 0' }}>{idea.estimatedEffort || 'Not Defined'}</h3>
                <span style={{ fontSize: '11.5px', color: 'hsl(var(--muted-foreground))', marginTop: '6px' }}>Expected duration to achieve production</span>
              </div>

              <div className="glass-card" style={{ padding: '20px', display: 'flex', flexDirection: 'column', justifyContent: 'center' }}>
                <span style={{ fontSize: '11px', color: 'hsl(var(--muted-foreground))', fontWeight: 600, textTransform: 'uppercase' }}>Priority Level</span>
                <h3 style={{ fontSize: '28px', margin: '8px 0 0 0', color: getPriorityColor(idea.priority) }}>{idea.priority}</h3>
                <span style={{ fontSize: '11.5px', color: 'hsl(var(--muted-foreground))', marginTop: '6px' }}>Urgency for resource allocation</span>
              </div>
            </div>

            {/* SWOT Quadrants Grid */}
            <div className="glass-card" style={{ padding: '28px' }}>
              <h3 style={{ fontSize: '18px', marginBottom: '20px' }}>SWOT Analysis Matrix</h3>
              
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
                {/* Strengths */}
                <div style={{ 
                  backgroundColor: 'rgba(16, 185, 129, 0.03)', 
                  border: '1px solid rgba(16, 185, 129, 0.15)', 
                  padding: '20px', 
                  borderRadius: 'var(--radius)' 
                }}>
                  <h4 style={{ color: '#10b981', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '15.5px', marginBottom: '10px' }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#10b981' }}></span>
                    Strengths (S)
                  </h4>
                  <p style={{ fontSize: '13.5px', lineHeight: '1.6', whiteSpace: 'pre-wrap', color: 'hsl(var(--foreground))' }}>
                    {idea.swotStrengths || 'No strengths outlined. Edit parameters to document capabilities.'}
                  </p>
                </div>

                {/* Weaknesses */}
                <div style={{ 
                  backgroundColor: 'rgba(239, 68, 68, 0.03)', 
                  border: '1px solid rgba(239, 68, 68, 0.15)', 
                  padding: '20px', 
                  borderRadius: 'var(--radius)' 
                }}>
                  <h4 style={{ color: '#ef4444', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '15.5px', marginBottom: '10px' }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#ef4444' }}></span>
                    Weaknesses (W)
                  </h4>
                  <p style={{ fontSize: '13.5px', lineHeight: '1.6', whiteSpace: 'pre-wrap', color: 'hsl(var(--foreground))' }}>
                    {idea.swotWeaknesses || 'No weaknesses outlined. Edit parameters to document vulnerabilities.'}
                  </p>
                </div>

                {/* Opportunities */}
                <div style={{ 
                  backgroundColor: 'rgba(59, 130, 246, 0.03)', 
                  border: '1px solid rgba(59, 130, 246, 0.15)', 
                  padding: '20px', 
                  borderRadius: 'var(--radius)' 
                }}>
                  <h4 style={{ color: '#3b82f6', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '15.5px', marginBottom: '10px' }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#3b82f6' }}></span>
                    Opportunities (O)
                  </h4>
                  <p style={{ fontSize: '13.5px', lineHeight: '1.6', whiteSpace: 'pre-wrap', color: 'hsl(var(--foreground))' }}>
                    {idea.swotOpportunities || 'No opportunities outlined. Edit parameters to document market conditions.'}
                  </p>
                </div>

                {/* Threats */}
                <div style={{ 
                  backgroundColor: 'rgba(245, 158, 11, 0.03)', 
                  border: '1px solid rgba(245, 158, 11, 0.15)', 
                  padding: '20px', 
                  borderRadius: 'var(--radius)' 
                }}>
                  <h4 style={{ color: '#f59e0b', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '15.5px', marginBottom: '10px' }}>
                    <span style={{ width: '8px', height: '8px', borderRadius: '50%', backgroundColor: '#f59e0b' }}></span>
                    Threats (T)
                  </h4>
                  <p style={{ fontSize: '13.5px', lineHeight: '1.6', whiteSpace: 'pre-wrap', color: 'hsl(var(--foreground))' }}>
                    {idea.swotThreats || 'No threats outlined. Edit parameters to document external hazards.'}
                  </p>
                </div>
              </div>
            </div>

            {/* Risk Assessment */}
            <div className="glass-card" style={{ padding: '24px' }}>
              <h3 style={{ fontSize: '16px', marginBottom: '12px', color: 'hsl(var(--foreground))', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <ShieldAlert size={18} style={{ color: '#ef4444' }} />
                Risk Assessment & Mitigation Logs
              </h3>
              <div style={{ backgroundColor: 'hsl(var(--secondary))', padding: '16px', borderRadius: 'var(--radius)', fontSize: '13.5px', lineHeight: '1.6' }}>
                {idea.riskAssessment || 'No risk assessment or mitigation logs defined. Edit parameters to record risk maps.'}
              </div>
              
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '16px' }}>
                <Link to={`/ideas/${idea.id}/edit`} className="btn btn-secondary" style={{ display: 'flex', gap: '8px', fontSize: '13px' }}>
                  <Edit2 size={14} />
                  <span>Edit All Parameters</span>
                </Link>
              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 3: EXPERIMENTS ==================== */}
        {activeTab === 'experiments' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div className="glass-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', flexWrap: 'wrap', gap: '12px', marginBottom: '20px' }}>
                <div>
                  <h2 style={{ fontSize: '18px' }}>Experiments & Validation History</h2>
                  <p style={{ fontSize: '12.5px', color: 'hsl(var(--muted-foreground))', marginTop: '2px' }}>
                    Experiments are recorded against checkpoints to validate key assumptions.
                  </p>
                </div>
                <button onClick={() => setShowExperimentForm(!showExperimentForm)} className="btn btn-primary" style={{ display: 'flex', gap: '6px', fontSize: '13px' }}>
                  <Plus size={16} />
                  <span>Run New Experiment</span>
                </button>
              </div>

              {/* Experiment Creation Form Overlay */}
              {showExperimentForm && (
                <div style={{ border: '1px dashed hsl(var(--border))', padding: '20px', borderRadius: 'var(--radius)', backgroundColor: 'hsl(var(--secondary))', marginBottom: '24px' }}>
                  <h3 style={{ fontSize: '16px', marginBottom: '16px' }}>Run assumptions validation on v{selectedVersion?.versionNumber}.0</h3>
                  <form onSubmit={handleAddExperiment}>
                    <div className="form-group">
                      <label className="form-label">Hypothesis Title *</label>
                      <input 
                        type="text" 
                        className="form-control" 
                        placeholder="e.g. 80% of small farm owners are willing to pay $15/mo for soil node dashboard" 
                        value={expTitle} 
                        onChange={e => setExpTitle(e.target.value)} 
                        required 
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Methodology & Description</label>
                      <textarea 
                        className="form-control" 
                        placeholder="Explain target size, validation channel, criteria for Success..." 
                        value={expDesc} 
                        onChange={e => setExpDesc(e.target.value)} 
                      />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                      <div className="form-group">
                        <label className="form-label">Initial Outcome</label>
                        <select className="form-control" value={expOutcome} onChange={e => setExpOutcome(e.target.value)}>
                          <option value="IN_PROGRESS">In Progress</option>
                          <option value="SUCCESS">Success (Validated)</option>
                          <option value="FAILURE">Failure (Invalidated)</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label className="form-label">Lessons Learned (Initial)</label>
                        <input 
                          type="text" 
                          className="form-control" 
                          placeholder="e.g. Highly receptive to dashboard data, but price sensitive." 
                          value={expLessons}
                          onChange={e => setExpLessons(e.target.value)}
                        />
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                      <button type="submit" className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '13px' }}>Start Experiment</button>
                      <button type="button" onClick={() => setShowExperimentForm(false)} className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '13px' }}>Cancel</button>
                    </div>
                  </form>
                </div>
              )}

              {/* Experiments list Grouped by Version */}
              {idea.versions.some(v => v.experiments && v.experiments.length > 0) ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
                  {idea.versions.map((v) => {
                    if (!v.experiments || v.experiments.length === 0) return null;
                    return (
                      <div key={v.id} style={{ borderTop: '1px solid hsl(var(--border))', paddingTop: '16px' }}>
                        <h4 style={{ fontSize: '13.5px', color: 'hsl(var(--muted-foreground))', textTransform: 'uppercase', letterSpacing: '0.05em', marginBottom: '14px' }}>
                          Version v{v.versionNumber}.0 Checkpoint Experiments
                        </h4>
                        
                        <div style={{ display: 'flex', flexDirection: 'column', gap: '16px' }}>
                          {v.experiments.map((exp) => (
                            <div key={exp.id} style={{ border: '1px solid hsl(var(--border))', padding: '20px', borderRadius: 'var(--radius)' }}>
                              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '8px', flexWrap: 'wrap', gap: '8px' }}>
                                <h5 style={{ fontSize: '15px', fontWeight: 600 }}>{exp.title}</h5>
                                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                                  <span className={`badge badge-${exp.outcome.toLowerCase()}`}>{exp.outcome}</span>
                                  <button onClick={() => handleDeleteExperiment(exp.id)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'hsl(var(--destructive))' }} title="Delete Experiment">
                                    <Trash size={14} />
                                  </button>
                                </div>
                              </div>
                              {exp.description && (
                                <p style={{ fontSize: '13px', color: 'hsl(var(--muted-foreground))', marginBottom: '14px' }}>{exp.description}</p>
                              )}

                              {/* Lessons Learned Section */}
                              <div style={{ margin: '14px 0', padding: '12px', backgroundColor: 'hsl(var(--secondary))', borderRadius: '6px' }}>
                                <span style={{ fontSize: '11px', color: 'hsl(var(--muted-foreground))', fontWeight: 600 }}>LESSONS LEARNED & FINDINGS</span>
                                <LessonsLearnedArea expId={exp.id} initialText={exp.lessonsLearned || ''} onSave={handleSaveLessonsLearned} />
                              </div>

                              {/* Outcome update switcher */}
                              <div style={{ display: 'flex', alignItems: 'center', gap: '12px', borderTop: '1px solid hsl(var(--border))', paddingTop: '12px', fontSize: '12.5px', flexWrap: 'wrap' }}>
                                <span style={{ fontWeight: 600, color: 'hsl(var(--muted-foreground))' }}>Update Outcome:</span>
                                <div style={{ display: 'flex', gap: '6px' }}>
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
                            </div>
                          ))}
                        </div>
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p style={{ color: 'hsl(var(--muted-foreground))', fontSize: '13.5px', fontStyle: 'italic', textAlign: 'center', padding: '20px' }}>
                  No validation experiments have been run for this concept yet. Kick off an experiment to test your hypotheses.
                </p>
              )}
            </div>
          </div>
        )}

        {/* ==================== TAB 4: KANBAN TASKS ==================== */}
        {activeTab === 'tasks' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div className="glass-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <div>
                  <h2 style={{ fontSize: '18px' }}>Action Items (Kanban Board)</h2>
                  <p style={{ fontSize: '12.5px', color: 'hsl(var(--muted-foreground))' }}>
                    Track tasks required to move this concept to subsequent maturity stages. Drag cards or use buttons to transition task states.
                  </p>
                </div>
                <button onClick={() => setShowTaskForm(!showTaskForm)} className="btn btn-primary" style={{ display: 'flex', gap: '6px', fontSize: '13px' }}>
                  <Plus size={16} />
                  <span>Create Task</span>
                </button>
              </div>

              {/* Task Creation Form overlay */}
              {showTaskForm && (
                <div style={{ border: '1px dashed hsl(var(--border))', padding: '20px', borderRadius: 'var(--radius)', backgroundColor: 'hsl(var(--secondary))', marginBottom: '24px' }}>
                  <h3 style={{ fontSize: '16px', marginBottom: '16px' }}>Add Kanban Task</h3>
                  <form onSubmit={handleAddTask}>
                    <div className="form-group">
                      <label className="form-label">Task Title *</label>
                      <input type="text" className="form-control" placeholder="e.g. Conduct interview surveys with 5 orchard managers" value={taskTitle} onChange={e => setTaskTitle(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Description</label>
                      <textarea className="form-control" placeholder="Outline specific task directives..." value={taskDesc} onChange={e => setTaskDesc(e.target.value)} />
                    </div>
                    <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '16px' }}>
                      <div className="form-group">
                        <label className="form-label">Priority</label>
                        <select className="form-control" value={taskPriority} onChange={e => setTaskPriority(e.target.value)}>
                          <option value="LOW">Low</option>
                          <option value="MEDIUM">Medium</option>
                          <option value="HIGH">High</option>
                          <option value="CRITICAL">Critical</option>
                        </select>
                      </div>
                      <div className="form-group">
                        <label className="form-label">Due Date</label>
                        <input type="date" className="form-control" value={taskDueDate} onChange={e => setTaskDueDate(e.target.value)} />
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                      <button type="submit" className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '13px' }}>Create Task</button>
                      <button type="button" onClick={() => setShowTaskForm(false)} className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '13px' }}>Cancel</button>
                    </div>
                  </form>
                </div>
              )}

              {/* Kanban Grid */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px', minHeight: '350px' }}>
                
                {/* Column 1: TODO */}
                <div 
                  onDragOver={e => e.preventDefault()}
                  onDrop={e => handleDrop(e, 'TODO')}
                  style={{ 
                    backgroundColor: 'rgba(255,255,255,0.015)', 
                    border: '1px solid hsl(var(--border))', 
                    borderRadius: 'var(--radius)', 
                    padding: '16px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #3b82f6', paddingBottom: '8px' }}>
                    <span style={{ fontWeight: 700, fontSize: '14px', color: '#3b82f6' }}>To Do</span>
                    <span style={{ fontSize: '12px', fontWeight: 600, backgroundColor: 'hsl(var(--secondary))', padding: '2px 8px', borderRadius: '10px' }}>
                      {tasks.filter(t => t.status === 'TODO').length}
                    </span>
                  </div>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', flexGrow: 1, overflowY: 'auto' }}>
                    {tasks.filter(t => t.status === 'TODO').map(t => (
                      <KanbanCard 
                        key={t.id} 
                        task={t} 
                        onDragStart={handleDragStart}
                        onMoveRight={() => handleUpdateTaskStatus(t.id, 'IN_PROGRESS')}
                        onDelete={handleDeleteTask}
                        getPriorityColor={getPriorityColor}
                      />
                    ))}
                    {tasks.filter(t => t.status === 'TODO').length === 0 && (
                      <div style={{ color: 'hsl(var(--muted-foreground))', fontSize: '12px', fontStyle: 'italic', textAlign: 'center', padding: '24px 0' }}>Drop tasks here</div>
                    )}
                  </div>
                </div>

                {/* Column 2: IN_PROGRESS */}
                <div 
                  onDragOver={e => e.preventDefault()}
                  onDrop={e => handleDrop(e, 'IN_PROGRESS')}
                  style={{ 
                    backgroundColor: 'rgba(255,255,255,0.015)', 
                    border: '1px solid hsl(var(--border))', 
                    borderRadius: 'var(--radius)', 
                    padding: '16px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #f59e0b', paddingBottom: '8px' }}>
                    <span style={{ fontWeight: 700, fontSize: '14px', color: '#f59e0b' }}>In Progress</span>
                    <span style={{ fontSize: '12px', fontWeight: 600, backgroundColor: 'hsl(var(--secondary))', padding: '2px 8px', borderRadius: '10px' }}>
                      {tasks.filter(t => t.status === 'IN_PROGRESS').length}
                    </span>
                  </div>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', flexGrow: 1, overflowY: 'auto' }}>
                    {tasks.filter(t => t.status === 'IN_PROGRESS').map(t => (
                      <KanbanCard 
                        key={t.id} 
                        task={t} 
                        onDragStart={handleDragStart}
                        onMoveLeft={() => handleUpdateTaskStatus(t.id, 'TODO')}
                        onMoveRight={() => handleUpdateTaskStatus(t.id, 'DONE')}
                        onDelete={handleDeleteTask}
                        getPriorityColor={getPriorityColor}
                      />
                    ))}
                    {tasks.filter(t => t.status === 'IN_PROGRESS').length === 0 && (
                      <div style={{ color: 'hsl(var(--muted-foreground))', fontSize: '12px', fontStyle: 'italic', textAlign: 'center', padding: '24px 0' }}>Drop tasks here</div>
                    )}
                  </div>
                </div>

                {/* Column 3: DONE */}
                <div 
                  onDragOver={e => e.preventDefault()}
                  onDrop={e => handleDrop(e, 'DONE')}
                  style={{ 
                    backgroundColor: 'rgba(255,255,255,0.015)', 
                    border: '1px solid hsl(var(--border))', 
                    borderRadius: 'var(--radius)', 
                    padding: '16px',
                    display: 'flex',
                    flexDirection: 'column',
                    gap: '12px'
                  }}
                >
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #10b981', paddingBottom: '8px' }}>
                    <span style={{ fontWeight: 700, fontSize: '14px', color: '#10b981' }}>Completed</span>
                    <span style={{ fontSize: '12px', fontWeight: 600, backgroundColor: 'hsl(var(--secondary))', padding: '2px 8px', borderRadius: '10px' }}>
                      {tasks.filter(t => t.status === 'DONE').length}
                    </span>
                  </div>
                  
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', flexGrow: 1, overflowY: 'auto' }}>
                    {tasks.filter(t => t.status === 'DONE').map(t => (
                      <KanbanCard 
                        key={t.id} 
                        task={t} 
                        onDragStart={handleDragStart}
                        onMoveLeft={() => handleUpdateTaskStatus(t.id, 'IN_PROGRESS')}
                        onDelete={handleDeleteTask}
                        getPriorityColor={getPriorityColor}
                      />
                    ))}
                    {tasks.filter(t => t.status === 'DONE').length === 0 && (
                      <div style={{ color: 'hsl(var(--muted-foreground))', fontSize: '12px', fontStyle: 'italic', textAlign: 'center', padding: '24px 0' }}>Drop tasks here</div>
                    )}
                  </div>
                </div>

              </div>
            </div>
          </div>
        )}

        {/* ==================== TAB 5: ROADMAP ==================== */}
        {activeTab === 'roadmap' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div className="glass-card">
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px' }}>
                <div>
                  <h2 style={{ fontSize: '18px' }}>Milestone roadmap</h2>
                  <p style={{ fontSize: '12.5px', color: 'hsl(var(--muted-foreground))' }}>
                    Establish key execution roadmap dates. Complete milestones sequentially to drive concept evolution.
                  </p>
                </div>
                <button onClick={() => setShowMilestoneForm(!showMilestoneForm)} className="btn btn-primary" style={{ display: 'flex', gap: '6px', fontSize: '13px' }}>
                  <Plus size={16} />
                  <span>Add Milestone</span>
                </button>
              </div>

              {/* Milestone Creation Form */}
              {showMilestoneForm && (
                <div style={{ border: '1px dashed hsl(var(--border))', padding: '20px', borderRadius: 'var(--radius)', backgroundColor: 'hsl(var(--secondary))', marginBottom: '24px' }}>
                  <h3 style={{ fontSize: '16px', marginBottom: '16px' }}>Define Milestone</h3>
                  <form onSubmit={handleAddMilestone}>
                    <div className="form-group">
                      <label className="form-label">Milestone Title *</label>
                      <input type="text" className="form-control" placeholder="e.g. Prototype Node Mesh Completed" value={msTitle} onChange={e => setMsTitle(e.target.value)} required />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Description</label>
                      <textarea className="form-control" placeholder="Detail parameters required to achieve this milestone..." value={msDesc} onChange={e => setMsDesc(e.target.value)} />
                    </div>
                    <div className="form-group">
                      <label className="form-label">Target Date *</label>
                      <input type="date" className="form-control" value={msTargetDate} onChange={e => setMsTargetDate(e.target.value)} required />
                    </div>
                    <div style={{ display: 'flex', gap: '8px', marginTop: '12px' }}>
                      <button type="submit" className="btn btn-primary" style={{ padding: '8px 16px', fontSize: '13px' }}>Create Milestone</button>
                      <button type="button" onClick={() => setShowMilestoneForm(false)} className="btn btn-secondary" style={{ padding: '8px 16px', fontSize: '13px' }}>Cancel</button>
                    </div>
                  </form>
                </div>
              )}

              {/* Milestones timeline list */}
              {milestones && milestones.length > 0 ? (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '16px', position: 'relative', paddingLeft: '20px' }}>
                  {/* Vertical timeline line */}
                  <div style={{ 
                    position: 'absolute', 
                    top: '8px', 
                    bottom: '8px', 
                    left: '8px', 
                    width: '2px', 
                    backgroundColor: 'hsl(var(--border))' 
                  }}></div>

                  {milestones
                    .sort((a, b) => new Date(a.targetDate) - new Date(b.targetDate))
                    .map((ms) => (
                      <div key={ms.id} style={{ display: 'flex', gap: '16px', position: 'relative', alignItems: 'flex-start' }}>
                        {/* Timeline marker */}
                        <div style={{ 
                          width: '18px', 
                          height: '18px', 
                          borderRadius: '50%', 
                          backgroundColor: ms.completed ? 'hsl(var(--success))' : 'hsl(var(--card))', 
                          border: `3px solid ${ms.completed ? 'hsl(var(--success))' : 'hsl(var(--border))'}`, 
                          position: 'absolute',
                          left: '-18px',
                          top: '4px',
                          zIndex: 2,
                          transition: 'all 0.2s ease'
                        }}></div>

                        <div style={{ 
                          flexGrow: 1, 
                          backgroundColor: 'hsl(var(--secondary))', 
                          padding: '16px 20px', 
                          borderRadius: 'var(--radius)',
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          flexWrap: 'wrap',
                          gap: '12px',
                          borderLeft: ms.completed ? '4px solid #10b981' : '4px solid transparent'
                        }}>
                          <div style={{ display: 'flex', gap: '12px', alignItems: 'flex-start' }}>
                            <input 
                              type="checkbox" 
                              checked={ms.completed} 
                              onChange={() => handleToggleMilestone(ms)}
                              style={{ width: '18px', height: '18px', accentColor: 'hsl(var(--primary))', cursor: 'pointer', marginTop: '3px' }} 
                            />
                            <div>
                              <h4 style={{ 
                                fontSize: '15px', 
                                fontWeight: 600, 
                                textDecoration: ms.completed ? 'line-through' : 'none',
                                color: ms.completed ? 'hsl(var(--muted-foreground))' : 'hsl(var(--foreground))'
                              }}>
                                {ms.title}
                              </h4>
                              {ms.description && (
                                <p style={{ fontSize: '13px', color: 'hsl(var(--muted-foreground))', marginTop: '4px' }}>{ms.description}</p>
                              )}
                              <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px', fontSize: '11px', color: 'hsl(var(--muted-foreground))', marginTop: '8px', fontWeight: 600 }}>
                                <Calendar size={12} />
                                Target: {new Date(ms.targetDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric', year: 'numeric' })}
                              </span>
                            </div>
                          </div>
                          
                          <button onClick={() => handleDeleteMilestone(ms.id)} className="btn btn-secondary" style={{ padding: '6px', color: 'hsl(var(--destructive))' }} title="Delete Milestone">
                            <Trash size={14} />
                          </button>
                        </div>
                      </div>
                    ))}
                </div>
              ) : (
                <p style={{ color: 'hsl(var(--muted-foreground))', fontSize: '13.5px', fontStyle: 'italic', textAlign: 'center', padding: '20px' }}>
                  No milestones established. Define key project dates to visualize execution tracks.
                </p>
              )}
            </div>
          </div>
        )}

        {/* ==================== TAB 6: COMPARE VERSIONS ==================== */}
        {activeTab === 'compare' && (
          <div style={{ display: 'flex', flexDirection: 'column', gap: '24px' }}>
            <div className="glass-card">
              <h2 style={{ fontSize: '18px', marginBottom: '16px' }}>Version Diff Comparison</h2>
              <p style={{ fontSize: '12.5px', color: 'hsl(var(--muted-foreground))', marginBottom: '24px' }}>
                Select two historical checkpoints to verify changes, improvements, and parameters side-by-side. Use the restore mechanism to roll back specifications.
              </p>

              {/* Version Selectors Row */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px', marginBottom: '28px' }}>
                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Compare Version A (Primary)</label>
                  <select 
                    className="form-control" 
                    value={compareVerA} 
                    onChange={e => setCompareVerA(parseInt(e.target.value))}
                  >
                    {idea.versions.map(v => (
                      <option key={v.id} value={v.versionNumber}>Version v{v.versionNumber}.0</option>
                    ))}
                  </select>
                </div>

                <div className="form-group" style={{ margin: 0 }}>
                  <label className="form-label">Compare Version B (Reference & Restore)</label>
                  <select 
                    className="form-control" 
                    value={compareVerB} 
                    onChange={e => setCompareVerB(parseInt(e.target.value))}
                  >
                    {idea.versions.map(v => (
                      <option key={v.id} value={v.versionNumber}>Version v{v.versionNumber}.0</option>
                    ))}
                  </select>
                </div>
              </div>

              {/* Comparison Split Columns */}
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '24px' }}>
                
                {/* Column A */}
                <div style={{ border: '1px solid hsl(var(--border))', padding: '20px', borderRadius: 'var(--radius)', backgroundColor: 'rgba(255,255,255,0.01)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid hsl(var(--border))', paddingBottom: '12px', marginBottom: '16px' }}>
                    <h4 style={{ fontSize: '16px', fontWeight: 700 }}>Version v{verADetails?.versionNumber}.0</h4>
                    <span style={{ fontSize: '14px', fontWeight: 800, color: getConfidenceColor(verADetails?.confidenceScore) }}>
                      Confidence: {verADetails?.confidenceScore}%
                    </span>
                  </div>
                  <div style={{ fontSize: '12.5px', color: 'hsl(var(--muted-foreground))', marginBottom: '14px' }}>
                    <strong>Changelog:</strong> {verADetails?.changeLog}
                  </div>
                  <div style={{ 
                    fontSize: '13.5px', 
                    lineHeight: '1.6', 
                    backgroundColor: 'hsl(var(--secondary))', 
                    padding: '16px', 
                    borderRadius: '8px', 
                    minHeight: '200px' 
                  }}>
                    <div dangerouslySetInnerHTML={{ __html: parseMarkdown(verADetails?.description) }} />
                  </div>
                </div>

                {/* Column B */}
                <div style={{ border: '1px solid hsl(var(--border))', padding: '20px', borderRadius: 'var(--radius)', backgroundColor: 'rgba(255,255,255,0.01)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '1px solid hsl(var(--border))', paddingBottom: '12px', marginBottom: '16px' }}>
                    <h4 style={{ fontSize: '16px', fontWeight: 700 }}>Version v{verBDetails?.versionNumber}.0</h4>
                    <span style={{ fontSize: '14px', fontWeight: 800, color: getConfidenceColor(verBDetails?.confidenceScore) }}>
                      Confidence: {verBDetails?.confidenceScore}%
                    </span>
                  </div>
                  <div style={{ fontSize: '12.5px', color: 'hsl(var(--muted-foreground))', marginBottom: '14px' }}>
                    <strong>Changelog:</strong> {verBDetails?.changeLog}
                  </div>
                  <div style={{ 
                    fontSize: '13.5px', 
                    lineHeight: '1.6', 
                    backgroundColor: 'hsl(var(--secondary))', 
                    padding: '16px', 
                    borderRadius: '8px', 
                    minHeight: '200px' 
                  }}>
                    <div dangerouslySetInnerHTML={{ __html: parseMarkdown(verBDetails?.description) }} />
                  </div>
                  
                  <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '16px' }}>
                    <button 
                      onClick={() => handleRestoreVersion(verBDetails.versionNumber)}
                      className="btn btn-primary" 
                      style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px' }}
                    >
                      <RotateCcw size={14} />
                      <span>Restore to Version v{verBDetails?.versionNumber}.0</span>
                    </button>
                  </div>
                </div>

              </div>
            </div>
          </div>
        )}

      </div>
    </div>
  );
}

// Inline component to manage inline lessons learned updates
function LessonsLearnedArea({ expId, initialText, onSave }) {
  const [text, setText] = useState(initialText);
  const [isEditing, setIsEditing] = useState(false);

  useEffect(() => {
    setText(initialText);
  }, [initialText]);

  if (isEditing) {
    return (
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginTop: '6px' }}>
        <textarea 
          className="form-control" 
          value={text} 
          onChange={e => setText(e.target.value)}
          rows="2"
          style={{ fontSize: '12.5px', minHeight: '60px' }}
        />
        <div style={{ display: 'flex', gap: '6px', justifyContent: 'flex-end' }}>
          <button 
            onClick={() => { onSave(expId, text); setIsEditing(false); }} 
            className="btn btn-primary" 
            style={{ padding: '4px 10px', fontSize: '11px' }}
          >
            Save
          </button>
          <button 
            onClick={() => { setText(initialText); setIsEditing(false); }} 
            className="btn btn-secondary" 
            style={{ padding: '4px 10px', fontSize: '11px' }}
          >
            Cancel
          </button>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px', marginTop: '6px' }}>
      <p style={{ fontSize: '13px', margin: 0, fontStyle: 'italic', color: text ? 'hsl(var(--foreground))' : 'hsl(var(--muted-foreground))' }}>
        {text || "No findings recorded. Click edit to save experiment results."}
      </p>
      <button 
        onClick={() => setIsEditing(true)} 
        className="btn btn-secondary" 
        style={{ padding: '3px 8px', fontSize: '11px', flexShrink: 0 }}
      >
        Edit
      </button>
    </div>
  );
}

// Kanban Card UI Component
function KanbanCard({ task, onDragStart, onMoveLeft, onMoveRight, onDelete, getPriorityColor }) {
  return (
    <div 
      draggable
      onDragStart={e => onDragStart(e, task.id)}
      className="glass-card"
      style={{
        padding: '14px',
        backgroundColor: 'hsl(var(--card))',
        border: '1px solid hsl(var(--border))',
        cursor: 'grab',
        display: 'flex',
        flexDirection: 'column',
        gap: '8px',
        transition: 'all 0.2s ease',
        boxShadow: 'none'
      }}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', gap: '8px' }}>
        <h5 style={{ fontSize: '13.5px', fontWeight: 600, margin: 0, lineHeight: '1.4' }}>{task.title}</h5>
        <button 
          onClick={() => onDelete(task.id)}
          style={{ background: 'none', border: 'none', cursor: 'pointer', color: 'hsl(var(--muted-foreground))', padding: '2px' }}
          title="Delete Task"
        >
          <Trash size={12} />
        </button>
      </div>
      
      {task.description && (
        <p style={{ fontSize: '12px', color: 'hsl(var(--muted-foreground))', margin: 0, display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical', overflow: 'hidden' }}>
          {task.description}
        </p>
      )}

      {/* Footer details */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginTop: '4px', flexWrap: 'wrap', gap: '6px' }}>
        <div style={{ display: 'flex', gap: '6px', alignItems: 'center' }}>
          <span className="badge" style={{ fontSize: '9px', padding: '2px 6px', backgroundColor: `${getPriorityColor(task.priority)}15`, color: getPriorityColor(task.priority) }}>
            {task.priority}
          </span>
          {task.dueDate && (
            <span style={{ fontSize: '10px', color: 'hsl(var(--muted-foreground))', display: 'inline-flex', alignItems: 'center', gap: '2px' }}>
              <Clock size={10} />
              {new Date(task.dueDate).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })}
            </span>
          )}
        </div>

        {/* Manual movement controls */}
        <div style={{ display: 'flex', gap: '4px' }}>
          {onMoveLeft && (
            <button onClick={onMoveLeft} className="btn btn-secondary" style={{ padding: '3px 6px', fontSize: '9px' }} title="Move back">
              &larr;
            </button>
          )}
          {onMoveRight && (
            <button onClick={onMoveRight} className="btn btn-secondary" style={{ padding: '3px 6px', fontSize: '9px' }} title="Move forward">
              &rarr;
            </button>
          )}
        </div>
      </div>
    </div>
  );
}
