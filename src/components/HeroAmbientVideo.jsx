import React, { useEffect, useRef, useState } from 'react';

function shouldUseStaticFallback() {
  if (typeof window === 'undefined') return true;
  if (window.matchMedia && window.matchMedia('(prefers-reduced-motion: reduce)').matches) {
    return true;
  }
  const conn = navigator.connection || navigator.mozConnection || navigator.webkitConnection;
  if (conn) {
    if (conn.saveData) return true;
    if (conn.effectiveType === 'slow-2g' || conn.effectiveType === '2g') return true;
  }
  return false;
}

export function HeroAmbientVideo({ videos = [], fallbackPhoto }) {
  const [staticOnly, setStaticOnly] = useState(() => shouldUseStaticFallback());
  const [activeIndex, setActiveIndex] = useState(0);
  const [readySet, setReadySet] = useState({});
  const videoRefs = useRef([]);

  useEffect(() => {
    if (typeof window === 'undefined' || !window.matchMedia) return undefined;
    const mq = window.matchMedia('(prefers-reduced-motion: reduce)');
    const handleChange = () => setStaticOnly(shouldUseStaticFallback());
    if (mq.addEventListener) {
      mq.addEventListener('change', handleChange);
      return () => mq.removeEventListener('change', handleChange);
    }
    mq.addListener(handleChange);
    return () => mq.removeListener(handleChange);
  }, []);

  useEffect(() => {
    if (staticOnly || videos.length === 0) return undefined;

    const activeVideo = videoRefs.current[activeIndex];
    if (activeVideo) {
      activeVideo.currentTime = 0;
      const playPromise = activeVideo.play();
      if (playPromise && typeof playPromise.catch === 'function') {
        playPromise.catch(() => {
          // Autoplay blocked by browser policy; fallback image remains visible underneath.
        });
      }
    }

    // Pause inactive clips after the crossfade finishes to keep CPU/GPU usage light
    const pauseTimer = window.setTimeout(() => {
      videoRefs.current.forEach((vid, idx) => {
        if (vid && idx !== activeIndex && !vid.paused) {
          vid.pause();
        }
      });
    }, 1100);

    return () => window.clearTimeout(pauseTimer);
  }, [activeIndex, staticOnly, videos.length]);

  // Safety crossfade timer in case a clip stalls or is very long
  useEffect(() => {
    if (staticOnly || videos.length < 2) return undefined;
    const fallbackAdvance = window.setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % videos.length);
    }, 15000);
    return () => window.clearInterval(fallbackAdvance);
  }, [staticOnly, videos.length]);

  const handleEnded = (index) => {
    if (videos.length < 2 || index !== activeIndex) return;
    setActiveIndex((prev) => (prev + 1) % videos.length);
  };

  const handleCanPlay = (index) => {
    setReadySet((prev) => (prev[index] ? prev : { ...prev, [index]: true }));
  };

  return (
    <div
      className="pointer-events-none absolute inset-0 overflow-hidden"
      aria-hidden="true"
    >
      {/* Photo fallback shown immediately on slow connections, reduced motion, or while video buffers */}
      {fallbackPhoto && (
        <img
          src={fallbackPhoto}
          alt=""
          loading="eager"
          decoding="async"
          className="h-full w-full object-cover object-center saturate-110"
        />
      )}

      {/* Dual crossfading ambient highlight videos layered behind the hero gradient overlay */}
      {!staticOnly &&
        videos.map((clip, index) => {
          const isVisible = index === activeIndex && Boolean(readySet[index]);
          return (
            <video
              key={clip.id}
              ref={(el) => {
                videoRefs.current[index] = el;
              }}
              src={clip.src}
              poster={clip.poster}
              muted
              playsInline
              autoPlay={index === 0}
              loop={videos.length === 1}
              preload={index === 0 ? 'auto' : 'metadata'}
              onCanPlay={() => handleCanPlay(index)}
              onEnded={() => handleEnded(index)}
              className={`absolute inset-0 h-full w-full object-cover object-center transition-opacity duration-1000 ease-in-out ${
                isVisible ? 'opacity-100' : 'opacity-0'
              }`}
            />
          );
        })}
    </div>
  );
}
