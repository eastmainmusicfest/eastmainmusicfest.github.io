import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';

const KEN_BURNS_CLASSES = [
  'animate-ken-burns-1',
  'animate-ken-burns-2',
  'animate-ken-burns-3',
  'animate-ken-burns-4',
];

const PHOTO_DURATION_MS = 6000;
const VIDEO_MAX_DURATION_MS = 11000;

function shuffleArray(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function getPrefersReducedMotion() {
  if (typeof window === 'undefined' || !window.matchMedia) return false;
  return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
}

function isSlowConnection() {
  if (typeof navigator === 'undefined') return false;
  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  if (!conn) return false;
  return Boolean(conn.saveData || conn.effectiveType === 'slow-2g' || conn.effectiveType === '2g');
}

/**
 * Interleaves shuffled still photos with the highlight videos so the hero
 * starts immediately with a moving Ken Burns photo, introduces live video
 * within seconds, and continuously alternates between videos and Ken Burns photos.
 */
function buildInterleavedPlaylist(videos, photos, includeVideos) {
  const shuffledPhotos = shuffleArray(photos).map((photo, idx) => ({
    type: 'photo',
    id: photo.id,
    src: photo.src,
    kenBurnsClass: KEN_BURNS_CLASSES[idx % KEN_BURNS_CLASSES.length],
  }));

  if (!includeVideos || videos.length === 0) {
    return shuffledPhotos;
  }

  const videoSlides = videos.map((video) => ({
    type: 'video',
    id: video.id,
    src: video.src,
    poster: video.poster,
  }));

  if (shuffledPhotos.length === 0) {
    return videoSlides;
  }

  const playlist = [];
  let videoCursor = 0;

  shuffledPhotos.forEach((photoSlide, idx) => {
    playlist.push(photoSlide);
    if (idx === 0 || (idx > 0 && idx % 3 === 0)) {
      playlist.push(videoSlides[videoCursor % videoSlides.length]);
      videoCursor += 1;
    }
  });

  if (playlist[playlist.length - 1]?.type !== 'video') {
    playlist.push(videoSlides[videoCursor % videoSlides.length]);
  }

  return playlist;
}

export function HeroAmbientVideo({ videos = [], photos = [], fallbackPhoto }) {
  const [reducedMotion, setReducedMotion] = useState(() => getPrefersReducedMotion());
  const [slowNet] = useState(() => isSlowConnection());

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setReducedMotion(e.matches);
    if (mq.addEventListener) {
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    }
    mq.addListener(onChange);
    return () => mq.removeListener(onChange);
  }, []);

  const playlist = useMemo(() => {
    const photoPool =
      photos.length > 0
        ? photos
        : fallbackPhoto
          ? [{ id: 'hero-fallback', src: fallbackPhoto }]
          : [];
    return buildInterleavedPlaylist(videos, photoPool, !reducedMotion && !slowNet);
  }, [videos, photos, fallbackPhoto, reducedMotion, slowNet]);

  const [reel, setReel] = useState(() => ({
    index: 0,
    activeSlot: 0,
    seq: 1,
    slots: [playlist[0] ? { slide: playlist[0], instanceId: 1 } : null, null],
  }));

  const videoRefs = useRef([null, null]);

  // Reset reel cleanly if playlist changes (e.g., reduced-motion toggled)
  useEffect(() => {
    if (playlist.length === 0) return;
    setReel((prev) => {
      const nextSeq = prev.seq + 1;
      return {
        index: 0,
        activeSlot: 0,
        seq: nextSeq,
        slots: [{ slide: playlist[0], instanceId: nextSeq }, null],
      };
    });
  }, [playlist]);

  const advanceSlide = useCallback(() => {
    if (playlist.length < 2) return;
    setReel((prev) => {
      const nextIndex = (prev.index + 1) % playlist.length;
      const nextSlot = prev.activeSlot === 0 ? 1 : 0;
      const nextSeq = prev.seq + 1;
      const nextSlots = [...prev.slots];
      nextSlots[nextSlot] = { slide: playlist[nextIndex], instanceId: nextSeq };
      return {
        index: nextIndex,
        activeSlot: nextSlot,
        seq: nextSeq,
        slots: nextSlots,
      };
    });
  }, [playlist]);

  // Preload the upcoming photo/poster slide so every crossfade is instant
  useEffect(() => {
    if (playlist.length < 2) return;
    const upcoming = playlist[(reel.index + 1) % playlist.length];
    if (upcoming?.type === 'photo' && upcoming.src) {
      const img = new window.Image();
      img.src = upcoming.src;
    } else if (upcoming?.type === 'video' && upcoming.poster) {
      const img = new window.Image();
      img.src = upcoming.poster;
    }
  }, [reel.index, playlist]);

  // Timed rotation: 6s per Ken Burns photo, capped at 11s per video clip
  useEffect(() => {
    if (reducedMotion || playlist.length < 2) return undefined;
    const currentSlide = playlist[reel.index];
    if (!currentSlide) return undefined;

    const delay =
      currentSlide.type === 'video' ? VIDEO_MAX_DURATION_MS : PHOTO_DURATION_MS;

    const timerId = window.setTimeout(() => {
      advanceSlide();
    }, delay);

    return () => window.clearTimeout(timerId);
  }, [reel.index, playlist, reducedMotion, advanceSlide]);

  // Play active video clip and pause inactive video slot after crossfade finishes
  useEffect(() => {
    if (reducedMotion) return undefined;

    const activeEntry = reel.slots[reel.activeSlot];
    if (activeEntry?.slide?.type === 'video') {
      const vid = videoRefs.current[reel.activeSlot];
      if (vid) {
        vid.currentTime = 0;
        const p = vid.play();
        if (p && typeof p.catch === 'function') {
          p.catch(() => {
            advanceSlide();
          });
        }
      }
    }

    const inactiveSlot = reel.activeSlot === 0 ? 1 : 0;
    const pauseTimer = window.setTimeout(() => {
      const inactiveVid = videoRefs.current[inactiveSlot];
      if (inactiveVid && !inactiveVid.paused) {
        inactiveVid.pause();
      }
    }, 1300);

    return () => window.clearTimeout(pauseTimer);
  }, [reel.activeSlot, reel.seq, reel.slots, reducedMotion, advanceSlide]);

  if (reducedMotion) {
    const staticSrc = fallbackPhoto || playlist[0]?.src;
    return (
      <div className="pointer-events-none absolute inset-0 z-0 isolate overflow-hidden" aria-hidden="true">
        {staticSrc && (
          <img
            src={staticSrc}
            alt=""
            loading="eager"
            decoding="async"
            className="h-full w-full object-cover object-[center_30%] saturate-110"
          />
        )}
      </div>
    );
  }

  return (
    <div className="pointer-events-none absolute inset-0 z-0 isolate overflow-hidden" aria-hidden="true">
      {[0, 1].map((slotIdx) => {
        const entry = reel.slots[slotIdx];
        const isActive = slotIdx === reel.activeSlot;

        return (
          <div
            key={slotIdx}
            className={`absolute inset-0 overflow-hidden transition-opacity duration-[1200ms] ease-in-out ${
              isActive ? 'z-[2] opacity-100' : 'z-[1] opacity-0'
            }`}
          >
            {entry?.slide?.type === 'photo' && (
              <img
                key={entry.instanceId}
                src={entry.slide.src}
                alt=""
                loading="eager"
                decoding="async"
                className={`h-full w-full object-cover object-[center_28%] saturate-110 ${entry.slide.kenBurnsClass}`}
              />
            )}

            {entry?.slide?.type === 'video' && (
              <video
                key={entry.instanceId}
                ref={(el) => {
                  videoRefs.current[slotIdx] = el;
                }}
                src={entry.slide.src}
                poster={entry.slide.poster}
                muted
                playsInline
                autoPlay
                preload="auto"
                onEnded={() => {
                  if (isActive) advanceSlide();
                }}
                onError={() => {
                  if (isActive) advanceSlide();
                }}
                className="h-full w-full object-cover object-center saturate-110"
              />
            )}
          </div>
        );
      })}
    </div>
  );
}
