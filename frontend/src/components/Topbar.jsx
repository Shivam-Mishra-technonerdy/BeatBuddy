import { memo, useRef, useState, useEffect } from 'react';
import { SearchIcon, CloseIcon, BellIcon, HomeIcon, HelpCircleIcon } from './Icons.jsx';

function Topbar({
  searchQuery,
  onSearchChange,
  isLoggedIn,
  demoUser,
  mainViewMode,
  onNavigateHome,
  onOpenLogin,
  onOpenSignup,
  onLogout,
  onOpenGuide,
}) {
  const inputRef = useRef(null);
  const [menuOpen, setMenuOpen] = useState(false);
  const [logoutError, setLogoutError] = useState('');
  const [loggingOut, setLoggingOut] = useState(false);
  const menuRef = useRef(null);

  useEffect(() => {
    if (!menuOpen) return;
    const handleOutside = (e) => {
      if (menuRef.current && !menuRef.current.contains(e.target)) {
        setMenuOpen(false);
        setLogoutError('');
      }
    };
    window.addEventListener('mousedown', handleOutside);
    return () => window.removeEventListener('mousedown', handleOutside);
  }, [menuOpen]);

  const avatarLetter = (demoUser?.username || demoUser?.email || 'B')
    .charAt(0)
    .toUpperCase();

  return (
    <header className="topbar-section">
      {/* ── Brand ── */}
      <button
        type="button"
        onClick={onNavigateHome}
        className="topbar-brand-btn"
        title="BeatBuddy Home"
      >
        <div className="topbar-logo-circle">
          <svg width={18} height={18} viewBox="0 0 24 24" fill="none" stroke="#000" strokeWidth={2.5} strokeLinecap="round" strokeLinejoin="round">
            <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
            <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3z" />
            <path d="M3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
          </svg>
        </div>
        <span className="topbar-brand-text">BeatBuddy</span>
      </button>

      {/* ── Center: Home + Search bar ── */}
      <div className="topbar-center-group">
        <button
          type="button"
          className={`topbar-home-btn${mainViewMode === 'home' && !searchQuery ? ' active' : ''}`}
          onClick={onNavigateHome}
          title="Home"
          aria-label="Home"
        >
          <HomeIcon size={20} />
        </button>

        <div className="search-wrapper topbar-search-wrap">
          <div className="search-icon-left">
            <SearchIcon size={18} />
          </div>

          <input
            ref={inputRef}
            type="text"
            className="search-input"
            placeholder="What do you want to play?"
            value={searchQuery}
            onChange={e => onSearchChange(e.target.value)}
            aria-label="Search songs, artists, albums"
          />

          {searchQuery && (
            <button
              type="button"
              className="search-clear-btn"
              onClick={() => { onSearchChange(''); inputRef.current?.focus(); }}
              aria-label="Clear search"
            >
              <CloseIcon size={15} />
            </button>
          )}
        </div>
      </div>

      {/* ── Right: Auth actions (logged-out) OR User controls (logged-in) ── */}
      {!isLoggedIn ? (
        <div className="topbar-auth-actions">
          <button
            type="button"
            className="icon-btn"
            onClick={onOpenGuide}
            title="Walkthrough Guide"
            aria-label="Open guided walkthrough"
          >
            <HelpCircleIcon size={20} />
          </button>
          <button
            type="button"
            className="topbar-signup-btn"
            onClick={onOpenSignup}
          >
            Sign up
          </button>
          <button
            type="button"
            className="topbar-login-btn"
            onClick={onOpenLogin}
          >
            Log in
          </button>
        </div>
      ) : (
        <div style={{ display: 'flex', alignItems: 'center', gap: 10, flexShrink: 0, position: 'relative' }} ref={menuRef}>
          <button
            type="button"
            className="icon-btn"
            onClick={onOpenGuide}
            title="Walkthrough Guide"
            aria-label="Open guided walkthrough"
          >
            <HelpCircleIcon size={20} />
          </button>

          <button type="button" className="icon-btn" aria-label="Notifications" title="Notifications">
            <BellIcon size={20} />
          </button>

          <button
            type="button"
            className="topbar-avatar-btn"
            onClick={() => setMenuOpen(prev => !prev)}
            title={demoUser?.email || 'Demo Profile'}
            aria-label="Account menu"
          >
            {avatarLetter}
          </button>

          {menuOpen && (
            <div className="topbar-user-menu" role="menu">
              <div className="topbar-user-menu-header">
                <div className="topbar-user-menu-badge">{demoUser?.username || 'Account'}</div>
                <div className="topbar-user-menu-email">{demoUser?.email}</div>
              </div>
              {logoutError && (
                <div style={{ color: '#f15e6c', fontSize: 12, padding: '4px 10px 6px' }}>
                  {logoutError}
                </div>
              )}
              <button
                type="button"
                className="topbar-user-menu-item"
                disabled={loggingOut}
                onClick={async () => {
                  if (loggingOut) return;
                  setLogoutError('');
                  setLoggingOut(true);
                  try {
                    await onLogout();
                    setMenuOpen(false);
                  } catch (err) {
                    setLogoutError(err?.message || 'Logout failed. Please try again.');
                  } finally {
                    setLoggingOut(false);
                  }
                }}
              >
                {loggingOut ? 'Logging out...' : 'Log out'}
              </button>
            </div>
          )}
        </div>
      )}
    </header>
  );
}

export default memo(Topbar);
