import React, { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  CameraIcon,
  ChevronLeftIcon,
  ChevronRightIcon,
  CloseIcon,
  ExpandIcon,
  MailIcon,
  SkipNextIcon,
  VolumeOffIcon,
  VolumeOnIcon,
} from './Icons';

function shuffleArray(items) {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  return arr;
}

function usePrefersReducedMotion() {
  const [reduced, setReduced] = useState(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return false;
    return window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  });

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const onChange = (e) => setReduced(e.matches);
    if (mq.addEventListener) {
      mq.addEventListener('change', onChange);
      return () => mq.removeEventListener('change', onChange);
    }
    mq.addListener(onChange);
    return () => mq.removeListener(onChange);
  }, []);

  return reduced;
}

const TILE_KEN_BURNS = [
  'animate-ken-burns-1',
  'animate-ken-burns-2',
  'animate-ken-burns-3',
  'animate-ken-burns-4',
];

/**
 * Dual-buffer crossfading photo tile (1000ms opacity transition + varied Ken Burns zoom/pan).
 * Avoids any white flash or remount flicker while keeping alt text accurate.
 */
function RotatingPhotoTile({ photo, onOpen, className = '', reducedMotion, tileSeed = 0 }) {
  const [layers, setLayers] = useState(() => [
    { photo, key: `${photo.id}-init-0`, kb: TILE_KEN_BURNS[tileSeed % TILE_KEN_BURNS.length] },
    { photo, key: `${photo.id}-init-1`, kb: TILE_KEN_BURNS[(tileSeed + 1) % TILE_KEN_BURNS.length] },
  ]);
  const [activeLayer, setActiveLayer] = useState(0);
  const currentIdRef = useRef(photo.id);
  const seqRef = useRef(1);

  useEffect(() => {
    if (!photo || photo.id === currentIdRef.current) return;
    currentIdRef.current = photo.id;
    const nextLayer = activeLayer === 0 ? 1 : 0;
    seqRef.current += 1;
    const nextKey = `${photo.id}-${seqRef.current}`;
    const nextKb = TILE_KEN_BURNS[(tileSeed + seqRef.current) % TILE_KEN_BURNS.length];

    setLayers((prev) => {
      const copy = [...prev];
      copy[nextLayer] = { photo, key: nextKey, kb: nextKb };
      return copy;
    });
    setActiveLayer(nextLayer);
  }, [photo, activeLayer, tileSeed]);

  const activePhoto = layers[activeLayer]?.photo || photo;

  return (
    <button
      type="button"
      onClick={() => onOpen(activePhoto)}
      aria-label={`View photo: ${activePhoto.caption}`}
      className={`group relative isolate overflow-hidden rounded-2xl border border-white/15 bg-emmf-plumLight text-left shadow-lg focus-visible:ring-2 focus-visible:ring-emmf-coral ${className}`}
    >
      {layers.map((layer, idx) => {
        const isActive = idx === activeLayer;
        return (
          <div
            key={idx}
            className={`absolute inset-0 overflow-hidden transition-opacity duration-1000 ease-in-out ${
              isActive ? 'z-[1] opacity-100' : 'z-0 opacity-0'
            }`}
          >
            <img
              key={layer.key}
              src={layer.photo.src}
              alt={isActive ? layer.photo.alt : ''}
              aria-hidden={!isActive}
              loading="lazy"
              decoding="async"
              className={`h-full w-full object-cover object-[center_28%] ${
                !reducedMotion ? layer.kb : ''
              }`}
            />
          </div>
        );
      })}

      {/* Subtle bottom gradient for caption legibility */}
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 z-[2] h-24 bg-gradient-to-t from-emmf-plum/90 via-emmf-plum/40 to-transparent"
        aria-hidden="true"
      />

      {/* Expand indicator on hover */}
      <span
        className="pointer-events-none absolute right-3 top-3 z-[3] flex h-8 w-8 items-center justify-center rounded-full border border-white/25 bg-emmf-plum/65 text-white opacity-0 backdrop-blur-sm transition duration-300 group-hover:opacity-100 group-focus-visible:opacity-100"
        aria-hidden="true"
      >
        <ExpandIcon className="h-3.5 w-3.5" />
      </span>

      {/* Caption overlay */}
      <div className="relative z-[3] flex h-full flex-col justify-end p-4">
        <div className="flex items-end justify-between gap-2">
          <p className="line-clamp-2 font-display text-xs font-extrabold leading-snug text-white drop-shadow sm:text-sm">
            {activePhoto.caption}
          </p>
          {activePhoto.year && (
            <span className="shrink-0 rounded-full border border-white/20 bg-emmf-plum/70 px-2 py-0.5 text-[10px] font-bold tracking-wider text-white/90 backdrop-blur-sm">
              {activePhoto.year}
            </span>
          )}
        </div>
      </div>
    </button>
  );
}

