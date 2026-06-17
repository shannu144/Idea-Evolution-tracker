import React, { useState, useEffect, useRef } from 'react';
import { useNavigate, useParams, Link } from 'react-router-dom';
import { api } from '../services/api';
import { ArrowLeft, Lightbulb, Save, AlertTriangle, HelpCircle, History, RotateCcw } from 'lucide-react';

export default function CreateEditIdea({ currentUser }) {
  const navigate = useNavigate();
  const { id } = useParams();
  const isEditMode = !!id;

  // Form states
  const [title, setTitle] = useState('');
  const [summary, setSummary] = useState('');
  const [tags, setTags] = useState('');
  const [category, setCategory] = useState('SaaS');
  const [priority, setPriority] = useState('MEDIUM');
  const [maturityStage, setMaturityStage] = useState('CONCEPT');
  const [progressPercentage, setProgressPercentage] = useState(0);
  const [estimatedEffort, setEstimatedEffort] = useState('');
  const [isPublic, setIsPublic] = useState(true);
  const [isPinned, setIsPinned] = useState(false);

  // SWOT Analysis
  const [swotStrengths, setSwotStrengths] = useState('');
  const [swotWeaknesses, setSwotWeaknesses] = useState('');
  const [swotOpportunities, setSwotOpportunities] = useState('');
  const [swotThreats, setSwotThreats] = useState('');
  const [riskAssessment, setRiskAssessment] = useState('');

  // Initial version fields (only for creation mode)
  const [description, setDescription] = useState('');
  const [confidenceScore, setConfidenceScore] = useState(50);

  // Loading & UX states
  const [isLoading, setIsLoading] = useState(isEditMode);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [error, setError] = useState(null);
  const [showDraftBanner, setShowDraftBanner] = useState(false);
  const [draftSavedAt, setDraftSavedAt] = useState('');

  // Ref to track baseline values for avoiding redundant auto-saves
  const lastSavedDataRef = useRef({});

  // 1. Fetch data on edit mode
  useEffect(() => {
    if (isEditMode) {
      async function fetchIdea() {
        try {
          setIsLoading(true);
          const data = await api.getIdea(id);
          setTitle(data.title || '');
          setSummary(data.summary || '');
          setTags(data.tags || '');
          setCategory(data.category || 'SaaS');
          setPriority(data.priority || 'MEDIUM');
          setMaturityStage(data.maturityStage || 'CONCEPT');
          setProgressPercentage(data.progressPercentage || 0);
          setEstimatedEffort(data.estimatedEffort || '');
          setIsPublic(data.isPublic !== false);
          setIsPinned(!!data.isPinned);
          setSwotStrengths(data.swotStrengths || '');
          setSwotWeaknesses(data.swotWeaknesses || '');
          setSwotOpportunities(data.swotOpportunities || '');
          setSwotThreats(data.swotThreats || '');
          setRiskAssessment(data.riskAssessment || '');

          // Record baseline
          lastSavedDataRef.current = {
            title: data.title,
            summary: data.summary,
            tags: data.tags,
            category: data.category,
            priority: data.priority,
            maturityStage: data.maturityStage,
            progressPercentage: data.progressPercentage,
            estimatedEffort: data.estimatedEffort,
            isPublic: data.isPublic !== false,
            isPinned: !!data.isPinned,
            swotStrengths: data.swotStrengths,
            swotWeaknesses: data.swotWeaknesses,
            swotOpportunities: data.swotOpportunities,
            swotThreats: data.swotThreats,
            riskAssessment: data.riskAssessment,
          };
        } catch (err) {
          console.error("Failed to load idea for editing", err);
          setError("Failed to load idea details. It might have been deleted.");
        } finally {
          setIsLoading(false);
        }
      }
      fetchIdea();
    }
  }, [id, isEditMode]);

  // 2. Draft recovery check on mount
  useEffect(() => {
    const draftKey = isEditMode ? `draft_idea_edit_${id}` : 'draft_idea';
    const savedDraft = localStorage.getItem(draftKey);
    if (savedDraft) {
      setShowDraftBanner(true);
    }
  }, [id, isEditMode]);

  // 3. Auto-save Effect (Runs every 10 seconds)
  useEffect(() => {
    const timer = setInterval(() => {
      const draftKey = isEditMode ? `draft_idea_edit_${id}` : 'draft_idea';
      
      const currentFormState = {
        title,
        summary,
        tags,
        category,
        priority,
        maturityStage,
        progressPercentage,
        estimatedEffort,
        isPublic,
        isPinned,
        swotStrengths,
        swotWeaknesses,
        swotOpportunities,
        swotThreats,
        riskAssessment,
        // Only creation mode
        description,
        confidenceScore,
        timestamp: new Date().toLocaleTimeString()
      };

      // Simple check: don't save empty templates or identical data
      if (!title.trim() && !summary.trim() && !description.trim()) {
        return; 
      }

      // Skip saving if matches what we loaded (in edit mode)
      if (isEditMode) {
        const baseline = lastSavedDataRef.current;
        const isIdentical = 
          baseline.title === title &&
          baseline.summary === summary &&
          baseline.tags === tags &&
          baseline.category === category &&
          baseline.priority === priority &&
          baseline.maturityStage === maturityStage &&
          baseline.progressPercentage === progressPercentage &&
          baseline.estimatedEffort === estimatedEffort &&
          baseline.isPublic === isPublic &&
          baseline.isPinned === isPinned &&
          baseline.swotStrengths === swotStrengths &&
          baseline.swotWeaknesses === swotWeaknesses &&
          baseline.swotOpportunities === swotOpportunities &&
          baseline.swotThreats === swotThreats &&
          baseline.riskAssessment === riskAssessment;

        if (isIdentical) return;
      }

      localStorage.setItem(draftKey, JSON.stringify(currentFormState));
      const now = new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' });
      setDraftSavedAt(now);
    }, 10000);

    return () => clearInterval(timer);
  }, [
    title, summary, tags, category, priority, maturityStage, progressPercentage, 
    estimatedEffort, isPublic, isPinned, swotStrengths, swotWeaknesses, 
    swotOpportunities, swotThreats, riskAssessment, description, confidenceScore, 
    id, isEditMode
  ]);

  const handleRestoreDraft = () => {
    const draftKey = isEditMode ? `draft_idea_edit_${id}` : 'draft_idea';
    const savedDraft = localStorage.getItem(draftKey);
    if (savedDraft) {
      try {
        const draft = JSON.parse(savedDraft);
        setTitle(draft.title || '');
        setSummary(draft.summary || '');
        setTags(draft.tags || '');
        setCategory(draft.category || 'SaaS');
        setPriority(draft.priority || 'MEDIUM');
        setMaturityStage(draft.maturityStage || 'CONCEPT');
        setProgressPercentage(draft.progressPercentage || 0);
        setEstimatedEffort(draft.estimatedEffort || '');
        setIsPublic(draft.isPublic !== false);
        setIsPinned(!!draft.isPinned);
        setSwotStrengths(draft.swotStrengths || '');
        setSwotWeaknesses(draft.swotWeaknesses || '');
        setSwotOpportunities(draft.swotOpportunities || '');
        setSwotThreats(draft.swotThreats || '');
        setRiskAssessment(draft.riskAssessment || '');

        if (!isEditMode) {
          setDescription(draft.description || '');
          setConfidenceScore(draft.confidenceScore ?? 50);
        }
        
        setDraftSavedAt(draft.timestamp || 'restored');
      } catch (err) {
        console.error("Failed to parse draft", err);
      }
    }
    setShowDraftBanner(false);
  };

  const handleDismissDraft = () => {
    const draftKey = isEditMode ? `draft_idea_edit_${id}` : 'draft_idea';
    localStorage.removeItem(draftKey);
    setShowDraftBanner(false);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!title.trim() || !summary.trim()) {
      setError("Please fill in all required fields.");
      return;
    }
    if (!isEditMode && !description.trim()) {
      setError("Please fill in the concept description.");
      return;
    }

    setIsSubmitting(true);
    setError(null);

    const payload = {
      title,
      summary,
      tags,
      category,
      priority,
      maturityStage,
      progressPercentage: parseInt(progressPercentage, 10),
      estimatedEffort,
      isPublic,
      isPinned,
      swotStrengths,
      swotWeaknesses,
      swotOpportunities,
      swotThreats,
      riskAssessment,
      userId: currentUser?.userId || 1
    };

    // If creating, we append description & confidenceScore for Version 1
    if (!isEditMode) {
      payload.description = description;
      payload.confidenceScore = confidenceScore;
    } else {
      payload.id = parseInt(id, 10);
    }

    try {
      let result;
      if (isEditMode) {
        result = await api.updateIdea(id, payload);
      } else {
        result = await api.createIdea(payload);
      }

      // Success -> clear draft
      const draftKey = isEditMode ? `draft_idea_edit_${id}` : 'draft_idea';
      localStorage.removeItem(draftKey);

      navigate(`/ideas/${result.id}`);
    } catch (err) {
      console.error("Failed to save idea", err);
      if (err.response?.data?.errors) {
        const errorMsgs = Object.values(err.response.data.errors).join(', ');
        setError(`Validation Error: ${errorMsgs}`);
      } else {
        setError(err.response?.data?.message || "An error occurred while saving the idea.");
      }
    } finally {
      setIsSubmitting(false);
    }
  };

  if (isLoading) {
    return (
      <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '60vh' }}>
        <div style={{ fontSize: '18px', fontWeight: 600, color: 'hsl(var(--muted-foreground))' }}>Retrieving concept board state...</div>
      </div>
    );
  }

  return (
    <div className="animated-fade" style={{ maxWidth: '1000px', margin: '0 auto', paddingBottom: '60px' }}>
      {/* Back button */}
      <Link to={isEditMode ? `/ideas/${id}` : '/ideas'} style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', color: 'hsl(var(--muted-foreground))', textDecoration: 'none', marginBottom: '24px', fontSize: '14px', fontWeight: 500 }}>
        <ArrowLeft size={16} /> Back to {isEditMode ? 'Idea Details' : 'Portfolio'}
      </Link>

      {/* Draft Notification Banner */}
      {showDraftBanner && (
        <div className="glass-card" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', border: '1px solid hsl(var(--primary))', padding: '16px 24px', marginBottom: '24px', backgroundColor: 'rgba(139, 92, 246, 0.05)' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <History size={20} style={{ color: 'hsl(var(--primary))' }} />
            <div>
              <h4 style={{ fontSize: '15px', fontWeight: 600 }}>Unsaved Draft Detected</h4>
              <p style={{ fontSize: '12px', color: 'hsl(var(--muted-foreground))' }}>We found a local draft from your last session. Would you like to restore it?</p>
            </div>
          </div>
          <div style={{ display: 'flex', gap: '8px' }}>
            <button onClick={handleRestoreDraft} className="btn btn-primary" style={{ padding: '6px 12px', fontSize: '12px' }}>
              Restore Draft
            </button>
            <button onClick={handleDismissDraft} className="btn btn-secondary" style={{ padding: '6px 12px', fontSize: '12px' }}>
              Dismiss
            </button>
          </div>
        </div>
      )}

      {/* Form Card */}
      <div className="glass-card" style={{ padding: '32px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap', gap: '16px', marginBottom: '24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
            <div className="stat-icon" style={{ backgroundColor: 'rgba(139, 92, 246, 0.15)', color: 'hsl(var(--primary))' }}>
              <Lightbulb size={24} />
            </div>
            <div>
              <h1 style={{ fontSize: '26px' }}>{isEditMode ? 'Evolution board — Edit parameters' : 'Inception memo — Create concept'}</h1>
              <p style={{ fontSize: '13px', color: 'hsl(var(--muted-foreground))' }}>
                {isEditMode 
                  ? 'Refine attributes and SWOT structures. Description evolution must be committed via New Versions.' 
                  : 'Establish a new concept. This initiates Version 1.0 of its timeline.'}
              </p>
            </div>
          </div>

          {draftSavedAt && (
            <span style={{ fontSize: '11px', color: 'hsl(var(--muted-foreground))', fontStyle: 'italic', backgroundColor: 'hsl(var(--secondary))', padding: '4px 8px', borderRadius: '4px' }}>
              Draft auto-saved at {draftSavedAt}
            </span>
          )}
        </div>

        {error && (
          <div style={{ padding: '12px 16px', backgroundColor: 'rgba(239, 68, 68, 0.1)', color: '#ef4444', borderRadius: 'var(--radius)', fontSize: '13px', fontWeight: 600, marginBottom: '24px', display: 'flex', gap: '8px', alignItems: 'center' }}>
            <AlertTriangle size={16} />
            <span>{error}</span>
          </div>
        )}

        <form onSubmit={handleSubmit}>
          {/* Section 1: Basic Information */}
          <h3 style={{ fontSize: '16px', borderBottom: '1px solid hsl(var(--border))', paddingBottom: '8px', marginBottom: '16px', color: 'hsl(var(--primary))' }}>1. Basic Specifications</h3>
          
          <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '20px', marginBottom: '20px' }}>
            <div className="form-group" style={{ margin: 0 }}>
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

            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Category</label>
              <select className="form-control" value={category} onChange={e => setCategory(e.target.value)}>
                <option value="SaaS">SaaS (Software)</option>
                <option value="Hardware">Hardware (IoT/Physical)</option>
                <option value="Mobile">Mobile Application</option>
                <option value="Fintech">Financial Technology</option>
                <option value="GreenTech">Sustainability & Climate</option>
                <option value="Biotech">Health & Biotechnology</option>
                <option value="Other">Other Category</option>
              </select>
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Elevator Summary (1-2 sentence core value proposition) *</label>
            <input 
              type="text" 
              className="form-control" 
              placeholder="e.g. Uses low-cost soil moisture nodes and machine learning to optimize water utilization in commercial orchards." 
              value={summary}
              onChange={e => setSummary(e.target.value)}
              maxLength={255}
              required
            />
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Categories / Tags (comma-separated)</label>
              <input 
                type="text" 
                className="form-control" 
                placeholder="e.g. IoT, GreenTech, Agriculture" 
                value={tags}
                onChange={e => setTags(e.target.value)}
              />
            </div>
            
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Estimated Effort (e.g. 2 weeks, 3 months)</label>
              <input 
                type="text" 
                className="form-control" 
                placeholder="e.g. 3 weeks, 2 months" 
                value={estimatedEffort}
                onChange={e => setEstimatedEffort(e.target.value)}
              />
            </div>
          </div>

          {/* Section 2: Management Parameters */}
          <h3 style={{ fontSize: '16px', borderBottom: '1px solid hsl(var(--border))', paddingBottom: '8px', marginBottom: '16px', marginTop: '32px', color: 'hsl(var(--primary))' }}>2. Project Metrics & Access</h3>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '20px', marginBottom: '20px' }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Priority Level</label>
              <select className="form-control" value={priority} onChange={e => setPriority(e.target.value)}>
                <option value="LOW">Low Priority</option>
                <option value="MEDIUM">Medium Priority</option>
                <option value="HIGH">High Priority</option>
                <option value="CRITICAL">Critical Priority</option>
              </select>
            </div>

            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label">Maturity Stage</label>
              <select className="form-control" value={maturityStage} onChange={e => setMaturityStage(e.target.value)}>
                <option value="CONCEPT">Concept / Ideation</option>
                <option value="PROTOTYPE">Prototype / MVP</option>
                <option value="TESTING">Testing & Validation</option>
                <option value="PRODUCTION">Production Ready</option>
                <option value="COMPLETED">Completed / In Market</option>
              </select>
            </div>

            <div className="form-group" style={{ margin: 0 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                <label className="form-label">Overall Progress</label>
                <span style={{ fontSize: '13px', fontWeight: 600 }}>{progressPercentage}%</span>
              </div>
              <input 
                type="range" 
                min="0" 
                max="100" 
                className="form-control" 
                value={progressPercentage}
                onChange={e => setProgressPercentage(parseInt(e.target.value, 10))}
                style={{ padding: 0, height: '8px', background: 'hsl(var(--secondary))', cursor: 'pointer', marginTop: '6px' }}
              />
            </div>
          </div>

          <div style={{ display: 'flex', gap: '32px', backgroundColor: 'hsl(var(--secondary))', padding: '16px', borderRadius: 'var(--radius)', marginBottom: '24px' }}>
            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontSize: '14px', fontWeight: 500 }}>
              <input 
                type="checkbox" 
                checked={isPublic} 
                onChange={e => setIsPublic(e.target.checked)}
                style={{ width: '18px', height: '18px', accentColor: 'hsl(var(--primary))' }}
              />
              <div>
                <span>Public Listing</span>
                <p style={{ fontSize: '11px', color: 'hsl(var(--muted-foreground))', fontWeight: 400 }}>Make this concept visible to all users on the dashboard.</p>
              </div>
            </label>

            <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer', fontSize: '14px', fontWeight: 500 }}>
              <input 
                type="checkbox" 
                checked={isPinned} 
                onChange={e => setIsPinned(e.target.checked)}
                style={{ width: '18px', height: '18px', accentColor: 'hsl(var(--primary))' }}
              />
              <div>
                <span>Pin to Dashboard</span>
                <p style={{ fontSize: '11px', color: 'hsl(var(--muted-foreground))', fontWeight: 400 }}>Pin this idea to the top of your workspace lists.</p>
              </div>
            </label>
          </div>

          {/* Section 3: SWOT Analysis */}
          <h3 style={{ fontSize: '16px', borderBottom: '1px solid hsl(var(--border))', paddingBottom: '8px', marginBottom: '16px', marginTop: '32px', color: 'hsl(var(--primary))' }}>3. Strategic SWOT Assessment</h3>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label" style={{ color: '#10b981' }}>Strengths (S)</label>
              <textarea 
                className="form-control" 
                rows="3" 
                placeholder="What internal advantages or competencies exist? (e.g. low licensing fees, deep domain expertise)" 
                value={swotStrengths}
                onChange={e => setSwotStrengths(e.target.value)}
              />
            </div>

            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label" style={{ color: '#ef4444' }}>Weaknesses (W)</label>
              <textarea 
                className="form-control" 
                rows="3" 
                placeholder="What internal limitations need mitigation? (e.g. requires expensive sensors, lack of mobile dev)" 
                value={swotWeaknesses}
                onChange={e => setSwotWeaknesses(e.target.value)}
              />
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label" style={{ color: '#3b82f6' }}>Opportunities (O)</label>
              <textarea 
                className="form-control" 
                rows="3" 
                placeholder="What external conditions facilitate expansion? (e.g. new environmental grant regulations)" 
                value={swotOpportunities}
                onChange={e => setSwotOpportunities(e.target.value)}
              />
            </div>

            <div className="form-group" style={{ margin: 0 }}>
              <label className="form-label" style={{ color: '#f59e0b' }}>Threats (T)</label>
              <textarea 
                className="form-control" 
                rows="3" 
                placeholder="What external factors challenge viability? (e.g. copycats with higher capital, supply chain delays)" 
                value={swotThreats}
                onChange={e => setSwotThreats(e.target.value)}
              />
            </div>
          </div>

          <div className="form-group">
            <label className="form-label">Risk Assessment & Mitigation Strategy</label>
            <textarea 
              className="form-control" 
              rows="3" 
              placeholder="Outline risk levels and what actions will safeguard execution..." 
              value={riskAssessment}
              onChange={e => setRiskAssessment(e.target.value)}
            />
          </div>

          {/* Section 4: Initial Version 1.0 (Only when creating) */}
          {!isEditMode && (
            <>
              <h3 style={{ fontSize: '16px', borderBottom: '1px solid hsl(var(--border))', paddingBottom: '8px', marginBottom: '16px', marginTop: '32px', color: 'hsl(var(--primary))' }}>4. Initial Version 1.0 Specs</h3>

              <div className="form-group">
                <label className="form-label">Detailed Concept Outline (Markdown supported) *</label>
                <textarea 
                  className="form-control" 
                  rows="6"
                  placeholder="State the core hypothesis, features, target users, and architectural description..." 
                  value={description}
                  onChange={e => setDescription(e.target.value)}
                  required
                />
              </div>

              <div className="form-group">
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                  <label className="form-label">Initial Confidence rating</label>
                  <span style={{ fontSize: '16px', fontWeight: 700, color: 'hsl(var(--primary))' }}>{confidenceScore}%</span>
                </div>
                <input 
                  type="range" 
                  min="0" 
                  max="100" 
                  className="form-control"
                  value={confidenceScore}
                  onChange={e => setConfidenceScore(parseInt(e.target.value, 10))}
                  style={{ padding: 0, height: '8px', background: 'hsl(var(--secondary))', cursor: 'pointer' }}
                />
              </div>
            </>
          )}

          {isEditMode && (
            <div style={{ marginTop: '20px', padding: '16px', backgroundColor: 'rgba(59, 130, 246, 0.08)', borderRadius: 'var(--radius)', border: '1px solid rgba(59, 130, 246, 0.15)', display: 'flex', alignItems: 'center', gap: '12px' }}>
              <History size={20} style={{ color: '#3b82f6', flexShrink: 0 }} />
              <p style={{ fontSize: '12.5px', color: 'hsl(var(--muted-foreground))', margin: 0 }}>
                <strong>Note:</strong> Editing here modifies parameters and strategic SWOT tables. To change the core outline/details text, visit the idea details page and select <strong>Evolve (New Version)</strong> to record an evolutionary checkpoint.
              </p>
            </div>
          )}

          {/* Action buttons */}
          <div style={{ display: 'flex', gap: '12px', marginTop: '40px', borderTop: '1px solid hsl(var(--border))', paddingTop: '24px' }}>
            <button type="submit" disabled={isSubmitting} className="btn btn-primary" style={{ display: 'flex', gap: '8px' }}>
              <Save size={16} />
              <span>{isSubmitting ? 'Saving Concept...' : isEditMode ? 'Update Parameters' : 'Create Concept'}</span>
            </button>
            <Link to={isEditMode ? `/ideas/${id}` : '/ideas'} className="btn btn-secondary">Cancel</Link>
          </div>
        </form>
      </div>
    </div>
  );
}
