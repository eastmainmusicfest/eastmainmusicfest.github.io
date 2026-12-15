import React, { useEffect, useState } from 'react';
import {
  CloseIcon,
  DownloadIcon,
  ExpandIcon,
  ExternalLinkIcon,
  MapIcon,
  MapPinIcon,
  ZoomInIcon,
  ZoomOutIcon,
} from './Icons';

function MapZoomLightbox({ mapItem, pdfUrl, onClose }) {
  const [zoom, setZoom] = useState(1);

  useEffect(() => {
    if (!mapItem) return undefined;
    setZoom(1);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') onClose();
      if (e.key === '+' || e.key === '=') {
        setZoom((z) => Math.min(3, Number((z + 0.5).toFixed(2))));
      }
      if (e.key === '-') {
        setZoom((z) => Math.max(1, Number((z - 0.5).toFixed(2))));
      }
      if (e.key === '0') setZoom(1);
    };

    window.addEventListener('keydown', onKeyDown);
    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
    };
  }, [mapItem, onClose]);

  if (!mapItem) return null;

  const zoomIn = () => setZoom((z) => Math.min(3, Number((z + 0.5).toFixed(2))));
  const zoomOut = () => setZoom((z) => Math.max(1, Number((z - 0.5).toFixed(2))));
  const resetZoom = () => setZoom(1);
  const toggleDoubleZoom = () => setZoom((z) => (z > 1 ? 1 : 2));

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`${mapItem.title} zoomable viewer`}
      className="fixed inset-0 z-50 flex flex-col bg-emmf-plum/95 backdrop-blur-md"
      onClick={onClose}
    >
      {/* Lightbox Header & Zoom Toolbar */}
      <div
        className="flex flex-wrap items-center justify-between gap-3 border-b border-white/15 bg-emmf-plum/90 px-4 py-3 text-white sm:px-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="min-w-0">
          <h3 className="truncate font-display text-sm font-black uppercase tracking-wide text-white sm:text-base">
            {mapItem.title}
          </h3>
          <p className="hidden text-xs text-white/70 sm:block">
            Tap zoom buttons or double-click the map to inspect venue names &amp; street details
          </p>
        </div>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <div className="inline-flex items-center rounded-full border border-white/20 bg-white/10 p-1">
            <button
              type="button"
              onClick={zoomOut}
              disabled={zoom <= 1}
              aria-label="Zoom out"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-white transition hover:bg-white/15 disabled:opacity-40"
            >
              <ZoomOutIcon className="h-4 w-4" />
            </button>
            <button
              type="button"
              onClick={resetZoom}
              aria-label="Reset zoom"
              className="min-w-[3.2rem] px-1.5 text-center font-display text-xs font-extrabold text-white"
            >
              {Math.round(zoom * 100)}%
            </button>
            <button
              type="button"
              onClick={zoomIn}
              disabled={zoom >= 3}
              aria-label="Zoom in"
              className="inline-flex h-8 w-8 items-center justify-center rounded-full text-white transition hover:bg-white/15 disabled:opacity-40"
            >
              <ZoomInIcon className="h-4 w-4" />
            </button>
          </div>

          {pdfUrl && (
            <a
              href={pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              download
              className="hidden items-center gap-1.5 rounded-full border border-white/25 bg-white/10 px-3.5 py-2 font-display text-[11px] font-extrabold uppercase tracking-wider text-white transition hover:bg-white/20 md:inline-flex"
            >
              <DownloadIcon className="h-3.5 w-3.5" />
              PDF
            </a>
          )}

          <button
            type="button"
            onClick={onClose}
            aria-label="Close map viewer"
            className="inline-flex h-9 w-9 items-center justify-center rounded-full border border-white/25 bg-white/10 text-white transition hover:bg-emmf-pink"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>
      </div>

      {/* Scrollable / Zoomable Canvas */}
      <div
        className="flex-1 overflow-auto p-3 sm:p-6"
        onClick={(e) => e.stopPropagation()}
      >
        <div
          className="mx-auto flex min-h-full items-center justify-center"
          style={{
            width: zoom > 1 ? `${zoom * 100}%` : '100%',
            maxWidth: zoom === 1 ? '1200px' : 'none',
          }}
        >
          <img
            src={mapItem.src}
            alt={mapItem.alt}
            onDoubleClick={toggleDoubleZoom}
            className={`w-full rounded-xl border border-white/15 shadow-2xl ${
              zoom > 1 ? 'cursor-zoom-out' : 'cursor-zoom-in'
            }`}
          />
        </div>
      </div>
    </div>
  );
}

