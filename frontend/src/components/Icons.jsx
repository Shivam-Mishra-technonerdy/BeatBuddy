// BeatBuddy — SVG Icon Components (Feather-style, stroke-based)
// All icons accept: size (number), className (string), style (object)

const BASE = {
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
};

export const HomeIcon = ({ size = 20, ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...BASE} {...rest}>
    <path d="M3 9l9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
    <polyline points="9 22 9 12 15 12 15 22" />
  </svg>
);

export const SearchIcon = ({ size = 20, ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...BASE} {...rest}>
    <circle cx="11" cy="11" r="8" />
    <line x1="21" y1="21" x2="16.65" y2="16.65" />
  </svg>
);

export const LibraryIcon = ({ size = 20, ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...BASE} {...rest}>
    <path d="M2 3h6a4 4 0 0 1 4 4v14a3 3 0 0 0-3-3H2z" />
    <path d="M22 3h-6a4 4 0 0 0-4 4v14a3 3 0 0 1 3-3h7z" />
  </svg>
);

export const HeadphonesIcon = ({ size = 24, ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...BASE} {...rest}>
    <path d="M3 18v-6a9 9 0 0 1 18 0v6" />
    <path d="M21 19a2 2 0 0 1-2 2h-1a2 2 0 0 1-2-2v-3a2 2 0 0 1 2-2h3z" />
    <path d="M3 19a2 2 0 0 0 2 2h1a2 2 0 0 0 2-2v-3a2 2 0 0 0-2-2H3z" />
  </svg>
);

