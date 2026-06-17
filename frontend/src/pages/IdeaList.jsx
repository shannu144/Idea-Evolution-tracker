import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { 
  Search, Star, FileSpreadsheet, Eye, Plus, ChevronLeft, ChevronRight, 
  Tag, Pin, Lock, Globe, Flag, Compass 
} from 'lucide-react';

export default function IdeaList() {
  const [ideas, setIdeas] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(true);

  // Filters state
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [category, setCategory] = useState('');
  const [priority, setPriority] = useState('');
  const [tag, setTag] = useState('');
  const [bookmarked, setBookmarked] = useState('');
  const [isPublic, setIsPublic] = useState('');
  const [isPinned, setIsPinned] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortDir, setSortDir] = useState('desc');
  const [page, setPage] = useState(0);
  const size = 6;

  const fetchIdeas = useCallback(async () => {
    setLoading(true);
    try {
      const params = {
        page,
        size,
        sortBy,
        sortDir,
        ...(search && { search }),
        ...(status && { status }),
        ...(category && { category }),
        ...(priority && { priority }),
        ...(tag && { tag }),
        ...(bookmarked !== '' && { bookmarked: bookmarked === 'true' }),
        ...(isPublic !== '' && { isPublic: isPublic === 'true' }),
        ...(isPinned !== '' && { isPinned: isPinned === 'true' }),
      };
      const data = await api.getIdeas(params);
      setIdeas(data.content);
      setTotalPages(data.totalPages);
      setTotalElements(data.totalElements);
    } catch (err) {
      console.error("Error fetching ideas portfolio", err);
    } finally {
      setLoading(false);
    }
  }, [page, sortBy, sortDir, search, status, category, priority, tag, bookmarked, isPublic, isPinned]);

  useEffect(() => {
    fetchIdeas();
  }, [fetchIdeas]);

  const handleBookmarkToggle = async (e, ideaId) => {
    e.preventDefault();
    setIdeas(prev => prev.map(idea => 
      idea.id === ideaId ? { ...idea, isBookmarked: !idea.isBookmarked } : idea
    ));
    try {
      await api.toggleBookmark(ideaId);
    } catch (err) {
      console.error("Failed to toggle bookmark", err);
      fetchIdeas();
    }
  };

  const handleExportCSV = () => {
    window.location.href = api.getExportCSVUrl();
  };

  const getPriorityColor = (level) => {
    switch (level) {
      case 'CRITICAL': return '#ef4444';
      case 'HIGH': return '#f59e0b';
      case 'MEDIUM': return '#3b82f6';
      default: return 'hsl(var(--muted-foreground))';
    }
  };

  return (
    <div className="animated-fade">
      {/* Page Header */}
      <div className="header-actions">
        <div>
          <h1 style={{ fontSize: '32px', marginBottom: '8px' }}>Concept Portfolio</h1>
          <p style={{ color: 'hsl(var(--muted-foreground))' }}>Advanced search, custom sorting, and multi-parameter filtering across workspace drafts.</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={handleExportCSV} className="btn btn-secondary">
            <FileSpreadsheet size={16} />
            <span>Export CSV</span>
          </button>
          <Link to="/ideas/new" className="btn btn-primary">
            <Plus size={16} />
            <span>New Concept</span>
          </Link>
        </div>
      </div>

      {/* Advanced Filters Block */}
      <div className="glass-card" style={{ padding: '24px', marginBottom: '24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '16px' }}>
          {/* Search */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Search Query</label>
            <div style={{ position: 'relative' }}>
              <input
                type="text"
                placeholder="Search keywords..."
                className="form-control"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(0); }}
                style={{ width: '100%', paddingLeft: '36px' }}
              />
              <Search size={14} style={{ position: 'absolute', left: '12px', top: '15px', color: 'hsl(var(--muted-foreground))' }} />
            </div>
          </div>

          {/* Category */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Category</label>
            <select className="form-control" value={category} onChange={(e) => { setCategory(e.target.value); setPage(0); }} style={{ width: '100%' }}>
              <option value="">All Categories</option>
              <option value="SaaS">SaaS</option>
              <option value="Hardware">Hardware</option>
              <option value="Mobile">Mobile App</option>
              <option value="Fintech">Fintech</option>
              <option value="GreenTech">GreenTech</option>
              <option value="Security">Security</option>
              <option value="Agriculture">Agriculture</option>
            </select>
          </div>

          {/* Maturity */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Maturity Phase</label>
            <select className="form-control" value={status} onChange={(e) => { setStatus(e.target.value); setPage(0); }} style={{ width: '100%' }}>
              <option value="">All States</option>
              <option value="DRAFT">Draft</option>
              <option value="ACTIVE">Active</option>
              <option value="COMPLETED">Completed</option>
              <option value="ARCHIVED">Archived</option>
            </select>
          </div>

          {/* Priority */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Priority Level</label>
            <select className="form-control" value={priority} onChange={(e) => { setPriority(e.target.value); setPage(0); }} style={{ width: '100%' }}>
              <option value="">All Priorities</option>
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
              <option value="CRITICAL">Critical</option>
            </select>
          </div>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px' }}>
          {/* Tag search */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Specific Tag</label>
            <input
              type="text"
              placeholder="e.g. AI, Green"
              className="form-control"
              value={tag}
              onChange={(e) => { setTag(e.target.value); setPage(0); }}
              style={{ width: '100%' }}
            />
          </div>

          {/* Bookmarked */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Starred status</label>
            <select className="form-control" value={bookmarked} onChange={(e) => { setBookmarked(e.target.value); setPage(0); }} style={{ width: '100%' }}>
              <option value="">All Faves</option>
              <option value="true">Starred Only</option>
              <option value="false">Unstarred Only</option>
            </select>
          </div>

          {/* Public / Private */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Visibility</label>
            <select className="form-control" value={isPublic} onChange={(e) => { setIsPublic(e.target.value); setPage(0); }} style={{ width: '100%' }}>
              <option value="">All Visibility</option>
              <option value="true">Public Only</option>
              <option value="false">Private Only</option>
            </select>
          </div>

          {/* Pinned status */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Pinned Status</label>
            <select className="form-control" value={isPinned} onChange={(e) => { setIsPinned(e.target.value); setPage(0); }} style={{ width: '100%' }}>
              <option value="">All Pinned</option>
              <option value="true">Pinned Only</option>
              <option value="false">Unpinned Only</option>
            </select>
          </div>

          {/* Sort selection */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Sort Listing</label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <select className="form-control" value={sortBy} onChange={(e) => { setSortBy(e.target.value); setPage(0); }} style={{ flexGrow: 1 }}>
                <option value="createdAt">Created Date</option>
                <option value="updatedAt">Last Updated</option>
                <option value="title">Title</option>
              </select>
              <button 
                onClick={() => { setSortDir(prev => prev === 'asc' ? 'desc' : 'asc'); setPage(0); }} 
                className="btn btn-secondary" 
                style={{ padding: '10px 14px' }}
              >
                {sortDir === 'asc' ? '▲' : '▼'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Idea Cards Grid */}
      {loading ? (
        <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', height: '40vh' }}>
          <div style={{ fontSize: '16px', fontWeight: 600, color: 'hsl(var(--muted-foreground))' }}>Filtering database index...</div>
        </div>
      ) : ideas.length === 0 ? (
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '48px', color: 'hsl(var(--muted-foreground))' }}>
          <h3>No ideas matched your parameters</h3>
          <p style={{ marginTop: '8px' }}>Try resetting some filters or creating a new evolutionary concept.</p>
        </div>
      ) : (
        <>
          <div className="idea-grid">
            {ideas.map((idea) => (
              <div key={idea.id} className="glass-card" style={{ 
                display: 'flex', 
                flexDirection: 'column', 
                minHeight: '340px', 
                padding: '24px', 
                position: 'relative',
                border: idea.isPinned ? '1px solid hsl(var(--primary))' : '1px solid hsl(var(--border))',
                boxShadow: idea.isPinned ? '0 0 20px rgba(139, 92, 246, 0.1)' : 'none'
              }}>
                {/* Header Row */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                  <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                    <span className={`badge badge-${idea.status.toLowerCase()}`}>{idea.status}</span>
                    {idea.isPinned && <Pin size={14} style={{ color: 'hsl(var(--primary))' }} />}
                    {idea.isPublic ? (
                      <Globe size={13} style={{ color: 'hsl(var(--muted-foreground))' }} />
                    ) : (
                      <Lock size={13} style={{ color: '#ef4444' }} />
                    )}
                  </div>
                  <button 
                    onClick={(e) => handleBookmarkToggle(e, idea.id)} 
                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}
                  >
                    <Star size={20} fill={idea.isBookmarked ? '#f59e0b' : 'none'} stroke={idea.isBookmarked ? '#f59e0b' : 'hsl(var(--muted-foreground))'} />
                  </button>
                </div>

                {/* Title and summary */}
                <h3 style={{ fontSize: '18px', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                  {idea.title}
                </h3>
                <p style={{ fontSize: '13px', color: 'hsl(var(--muted-foreground))', flexGrow: 1, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', marginBottom: '16px' }}>
                  {idea.summary}
                </p>

                {/* Category & Tags */}
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '16px' }}>
                  {idea.category && (
                    <span style={{ fontSize: '10px', fontWeight: 700, backgroundColor: 'rgba(59, 130, 246, 0.15)', color: '#3b82f6', padding: '2px 8px', borderRadius: '4px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <Compass size={11} /> {idea.category}
                    </span>
                  )}
                  {idea.tags && idea.tags.split(',').map((t, idx) => (
                    <span key={idx} style={{ fontSize: '10px', fontWeight: 600, backgroundColor: 'hsl(var(--secondary))', color: 'hsl(var(--foreground))', padding: '2px 8px', borderRadius: '4px', display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <Tag size={10} /> {t.trim()}
                    </span>
                  ))}
                </div>

                {/* Progress, Priority, and Confidence */}
                <div style={{ borderTop: '1px solid hsl(var(--border))', paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', fontWeight: 700 }}>
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '4px' }}>
                      <Flag size={11} style={{ color: getPriorityColor(idea.priority) }} />
                      Priority: <strong style={{ color: getPriorityColor(idea.priority) }}>{idea.priority}</strong>
                    </span>
                    <span>Confidence: {idea.currentConfidenceScore}%</span>
                  </div>

                  {/* Progress bar */}
                  <div style={{ width: '100%', height: '6px', backgroundColor: 'hsl(var(--secondary))', borderRadius: '3px', overflow: 'hidden' }}>
                    <div 
                      style={{ 
                        width: `${idea.currentConfidenceScore}%`, 
                        height: '100%', 
                        backgroundColor: getPriorityColor(idea.priority),
                        transition: 'width 0.4s ease'
                      }} 
                    />
                  </div>

                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'hsl(var(--muted-foreground))' }}>
                    <span>By @{idea.username}</span>
                    <span>Maturity progress: {idea.progressPercentage}%</span>
                  </div>
                </div>

                {/* Action */}
                <Link to={`/ideas/${idea.id}`} className="btn btn-secondary" style={{ width: '100%', display: 'flex', gap: '8px' }}>
                  <Eye size={16} />
                  <span>Enter Inception Space</span>
                </Link>
              </div>
            ))}
          </div>

          {/* Pagination */}
          {totalPages > 1 && (
            <div style={{ display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '16px', marginTop: '32px' }}>
              <button 
                onClick={() => setPage(p => Math.max(0, p - 1))} 
                disabled={page === 0}
                className="btn btn-secondary"
                style={{ padding: '8px 12px' }}
              >
                <ChevronLeft size={16} />
                <span>Prev</span>
              </button>
              <span style={{ fontSize: '14px', fontWeight: 600, color: 'hsl(var(--muted-foreground))' }}>
                Page {page + 1} of {totalPages} ({totalElements} ideas)
              </span>
              <button 
                onClick={() => setPage(p => Math.min(totalPages - 1, p + 1))} 
                disabled={page === totalPages - 1}
                className="btn btn-secondary"
                style={{ padding: '8px 12px' }}
              >
                <span>Next</span>
                <ChevronRight size={16} />
              </button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