/**
 * Featured Bento Video Tile: loops between the two highlight .mp4 clips,
 * muted by default, with mute/unmute toggle and next-clip button.
 */
function FeaturedVideoTile({ videos, reducedMotion, className = '' }) {
  const [clipIndex, setClipIndex] = useState(0);
  const [muted, setMuted] = useState(true);
  const [isPlaying, setIsPlaying] = useState(!reducedMotion);
  const videoRef = useRef(null);

  const currentClip = videos[clipIndex] || videos[0];

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    el.muted = muted;
  }, [muted, clipIndex]);

  useEffect(() => {
    const el = videoRef.current;
    if (!el) return;
    if (reducedMotion && !isPlaying) {
      el.pause();
      return;
    }
    const playPromise = el.play();
    if (playPromise && typeof playPromise.catch === 'function') {
      playPromise.catch(() => {
        setIsPlaying(false);
      });
    }
  }, [clipIndex, reducedMotion, isPlaying]);

  const handleNextClip = () => {
    if (videos.length < 2) return;
    setClipIndex((prev) => (prev + 1) % videos.length);
    setIsPlaying(true);
  };

  const toggleMute = () => {
    const nextMuted = !muted;
    setMuted(nextMuted);
    if (videoRef.current) {
      videoRef.current.muted = nextMuted;
      if (videoRef.current.paused) {
        videoRef.current.play().catch(() => {});
        setIsPlaying(true);
      }
    }
  };

  if (!currentClip) return null;

  return (
    <div
      className={`group relative overflow-hidden rounded-2xl border border-white/20 bg-emmf-plumLight shadow-2xl ${className}`}
    >
      <video
        key={currentClip.id}
        ref={videoRef}
        src={currentClip.src}
        poster={currentClip.poster}
        muted={muted}
        playsInline
        autoPlay={!reducedMotion}
        loop={videos.length === 1}
        preload="metadata"
        onEnded={handleNextClip}
        onPlay={() => setIsPlaying(true)}
        onPause={() => setIsPlaying(false)}
        className="h-full w-full object-cover object-center"
      />

      {/* Top & bottom readability scrims */}
      <div
        className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-gradient-to-b from-emmf-plum/80 to-transparent"
        aria-hidden="true"
      />
      <div
        className="pointer-events-none absolute inset-x-0 bottom-0 h-32 bg-gradient-to-t from-emmf-plum/95 via-emmf-plum/55 to-transparent"
        aria-hidden="true"
      />

      {/* Top badge + clip indicator */}
      <div className="absolute inset-x-4 top-4 z-10 flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-emmf-pink/90 px-3 py-1 font-display text-[10px] font-black uppercase tracking-widest text-white shadow-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-white" aria-hidden="true" />
          Live Reel • {currentClip.year}
        </span>
        {videos.length > 1 && (
          <span className="rounded-full border border-white/20 bg-emmf-plum/70 px-2.5 py-1 text-[10px] font-bold tracking-wider text-white/90 backdrop-blur-sm">
            Clip {clipIndex + 1} / {videos.length}
          </span>
        )}
      </div>

      {/* Bottom caption + sleek audio & next-clip controls */}
      <div className="absolute inset-x-4 bottom-4 z-10 flex items-end justify-between gap-3">
        <div className="min-w-0">
          <p className="font-display text-sm font-black text-white drop-shadow sm:text-base">
            {currentClip.title}
          </p>
          <p className="mt-0.5 line-clamp-2 text-xs text-white/80">
            {currentClip.caption}
          </p>
        </div>

        <div className="flex shrink-0 items-center gap-2">
          <button
            type="button"
            onClick={toggleMute}
            aria-label={muted ? 'Unmute highlight video' : 'Mute highlight video'}
            aria-pressed={!muted}
            title={muted ? 'Unmute audio' : 'Mute audio'}
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-emmf-plum/75 text-white backdrop-blur-md transition hover:border-white/50 hover:bg-emmf-pink"
          >
            {muted ? (
              <VolumeOffIcon className="h-4 w-4" />
            ) : (
              <VolumeOnIcon className="h-4 w-4" />
            )}
          </button>

          {videos.length > 1 && (
            <button
              type="button"
              onClick={handleNextClip}
              aria-label="Play next highlight clip"
              title="Next clip"
              className="inline-flex h-10 items-center gap-1.5 rounded-full border border-white/25 bg-emmf-plum/75 px-3.5 font-display text-[11px] font-extrabold uppercase tracking-wider text-white backdrop-blur-md transition hover:border-white/50 hover:bg-emmf-coral"
            >
              <SkipNextIcon className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Next</span>
            </button>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * Clean Photo Lightbox Modal with keyboard navigation (Esc / Left / Right)
 */
function PhotoLightbox({ photos, currentIndex, onClose, onNavigate }) {
  useEffect(() => {
    if (currentIndex === null) return undefined;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === 'ArrowRight') onNavigate((currentIndex + 1) % photos.length);
      if (e.key === 'ArrowLeft') onNavigate((currentIndex - 1 + photos.length) % photos.length);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [currentIndex, onClose, onNavigate, photos.length]);

  if (currentIndex === null || !photos[currentIndex]) return null;
  const active = photos[currentIndex];

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={active.caption}
      className="fixed inset-0 z-50 flex items-center justify-center bg-emmf-plum/95 p-4 backdrop-blur-md sm:p-6"
      onClick={onClose}
    >
      <div
        className="relative flex max-h-[92vh] w-full max-w-5xl flex-col items-center"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Top Bar */}
        <div className="mb-3 flex w-full items-center justify-between gap-4 text-white">
          <div className="flex items-center gap-2.5 text-xs font-bold uppercase tracking-wider text-white/80">
            <span className="rounded-full bg-white/15 px-3 py-1">
              {currentIndex + 1} / {photos.length}
            </span>
            {active.year && (
              <span className="rounded-full bg-emmf-coral/90 px-2.5 py-1 text-white">
                {active.year}
              </span>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close photo viewer"
            className="inline-flex h-10 w-10 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition hover:bg-white/25"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Main Image + Prev/Next */}
        <div className="relative flex w-full items-center justify-center">
          {photos.length > 1 && (
            <button
              type="button"
              onClick={() => onNavigate((currentIndex - 1 + photos.length) % photos.length)}
              aria-label="Previous photo"
              className="absolute left-2 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-emmf-plum/80 text-white shadow-lg backdrop-blur-sm transition hover:bg-emmf-pink sm:left-4"
            >
              <ChevronLeftIcon className="h-5 w-5" />
            </button>
          )}

          <img
            src={active.src}
            alt={active.alt}
            className="max-h-[74vh] w-auto max-w-full rounded-2xl border border-white/15 object-contain shadow-2xl"
          />

          {photos.length > 1 && (
            <button
              type="button"
              onClick={() => onNavigate((currentIndex + 1) % photos.length)}
              aria-label="Next photo"
              className="absolute right-2 z-10 inline-flex h-11 w-11 items-center justify-center rounded-full border border-white/25 bg-emmf-plum/80 text-white shadow-lg backdrop-blur-sm transition hover:bg-emmf-pink sm:right-4"
            >
              <ChevronRightIcon className="h-5 w-5" />
            </button>
          )}
        </div>

        {/* Caption */}
        <div className="mt-4 max-w-2xl text-center">
          <p className="font-display text-sm font-extrabold text-white sm:text-base">
            {active.caption}
          </p>
          <p className="mt-1 text-xs text-white/70">{active.alt}</p>
        </div>
      </div>
    </div>
  );
}

export function ScenesBentoMosaic({
  eyebrow,
  heading,
  description,
  photos = [],
  videos = [],
  contactEmail,
}) {
  const reducedMotion = usePrefersReducedMotion();

  // Shuffle the photo pool once on load so every visit opens with a fresh curated collage
  const shuffledPool = useMemo(() => shuffleArray(photos), [photos]);

  const [tilePhotoIndices, setTilePhotoIndices] = useState(() =>
    [0, 1, 2, 3].map((idx) => idx % Math.max(shuffledPool.length, 1))
  );
  const [isHovered, setIsHovered] = useState(false);
  const [lightboxIndex, setLightboxIndex] = useState(null);
  const lastRotatedTileRef = useRef(-1);

  // Staggered single-tile rotation every 4.5 seconds
  useEffect(() => {
    if (reducedMotion || isHovered || lightboxIndex !== null || shuffledPool.length <= 4) {
      return undefined;
    }

    const intervalId = window.setInterval(() => {
      setTilePhotoIndices((currentIndices) => {
        const shownSet = new Set(currentIndices);
        const candidates = [];
        for (let i = 0; i < shuffledPool.length; i += 1) {
          if (!shownSet.has(i)) candidates.push(i);
        }
        if (candidates.length === 0) return currentIndices;

        // Pick one tile (never the same tile twice in a row)
        const tileChoices = [0, 1, 2, 3].filter((t) => t !== lastRotatedTileRef.current);
        const targetTile = tileChoices[Math.floor(Math.random() * tileChoices.length)];
        lastRotatedTileRef.current = targetTile;

        const nextPhotoIdx = candidates[Math.floor(Math.random() * candidates.length)];

        // Hint browser cache immediately
        const preloader = new window.Image();
        preloader.src = shuffledPool[nextPhotoIdx].src;

        const updated = [...currentIndices];
        updated[targetTile] = nextPhotoIdx;
        return updated;
      });
    }, 4500);

    return () => window.clearInterval(intervalId);
  }, [reducedMotion, isHovered, lightboxIndex, shuffledPool]);

  const handleOpenPhoto = useCallback(
    (photo) => {
      const idx = shuffledPool.findIndex((p) => p.id === photo.id);
      setLightboxIndex(idx >= 0 ? idx : 0);
    },
    [shuffledPool]
  );

  const visiblePhotos = tilePhotoIndices.map(
    (idx) => shuffledPool[idx] || shuffledPool[0]
  );

  return (
    <section
      id="scenes"
      className="relative overflow-hidden bg-emmf-plum py-16 text-white sm:py-20"
    >
      <div className="bg-grid-pattern-light absolute inset-0 opacity-45" aria-hidden="true" />
      <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
        {/* Header Row */}
        <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
          <div>
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 font-display text-xs font-extrabold uppercase tracking-widest text-emmf-coral">
              <CameraIcon className="h-3.5 w-3.5" />
              {eyebrow}
            </span>
            <h2 className="mt-3 font-display text-3xl font-black uppercase tracking-tight text-white sm:text-4xl">
              {heading}
            </h2>
            <p className="mt-2 max-w-2xl text-sm leading-relaxed text-white/80 sm:text-base">
              {description}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2.5 self-start md:self-auto">
            {!reducedMotion && (
              <span className="inline-flex items-center gap-2 rounded-full border border-white/15 bg-white/5 px-3 py-1.5 text-[11px] font-semibold text-white/75">
                <span
                  className={`h-2 w-2 rounded-full ${
                    isHovered ? 'bg-amber-300' : 'bg-emerald-400'
                  }`}
                  aria-hidden="true"
                />
                {isHovered ? 'Paused on hover' : `${shuffledPool.length} festival photos`}
              </span>
            )}
            <a
              href={`mailto:${contactEmail}?subject=EMMF%20Photos%20%26%20Video%20Submission`}
              className="inline-flex shrink-0 items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-white/20"
            >
              <MailIcon className="h-4 w-4" />
              Share Past Photos
            </a>
          </div>
        </div>

        {/* 5-Tile Responsive Bento Mosaic (1 Featured Video Tile + 4 Rotating Photo Tiles) */}
        <div
          className="mt-8 grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-12 lg:grid-rows-2"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          {/* Tile 1: Larger Featured Video Tile (Portrait-friendly 2-row anchor on desktop) */}
          <FeaturedVideoTile
            videos={videos}
            reducedMotion={reducedMotion}
            className="h-[420px] sm:col-span-2 sm:h-[460px] lg:col-span-4 lg:row-span-2 lg:h-[540px]"
          />

          {/* Tiles 2–5: Four Staggered Rotating Photo Tiles */}
          {visiblePhotos[0] && (
            <RotatingPhotoTile
              photo={visiblePhotos[0]}
              onOpen={handleOpenPhoto}
              reducedMotion={reducedMotion}
              tileSeed={0}
              className="h-60 sm:h-64 lg:col-span-5 lg:h-[262px]"
            />
          )}

          {visiblePhotos[1] && (
            <RotatingPhotoTile
              photo={visiblePhotos[1]}
              onOpen={handleOpenPhoto}
              reducedMotion={reducedMotion}
              tileSeed={1}
              className="h-60 sm:h-64 lg:col-span-3 lg:h-[262px]"
            />
          )}

          {visiblePhotos[2] && (
            <RotatingPhotoTile
              photo={visiblePhotos[2]}
              onOpen={handleOpenPhoto}
              reducedMotion={reducedMotion}
              tileSeed={2}
              className="h-60 sm:h-64 lg:col-span-3 lg:h-[262px]"
            />
          )}

          {visiblePhotos[3] && (
            <RotatingPhotoTile
              photo={visiblePhotos[3]}
              onOpen={handleOpenPhoto}
              reducedMotion={reducedMotion}
              tileSeed={3}
              className="h-60 sm:h-64 lg:col-span-5 lg:h-[262px]"
            />
          )}
        </div>
      </div>

      {/* Photo Lightbox Modal */}
      <PhotoLightbox
        photos={shuffledPool}
        currentIndex={lightboxIndex}
        onClose={() => setLightboxIndex(null)}
        onNavigate={setLightboxIndex}
      />
    </section>
  );
}
