import { useState, useEffect, useCallback, useLayoutEffect, useRef } from 'react';
import { createPortal } from 'react-dom';
import { CloseIcon } from './Icons.jsx';

const STEPS = [
  {
    target: 'create-playlist',
    title: 'Create your first playlist',
    description:
      'Click "+ Create" in Your Library, enter a playlist name, and choose Public or Private.',
    fallbackHint: 'Log in and open Your Library in the sidebar to see the Create button.',
  },
  {
    target: 'song-menu',
    title: 'Add songs to a playlist',
    description:
      'Click the three-dot (⋮) menu on any song, choose "Add to Playlist", and pick a playlist.',
    fallbackHint: 'Browse songs in Trending songs or a playlist to see the song ⋮ menu.',
  },
  {
    target: 'playlist-entry',
    title: 'Open a playlist',
    description:
      'Click any playlist in Your Library to view its tracks, play them, or remove songs via ⋮.',
    fallbackHint: 'Log in and create a playlist to see it listed in Your Library.',
  },
  {
    target: 'playlist-menu',
    title: 'Manage your playlists',
    description:
      'Use the three-dot (⋮) menu next to a playlist to rename it, change visibility, or delete it.',
    fallbackHint: 'Log in with at least one playlist in Your Library to manage it here.',
  },
  {
    target: 'visibility-controls',
    title: 'Public vs Private & Profile',
    description:
      'Public playlists can appear in Discover and on your profile. Private playlists are only visible to you and stay off your profile.',
    fallbackHint: 'Open "+ Create" or view one of your playlists to see its Public/Private controls.',
  },
];

function findVisibleTarget(targetName) {
  const nodes = document.querySelectorAll(`[data-tour="${targetName}"]`);
  for (const el of nodes) {
    const rect = el.getBoundingClientRect();
    if (rect.width > 0 && rect.height > 0) {
      return el;
    }
  }
  return null;
}

function computeCardPosition(rect, cardEl) {
  const vw = window.innerWidth;
  const vh = window.innerHeight;
  const cardW = cardEl?.offsetWidth || 310;
  const cardH = cardEl?.offsetHeight || 190;
  const gap = 14;
  const pad = 16;

  // On small viewports, dock cleanly near bottom above the player bar
  if (vw <= 640 || !rect) {
    return {
      left: Math.max(pad, Math.round((vw - cardW) / 2)),
      top: Math.max(pad, vh - cardH - 96),
    };
  }

  // Try right -> bottom -> top -> left
  let left;
  let top;

  if (rect.right + gap + cardW <= vw - pad) {
    left = rect.right + gap;
    top = rect.top;
  } else if (rect.bottom + gap + cardH <= vh - pad) {
    left = rect.left;
    top = rect.bottom + gap;
  } else if (rect.top - gap - cardH >= pad) {
    left = rect.left;
    top = rect.top - gap - cardH;
  } else {
    left = rect.left - gap - cardW;
    top = rect.top;
  }

  // Clamp inside viewport
  left = Math.max(pad, Math.min(left, vw - cardW - pad));
  top = Math.max(pad, Math.min(top, vh - cardH - 96));

  return { left: Math.round(left), top: Math.round(top) };
}

export default function GuidedWalkthrough({ isOpen, onClose }) {
  const [stepIndex, setStepIndex] = useState(0);
  const [targetRect, setTargetRect] = useState(null);
  const [cardPos, setCardPos] = useState({ left: 20, top: 120 });
  const cardRef = useRef(null);
  const activeElRef = useRef(null);

  const step = STEPS[stepIndex];
  const isFirst = stepIndex === 0;
  const isLast = stepIndex === STEPS.length - 1;

  const updateTargetAndPosition = useCallback((shouldScroll = false) => {
    if (!isOpen) return;

    // Clear previous forced visibility highlight
    if (activeElRef.current) {
      activeElRef.current.classList.remove('tour-target-active');
      activeElRef.current = null;
    }

    const el = findVisibleTarget(step.target);
    if (!el) {
      setTargetRect(null);
      setCardPos(computeCardPosition(null, cardRef.current));
      return;
    }

    el.classList.add('tour-target-active');
    activeElRef.current = el;

    if (shouldScroll) {
      el.scrollIntoView({ behavior: 'smooth', block: 'nearest', inline: 'nearest' });
    }

    const measure = () => {
      const r = el.getBoundingClientRect();
      if (r.width === 0 && r.height === 0) {
        setTargetRect(null);
        setCardPos(computeCardPosition(null, cardRef.current));
        return;
      }
      const padded = {
        top: r.top - 4,
        left: r.left - 4,
        width: r.width + 8,
        height: r.height + 8,
        right: r.right + 4,
        bottom: r.bottom + 4,
      };
      setTargetRect(padded);
      setCardPos(computeCardPosition(padded, cardRef.current));
    };

    measure();
    if (shouldScroll) {
      // Re-measure after smooth scroll settles
      setTimeout(measure, 260);
    }
  }, [isOpen, step.target]);

  useLayoutEffect(() => {
    if (!isOpen) {
      if (activeElRef.current) {
        activeElRef.current.classList.remove('tour-target-active');
        activeElRef.current = null;
      }
      return;
    }
    updateTargetAndPosition(true);
  }, [isOpen, stepIndex, updateTargetAndPosition]);

  useEffect(() => {
    if (!isOpen) return;
    const onReflow = () => updateTargetAndPosition(false);
    window.addEventListener('resize', onReflow);
    window.addEventListener('scroll', onReflow, true);
    return () => {
      window.removeEventListener('resize', onReflow);
      window.removeEventListener('scroll', onReflow, true);
      if (activeElRef.current) {
        activeElRef.current.classList.remove('tour-target-active');
        activeElRef.current = null;
      }
    };
  }, [isOpen, updateTargetAndPosition]);

  if (!isOpen) return null;

  return createPortal(
    <>
      {/* Non-blocking spotlight ring around the target element */}
      {targetRect && (
        <div
          className="tour-spotlight"
          aria-hidden="true"
          style={{
            top: targetRect.top,
            left: targetRect.left,
            width: targetRect.width,
            height: targetRect.height,
          }}
        />
      )}

      <aside
        ref={cardRef}
        className="guide-card"
        role="dialog"
        aria-label="BeatBuddy Guided Walkthrough"
        style={{
          left: cardPos.left,
          top: cardPos.top,
          bottom: 'auto',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <span className="guide-step-pill">
            Step {stepIndex + 1} of {STEPS.length}
          </span>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            title="Close guide"
            aria-label="Close guide"
            style={{ padding: 4 }}
          >
            <CloseIcon size={14} />
          </button>
        </div>

        <h3 className="guide-title">{step.title}</h3>
        <p className="guide-desc">{step.description}</p>

        {!targetRect && (
          <p className="guide-fallback-hint">{step.fallbackHint}</p>
        )}

        <div className="guide-actions">
          <button
            type="button"
            className="lib-create-cancel"
            onClick={onClose}
            style={{ paddingLeft: 0 }}
          >
            Skip guide
          </button>

          <div style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
            {!isFirst && (
              <button
                type="button"
                className="lib-create-cancel"
                onClick={() => setStepIndex((i) => Math.max(0, i - 1))}
              >
                Back
              </button>
            )}
            <button
              type="button"
              className="lib-create-submit"
              onClick={() => {
                if (isLast) {
                  setStepIndex(0);
                  onClose();
                } else {
                  setStepIndex((i) => i + 1);
                }
              }}
            >
              {isLast ? 'Done' : 'Next'}
            </button>
          </div>
        </div>
      </aside>
    </>,
    document.body
  );
}
