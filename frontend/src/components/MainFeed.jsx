import { memo, useMemo, useState, useEffect } from 'react';
import { createPortal } from 'react-dom';
import CoverArt from './CoverArt.jsx';
import {
  PlayIcon, PauseIcon, SearchIcon, MoreVerticalIcon,
  LockIcon, GlobeIcon, UserIcon, PlaylistIcon,
} from './Icons.jsx';

function getHeaderGradient(name = '') {
  const gradients = [
    ['#5038a0', '#8060c0'],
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
  return { from: a, to: b };
}

function formatDuration(secs) {
  if (!secs || isNaN(secs)) return '--:--';
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

function formatTotalDuration(songs) {
  const total = songs.reduce((acc, item) => {
    const s = item.songs || item;
    return acc + (s.duration || 0);
  }, 0);
  if (total < 60) return `${total} sec`;
  const h = Math.floor(total / 3600);
  const m = Math.floor((total % 3600) / 60);
  if (h > 0) return `${h} hr ${m} min`;
  return `${m} min`;
}

// ── Skeleton row ──────────────────────────────────────────────
function SkeletonRow({ index }) {
  return (
    <div
      style={{
        display: 'grid',
        gridTemplateColumns: '40px minmax(0, 2fr) minmax(0, 1fr) 80px 36px',
        alignItems: 'center',
        padding: '8px 16px',
        gap: 16,
        opacity: 1 - index * 0.08,
      }}
    >
      <div className="skeleton" style={{ width: 20, height: 14, borderRadius: 2 }} />
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <div className="skeleton" style={{ width: 44, height: 44, borderRadius: 4, flexShrink: 0 }} />
        <div>
          <div className="skeleton" style={{ width: 160, height: 13, borderRadius: 2, marginBottom: 6 }} />
          <div className="skeleton" style={{ width: 100, height: 11, borderRadius: 2 }} />
        </div>
      </div>
      <div className="skeleton" style={{ width: 100, height: 12, borderRadius: 2 }} />
      <div className="skeleton" style={{ width: 36, height: 12, borderRadius: 2, marginLeft: 'auto' }} />
      <div />
    </div>
  );
}

// ── Individual song row ───────────────────────────────────────
function SongRow({
  item,
  index,
  isCurrentTrack,
  isPlaying,
  onTrackSelect,
  source,
  openMenuKey,
  setOpenMenuKey,
  onOpenAddModal,
  canRemoveFromPlaylist,
  onRemoveSong,
}) {
  const track = item.songs || item;
  const rowKey = `${source}-${item.id ?? track.id ?? index}`;
  const isMenuOpen = openMenuKey === rowKey;

  return (
    <div
      className={`song-row${isCurrentTrack ? ' row-active' : ''}`}
      style={{
        gridTemplateColumns: '40px minmax(0, 2fr) minmax(0, 1fr) 80px 36px',
        gap: 16,
        position: 'relative',
      }}
      onClick={() => onTrackSelect(track, index, source)}
    >
      {/* Col 1: Index / Play button / Equalizer */}
      <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
        <span
          className="row-index"
          style={{
            color: isCurrentTrack ? '#1db954' : '#a7a7a7',
            fontSize: 14,
            fontVariantNumeric: 'tabular-nums',
            minWidth: 20,
            textAlign: 'center',
          }}
        >
          {isCurrentTrack && isPlaying ? (
            <span className="eq-bars">
              <span /><span /><span />
            </span>
          ) : isCurrentTrack ? (
            <span className="eq-bars paused">
              <span /><span /><span />
            </span>
          ) : (
            index + 1
          )}
        </span>

        <button
          className="row-play-btn"
          style={{
            background: 'none',
            border: 'none',
            cursor: 'pointer',
            color: '#fff',
            padding: 0,
            lineHeight: 0,
          }}
          aria-label={isCurrentTrack && isPlaying ? 'Pause' : 'Play'}
        >
          {isCurrentTrack && isPlaying ? <PauseIcon size={16} /> : <PlayIcon size={16} />}
        </button>
      </div>

      {/* Col 2: Cover + Title + Artist */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
        <CoverArt src={track.cover_url} title={track.title} size={44} borderRadius={4} />
        <div style={{ minWidth: 0 }}>
          <div
            style={{
              fontWeight: 500,
              color: isCurrentTrack ? '#1db954' : '#fff',
              fontSize: 14,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              lineHeight: 1.3,
            }}
          >
            {track.title}
          </div>
          <div
            style={{
              fontSize: 12,
              color: '#a7a7a7',
              marginTop: 2,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {track.artist}
          </div>
        </div>
      </div>

      {/* Col 3: Album */}
      <div
        style={{
          color: '#a7a7a7',
          fontSize: 13,
          whiteSpace: 'nowrap',
          overflow: 'hidden',
          textOverflow: 'ellipsis',
        }}
      >
        {track.album || '—'}
      </div>

      {/* Col 4: Duration */}
      <div
        style={{
          textAlign: 'right',
          color: '#a7a7a7',
          fontSize: 13,
          fontVariantNumeric: 'tabular-nums',
        }}
      >
        {formatDuration(track.duration)}
      </div>

      {/* Col 5: Three-dot menu */}
      <div
        style={{ display: 'flex', justifyContent: 'center', position: 'relative' }}
        onClick={(e) => e.stopPropagation()}
      >
        <button
          type="button"
          className={`song-row-more-btn${isMenuOpen ? ' open' : ''}`}
          data-tour="song-menu"
          aria-label={`More options for ${track.title}`}
          title="More options"
          onClick={() => setOpenMenuKey(isMenuOpen ? null : rowKey)}
        >
          <MoreVerticalIcon size={16} />
        </button>

        {isMenuOpen && (
          <div className="context-menu" role="menu" style={{ top: 30, right: 0 }}>
            <button
              type="button"
              className="context-menu-item"
              onClick={() => {
                setOpenMenuKey(null);
                onOpenAddModal(track);
              }}
            >
              <span>Add to Playlist</span>
            </button>

            {canRemoveFromPlaylist && (
              <button
                type="button"
                className="context-menu-item danger"
                onClick={() => {
                  setOpenMenuKey(null);
                  onRemoveSong(track.id);
                }}
              >
                <span>Remove from this playlist</span>
              </button>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// ── Song table (header + rows) ────────────────────────────────
function SongTable({
  displayItems,
  currentTrack,
  isPlaying,
  onTrackSelect,
  source,
  openMenuKey,
  setOpenMenuKey,
  onOpenAddModal,
  canRemoveFromPlaylist = false,
  onRemoveSong,
}) {
  return (
    <div>
      <div
        className="song-table-header"
        style={{
          gridTemplateColumns: '40px minmax(0, 2fr) minmax(0, 1fr) 80px 36px',
          gap: 16,
        }}
      >
        <div style={{ textAlign: 'center' }}>#</div>
        <div>Title</div>
        <div>Album</div>
        <div style={{ display: 'flex', justifyContent: 'flex-end', alignItems: 'center' }}>
          <svg width={16} height={16} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
            <circle cx="12" cy="12" r="10" />
            <polyline points="12 6 12 12 16 14" />
          </svg>
        </div>
        <div />
      </div>

      <div style={{ display: 'flex', flexDirection: 'column' }}>
        {displayItems.map((item, idx) => {
          const track = item.songs || item;
          return (
            <SongRow
              key={item.id ?? track.id ?? idx}
              item={item}
              index={idx}
              isCurrentTrack={currentTrack?.id === track.id}
              isPlaying={isPlaying}
              onTrackSelect={onTrackSelect}
              source={source}
              openMenuKey={openMenuKey}
              setOpenMenuKey={setOpenMenuKey}
              onOpenAddModal={onOpenAddModal}
              canRemoveFromPlaylist={canRemoveFromPlaylist}
              onRemoveSong={onRemoveSong}
            />
          );
        })}
      </div>
    </div>
  );
}

// ── Discovery Song Card ───────────────────────────────────────
function DiscoverySongCard({
  track,
  index,
  isCurrentTrack,
  isPlaying,
  onSelect,
  openMenuKey,
  setOpenMenuKey,
  onOpenAddModal,
  cardPrefix = 'trend',
}) {
  const cardKey = `${cardPrefix}-${track.id}`;
  const isMenuOpen = openMenuKey === cardKey;

  return (
    <div
      className="discovery-card"
      style={{ position: 'relative' }}
      onClick={() => onSelect(track, index)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(track, index);
        }
      }}
    >
      <div className="discovery-art-wrap">
        <CoverArt
          src={track.cover_url}
          title={track.title}
          size={156}
          borderRadius={6}
          style={{ width: '100%', height: 'auto', aspectRatio: '1 / 1' }}
        />

        <button
          type="button"
          className={`discovery-card-more-btn${isMenuOpen ? ' open' : ''}`}
          data-tour="song-menu"
          aria-label={`More options for ${track.title}`}
          title="Add to Playlist"
          onClick={(e) => {
            e.stopPropagation();
            setOpenMenuKey(isMenuOpen ? null : cardKey);
          }}
        >
          <MoreVerticalIcon size={15} />
        </button>

        {isMenuOpen && (
          <div
            className="context-menu"
            role="menu"
            style={{ top: 42, right: 8 }}
            onClick={(e) => e.stopPropagation()}
          >
            <button
              type="button"
              className="context-menu-item"
              onClick={() => {
                setOpenMenuKey(null);
                onOpenAddModal(track);
              }}
            >
              <span>Add to Playlist</span>
            </button>
          </div>
        )}

        <button
          type="button"
          className={`discovery-play-fab${isCurrentTrack && isPlaying ? ' visible' : ''}`}
          aria-label={isCurrentTrack && isPlaying ? `Pause ${track.title}` : `Play ${track.title}`}
          onClick={(e) => {
            e.stopPropagation();
            onSelect(track, index);
          }}
        >
          {isCurrentTrack && isPlaying ? <PauseIcon size={18} /> : <PlayIcon size={18} />}
        </button>
      </div>
      <div className="discovery-card-title" style={{ color: isCurrentTrack ? '#1db954' : '#fff' }}>
        {track.title}
      </div>
      <div className="discovery-card-sub">{track.artist}</div>
    </div>
  );
}

// ── Playlist Card (Discover / Profile / Your Playlists) ───────
function PlaylistCard({ playlist, onOpen, onOpenUserProfile }) {
  const { from, to } = getHeaderGradient(playlist.name);
  const ownerName = playlist.users?.username;
  const ownerId = playlist.users?.id;

  return (
    <div
      className="discovery-card"
      onClick={() => onOpen(playlist.id)}
      role="button"
      tabIndex={0}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onOpen(playlist.id);
        }
      }}
    >
      <div
        className="discovery-art-wrap"
        style={{
          width: '100%',
          aspectRatio: '1 / 1',
          borderRadius: 6,
          background: `linear-gradient(135deg, ${from}, ${to})`,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          marginBottom: 12,
        }}
      >
        <PlaylistIcon size={44} style={{ color: 'rgba(255,255,255,0.75)' }} />
      </div>
      <div className="discovery-card-title">{playlist.name}</div>
      <div className="discovery-card-sub">
        {ownerName && onOpenUserProfile ? (
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              onOpenUserProfile(ownerId);
            }}
            style={{
              background: 'none',
              border: 'none',
              color: '#a7a7a7',
              padding: 0,
              font: 'inherit',
              cursor: 'pointer',
              textDecoration: 'underline',
            }}
            title={`View ${ownerName}'s profile`}
          >
            By {ownerName}
          </button>
        ) : playlist.visibility === 'PRIVATE' ? (
          'Private Playlist'
        ) : (
          'Public Playlist'
        )}
      </div>
    </div>
  );
}

// ── Discovery Home View ───────────────────────────────────────
function DiscoveryHome({
  allSongs,
  playlists,
  discoveredPlaylists,
  isLoggedIn,
  currentTrack,
  isPlaying,
  onTrackSelect,
  onSelectPlaylist,
  onOpenPublicPlaylist,
  onOpenUserProfile,
  onSearchArtist,
  openMenuKey,
  setOpenMenuKey,
  onOpenAddModal,
}) {
  const popularArtists = useMemo(() => {
    const map = new Map();
    for (const song of allSongs) {
      const name = song.artist?.trim();
      if (!name || map.has(name)) continue;
      map.set(name, {
        name,
        cover_url: song.cover_url,
        sampleTrack: song,
      });
    }
    return Array.from(map.values());
  }, [allSongs]);

  const newReleases = useMemo(() => [...allSongs].reverse(), [allSongs]);

  const handlePlayAllQueue = (track) => {
    const idx = allSongs.findIndex(s => s.id === track.id);
    onTrackSelect(track, idx >= 0 ? idx : 0, 'allSongs');
  };

  return (
    <main className="mainfeed-section discovery-main">
      {/* 1. Trending songs */}
      <section className="discovery-section">
        <div className="discovery-section-header">
          <h2 className="discovery-heading">Trending songs</h2>
        </div>

        {allSongs.length === 0 ? (
          <div className="discovery-grid">
            {[...Array(5)].map((_, i) => (
              <div key={i} className="discovery-card" style={{ pointerEvents: 'none' }}>
                <div className="skeleton" style={{ width: '100%', aspectRatio: '1 / 1', borderRadius: 6, marginBottom: 12 }} />
                <div className="skeleton" style={{ width: '80%', height: 14, marginBottom: 6 }} />
                <div className="skeleton" style={{ width: '55%', height: 12 }} />
              </div>
            ))}
          </div>
        ) : (
          <div className="discovery-grid">
            {allSongs.map((track, idx) => (
              <DiscoverySongCard
                key={track.id}
                track={track}
                index={idx}
                isCurrentTrack={currentTrack?.id === track.id}
                isPlaying={isPlaying}
                onSelect={(t) => handlePlayAllQueue(t)}
                openMenuKey={openMenuKey}
                setOpenMenuKey={setOpenMenuKey}
                onOpenAddModal={onOpenAddModal}
                cardPrefix="trend"
              />
            ))}
          </div>
        )}
      </section>

      {/* 2. Discover Public Playlists */}
      {discoveredPlaylists.length > 0 && (
        <section className="discovery-section">
          <div className="discovery-section-header">
            <h2 className="discovery-heading">Discover playlists</h2>
          </div>
          <div className="discovery-grid">
            {discoveredPlaylists.map((pl) => (
              <PlaylistCard
                key={`disc-${pl.id}`}
                playlist={pl}
                onOpen={onOpenPublicPlaylist}
                onOpenUserProfile={onOpenUserProfile}
              />
            ))}
          </div>
        </section>
      )}

      {/* 3. Popular artists */}
      {popularArtists.length > 0 && (
        <section className="discovery-section">
          <div className="discovery-section-header">
            <h2 className="discovery-heading">Popular artists</h2>
          </div>

          <div className="discovery-grid">
            {popularArtists.map((artist) => {
              const isArtistPlaying = currentTrack?.artist === artist.name && isPlaying;
              return (
                <div
                  key={artist.name}
                  className="discovery-card"
                  onClick={() => onSearchArtist(artist.name)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSearchArtist(artist.name);
                    }
                  }}
                >
                  <div className="discovery-art-wrap">
                    <CoverArt
                      src={artist.cover_url}
                      title={artist.name}
                      size={156}
                      borderRadius={9999}
                      style={{
                        width: '100%',
                        height: 'auto',
                        aspectRatio: '1 / 1',
                        boxShadow: '0 8px 24px rgba(0,0,0,0.45)',
                      }}
                    />
                    <button
                      type="button"
                      className={`discovery-play-fab${isArtistPlaying ? ' visible' : ''}`}
                      aria-label={`Play ${artist.name}`}
                      onClick={(e) => {
                        e.stopPropagation();
                        handlePlayAllQueue(artist.sampleTrack);
                      }}
                    >
                      {isArtistPlaying ? <PauseIcon size={18} /> : <PlayIcon size={18} />}
                    </button>
                  </div>
                  <div className="discovery-card-title">{artist.name}</div>
                  <div className="discovery-card-sub">Artist</div>
                </div>
              );
            })}
          </div>
        </section>
      )}

      {/* 4. New releases */}
      {newReleases.length > 0 && (
        <section className="discovery-section">
          <div className="discovery-section-header">
            <h2 className="discovery-heading">New releases</h2>
          </div>

          <div className="discovery-grid">
            {newReleases.map((track, idx) => (
              <DiscoverySongCard
                key={`rel-${track.id}`}
                track={track}
                index={idx}
                isCurrentTrack={currentTrack?.id === track.id}
                isPlaying={isPlaying}
                onSelect={(t) => handlePlayAllQueue(t)}
                openMenuKey={openMenuKey}
                setOpenMenuKey={setOpenMenuKey}
                onOpenAddModal={onOpenAddModal}
                cardPrefix="rel"
              />
            ))}
          </div>
        </section>
      )}

      {/* 5. Your playlists (shown on Home only when logged in) */}
      {isLoggedIn && playlists.length > 0 && (
        <section className="discovery-section">
          <div className="discovery-section-header">
            <h2 className="discovery-heading">Your playlists</h2>
          </div>
          <div className="discovery-grid">
            {playlists.map((pl) => (
              <PlaylistCard
                key={pl.id}
                playlist={pl}
                onOpen={onSelectPlaylist}
              />
            ))}
          </div>
        </section>
      )}
    </main>
  );
}

// ── Main Feed ─────────────────────────────────────────────────
function MainFeed({
  selectedPlaylistId,
  playlists,
  discoveredPlaylists = [],
  viewedPublicPlaylist = null,
  viewedProfile = null,
  songs,
  allSongs,
  loading,
  onTrackSelect,
  currentTrack,
  isPlaying,
  searchQuery,
  searchResults,
  isSearching,
  isLoggedIn,
  mainViewMode,
  onSelectPlaylist,
  onOpenPublicPlaylist,
  onOpenUserProfile,
  onAddSongToPlaylist,
  onRemoveSongFromPlaylist,
  onOpenLogin,
  onSearchArtist,
}) {
  const [openMenuKey, setOpenMenuKey] = useState(null);
  const [addModalTrack, setAddModalTrack] = useState(null);
  const [addingToId, setAddingToId] = useState(null);

  useEffect(() => {
    if (!openMenuKey) return;
    const onOutside = () => setOpenMenuKey(null);
    window.addEventListener('click', onOutside);
    return () => window.removeEventListener('click', onOutside);
  }, [openMenuKey]);

  const renderAddModal = () => {
    if (!addModalTrack) return null;
    return createPortal(
      <div className="modal-backdrop" onClick={() => !addingToId && setAddModalTrack(null)}>
        <div
          className="modal-card"
          onClick={(e) => e.stopPropagation()}
          role="dialog"
          aria-label="Add to playlist"
        >
          <h3 style={{ fontSize: 16, fontWeight: 700, marginBottom: 4 }}>Add to Playlist</h3>
          <p style={{ fontSize: 12, color: '#a7a7a7', marginBottom: 14 }}>
            {addModalTrack.title} · {addModalTrack.artist}
          </p>

          {!isLoggedIn ? (
            <div>
              <p style={{ fontSize: 13, color: '#d4d4d4', marginBottom: 14 }}>
                Log in to add songs to your playlists.
              </p>
              <div className="lib-create-form-actions">
                <button
                  type="button"
                  className="lib-create-cancel"
                  onClick={() => setAddModalTrack(null)}
                >
                  Cancel
                </button>
                <button
                  type="button"
                  className="lib-create-submit"
                  onClick={() => {
                    setAddModalTrack(null);
                    onOpenLogin();
                  }}
                >
                  Log in
                </button>
              </div>
            </div>
          ) : playlists.length === 0 ? (
            <div>
              <p style={{ fontSize: 13, color: '#d4d4d4', marginBottom: 14 }}>
                You don&apos;t have any playlists yet. Click &ldquo;+ Create&rdquo; in Your Library to create one first.
              </p>
              <div className="lib-create-form-actions">
                <button
                  type="button"
                  className="lib-create-submit"
                  onClick={() => setAddModalTrack(null)}
                >
                  Got it
                </button>
              </div>
            </div>
          ) : (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6, maxHeight: 260, overflowY: 'auto' }}>
              {playlists.map((pl) => (
                <button
                  key={pl.id}
                  type="button"
                  className="context-menu-item"
                  disabled={Boolean(addingToId)}
                  style={{ background: '#1a1a1a', border: '1px solid #303030' }}
                  onClick={async () => {
                    setAddingToId(pl.id);
                    const ok = await onAddSongToPlaylist(pl.id, addModalTrack.id);
                    setAddingToId(null);
                    if (ok) {
                      setAddModalTrack(null);
                    }
                  }}
                >
                  <span style={{ fontWeight: 600 }}>{pl.name}</span>
                  <span style={{ fontSize: 11, color: '#a7a7a7' }}>
                    {addingToId === pl.id ? 'Adding...' : pl.visibility === 'PRIVATE' ? 'Private' : 'Public'}
                  </span>
                </button>
              ))}
              <div className="lib-create-form-actions" style={{ marginTop: 8 }}>
                <button
                  type="button"
                  className="lib-create-cancel"
                  disabled={Boolean(addingToId)}
                  onClick={() => setAddModalTrack(null)}
                >
                  Close
                </button>
              </div>
            </div>
          )}
        </div>
      </div>,
      document.body
    );
  };

  // ── SEARCH RESULTS VIEW ───────────────────────────────────────
  if (isSearching) {
    return (
      <main className="mainfeed-section" style={{ background: 'var(--bg-base)' }}>
        <div
          style={{
            padding: '32px 32px 24px',
            background: 'linear-gradient(to bottom, #2a2a2a, transparent)',
          }}
        >
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 8 }}>
            <SearchIcon size={20} style={{ color: '#a7a7a7' }} />
            <span style={{ color: '#a7a7a7', fontSize: 13 }}>Search results for</span>
          </div>
          <h2 style={{ fontSize: 28, fontWeight: 800, color: '#fff', letterSpacing: '-0.5px' }}>
            &ldquo;{searchQuery}&rdquo;
          </h2>
          <p style={{ color: '#a7a7a7', fontSize: 13, marginTop: 6 }}>
            {searchResults.length === 0
              ? 'No results found'
              : `${searchResults.length} song${searchResults.length !== 1 ? 's' : ''}`}
          </p>
        </div>

        {searchResults.length === 0 ? (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '64px 32px',
              color: '#a7a7a7',
              gap: 12,
            }}
          >
            <SearchIcon size={48} style={{ opacity: 0.3 }} />
            <p style={{ fontSize: 16, fontWeight: 600, color: '#fff' }}>No songs found</p>
            <p style={{ fontSize: 13 }}>Try searching for a different song, artist, or album</p>
          </div>
        ) : (
          <div style={{ padding: '0 16px 32px' }}>
            <SongTable
              displayItems={searchResults}
              currentTrack={currentTrack}
              isPlaying={isPlaying}
              onTrackSelect={onTrackSelect}
              source="search"
              openMenuKey={openMenuKey}
              setOpenMenuKey={setOpenMenuKey}
              onOpenAddModal={setAddModalTrack}
            />
          </div>
        )}
        {renderAddModal()}
      </main>
    );
  }

  // ── USER PROFILE VIEW (Public Playlists where is_on_profile = true) ──
  if (mainViewMode === 'profile' && viewedProfile?.user) {
    const profileUser = viewedProfile.user;
    const profilePlaylists = viewedProfile.playlists || [];

    return (
      <main
        className="mainfeed-section"
        style={{ background: 'linear-gradient(to bottom, #2b2b2b 0%, var(--bg-base) 260px)' }}
      >
        <div
          style={{
            padding: '40px 32px 28px',
            display: 'flex',
            alignItems: 'flex-end',
            gap: 24,
          }}
        >
          <div
            style={{
              width: 140,
              height: 140,
              borderRadius: '50%',
              background: 'linear-gradient(135deg, #1db954 0%, #167a3a 100%)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              fontSize: 52,
              fontWeight: 800,
              color: '#000',
              flexShrink: 0,
              boxShadow: '0 8px 32px rgba(0,0,0,0.45)',
            }}
          >
            {profileUser.username?.charAt(0).toUpperCase() || <UserIcon size={48} />}
          </div>
          <div>
            <p style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#fff', marginBottom: 8 }}>
              Profile
            </p>
            <h1 style={{ fontSize: 44, fontWeight: 900, color: '#fff', letterSpacing: '-1px', lineHeight: 1.1, marginBottom: 12 }}>
              {profileUser.username}
            </h1>
            <p style={{ color: '#a7a7a7', fontSize: 13 }}>
              {profilePlaylists.length} Public Playlist{profilePlaylists.length !== 1 ? 's' : ''}
            </p>
          </div>
        </div>

        <div style={{ padding: '8px 32px 48px' }}>
          <h2 className="discovery-heading" style={{ marginBottom: 16 }}>Public Playlists</h2>
          {profilePlaylists.length === 0 ? (
            <p style={{ color: '#a7a7a7', fontSize: 14 }}>
              This user has no public playlists shown on their profile.
            </p>
          ) : (
            <div className="discovery-grid">
              {profilePlaylists.map((pl) => (
                <PlaylistCard
                  key={`prof-${pl.id}`}
                  playlist={pl}
                  onOpen={onOpenPublicPlaylist}
                />
              ))}
            </div>
          )}
        </div>
        {renderAddModal()}
      </main>
    );
  }

  // ── PUBLIC PLAYLIST VIEW (from Discover or Profile) ──────────
  if (mainViewMode === 'publicPlaylist' && viewedPublicPlaylist) {
    const pubSongs = viewedPublicPlaylist.playlist_songs || [];
    const { from, to } = getHeaderGradient(viewedPublicPlaylist.name);
    const owner = viewedPublicPlaylist.users;

    return (
      <main
        className="mainfeed-section"
        style={{ background: `linear-gradient(to bottom, ${from}22 0%, var(--bg-base) 40%)` }}
      >
        <div
          style={{
            padding: '40px 32px 28px',
            background: `linear-gradient(to bottom, ${from}55 0%, transparent 100%)`,
            display: 'flex',
            alignItems: 'flex-end',
            gap: 24,
          }}
        >
          <div
            style={{
              width: 160,
              height: 160,
              borderRadius: 8,
              background: `linear-gradient(135deg, ${from}, ${to})`,
              flexShrink: 0,
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
            }}
          >
            <PlaylistIcon size={56} style={{ color: 'rgba(255,255,255,0.75)' }} />
          </div>

          <div style={{ minWidth: 0 }}>
            <p style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#fff', marginBottom: 8 }}>
              Public Playlist
            </p>
            <h1
              style={{
                fontSize: Math.min(52, Math.max(28, 300 / (viewedPublicPlaylist.name?.length || 10))),
                fontWeight: 900,
                color: '#fff',
                letterSpacing: '-1px',
                lineHeight: 1.1,
                marginBottom: 14,
                wordBreak: 'break-word',
              }}
            >
              {viewedPublicPlaylist.name}
            </h1>
            <p style={{ color: '#a7a7a7', fontSize: 13 }}>
              {owner?.username && (
                <>
                  By{' '}
                  <button
                    type="button"
                    onClick={() => onOpenUserProfile(owner.id)}
                    style={{
                      background: 'none',
                      border: 'none',
                      color: '#fff',
                      fontWeight: 700,
                      padding: 0,
                      cursor: 'pointer',
                      textDecoration: 'underline',
                    }}
                  >
                    {owner.username}
                  </button>
                  {' · '}
                </>
              )}
              {pubSongs.length} song{pubSongs.length !== 1 ? 's' : ''}
              {pubSongs.length > 0 && (
                <span style={{ color: '#535353' }}> · {formatTotalDuration(pubSongs)}</span>
              )}
            </p>
          </div>
        </div>

        <div style={{ padding: '8px 16px 48px' }}>
          {pubSongs.length === 0 ? (
            <p style={{ color: '#a7a7a7', padding: '32px 16px' }}>This playlist has no songs yet.</p>
          ) : (
            <SongTable
              displayItems={pubSongs}
              currentTrack={currentTrack}
              isPlaying={isPlaying}
              onTrackSelect={onTrackSelect}
              source="publicPlaylist"
              openMenuKey={openMenuKey}
              setOpenMenuKey={setOpenMenuKey}
              onOpenAddModal={setAddModalTrack}
            />
          )}
        </div>
        {renderAddModal()}
      </main>
    );
  }

  // ── DISCOVERY HOME VIEW ───────────────────────────────────────
  if (mainViewMode === 'home' || !isLoggedIn) {
    return (
      <>
        <DiscoveryHome
          allSongs={allSongs}
          playlists={playlists}
          discoveredPlaylists={discoveredPlaylists}
          isLoggedIn={isLoggedIn}
          currentTrack={currentTrack}
          isPlaying={isPlaying}
          onTrackSelect={onTrackSelect}
          onSelectPlaylist={onSelectPlaylist}
          onOpenPublicPlaylist={onOpenPublicPlaylist}
          onOpenUserProfile={onOpenUserProfile}
          onSearchArtist={onSearchArtist}
          openMenuKey={openMenuKey}
          setOpenMenuKey={setOpenMenuKey}
          onOpenAddModal={setAddModalTrack}
        />
        {renderAddModal()}
      </>
    );
  }

  // ── OWNED PLAYLIST VIEW (logged in) ───────────────────────────
  const currentPlaylist = playlists.find(p => p.id === selectedPlaylistId);
  const { from, to } = getHeaderGradient(currentPlaylist?.name ?? '');
  const isPrivate = currentPlaylist?.visibility === 'PRIVATE';

  return (
    <main
      className="mainfeed-section"
      style={{
        background: `linear-gradient(to bottom, ${from}22 0%, var(--bg-base) 40%)`,
      }}
    >
      <div
        style={{
          padding: '40px 32px 28px',
          background: `linear-gradient(to bottom, ${from}55 0%, transparent 100%)`,
          display: 'flex',
          alignItems: 'flex-end',
          gap: 24,
        }}
      >
        <div
          style={{
            width: 160,
            height: 160,
            borderRadius: 8,
            background: `linear-gradient(135deg, ${from}, ${to})`,
            flexShrink: 0,
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            boxShadow: '0 8px 32px rgba(0,0,0,0.5)',
          }}
        >
          <PlaylistIcon size={56} style={{ color: 'rgba(255,255,255,0.75)' }} />
        </div>

        <div style={{ minWidth: 0 }}>
          <div data-tour="visibility-controls" style={{ display: 'inline-flex', alignItems: 'center', gap: 8, marginBottom: 8 }}>
            <span style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#fff', display: 'inline-flex', alignItems: 'center', gap: 5 }}>
              {isPrivate ? <LockIcon size={12} /> : <GlobeIcon size={12} />}
              {isPrivate ? 'Private Playlist' : 'Public Playlist'}
            </span>
            {!isPrivate && currentPlaylist && (
              <span style={{ fontSize: 11, color: '#b3b3b3' }}>
                · {currentPlaylist.is_on_profile ? 'Shown on profile' : 'Hidden from profile'}
              </span>
            )}
          </div>

          <h1
            style={{
              fontSize: loading ? 32 : Math.min(52, Math.max(28, 300 / (currentPlaylist?.name?.length || 10))),
              fontWeight: 900,
              color: '#fff',
              letterSpacing: '-1px',
              lineHeight: 1.1,
              marginBottom: 16,
              wordBreak: 'break-word',
            }}
          >
            {loading ? '...' : (currentPlaylist?.name ?? 'Playlist')}
          </h1>
          <p style={{ color: '#a7a7a7', fontSize: 13 }}>
            {loading ? '' : `${songs.length} song${songs.length !== 1 ? 's' : ''}`}
            {!loading && songs.length > 0 && (
              <span style={{ color: '#535353' }}> · {formatTotalDuration(songs)}</span>
            )}
          </p>
        </div>
      </div>

      <div style={{ padding: '8px 16px 48px' }}>
        {loading ? (
          <div>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: '40px minmax(0, 2fr) minmax(0, 1fr) 80px 36px',
                gap: 16,
                padding: '8px 16px 12px',
                borderBottom: '1px solid #282828',
                marginBottom: 8,
              }}
            >
              {['#', 'Title', 'Album', '', ''].map((h, i) => (
                <div key={i} style={{ color: '#6a6a6a', fontSize: 12, fontWeight: 400, letterSpacing: '0.08em', textTransform: 'uppercase', textAlign: i === 3 ? 'right' : 'left' }}>{h}</div>
              ))}
            </div>
            {[...Array(6)].map((_, i) => <SkeletonRow key={i} index={i} />)}
          </div>
        ) : songs.length === 0 ? (
          <div
            style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              justifyContent: 'center',
              padding: '64px 32px',
              color: '#a7a7a7',
              gap: 12,
            }}
          >
            <svg width={48} height={48} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round" style={{ opacity: 0.3 }}>
              <path d="M9 18V5l12-2v13 M9 9l12-2 M6 21a3 3 0 1 0 0-6 3 3 0 0 0 0 6z M18 19a3 3 0 1 0 0-6 3 3 0 0 0 0 6z" />
            </svg>
            <p style={{ fontSize: 16, fontWeight: 600, color: '#fff' }}>This playlist is empty</p>
            <p style={{ fontSize: 13 }}>Use the ⋮ menu on any song to add tracks here.</p>
          </div>
        ) : (
          <SongTable
            displayItems={songs}
            currentTrack={currentTrack}
            isPlaying={isPlaying}
            onTrackSelect={onTrackSelect}
            source="playlist"
            openMenuKey={openMenuKey}
            setOpenMenuKey={setOpenMenuKey}
            onOpenAddModal={setAddModalTrack}
            canRemoveFromPlaylist={true}
            onRemoveSong={(songId) => onRemoveSongFromPlaylist(selectedPlaylistId, songId)}
          />
        )}
      </div>

      {renderAddModal()}
    </main>
  );
}

export default memo(MainFeed);
