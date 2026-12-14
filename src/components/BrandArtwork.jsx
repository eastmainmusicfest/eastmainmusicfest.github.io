import React from 'react';
import { DoubleNoteSolidIcon, SingleNoteIcon } from './Icons';
import { festivalConfig } from '../data/festivalConfig';

/**
 * Decorative floating white music notes & geometric accents inspired by the EMMF poster.
 * Notes drift gently along perimeter-biased paths with softer mobile opacity so they
 * enhance the festival atmosphere without interfering with foreground typography.
 */
export function PosterBackgroundAccents({ dense = false }) {
  return (
    <div className="pointer-events-none select-none absolute inset-0 overflow-hidden" aria-hidden="true">
      {/* Subtle geometric radial glows */}
      <div className="absolute -top-24 -left-24 h-80 w-80 rounded-full bg-emmf-pink/25 blur-3xl" />
      <div className="absolute -bottom-24 -right-24 h-96 w-96 rounded-full bg-emmf-coral/20 blur-3xl" />

      {/* Gently floating white music notes */}
      <span
        className="animate-note-float-1 absolute top-6 right-[4%] text-white/[0.08] sm:top-10 sm:right-[7%] sm:text-white/[0.14]"
        style={{ animationDelay: '-2s' }}
      >
        <DoubleNoteSolidIcon className="h-10 w-10 sm:h-16 sm:w-16 md:h-20 md:w-20" />
      </span>

      <span
        className="animate-note-float-2 absolute top-[30%] left-[2%] text-white/[0.07] sm:top-1/3 sm:left-[4%] sm:text-white/[0.12]"
        style={{ animationDelay: '-7s' }}
      >
        <SingleNoteIcon className="h-8 w-8 sm:h-12 sm:w-12 md:h-14 md:w-14" />
      </span>

      <span
        className="animate-note-float-3 absolute bottom-10 left-[5%] text-white/[0.07] sm:bottom-20 sm:left-[12%] sm:text-white/[0.11]"
        style={{ animationDelay: '-11s' }}
      >
        <DoubleNoteSolidIcon className="h-9 w-9 sm:h-11 sm:w-11" />
      </span>

      <span
        className="animate-note-float-4 absolute bottom-8 right-[5%] text-white/[0.08] sm:bottom-14 sm:right-[14%] sm:text-white/[0.14]"
        style={{ animationDelay: '-5s' }}
      >
        <SingleNoteIcon className="h-9 w-9 sm:h-12 sm:w-12" />
      </span>

      {dense && (
        <>
          <span
            className="animate-note-float-3 hidden md:block absolute top-16 left-[32%] text-white/[0.10]"
            style={{ animationDelay: '-15s' }}
          >
            <SingleNoteIcon className="h-8 w-8" />
          </span>
          <span
            className="animate-note-float-2 hidden md:block absolute top-[54%] right-[5%] text-white/[0.12]"
            style={{ animationDelay: '-3s' }}
          >
            <DoubleNoteSolidIcon className="h-12 w-12" />
          </span>
        </>
      )}
    </div>
  );
}

/**
 * Custom inline SVG soundwave decorative bar for section accents.
 */
export function SoundwaveGraphic({ className = 'w-full h-10 text-white/25' }) {
  const heights = [12, 24, 18, 34, 28, 42, 20, 38, 46, 30, 18, 36, 44, 26, 16, 32, 40, 22, 14, 28, 38, 20, 12];
  return (
    <svg
      viewBox={`0 0 ${heights.length * 14} 52`}
      className={className}
      fill="currentColor"
      aria-hidden="true"
      preserveAspectRatio="xMidYMid meet"
    >
      {heights.map((h, i) => (
        <rect
          key={i}
          x={i * 14 + 3}
          y={(52 - h) / 2}
          width="7"
          height={h}
          rx="3.5"
        />
      ))}
    </svg>
  );
}

/**
 * Clean placeholder vector badge for MADE CDC (ready to swap for official SVG/PNG).
 */
export function MadeCdcBadge({ compact = false }) {
  return (
    <a
      href="https://www.madecdc.org/"
      target="_blank"
      rel="noreferrer"
      className="group inline-flex items-center gap-2.5 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-left backdrop-blur-sm transition hover:border-white/40 hover:bg-white/15"
      aria-label="MADE CDC — Presenting Community Sponsor (opens in new tab)"
    >
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-emmf-indigo shadow-sm">
        <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none" aria-hidden="true">
          <path d="M5 24V9l5.5 7L16 9l5.5 7L27 9v15" stroke="currentColor" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
          <circle cx="16" cy="23.5" r="2.2" fill="#E91E63" />
        </svg>
      </span>
      <span className="leading-tight">
        <span className="block font-display text-xs font-extrabold uppercase tracking-wider text-white">
          MADE CDC
        </span>
        {!compact && (
          <span className="block text-[11px] font-medium text-white/75 group-hover:text-white">
            Community Sponsor
          </span>
        )}
      </span>
    </a>
  );
}

/**
 * Clean placeholder vector badge for City of Mason (ready to swap for official SVG/PNG).
 */
export function CityOfMasonBadge({ compact = false }) {
  return (
    <a
      href="https://www.imaginemason.org/"
      target="_blank"
      rel="noreferrer"
      className="group inline-flex items-center gap-2.5 rounded-xl border border-white/20 bg-white/10 px-3.5 py-2 text-left backdrop-blur-sm transition hover:border-white/40 hover:bg-white/15"
      aria-label="City of Mason — Community Partner (opens in new tab)"
    >
      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-white text-emmf-purple shadow-sm">
        <svg viewBox="0 0 32 32" className="h-5 w-5" fill="none" aria-hidden="true">
          <path d="M6 25h20M8 25V14l8-7 8 7v11" stroke="currentColor" strokeWidth="2.4" strokeLinecap="round" strokeLinejoin="round" />
          <path d="M13 25v-6a3 3 0 0 1 6 0v6" stroke="#F25C3B" strokeWidth="2.4" strokeLinecap="round" />
        </svg>
      </span>
      <span className="leading-tight">
        <span className="block font-display text-xs font-extrabold uppercase tracking-wider text-white">
          City of Mason
        </span>
        {!compact && (
          <span className="block text-[11px] font-medium text-white/75 group-hover:text-white">
            Downtown Partner
          </span>
        )}
      </span>
    </a>
  );
}

/**
 * "MAKE THE MILE" bottom hero banner with MADE CDC and City of Mason badges.
 */
export function MakeTheMileBar() {
  return (
    <div className="mt-10 rounded-2xl border border-white/20 bg-emmf-plum/60 p-4 backdrop-blur-md sm:mt-12 sm:px-6 sm:py-4">
      <div className="flex flex-col items-center justify-between gap-4 md:flex-row">
        <div className="flex flex-wrap items-center justify-center gap-3 md:justify-start">
          <span className="inline-flex items-center gap-2 rounded-full bg-emmf-coral px-4 py-1.5 font-display text-xs font-black uppercase tracking-[0.18em] text-white shadow-glow-coral">
            <span className="h-2 w-2 rounded-full bg-white" />
            {festivalConfig.event.tagline}
          </span>
          <span className="text-xs font-medium text-white/85 sm:text-sm">
            {festivalConfig.event.mileDescription}
          </span>
        </div>

        <div className="flex flex-wrap items-center justify-center gap-3">
          <MadeCdcBadge />
          <CityOfMasonBadge />
        </div>
      </div>
    </div>
  );
}