export function FestivalMapSection({ mapsConfig }) {
  const [activeTab, setActiveTab] = useState('map-2026');
  const [lightboxMap, setLightboxMap] = useState(null);

  if (!mapsConfig) return null;

  const mapById = Object.fromEntries(mapsConfig.items.map((item) => [item.id, item]));

  const tabs = [
    { id: 'map-2026', label: '2026 Event Map' },
    { id: 'map-2025', label: '2025 Event Map' },
    { id: 'street-map', label: 'Street Map & Directions' },
    ...(mapById['schedule-2026'] ? [{ id: 'schedule-2026', label: '2026 Schedule Guide' }] : []),
  ];

  const activeMapItem = mapById[activeTab] || null;

  return (
    <div className="mt-12 overflow-hidden rounded-3xl border border-emmf-purple/20 bg-emmf-plum text-white shadow-2xl">
      <div className="p-6 sm:p-8 lg:p-10">
        {/* Top Header + PDF Download CTA */}
        <div className="flex flex-col justify-between gap-5 lg:flex-row lg:items-end">
          <div className="max-w-3xl">
            <div className="flex flex-wrap items-center gap-2.5">
              <span className="inline-flex items-center gap-1.5 rounded-full bg-emmf-coral/95 px-3.5 py-1 font-display text-[11px] font-black uppercase tracking-wider text-white">
                <MapIcon className="h-3.5 w-3.5" />
                {mapsConfig.badge}
              </span>
            </div>

            <h3 className="mt-4 font-display text-2xl font-black uppercase tracking-tight text-white sm:text-3xl">
              {mapsConfig.heading}
            </h3>
            <p className="mt-2.5 text-sm leading-relaxed text-white/80 sm:text-base">
              {mapsConfig.subheading}
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <a
              href={mapsConfig.pdfUrl}
              target="_blank"
              rel="noopener noreferrer"
              download="East-Main-Music-Fest-Map-and-Guide.pdf"
              className="inline-flex items-center justify-center gap-2 rounded-full bg-emmf-cta px-5 py-3 font-display text-xs font-black uppercase tracking-wider text-white shadow-glow transition hover:-translate-y-0.5 hover:brightness-110"
            >
              <DownloadIcon className="h-4 w-4" />
              {mapsConfig.pdfLabel}
            </a>
          </div>
        </div>

        {/* Inline Tab Switcher */}
        <div
          role="tablist"
          aria-label="Festival Map and Guide views"
          className="mt-7 flex flex-wrap gap-2 rounded-2xl border border-white/10 bg-white/5 p-1.5"
        >
          {tabs.map((tab) => {
            const isSelected = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 rounded-xl px-4 py-2.5 font-display text-xs font-extrabold uppercase tracking-wider transition sm:flex-none sm:text-[13px] ${
                  isSelected
                    ? 'bg-white text-emmf-indigo shadow-md'
                    : 'text-white/80 hover:bg-white/10 hover:text-white'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>

        {/* Active Panel */}
        <div className="mt-5">
          {activeMapItem ? (
            <div className="overflow-hidden rounded-2xl border border-white/15 bg-emmf-plumLight">
              {/* Clickable high-res WebP map image */}
              <button
                type="button"
                onClick={() => setLightboxMap(activeMapItem)}
                aria-label={`Open full-screen zoomable view of ${activeMapItem.title}`}
                className="group relative block w-full overflow-hidden text-left focus-visible:ring-2 focus-visible:ring-emmf-coral"
              >
                <img
                  src={activeMapItem.src}
                  alt={activeMapItem.alt}
                  loading="lazy"
                  decoding="async"
                  className="max-h-[640px] w-full bg-emmf-plum object-contain transition duration-500 group-hover:scale-[1.01]"
                />
                <span className="pointer-events-none absolute bottom-4 right-4 inline-flex items-center gap-2 rounded-full border border-white/30 bg-emmf-plum/85 px-4 py-2 font-display text-xs font-extrabold uppercase tracking-wider text-white shadow-lg backdrop-blur-md transition group-hover:bg-emmf-pink">
                  <ExpandIcon className="h-3.5 w-3.5" />
                  Tap to Zoom Full Screen
                </span>
              </button>

              {/* Map Footer Bar */}
              <div className="flex flex-col justify-between gap-2 border-t border-white/10 px-4 py-3.5 sm:flex-row sm:items-center sm:px-5">
                <div>
                  <p className="font-display text-sm font-extrabold text-white">
                    {activeMapItem.title}
                  </p>
                  <p className="text-xs text-white/75">{activeMapItem.subtitle}</p>
                </div>
                <button
                  type="button"
                  onClick={() => setLightboxMap(activeMapItem)}
                  className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full border border-white/20 bg-white/10 px-3.5 py-1.5 font-display text-[11px] font-bold uppercase tracking-wider text-white transition hover:bg-white/20 sm:self-auto"
                >
                  <ZoomInIcon className="h-3.5 w-3.5" />
                  Inspect Venues
                </button>
              </div>
            </div>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-white/15 bg-emmf-plumLight">
              <div className="relative aspect-[16/10] w-full min-h-[360px] sm:min-h-[460px]">
                <iframe
                  title="East Main Street, Mason, OH 45040 — Festival Street Map & Directions"
                  src={mapsConfig.googleMapsEmbedUrl}
                  loading="lazy"
                  referrerPolicy="no-referrer-when-downgrade"
                  allowFullScreen
                  className="absolute inset-0 h-full w-full border-0"
                />
              </div>
              <div className="flex flex-col justify-between gap-3 border-t border-white/10 px-4 py-3.5 sm:flex-row sm:items-center sm:px-5">
                <div className="flex items-start gap-2.5">
                  <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-emmf-coral" />
                  <div>
                    <p className="font-display text-sm font-extrabold text-white">
                      126 E Main St, Mason, OH 45040
                    </p>
                    <p className="text-xs text-white/75">
                      The Mason Mile — East Main St between Mason-Montgomery Rd &amp; Dawson St (additional parking at Heritage Oak Park)
                    </p>
                  </div>
                </div>
                <a
                  href={mapsConfig.googleMapsDirectionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex shrink-0 items-center gap-1.5 self-start rounded-full bg-white px-4 py-2 font-display text-[11px] font-black uppercase tracking-wider text-emmf-indigo transition hover:bg-emmf-lavender sm:self-auto"
                >
                  Get Directions
                  <ExternalLinkIcon className="h-3.5 w-3.5" />
                </a>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Full-Screen Zoomable Map Lightbox */}
      <MapZoomLightbox
        mapItem={lightboxMap}
        pdfUrl={mapsConfig.pdfUrl}
        onClose={() => setLightboxMap(null)}
      />
    </div>
  );
}
