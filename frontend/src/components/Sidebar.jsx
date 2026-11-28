import { memo, useState, useMemo, useRef, useEffect } from 'react';
import {
  LibraryIcon, PlusIcon, PlaylistIcon, SearchIcon, CloseIcon,
  ExpandIcon, CollapseIcon, ListSortIcon, CheckIcon,
} from './Icons.jsx';

function getPlaylistGradient(name = '') {
  const gradients = [
    ['#5038a0', '#956090'],
    ['#1e3264', '#477D95'],
    ['#8c1515', '#c9681a'],
    ['#056952', '#1db954'],
    ['#8c0043', '#c94080'],
    ['#2d4a6e', '#5a8db5'],
    ['#3d2b6b', '#7c4d9e'],
    ['#4a2010', '#a05030'],
  ];
  let hash = 0;
  for (let i = 0; i < name.length; i++) {
    hash = name.charCodeAt(i) + ((hash << 5) - hash);
  }
  const [a, b] = gradients[Math.abs(hash) % gradients.length];
  return `linear-gradient(135deg, ${a}, ${b})`;
}

const SORT_LABELS = {
  recent: 'Recents',
  alpha: 'Alphabetical',
  played: 'Recently played',
  creator: 'Creator',
};

function Sidebar({
  isLoggedIn,
  playlists,
  selectedPlaylistId,
  mainViewMode,
  onSelectPlaylist,
  onOpenLogin,
  sidebarMode,
  onToggleExpand,
  onToggleCollapse,
  onCreateTempPlaylist,
  recentlyPlayedPlaylistIds = [],
}) {
  // ── Logged-out states ────────────────────────────────────────
  const [loginPromptOpen, setLoginPromptOpen] = useState(false);
  const [podcastNoticeOpen, setPodcastNoticeOpen] = useState(false);

  // ── Logged-in library controls ───────────────────────────────
  const [filterPlaylistsOnly, setFilterPlaylistsOnly] = useState(true);
  const [libSearchOpen, setLibSearchOpen] = useState(false);
  const [libSearchQuery, setLibSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('recent'); // 'recent' | 'alpha' | 'played'
  const [sortMenuOpen, setSortMenuOpen] = useState(false);

  // ── Logged-in create playlist inline form ────────────────────
  const [createFormOpen, setCreateFormOpen] = useState(false);
  const [newPlaylistName, setNewPlaylistName] = useState('');

  const sortRef = useRef(null);
  const libSearchRef = useRef(null);

  useEffect(() => {
    if (!sortMenuOpen) return;
    const onOutside = (e) => {
      if (sortRef.current && !sortRef.current.contains(e.target)) {
        setSortMenuOpen(false);
      }
    };
    window.addEventListener('mousedown', onOutside);
    return () => window.removeEventListener('mousedown', onOutside);
  }, [sortMenuOpen]);

  // Reset logged-out popovers when auth state flips
  useEffect(() => {
    setLoginPromptOpen(false);
    setPodcastNoticeOpen(false);
    setCreateFormOpen(false);
    setSortMenuOpen(false);
  }, [isLoggedIn]);

  const hasPlaybackHistory = recentlyPlayedPlaylistIds.length > 0;
  const hasCreatorInfo = playlists.some(p => Boolean(p.creator || p.username));

  const visiblePlaylists = useMemo(() => {
    if (!isLoggedIn) return [];
    let list = [...playlists];

    const q = libSearchQuery.trim().toLowerCase();
    if (q) {
      list = list.filter(pl => pl.name?.toLowerCase().includes(q));
    }

    if (sortBy === 'alpha') {
      list.sort((a, b) => (a.name || '').localeCompare(b.name || ''));
    } else if (sortBy === 'played' && hasPlaybackHistory) {
      const rank = new Map(recentlyPlayedPlaylistIds.map((id, i) => [id, i]));
      list.sort((a, b) => {
        const ra = rank.has(a.id) ? rank.get(a.id) : 9999;
        const rb = rank.has(b.id) ? rank.get(b.id) : 9999;
        return ra - rb;
      });
    } else {
      // Default: 'recent' (Recently added: newest created_at / temp playlists first)
      list.sort((a, b) => {
        const ta = a.created_at ? new Date(a.created_at).getTime() : 0;
        const tb = b.created_at ? new Date(b.created_at).getTime() : 0;
        return tb - ta;
      });
    }
    return list;
  }, [isLoggedIn, playlists, libSearchQuery, sortBy, hasPlaybackHistory, recentlyPlayedPlaylistIds]);

  const handleCreateSubmit = (e) => {
    e.preventDefault();
    const trimmed = newPlaylistName.trim();
    if (!trimmed) return;
    onCreateTempPlaylist(trimmed);
    setNewPlaylistName('');
    setCreateFormOpen(false);
  };

  const isCollapsed = isLoggedIn && sidebarMode === 'collapsed';
  const isExpanded = isLoggedIn && sidebarMode === 'expanded';

  // ── COLLAPSED RAIL (Logged-in) ────────────────────────────────
  if (isCollapsed) {
    return (
      <aside className="sidebar-section sidebar-collapsed">
        <div className="sidebar-rail-top">
          <button
            type="button"
            className="icon-btn"
            onClick={onToggleCollapse}
            title="Expand Your Library"
            aria-label="Expand Your Library"
          >
            <LibraryIcon size={22} />
          </button>

          <button
            type="button"
            className="icon-btn"
            onClick={() => {
              onToggleCollapse();
              setCreateFormOpen(true);
            }}
            title="Create playlist"
            aria-label="Create playlist"
          >
            <PlusIcon size={20} />
          </button>
        </div>

        <div className="sidebar-rail-list">
          {playlists.map(pl => {
            const isActive = mainViewMode === 'playlist' && pl.id === selectedPlaylistId;
            return (
              <button
                key={pl.id}
                type="button"
                className={`sidebar-rail-item${isActive ? ' active' : ''}`}
                onClick={() => onSelectPlaylist(pl.id)}
                title={pl.name}
                aria-label={pl.name}
              >
                <div
                  style={{
                    width: 44,
                    height: 44,
                    borderRadius: 6,
                    background: getPlaylistGradient(pl.name),
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    outline: isActive ? '2px solid #1db954' : 'none',
                  }}
                >
                  <PlaylistIcon size={18} style={{ color: 'rgba(255,255,255,0.85)' }} />
                </div>
              </button>
            );
          })}
        </div>
      </aside>
    );
  }

  return (
    <aside className={`sidebar-section${isExpanded ? ' sidebar-expanded' : ''}`}>
      {/* ── Library Header ── */}
      <div className="sidebar-lib-header">
        <button
          type="button"
          className="sidebar-lib-title-btn"
          onClick={isLoggedIn ? onToggleCollapse : undefined}
          title={isLoggedIn ? 'Collapse Your Library' : 'Your Library'}
          style={{ cursor: isLoggedIn ? 'pointer' : 'default' }}
        >
          <LibraryIcon size={20} />
          <span>Your Library</span>
        </button>

        <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
          <button
            type="button"
            className="lib-create-pill"
            onClick={() => {
              if (!isLoggedIn) {
                setLoginPromptOpen(prev => !prev);
              } else {
                setCreateFormOpen(prev => !prev);
              }
            }}
            title="Create playlist"
          >
            <PlusIcon size={16} />
            <span>Create</span>
          </button>

          {isLoggedIn && (
            <button
              type="button"
              className="icon-btn"
              onClick={onToggleExpand}
              title={isExpanded ? 'Show less' : 'Show more'}
              aria-label={isExpanded ? 'Collapse library width' : 'Expand library width'}
              style={{ padding: 6 }}
            >
              {isExpanded ? <CollapseIcon size={16} /> : <ExpandIcon size={16} />}
            </button>
          )}
        </div>
      </div>

      {/* ── Logged-Out Login-Required Popover (anchored near Create) ── */}
      {!isLoggedIn && loginPromptOpen && (
        <div className="lib-login-popover" role="dialog" aria-label="Login required">
          <div className="lib-login-popover-title">Create a playlist</div>
          <p className="lib-login-popover-text">
            Log in to create and share playlists.
          </p>
          <div className="lib-login-popover-actions">
            <button
              type="button"
              className="lib-popover-dismiss"
              onClick={() => setLoginPromptOpen(false)}
            >
              Not now
            </button>
            <button
              type="button"
              className="lib-popover-login"
              onClick={() => {
                setLoginPromptOpen(false);
                onOpenLogin();
              }}
            >
              Log in
            </button>
          </div>
        </div>
      )}

      {/* ── LOGGED-OUT PROMO CARDS (Screenshot 1) ── */}
      {!isLoggedIn ? (
        <div className="sidebar-promo-scroll">
          <div className="sidebar-promo-card">
            <div className="sidebar-promo-title">Create your first playlist</div>
            <div className="sidebar-promo-desc">It&apos;s easy, we&apos;ll help you.</div>
            <button
              type="button"
              className="sidebar-promo-btn"
              onClick={() => setLoginPromptOpen(true)}
            >
              Create playlist
            </button>
          </div>

          <div className="sidebar-promo-card">
            <div className="sidebar-promo-title">Let&apos;s find some podcasts to follow</div>
            <div className="sidebar-promo-desc">We&apos;ll keep you updated on new episodes</div>
            <button
              type="button"
              className="sidebar-promo-btn"
              onClick={() => setPodcastNoticeOpen(prev => !prev)}
            >
              Browse podcasts
            </button>
            {podcastNoticeOpen && (
              <p className="sidebar-promo-note">
                Podcast episodes aren&apos;t in this catalog yet. Explore Trending songs on the right!
              </p>
            )}
          </div>
        </div>
      ) : (
        /* ── LOGGED-IN LIBRARY EXPERIENCE (Screenshot 5) ── */
        <div className="sidebar-logged-in-body">
          {/* Filter Chip Row */}
          <div className="lib-chips-row">
            <button
              type="button"
              className={`lib-chip${filterPlaylistsOnly ? ' active' : ''}`}
              onClick={() => setFilterPlaylistsOnly(prev => !prev)}
            >
              Playlists
            </button>
          </div>

          {/* Search & Sort Row */}
          <div className="lib-controls-row">
            <div className="lib-search-area">
              {libSearchOpen ? (
                <div className="lib-search-box">
                  <SearchIcon size={14} style={{ color: '#a7a7a7', flexShrink: 0 }} />
                  <input
                    ref={libSearchRef}
                    type="text"
                    className="lib-search-input"
                    placeholder="Search in Your Library"
                    value={libSearchQuery}
                    onChange={(e) => setLibSearchQuery(e.target.value)}
                    autoFocus
                  />
                  <button
                    type="button"
                    className="lib-search-close"
                    onClick={() => {
                      setLibSearchQuery('');
                      setLibSearchOpen(false);
                    }}
                    aria-label="Close library search"
                  >
                    <CloseIcon size={13} />
                  </button>
                </div>
              ) : (
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => {
                    setLibSearchOpen(true);
                    setTimeout(() => libSearchRef.current?.focus(), 0);
                  }}
                  title="Search in Your Library"
                  aria-label="Search in Your Library"
                  style={{ padding: 6 }}
                >
                  <SearchIcon size={16} />
                </button>
              )}
            </div>

            {/* Sort Dropdown */}
            <div className="lib-sort-wrap" ref={sortRef}>
              <button
                type="button"
                className="lib-sort-btn"
                onClick={() => setSortMenuOpen(prev => !prev)}
                aria-expanded={sortMenuOpen}
              >
                <span>{SORT_LABELS[sortBy]}</span>
                <ListSortIcon size={15} />
              </button>

              {sortMenuOpen && (
                <div className="lib-sort-menu" role="menu">
                  <div className="lib-sort-menu-heading">Sort by</div>

                  <button
                    type="button"
                    className={`lib-sort-option${sortBy === 'recent' ? ' active' : ''}`}
                    onClick={() => { setSortBy('recent'); setSortMenuOpen(false); }}
                  >
                    <span>Recently added</span>
                    {sortBy === 'recent' && <CheckIcon size={14} />}
                  </button>

                  <button
                    type="button"
                    className={`lib-sort-option${sortBy === 'alpha' ? ' active' : ''}`}
                    onClick={() => { setSortBy('alpha'); setSortMenuOpen(false); }}
                  >
                    <span>Alphabetically</span>
                    {sortBy === 'alpha' && <CheckIcon size={14} />}
                  </button>

                  <button
                    type="button"
                    className={`lib-sort-option${sortBy === 'played' ? ' active' : ''}`}
                    disabled={!hasPlaybackHistory}
                    title={hasPlaybackHistory ? 'Sort by recently played' : 'Play a playlist first'}
                    onClick={() => { setSortBy('played'); setSortMenuOpen(false); }}
                  >
                    <span>Recently played</span>
                    {!hasPlaybackHistory && <span className="lib-sort-hint">No history</span>}
                    {sortBy === 'played' && <CheckIcon size={14} />}
                  </button>

                  <button
                    type="button"
                    className="lib-sort-option"
                    disabled={!hasCreatorInfo}
                    title="Creator metadata is not included in this API"
                  >
                    <span>Creator</span>
                    <span className="lib-sort-hint">Unavailable</span>
                  </button>
                </div>
              )}
            </div>
          </div>

          {/* Inline Temporary Playlist Creator (when + Create is clicked) */}
          {createFormOpen && (
            <form className="lib-create-form" onSubmit={handleCreateSubmit}>
              <div className="lib-create-form-header">
                <span>New Playlist</span>
                <span className="lib-temp-badge">Session only</span>
              </div>
              <input
                type="text"
                className="lib-create-input"
                placeholder="Playlist name..."
                value={newPlaylistName}
                onChange={(e) => setNewPlaylistName(e.target.value)}
                maxLength={50}
                autoFocus
              />
              <div className="lib-create-form-actions">
                <button
                  type="button"
                  className="lib-create-cancel"
                  onClick={() => {
                    setCreateFormOpen(false);
                    setNewPlaylistName('');
                  }}
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="lib-create-submit"
                  disabled={!newPlaylistName.trim()}
                >
                  Create
                </button>
              </div>
            </form>
          )}

          {/* Scrollable Playlist List */}
          <div className="sidebar-playlist-scroll">
            {visiblePlaylists.length === 0 ? (
              <div className="sidebar-empty-msg">
                {libSearchQuery ? 'No matching playlists' : 'No playlists yet'}
              </div>
            ) : (
              visiblePlaylists.map(pl => {
                const isActive = mainViewMode === 'playlist' && pl.id === selectedPlaylistId;
                return (
                  <div
                    key={pl.id}
                    className={`pl-item${isActive ? ' pl-active' : ''}`}
                    onClick={() => onSelectPlaylist(pl.id)}
                    title={pl.name}
                  >
                    <div
                      style={{
                        width: isExpanded ? 44 : 38,
                        height: isExpanded ? 44 : 38,
                        borderRadius: 4,
                        background: getPlaylistGradient(pl.name),
                        flexShrink: 0,
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'center',
                      }}
                    >
                      <PlaylistIcon size={16} style={{ color: 'rgba(255,255,255,0.8)' }} />
                    </div>

                    <div style={{ overflow: 'hidden', flex: 1 }}>
                      <div
                        style={{
                          fontWeight: isActive ? 600 : 400,
                          color: isActive ? '#1db954' : '#fff',
                          fontSize: 13,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                          lineHeight: 1.3,
                        }}
                      >
                        {pl.name}
                      </div>
                      <div
                        style={{
                          fontSize: 11,
                          color: '#6a6a6a',
                          marginTop: 2,
                          whiteSpace: 'nowrap',
                          overflow: 'hidden',
                          textOverflow: 'ellipsis',
                        }}
                      >
                        {pl.isTemp
                          ? 'Playlist · Temporary'
                          : isExpanded && pl.created_at
                            ? `Playlist · Added ${new Date(pl.created_at).toLocaleDateString()}`
                            : 'Playlist'}
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      )}
    </aside>
  );
}

export default memo(Sidebar);
