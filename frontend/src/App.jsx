import { useState, useEffect, useRef, useCallback, useMemo } from 'react';
import './index.css';
import TopBar from './components/Topbar.jsx';
import Sidebar from './components/Sidebar.jsx';
import MainFeed from './components/MainFeed.jsx';
import PlayerBar from './components/Playerbar.jsx';
import LoginPage from './components/LoginPage.jsx';
import SignupPage from './components/SignupPage.jsx';

function App() {
  // ── Auth & Navigation state (ALWAYS starts logged out, no persistence) ──
  const [isLoggedIn, setIsLoggedIn]     = useState(false);
  const [demoUser, setDemoUser]         = useState(null);
  const [activeView, setActiveView]     = useState('app');      // 'app' | 'login' | 'signup'
  const [mainViewMode, setMainViewMode] = useState('home');     // 'home' | 'playlist'
  const [sidebarMode, setSidebarMode]   = useState('normal');   // 'normal' | 'expanded' | 'collapsed'
  const [tempPlaylists, setTempPlaylists] = useState([]);
  const [recentlyPlayedPlaylistIds, setRecentlyPlayedPlaylistIds] = useState([]);

  // ── Data state ──────────────────────────────────────────────
  const [selectedPlaylistId, setSelectedPlaylistId] = useState(1);
  const [playlists, setPlaylists]   = useState([]);
  const [songs, setSongs]           = useState([]);   // playlist_songs format: [{id, songs:{...}}]
  const [allSongs, setAllSongs]     = useState([]);   // flat songs for search & discovery
  const [loading, setLoading]       = useState(false);

  // ── Playback state (drives UI) ───────────────────────────────
  const [currentTrack, setCurrentTrack]   = useState(null);
  const [isPlaying, setIsPlaying]         = useState(false);
  const [currentTime, setCurrentTime]     = useState(0);
  const [duration, setDuration]           = useState(0);
  const [volume, setVolume]               = useState(0.7);
  const [isMuted, setIsMuted]             = useState(false);
  const [shuffle, setShuffle]             = useState(false);
  const [repeat, setRepeat]               = useState('off'); // 'off' | 'all' | 'one'

  // ── Search state ─────────────────────────────────────────────
  const [searchQuery, setSearchQuery] = useState('');

  // ── Refs (stable values for audio callbacks) ─────────────────
  const audioRef              = useRef(null);
  const songsRef              = useRef([]);
  const allSongsRef           = useRef([]);
  const currentQueueRef       = useRef([]);
  const currentTrackIndexRef  = useRef(-1);
  const repeatRef             = useRef('off');
  const shuffleRef            = useRef(false);
  const volumeRef             = useRef(0.7);
  const isMutedRef            = useRef(false);
  const playTrackRef          = useRef(null);
  const searchResultsRef      = useRef([]);

  // ── Sync refs with state ──────────────────────────────────────
  useEffect(() => { songsRef.current    = songs;    }, [songs]);
  useEffect(() => { allSongsRef.current = allSongs; }, [allSongs]);
  useEffect(() => { repeatRef.current   = repeat;   }, [repeat]);
  useEffect(() => { shuffleRef.current  = shuffle;  }, [shuffle]);
  useEffect(() => { volumeRef.current   = volume;   }, [volume]);
  useEffect(() => { isMutedRef.current  = isMuted;  }, [isMuted]);

  // ── Fetch all songs once (for search & discovery home) ────────
  useEffect(() => {
    fetch('http://localhost:5000/api/songs')
      .then(r => r.json())
      .then(data => setAllSongs(Array.isArray(data) ? data : []))
      .catch(err => console.error('Failed to fetch all songs:', err));
  }, []);

  // ── Fetch playlists + current playlist songs ──────────────────
  useEffect(() => {
    // Temporary frontend-only playlists do not exist in backend DB
    if (String(selectedPlaylistId).startsWith('temp-')) {
      setSongs([]);
      setLoading(false);
      return;
    }

    const fetchData = async () => {
      setLoading(true);
      try {
        const [plRes, songRes] = await Promise.all([
          fetch('http://localhost:5000/api/playlists'),
          fetch(`http://localhost:5000/api/playlists/${selectedPlaylistId}`),
        ]);
        const plData   = await plRes.json();
        const songData = await songRes.json();
        setPlaylists(Array.isArray(plData) ? plData : []);
        setSongs(songData.playlist_songs || []);
      } catch (err) {
        console.error('Data fetch error:', err);
        setSongs([]);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, [selectedPlaylistId]);

  const combinedPlaylists = useMemo(() => {
    return [...tempPlaylists, ...playlists];
  }, [tempPlaylists, playlists]);

  // ── Core: play a flat song object at a queue index ────────────
  const playTrack = useCallback((track, index) => {
    if (audioRef.current) {
      audioRef.current.pause();
      audioRef.current.ontimeupdate     = null;
      audioRef.current.onloadedmetadata = null;
      audioRef.current.onended          = null;
      audioRef.current.onerror          = null;
      audioRef.current.src              = '';
    }

    const audio = new Audio(track.audio_url);
    audio.volume = volumeRef.current;
    audio.muted  = isMutedRef.current;

    audio.ontimeupdate = () => setCurrentTime(audio.currentTime);
    audio.onloadedmetadata = () => setDuration(isFinite(audio.duration) ? audio.duration : 0);

    audio.onended = () => {
      const rpt   = repeatRef.current;
      const queue = currentQueueRef.current;
      const idx   = currentTrackIndexRef.current;

      if (rpt === 'one') {
        audio.currentTime = 0;
        audio.play().catch(console.error);
        setCurrentTime(0);
        return;
      }

      let nextIdx;
      if (shuffleRef.current && queue.length > 1) {
        do { nextIdx = Math.floor(Math.random() * queue.length); } while (nextIdx === idx);
      } else {
        nextIdx = idx + 1;
      }

      if (nextIdx >= queue.length || nextIdx < 0) {
        if (rpt === 'all' && queue.length > 0) {
          nextIdx = 0;
        } else {
          setIsPlaying(false);
          return;
        }
      }

      const nextTrack = queue[nextIdx];
      if (nextTrack && playTrackRef.current) {
        playTrackRef.current(nextTrack, nextIdx);
      }
    };

    audio.onerror = () => {
      console.error('Audio error for track:', track.title);
      setIsPlaying(false);
    };

    audioRef.current = audio;
    audio.play().catch(err => {
      console.error('Play error:', err);
      setIsPlaying(false);
    });

    setCurrentTrack(track);
    setIsPlaying(true);
    setCurrentTime(0);
    setDuration(0);
    currentTrackIndexRef.current = index;
  }, []);

  useEffect(() => { playTrackRef.current = playTrack; }, [playTrack]);

  useEffect(() => {
    return () => {
      if (audioRef.current) {
        audioRef.current.pause();
        audioRef.current.ontimeupdate     = null;
        audioRef.current.onloadedmetadata = null;
        audioRef.current.onended          = null;
        audioRef.current.src              = '';
      }
    };
  }, []);

  // ── Computed search results ───────────────────────────────────
  const searchResults = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return [];
    return allSongs.filter(s =>
      s.title?.toLowerCase().includes(q) ||
      s.artist?.toLowerCase().includes(q) ||
      s.album?.toLowerCase().includes(q)
    );
  }, [searchQuery, allSongs]);

  useEffect(() => { searchResultsRef.current = searchResults; }, [searchResults]);

  const isSearching = searchQuery.trim().length > 0;

  // ── Track selection ───────────────────────────────────────────
  //    source: 'playlist' | 'search' | 'allSongs'
  const handleTrackSelect = useCallback((track, index, source = 'playlist') => {
    if (source === 'search') {
      currentQueueRef.current = searchResultsRef.current.slice();
    } else if (source === 'allSongs') {
      currentQueueRef.current = allSongsRef.current.slice();
    } else {
      currentQueueRef.current = songsRef.current.map(item => item.songs || item);
      setRecentlyPlayedPlaylistIds(prev => [selectedPlaylistId, ...prev.filter(id => id !== selectedPlaylistId)]);
    }

    if (currentTrack?.id === track.id && audioRef.current) {
      if (isPlaying) {
        audioRef.current.pause();
        setIsPlaying(false);
      } else {
        audioRef.current.play().catch(console.error);
        setIsPlaying(true);
      }
      return;
    }

    playTrack(track, index);
  }, [currentTrack, isPlaying, playTrack, selectedPlaylistId]);

  // ── Playback controls ─────────────────────────────────────────
  const handleTogglePlay = useCallback(() => {
    if (!audioRef.current) return;
    if (isPlaying) {
      audioRef.current.pause();
      setIsPlaying(false);
    } else {
      audioRef.current.play().catch(console.error);
      setIsPlaying(true);
    }
  }, [isPlaying]);

  const handlePrevTrack = useCallback(() => {
    if (audioRef.current && audioRef.current.currentTime > 3) {
      audioRef.current.currentTime = 0;
      setCurrentTime(0);
      return;
    }
    const queue = currentQueueRef.current;
    const idx   = currentTrackIndexRef.current;
    if (!queue.length) return;

    let prevIdx = idx - 1;
    if (prevIdx < 0) {
      prevIdx = repeatRef.current === 'all' ? queue.length - 1 : 0;
    }
    playTrack(queue[prevIdx], prevIdx);
  }, [playTrack]);

  const handleNextTrack = useCallback(() => {
    const queue = currentQueueRef.current;
    const idx   = currentTrackIndexRef.current;
    if (!queue.length) return;

    let nextIdx;
    if (shuffleRef.current && queue.length > 1) {
      do { nextIdx = Math.floor(Math.random() * queue.length); } while (nextIdx === idx);
    } else {
      nextIdx = (idx + 1) % queue.length;
    }
    playTrack(queue[nextIdx], nextIdx);
  }, [playTrack]);

  const handleSeek = useCallback((time) => {
    if (!audioRef.current) return;
    const t = Math.max(0, Math.min(time, audioRef.current.duration || 0));
    audioRef.current.currentTime = t;
    setCurrentTime(t);
  }, []);

  const handleVolumeChange = useCallback((newVol) => {
    const v = Math.max(0, Math.min(1, newVol));
    setVolume(v);
    volumeRef.current = v;
    if (audioRef.current) audioRef.current.volume = v;
    if (v > 0 && isMutedRef.current) {
      setIsMuted(false);
      isMutedRef.current = false;
      if (audioRef.current) audioRef.current.muted = false;
    }
  }, []);

  const handleToggleMute = useCallback(() => {
    const next = !isMutedRef.current;
    setIsMuted(next);
    isMutedRef.current = next;
    if (audioRef.current) audioRef.current.muted = next;
  }, []);

  const handleToggleShuffle = useCallback(() => {
    setShuffle(prev => { const n = !prev; shuffleRef.current = n; return n; });
  }, []);

  const handleToggleRepeat = useCallback(() => {
    setRepeat(prev => {
      const modes = ['off', 'all', 'one'];
      const n = modes[(modes.indexOf(prev) + 1) % modes.length];
      repeatRef.current = n;
      return n;
    });
  }, []);

  // ── Navigation & Auth Handlers ────────────────────────────────
  const handleSelectPlaylist = useCallback((id) => {
    setSelectedPlaylistId(id);
    setMainViewMode('playlist');
    setSearchQuery('');
    setRecentlyPlayedPlaylistIds(prev => [id, ...prev.filter(pid => pid !== id)]);
  }, []);

  const handleNavigateHome = useCallback(() => {
    setMainViewMode('home');
    setSearchQuery('');
  }, []);

  const handleDemoLogin = useCallback((email) => {
    setDemoUser({ email });
    setIsLoggedIn(true);
    setActiveView('app');
    setMainViewMode('home');
  }, []);

  const handleLogout = useCallback(() => {
    setIsLoggedIn(false);
    setDemoUser(null);
    setMainViewMode('home');
    setSidebarMode('normal');
    setTempPlaylists([]);
  }, []);

  const handleCreateTempPlaylist = useCallback((name) => {
    const newPl = {
      id: `temp-${Date.now()}`,
      name,
      isTemp: true,
      created_at: new Date().toISOString(),
    };
    setTempPlaylists(prev => [newPl, ...prev]);
    setSelectedPlaylistId(newPl.id);
    setMainViewMode('playlist');
    setSearchQuery('');
  }, []);

  const handleToggleExpand = useCallback(() => {
    setSidebarMode(prev => (prev === 'expanded' ? 'normal' : 'expanded'));
  }, []);

  const handleToggleCollapse = useCallback(() => {
    setSidebarMode(prev => (prev === 'collapsed' ? 'normal' : 'collapsed'));
  }, []);

  // ── Auth Pages ────────────────────────────────────────────────
  if (activeView === 'login') {
    return (
      <LoginPage
        onDemoLogin={handleDemoLogin}
        onNavigateSignup={() => setActiveView('signup')}
        onBack={() => setActiveView('app')}
      />
    );
  }

  if (activeView === 'signup') {
    return (
      <SignupPage
        onDemoSignup={handleDemoLogin}
        onNavigateLogin={() => setActiveView('login')}
        onBack={() => setActiveView('app')}
      />
    );
  }

  // ── Dynamic grid columns for sidebar expansion/collapse ──────
  const gridClass =
    isLoggedIn && sidebarMode === 'expanded'
      ? 'app-container sidebar-is-expanded'
      : isLoggedIn && sidebarMode === 'collapsed'
        ? 'app-container sidebar-is-collapsed'
        : 'app-container';

  return (
    <div className={gridClass}>
      <TopBar
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        isLoggedIn={isLoggedIn}
        demoUser={demoUser}
        mainViewMode={mainViewMode}
        onNavigateHome={handleNavigateHome}
        onOpenLogin={() => setActiveView('login')}
        onOpenSignup={() => setActiveView('signup')}
        onLogout={handleLogout}
      />

      <Sidebar
        isLoggedIn={isLoggedIn}
        playlists={combinedPlaylists}
        selectedPlaylistId={selectedPlaylistId}
        mainViewMode={mainViewMode}
        onSelectPlaylist={handleSelectPlaylist}
        onOpenLogin={() => setActiveView('login')}
        sidebarMode={sidebarMode}
        onToggleExpand={handleToggleExpand}
        onToggleCollapse={handleToggleCollapse}
        onCreateTempPlaylist={handleCreateTempPlaylist}
        recentlyPlayedPlaylistIds={recentlyPlayedPlaylistIds}
      />

      <MainFeed
        selectedPlaylistId={selectedPlaylistId}
        playlists={combinedPlaylists}
        songs={songs}
        allSongs={allSongs}
        loading={loading}
        onTrackSelect={handleTrackSelect}
        currentTrack={currentTrack}
        isPlaying={isPlaying}
        searchQuery={searchQuery}
        searchResults={searchResults}
        isSearching={isSearching}
        isLoggedIn={isLoggedIn}
        mainViewMode={mainViewMode}
        onSelectPlaylist={handleSelectPlaylist}
        onSearchArtist={(artistName) => setSearchQuery(artistName)}
      />

      <PlayerBar
        currentTrack={currentTrack}
        isPlaying={isPlaying}
        onTogglePlay={handleTogglePlay}
        onPrevTrack={handlePrevTrack}
        onNextTrack={handleNextTrack}
        currentTime={currentTime}
        duration={duration}
        onSeek={handleSeek}
        volume={volume}
        isMuted={isMuted}
        onVolumeChange={handleVolumeChange}
        onToggleMute={handleToggleMute}
        shuffle={shuffle}
        onToggleShuffle={handleToggleShuffle}
        repeat={repeat}
        onToggleRepeat={handleToggleRepeat}
      />
    </div>
  );
}

export default App;
