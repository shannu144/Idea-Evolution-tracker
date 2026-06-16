import React, { useEffect, useState, useCallback } from 'react';
import { Link } from 'react-router-dom';
import { api } from '../services/api';
import { Search, Star, FileSpreadsheet, Eye, Plus, ChevronLeft, ChevronRight, Tag } from 'lucide-react';

export default function IdeaList() {
  const [ideas, setIdeas] = useState([]);
  const [totalPages, setTotalPages] = useState(1);
  const [totalElements, setTotalElements] = useState(0);
  const [loading, setLoading] = useState(true);

  // Filter and Sorting state
  const [search, setSearch] = useState('');
  const [status, setStatus] = useState('');
  const [tag, setTag] = useState('');
  const [bookmarked, setBookmarked] = useState('');
  const [sortBy, setSortBy] = useState('createdAt');
  const [sortDir, setSortDir] = useState('desc');
  const [page, setPage] = useState(0);
  const size = 6; // 6 cards per page fits nicely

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
        ...(tag && { tag }),
        ...(bookmarked !== '' && { bookmarked: bookmarked === 'true' }),
      };
      const data = await api.getIdeas(params);
      setIdeas(data.content);
      setTotalPages(data.totalPages);
      setTotalElements(data.totalElements);
    } catch (err) {
      console.error("Error loading ideas list", err);
    } finally {
      setLoading(false);
    }
  }, [page, sortBy, sortDir, search, status, tag, bookmarked]);

  useEffect(() => {
    fetchIdeas();
  }, [fetchIdeas]);

  // Debounced search trigger (simulated simply by fetching when filters change, or page change)
  const handleSearchChange = (e) => {
    setSearch(e.target.value);
    setPage(0); // Reset page to 0 on new search
  };

  const handleBookmarkToggle = async (e, ideaId) => {
    e.preventDefault(); // Prevent navigating to detail page if clicking bookmark icon
    
    // Optimistic UI update
    setIdeas(prev => prev.map(idea => 
      idea.id === ideaId ? { ...idea, isBookmarked: !idea.isBookmarked } : idea
    ));

    try {
      await api.toggleBookmark(ideaId);
    } catch (err) {
      console.error("Failed to bookmark", err);
      // Revert if error
      fetchIdeas();
    }
  };

  const handleExportCSV = () => {
    window.location.href = api.getExportCSVUrl();
  };

  const getConfidenceColor = (score) => {
    if (score >= 75) return '#10b981'; // Success Green
    if (score >= 45) return '#f59e0b'; // Progress Orange
    return '#ef4444'; // Danger Red
  };

  return (
    <div className="animated-fade">
      {/* Page Header */}
      <div className="header-actions">
        <div>
          <h1 style={{ fontSize: '32px', marginBottom: '8px' }}>Idea Portfolio</h1>
          <p style={{ color: 'hsl(var(--muted-foreground))' }}>Explore, search, filter, and track the confidence ratings of concepts.</p>
        </div>
        <div style={{ display: 'flex', gap: '12px' }}>
          <button onClick={handleExportCSV} className="btn btn-secondary">
            <FileSpreadsheet size={16} />
            <span>Export CSV</span>
          </button>
          <Link to="/ideas/new" className="btn btn-primary">
            <Plus size={16} />
            <span>Add New Idea</span>
          </Link>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="glass-card" style={{ padding: '20px', marginBottom: '24px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1.5fr 1fr 1fr 1fr 1fr', gap: '16px', alignItems: 'end' }}>
          {/* Search */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Search Title/Description</label>
            <div style={{ position: 'relative' }}>
              <input
                type="text"
                placeholder="Search..."
                className="form-control"
                value={search}
                onChange={handleSearchChange}
                style={{ width: '100%', paddingLeft: '36px' }}
              />
              <Search size={16} style={{ position: 'absolute', left: '12px', top: '14px', color: 'hsl(var(--muted-foreground))' }} />
            </div>
          </div>

          {/* Status */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Status</label>
            <select className="form-control" value={status} onChange={(e) => { setStatus(e.target.value); setPage(0); }} style={{ width: '100%' }}>
              <option value="">All Statuses</option>
              <option value="DRAFT">Draft</option>
              <option value="ACTIVE">Active</option>
              <option value="COMPLETED">Completed</option>
              <option value="ARCHIVED">Archived</option>
            </select>
          </div>

          {/* Tag */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Tag Category</label>
            <input
              type="text"
              placeholder="e.g. AI, SaaS"
              className="form-control"
              value={tag}
              onChange={(e) => { setTag(e.target.value); setPage(0); }}
              style={{ width: '100%' }}
            />
          </div>

          {/* Bookmarked */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Favorite</label>
            <select className="form-control" value={bookmarked} onChange={(e) => { setBookmarked(e.target.value); setPage(0); }} style={{ width: '100%' }}>
              <option value="">All Ideas</option>
              <option value="true">Starred Only</option>
              <option value="false">Unstarred Only</option>
            </select>
          </div>

          {/* Sorting */}
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Sort By</label>
            <div style={{ display: 'flex', gap: '8px' }}>
              <select className="form-control" value={sortBy} onChange={(e) => { setSortBy(e.target.value); setPage(0); }} style={{ flexGrow: 1 }}>
                <option value="createdAt">Created Date</option>
                <option value="updatedAt">Updated Date</option>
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
          <div style={{ fontSize: '16px', fontWeight: 600, color: 'hsl(var(--muted-foreground))' }}>Filtering ideas database...</div>
        </div>
      ) : ideas.length === 0 ? (
        <div className="glass-card" style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', padding: '48px', color: 'hsl(var(--muted-foreground))' }}>
          <h3>No ideas matched your query parameters</h3>
          <p style={{ marginTop: '8px' }}>Try adjusting your filters, clearing your search query, or creating a new idea.</p>
        </div>
      ) : (
        <>
          <div className="idea-grid">
            {ideas.map((idea) => (
              <div key={idea.id} className="glass-card" style={{ display: 'flex', flexDirection: 'column', minHeight: '320px', padding: '24px', position: 'relative' }}>
                {/* Header row */}
                <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', marginBottom: '12px' }}>
                  <span className={`badge badge-${idea.status.toLowerCase()}`}>{idea.status}</span>
                  <button 
                    onClick={(e) => handleBookmarkToggle(e, idea.id)} 
                    style={{ background: 'none', border: 'none', cursor: 'pointer', padding: '4px' }}
                  >
                    <Star size={20} fill={idea.isBookmarked ? '#f59e0b' : 'none'} stroke={idea.isBookmarked ? '#f59e0b' : 'hsl(var(--muted-foreground))'} />
                  </button>
                </div>

                {/* Title and summary */}
                <h3 style={{ fontSize: '18px', marginBottom: '8px', paddingRight: '24px' }}>{idea.title}</h3>
                <p style={{ fontSize: '13px', color: 'hsl(var(--muted-foreground))', flexGrow: 1, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 3, WebkitBoxOrient: 'vertical', marginBottom: '16px' }}>
                  {idea.summary}
                </p>

                {/* Tags */}
                {idea.tags && (
                  <div style={{ display: 'flex', flexWrap: 'wrap', gap: '6px', marginBottom: '16px' }}>
                    {idea.tags.split(',').map((t, idx) => (
                      <span key={idx} style={{ display: 'flex', alignItems: 'center', gap: '4px', fontSize: '11px', fontWeight: 500, backgroundColor: 'hsl(var(--secondary))', color: 'hsl(var(--foreground))', padding: '2px 8px', borderRadius: '4px' }}>
                        <Tag size={10} />
                        {t.trim()}
                      </span>
                    ))}
                  </div>
                )}

                {/* Current State & Confidence */}
                <div style={{ borderTop: '1px solid hsl(var(--border))', paddingTop: '16px', display: 'flex', flexDirection: 'column', gap: '10px', marginBottom: '20px' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '12px', fontWeight: 600 }}>
                    <span>Current Version: v{idea.currentVersionNumber}</span>
                    <span style={{ color: getConfidenceColor(idea.currentConfidenceScore) }}>
                      Confidence: {idea.currentConfidenceScore}%
                    </span>
                  </div>
                  
                  {/* Confidence progress bar */}
                  <div style={{ width: '100%', height: '6px', backgroundColor: 'hsl(var(--secondary))', borderRadius: '3px', overflow: 'hidden' }}>
                    <div 
                      style={{ 
                        width: `${idea.currentConfidenceScore}%`, 
                        height: '100%', 
                        backgroundColor: getConfidenceColor(idea.currentConfidenceScore),
                        transition: 'width 0.4s ease'
                      }} 
                    />
                  </div>
                  
                  {/* Footer details */}
                  <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '11px', color: 'hsl(var(--muted-foreground))' }}>
                    <span>By @{idea.username}</span>
                    <span>{idea.commentsCount} comments • {idea.versionsCount} versions</span>
                  </div>
                </div>

                {/* Footer Action */}
                <Link to={`/ideas/${idea.id}`} className="btn btn-secondary" style={{ width: '100%', display: 'flex', gap: '8px' }}>
                  <Eye size={16} />
                  <span>View Evolution History</span>
                </Link>
              </div>
            ))}
          </div>

          {/* Pagination Controls */}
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
