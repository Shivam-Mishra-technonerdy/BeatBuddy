import { useState } from 'react';
import { MusicNoteIcon } from './Icons.jsx';

// Generate a consistent color from any string (artist/title)
function getPlaceholderColor(text = '') {
  const palette = [
    '#5038a0', '#1e3264', '#477D95', '#27856A',
    '#8D67AB', '#8c1515', '#c9681a', '#56695e',
  ];
  let hash = 0;
  for (let i = 0; i < text.length; i++) {
    hash = text.charCodeAt(i) + ((hash << 5) - hash);
  }
  return palette[Math.abs(hash) % palette.length];
}

export default function CoverArt({ src, title = '', size = 48, borderRadius = 4, style = {} }) {
  const [imgError, setImgError] = useState(false);
  const bgColor = getPlaceholderColor(title);
  const iconSize = Math.round(size * 0.42);

  if (src && !imgError) {
    return (
      <img
        src={src}
        alt={title}
        width={size}
        height={size}
        style={{
          width: size,
          height: size,
          objectFit: 'cover',
          borderRadius,
          flexShrink: 0,
          display: 'block',
          ...style,
        }}
        onError={() => setImgError(true)}
      />
    );
  }

  return (
    <div
      style={{
        width: size,
        height: size,
        borderRadius,
        background: bgColor,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        flexShrink: 0,
        ...style,
      }}
    >
      <MusicNoteIcon size={iconSize} style={{ color: 'rgba(255,255,255,0.65)' }} />
    </div>
  );
}
