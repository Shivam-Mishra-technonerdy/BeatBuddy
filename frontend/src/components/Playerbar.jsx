import { useRef, useState, useEffect, useCallback } from 'react';
import CoverArt from './CoverArt.jsx';
import {
  PlayIcon, PauseIcon, SkipPrevIcon, SkipNextIcon,
  ShuffleIcon, RepeatIcon, RepeatOneIcon,
  VolumeHighIcon, VolumeLowIcon, VolumeMuteIcon,
} from './Icons.jsx';

// ── Utilities ─────────────────────────────────────────────────
function formatTime(secs) {
  if (!secs || isNaN(secs) || !isFinite(secs)) return '0:00';
  const m = Math.floor(secs / 60);
  const s = Math.floor(secs % 60).toString().padStart(2, '0');
  return `${m}:${s}`;
}

// ── TrackBar (progress and volume) ────────────────────────────
function TrackBar({ value, max, onChange, style = {} }) {
  const barRef       = useRef(null);
  const [drag, setDrag] = useState(false);

  const getPct = useCallback((clientX) => {
    if (!barRef.current) return 0;
    const rect = barRef.current.getBoundingClientRect();
    return Math.max(0, Math.min(1, (clientX - rect.left) / rect.width));
  }, []);

  // Mouse drag
  useEffect(() => {
    if (!drag) return;
    const onMove = (e) => onChange(getPct(e.clientX) * max);
    const onUp   = ()  => setDrag(false);
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup',   onUp);
    return () => {
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup',   onUp);
    };
  }, [drag, max, onChange, getPct]);

  // Touch drag
  useEffect(() => {
    if (!drag) return;
    const onMove = (e) => onChange(getPct(e.touches[0].clientX) * max);
    const onUp   = ()  => setDrag(false);
    window.addEventListener('touchmove', onMove, { passive: true });
    window.addEventListener('touchend',  onUp);
    return () => {
      window.removeEventListener('touchmove', onMove);
      window.removeEventListener('touchend',  onUp);
    };
  }, [drag, max, onChange, getPct]);

  const fillPct = max > 0 ? Math.min(100, (value / max) * 100) : 0;

  return (
    <div
      ref={barRef}
      className={`track-bar${drag ? ' bar-dragging' : ''}`}
      style={style}
      onMouseDown={(e) => {
        setDrag(true);
        onChange(getPct(e.clientX) * max);
      }}
      onTouchStart={(e) => {
        setDrag(true);
        onChange(getPct(e.touches[0].clientX) * max);
      }}
      onClick={(e) => {
        onChange(getPct(e.clientX) * max);
      }}
    >
      <div className="bar-fill" style={{ width: `${fillPct}%` }} />
      <div className="bar-thumb" style={{ left: `${fillPct}%` }} />
    </div>
  );
}

// ── Volume Icon (dynamic based on level + mute) ───────────────
function VolumeIcon({ volume, isMuted, size = 20 }) {
  if (isMuted || volume === 0) return <VolumeMuteIcon size={size} />;
  if (volume < 0.5)            return <VolumeLowIcon  size={size} />;
  return <VolumeHighIcon size={size} />;
}

