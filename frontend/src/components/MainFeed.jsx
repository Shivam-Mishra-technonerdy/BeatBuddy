import { memo, useMemo } from 'react';
import CoverArt from './CoverArt.jsx';
import { PlayIcon, PauseIcon, SearchIcon } from './Icons.jsx';

// Gradient for playlist header based on playlist name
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
        gridTemplateColumns: '40px minmax(0, 2fr) minmax(0, 1fr) 80px',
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
    </div>
  );
}

// ── Individual song row ───────────────────────────────────────
function SongRow({ item, index, isCurrentTrack, isPlaying, onTrackSelect, source }) {
  const track = item.songs || item;

  return (
    <div
      className={`song-row${isCurrentTrack ? ' row-active' : ''}`}
      style={{ gridTemplateColumns: '40px minmax(0, 2fr) minmax(0, 1fr) 80px', gap: 16 }}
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
          {isCurrentTrack && isPlaying ? (
            <PauseIcon size={16} />
          ) : (
            <PlayIcon size={16} />
          )}
        </button>
      </div>

      {/* Col 2: Cover + Title + Artist */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, minWidth: 0 }}>
        <CoverArt
          src={track.cover_url}
          title={track.title}
          size={44}
          borderRadius={4}
        />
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
    </div>
  );
}

// ── Song table (header + rows) ────────────────────────────────
function SongTable({ displayItems, currentTrack, isPlaying, onTrackSelect, source }) {
  return (
    <div>
      <div
        className="song-table-header"
        style={{
          gridTemplateColumns: '40px minmax(0, 2fr) minmax(0, 1fr) 80px',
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
            />
          );
        })}
      </div>
    </div>
  );
}

// ── Discovery Song Card ───────────────────────────────────────
function DiscoverySongCard({ track, index, isCurrentTrack, isPlaying, onSelect }) {
  return (
    <div
      className="discovery-card"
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
      <div className="discovery-card-sub">
        {track.artist}
      </div>
    </div>
  );
}

// ── Discovery Home View (Logged-Out & Home Nav) ───────────────
function DiscoveryHome({
  allSongs,
  playlists,
  isLoggedIn,
  currentTrack,
  isPlaying,
  onTrackSelect,
  onSelectPlaylist,
  onSearchArtist,
}) {
  // Derive unique artists from existing songs without inventing data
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

  // New releases: reversed slice of existing songs so section has distinct ordering
  const newReleases = useMemo(() => {
    return [...allSongs].reverse();
  }, [allSongs]);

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
              />
            ))}
          </div>
        )}
      </section>

      {/* 2. Popular artists */}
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

      {/* 3. New releases */}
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
              />
            ))}
          </div>
        </section>
      )}

      {/* 4. Your playlists (shown on Home only when logged in) */}
      {isLoggedIn && playlists.length > 0 && (
        <section className="discovery-section">
          <div className="discovery-section-header">
            <h2 className="discovery-heading">Your playlists</h2>
          </div>
          <div className="discovery-grid">
            {playlists.map((pl) => {
              const { from, to } = getHeaderGradient(pl.name);
              return (
                <div
                  key={pl.id}
                  className="discovery-card"
                  onClick={() => onSelectPlaylist(pl.id)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={(e) => {
                    if (e.key === 'Enter' || e.key === ' ') {
                      e.preventDefault();
                      onSelectPlaylist(pl.id);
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
                    <svg width={44} height={44} viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.75)" strokeWidth={1.6} strokeLinecap="round" strokeLinejoin="round">
                      <line x1="8" y1="6" x2="21" y2="6" />
                      <line x1="8" y1="12" x2="21" y2="12" />
                      <line x1="8" y1="18" x2="21" y2="18" />
                      <line x1="3" y1="6" x2="3.01" y2="6" />
                      <line x1="3" y1="12" x2="3.01" y2="12" />
                      <line x1="3" y1="18" x2="3.01" y2="18" />
                    </svg>
                  </div>
                  <div className="discovery-card-title">{pl.name}</div>
                  <div className="discovery-card-sub">
                    {pl.isTemp ? 'Temporary · Session' : 'Playlist'}
                  </div>
                </div>
              );
            })}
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
  onSearchArtist,
}) {
  const currentPlaylist = playlists.find(p => p.id === selectedPlaylistId);
  const { from, to } = getHeaderGradient(currentPlaylist?.name ?? '');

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
          <h2
            style={{
              fontSize: 28,
              fontWeight: 800,
              color: '#fff',
              letterSpacing: '-0.5px',
            }}
          >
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
            />
          </div>
        )}
      </main>
    );
  }

  // ── DISCOVERY HOME VIEW ───────────────────────────────────────
  if (mainViewMode === 'home' || !isLoggedIn) {
    return (
      <DiscoveryHome
        allSongs={allSongs}
        playlists={playlists}
        isLoggedIn={isLoggedIn}
        currentTrack={currentTrack}
        isPlaying={isPlaying}
        onTrackSelect={onTrackSelect}
        onSelectPlaylist={onSelectPlaylist}
        onSearchArtist={onSearchArtist}
      />
    );
  }

  // ── PLAYLIST VIEW (logged in) ─────────────────────────────────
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
          <svg width={56} height={56} viewBox="0 0 24 24" fill="none" stroke="rgba(255,255,255,0.7)" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
            <line x1="8" y1="6" x2="21" y2="6" />
            <line x1="8" y1="12" x2="21" y2="12" />
            <line x1="8" y1="18" x2="21" y2="18" />
            <line x1="3" y1="6" x2="3.01" y2="6" />
            <line x1="3" y1="12" x2="3.01" y2="12" />
            <line x1="3" y1="18" x2="3.01" y2="18" />
          </svg>
        </div>

        <div style={{ minWidth: 0 }}>
          <p style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '0.08em', color: '#fff', marginBottom: 8 }}>
            {currentPlaylist?.isTemp ? 'Session Playlist (Temporary)' : 'Playlist'}
          </p>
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
                gridTemplateColumns: '40px minmax(0, 2fr) minmax(0, 1fr) 80px',
                gap: 16,
                padding: '8px 16px 12px',
                borderBottom: '1px solid #282828',
                marginBottom: 8,
              }}
            >
              {['#', 'Title', 'Album', ''].map((h, i) => (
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
            <p style={{ fontSize: 13 }}>
              {currentPlaylist?.isTemp
                ? 'Temporary session playlist — not saved to the database.'
                : 'Add songs to get started'}
            </p>
          </div>
        ) : (
          <SongTable
            displayItems={songs}
            currentTrack={currentTrack}
            isPlaying={isPlaying}
            onTrackSelect={onTrackSelect}
            source="playlist"
          />
        )}
      </div>
    </main>
  );
}

export default memo(MainFeed);