// Filled play triangle
export const PlayIcon = ({ size = 20, ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" {...rest}>
    <path d="M8 5v14l11-7z" />
  </svg>
);

// Filled pause bars
export const PauseIcon = ({ size = 20, ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" {...rest}>
    <path d="M6 19h4V5H6v14zm8-14v14h4V5h-4z" />
  </svg>
);

// Filled skip-previous (left bar + left-pointing triangle)
export const SkipPrevIcon = ({ size = 20, ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" {...rest}>
    <path d="M6 6h2v12H6zM20 6L8 12l12 6V6z" />
  </svg>
);

// Filled skip-next (right-pointing triangle + right bar)
export const SkipNextIcon = ({ size = 20, ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" {...rest}>
    <path d="M4 6v12l12-6L4 6zM18 6h2v12h-2z" />
  </svg>
);

// Shuffle — two crossing diagonal arrows
export const ShuffleIcon = ({ size = 20, ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...BASE} {...rest}>
    <polyline points="16 3 21 3 21 8" />
    <line x1="4" y1="20" x2="21" y2="3" />
    <polyline points="21 16 21 21 16 21" />
    <line x1="15" y1="15" x2="21" y2="21" />
    <line x1="4" y1="4" x2="9" y2="9" />
  </svg>
);

// Repeat — looping arrows
export const RepeatIcon = ({ size = 20, ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...BASE} {...rest}>
    <polyline points="17 1 21 5 17 9" />
    <path d="M3 11V9a4 4 0 0 1 4-4h14" />
    <polyline points="7 23 3 19 7 15" />
    <path d="M21 13v2a4 4 0 0 1-4 4H3" />
  </svg>
);

// Repeat-one — looping arrows with "1" in center
export const RepeatOneIcon = ({ size = 20, ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...rest}>
    <g fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
      <polyline points="17 1 21 5 17 9" />
      <path d="M3 11V9a4 4 0 0 1 4-4h14" />
      <polyline points="7 23 3 19 7 15" />
      <path d="M21 13v2a4 4 0 0 1-4 4H3" />
    </g>
    <text
      x="12" y="14.5"
      textAnchor="middle"
      fill="currentColor"
      fontSize="7.5"
      fontWeight="bold"
      fontFamily="Helvetica Neue, sans-serif"
    >
      1
    </text>
  </svg>
);

// Volume — speaker + 2 waves
export const VolumeHighIcon = ({ size = 20, ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...BASE} {...rest}>
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
    <path d="M19.07 4.93a10 10 0 0 1 0 14.14" />
  </svg>
);

// Volume — speaker + 1 wave
export const VolumeLowIcon = ({ size = 20, ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...BASE} {...rest}>
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
    <path d="M15.54 8.46a5 5 0 0 1 0 7.07" />
  </svg>
);

// Volume — speaker + X (mute)
export const VolumeMuteIcon = ({ size = 20, ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...BASE} {...rest}>
    <polygon points="11 5 6 9 2 9 2 15 6 15 11 19 11 5" />
    <line x1="23" y1="9" x2="17" y2="15" />
    <line x1="17" y1="9" x2="23" y2="15" />
  </svg>
);

export const BellIcon = ({ size = 20, ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...BASE} {...rest}>
    <path d="M18 8A6 6 0 0 0 6 8c0 7-3 9-3 9h18s-3-2-3-9" />
    <path d="M13.73 21a2 2 0 0 1-3.46 0" />
  </svg>
);

export const ChevronLeftIcon = ({ size = 20, ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...BASE} strokeWidth={2.5} {...rest}>
    <polyline points="15 18 9 12 15 6" />
  </svg>
);

export const ChevronRightIcon = ({ size = 20, ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...BASE} strokeWidth={2.5} {...rest}>
    <polyline points="9 18 15 12 9 6" />
  </svg>
);

export const PlusIcon = ({ size = 18, ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...BASE} {...rest}>
    <line x1="12" y1="5" x2="12" y2="19" />
    <line x1="5" y1="12" x2="19" y2="12" />
  </svg>
);

export const CloseIcon = ({ size = 16, ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...BASE} {...rest}>
    <line x1="18" y1="6" x2="6" y2="18" />
    <line x1="6" y1="6" x2="18" y2="18" />
  </svg>
);

// Music note (filled) — used in cover art placeholder
export const MusicNoteIcon = ({ size = 20, ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" {...rest}>
    <path d="M12 3v10.55c-.59-.34-1.27-.55-2-.55-2.21 0-4 1.79-4 4s1.79 4 4 4 4-1.79 4-4V7h4V3h-6z" />
  </svg>
);

export const PlaylistIcon = ({ size = 20, ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...BASE} {...rest}>
    <line x1="8" y1="6" x2="21" y2="6" />
    <line x1="8" y1="12" x2="21" y2="12" />
    <line x1="8" y1="18" x2="21" y2="18" />
    <line x1="3" y1="6" x2="3.01" y2="6" />
    <line x1="3" y1="12" x2="3.01" y2="12" />
    <line x1="3" y1="18" x2="3.01" y2="18" />
  </svg>
);

export const ArrowLeftIcon = ({ size = 18, ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...BASE} {...rest}>
    <line x1="19" y1="12" x2="5" y2="12" />
    <polyline points="12 19 5 12 12 5" />
  </svg>
);

export const ExpandIcon = ({ size = 16, ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...BASE} {...rest}>
    <polyline points="15 3 21 3 21 9" />
    <polyline points="9 21 3 21 3 15" />
    <line x1="21" y1="3" x2="14" y2="10" />
    <line x1="3" y1="21" x2="10" y2="14" />
  </svg>
);

export const CollapseIcon = ({ size = 16, ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...BASE} {...rest}>
    <polyline points="4 14 10 14 10 20" />
    <polyline points="20 10 14 10 14 4" />
    <line x1="14" y1="10" x2="21" y2="3" />
    <line x1="3" y1="21" x2="10" y2="14" />
  </svg>
);

export const ListSortIcon = ({ size = 16, ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...BASE} {...rest}>
    <line x1="8" y1="6" x2="21" y2="6" />
    <line x1="8" y1="12" x2="21" y2="12" />
    <line x1="8" y1="18" x2="21" y2="18" />
    <line x1="3" y1="6" x2="3.01" y2="6" />
    <line x1="3" y1="12" x2="3.01" y2="12" />
    <line x1="3" y1="18" x2="3.01" y2="18" />
  </svg>
);

export const CheckIcon = ({ size = 16, ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...BASE} strokeWidth={2.5} {...rest}>
    <polyline points="20 6 9 17 4 12" />
  </svg>
);

export const MoreVerticalIcon = ({ size = 16, ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" {...rest}>
    <circle cx="12" cy="5" r="1.8" />
    <circle cx="12" cy="12" r="1.8" />
    <circle cx="12" cy="19" r="1.8" />
  </svg>
);

export const HelpCircleIcon = ({ size = 18, ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...BASE} {...rest}>
    <circle cx="12" cy="12" r="10" />
    <path d="M9.09 9a3 3 0 0 1 5.83 1c0 2-3 3-3 3" />
    <line x1="12" y1="17" x2="12.01" y2="17" />
  </svg>
);

export const LockIcon = ({ size = 13, ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...BASE} {...rest}>
    <rect x="3" y="11" width="18" height="11" rx="2" ry="2" />
    <path d="M7 11V7a5 5 0 0 1 10 0v4" />
  </svg>
);

export const GlobeIcon = ({ size = 13, ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...BASE} {...rest}>
    <circle cx="12" cy="12" r="10" />
    <line x1="2" y1="12" x2="22" y2="12" />
    <path d="M12 2a15.3 15.3 0 0 1 4 10 15.3 15.3 0 0 1-4 10 15.3 15.3 0 0 1-4-10 15.3 15.3 0 0 1 4-10z" />
  </svg>
);

export const UserIcon = ({ size = 16, ...rest }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" {...BASE} {...rest}>
    <path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2" />
    <circle cx="12" cy="7" r="4" />
  </svg>
);