// ── Player Bar ────────────────────────────────────────────────
export default function PlayerBar({
  currentTrack,
  isPlaying,
  onTogglePlay,
  onPrevTrack,
  onNextTrack,
  currentTime,
  duration,
  onSeek,
  volume,
  isMuted,
  onVolumeChange,
  onToggleMute,
  shuffle,
  onToggleShuffle,
  repeat,
  onToggleRepeat,
}) {
  const hasTrack = Boolean(currentTrack);

  return (
    <footer className="playerbar-section">

      {/* ════ LEFT: Track info ════════════════════════════════ */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 12,
          minWidth: 0,
          overflow: 'hidden',
        }}
      >
        {/* Album art */}
        <CoverArt
          src={currentTrack?.cover_url}
          title={currentTrack?.title || ''}
          size={56}
          borderRadius={4}
          style={{ flexShrink: 0 }}
        />

        {/* Title + Artist */}
        <div style={{ minWidth: 0 }}>
          <div
            style={{
              fontWeight: 500,
              fontSize: 13,
              color: '#fff',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              lineHeight: 1.4,
            }}
          >
            {hasTrack ? currentTrack.title : 'No track selected'}
          </div>
          <div
            style={{
              fontSize: 11,
              color: '#a7a7a7',
              marginTop: 2,
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
          >
            {hasTrack ? currentTrack.artist : ''}
          </div>
        </div>
      </div>

      {/* ════ CENTER: Controls + Progress ════════════════════ */}
      <div
        style={{
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          gap: 6,
          width: '100%',
        }}
      >
        {/* Control buttons row */}
        <div style={{ display: 'flex', alignItems: 'center', gap: 8 }}>

          {/* Shuffle */}
          <button
            className={`icon-btn${shuffle ? ' icon-active' : ''}`}
            onClick={onToggleShuffle}
            title={shuffle ? 'Shuffle on' : 'Shuffle off'}
            aria-label="Toggle shuffle"
          >
            <ShuffleIcon size={18} />
          </button>

          {/* Previous */}
          <button
            className="icon-btn"
            onClick={onPrevTrack}
            disabled={!hasTrack}
            title="Previous track"
            aria-label="Previous track"
          >
            <SkipPrevIcon size={22} />
          </button>

          {/* Play / Pause */}
          <button
            className="play-btn-circle"
            onClick={onTogglePlay}
            disabled={!hasTrack}
            aria-label={isPlaying ? 'Pause' : 'Play'}
            title={isPlaying ? 'Pause' : 'Play'}
            style={{
              width: 36,
              height: 36,
              background: hasTrack ? '#fff' : '#535353',
              color: '#000',
            }}
          >
            {isPlaying ? <PauseIcon size={15} /> : <PlayIcon size={15} />}
          </button>

          {/* Next */}
          <button
            className="icon-btn"
            onClick={onNextTrack}
            disabled={!hasTrack}
            title="Next track"
            aria-label="Next track"
          >
            <SkipNextIcon size={22} />
          </button>

          {/* Repeat */}
          <button
            className={`icon-btn${repeat !== 'off' ? ' icon-active' : ''}`}
            onClick={onToggleRepeat}
            title={repeat === 'off' ? 'No repeat' : repeat === 'all' ? 'Repeat all' : 'Repeat one'}
            aria-label="Toggle repeat"
          >
            {repeat === 'one'
              ? <RepeatOneIcon size={18} />
              : <RepeatIcon    size={18} />
            }
          </button>
        </div>

        {/* Progress bar row */}
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            gap: 8,
            width: '100%',
          }}
        >
          <span
            style={{
              fontSize: 11,
              color: '#a7a7a7',
              minWidth: 36,
              textAlign: 'right',
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {formatTime(currentTime)}
          </span>

          <TrackBar
            value={currentTime}
            max={duration || 0.001}
            onChange={onSeek}
            style={{ flex: 1 }}
          />

          <span
            style={{
              fontSize: 11,
              color: '#a7a7a7',
              minWidth: 36,
              fontVariantNumeric: 'tabular-nums',
            }}
          >
            {formatTime(duration)}
          </span>
        </div>
      </div>

      {/* ════ RIGHT: Volume ═══════════════════════════════════ */}
      <div
        className="player-right-col"
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          justifyContent: 'flex-end',
        }}
      >
        {/* Mute toggle icon */}
        <button
          className="icon-btn"
          onClick={onToggleMute}
          title={isMuted ? 'Unmute' : 'Mute'}
          aria-label={isMuted ? 'Unmute' : 'Mute'}
        >
          <VolumeIcon volume={volume} isMuted={isMuted} size={20} />
        </button>

        {/* Volume slider */}
        <TrackBar
          value={isMuted ? 0 : volume}
          max={1}
          onChange={onVolumeChange}
          style={{ width: 90 }}
        />
      </div>
    </footer>
  );
}
