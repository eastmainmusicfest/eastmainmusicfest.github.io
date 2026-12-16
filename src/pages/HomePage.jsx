import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { festivalConfig } from '../data/festivalConfig';
import { scrollToSection } from '../utils/scroll';
import {
  MakeTheMileBar,
  PosterBackgroundAccents,
  SoundwaveGraphic,
} from '../components/BrandArtwork';
import { FaqAccordion } from '../components/FaqAccordion';
import { FestivalMapSection } from '../components/FestivalMapSection';
import { FoodTruckModal } from '../components/FoodTruckModal';
import { HeroAmbientVideo } from '../components/HeroAmbientVideo';
import { ScenesBentoMosaic } from '../components/ScenesBentoMosaic';
import { SponsorInquiryModal } from '../components/SponsorInquiryModal';
import { VolunteerModal } from '../components/VolunteerModal';
import {
  ArrowRightIcon,
  CalendarIcon,
  CheckIcon,
  ClockIcon,
  DownloadIcon,
  HeartIcon,
  MapPinIcon,
  MegaphoneIcon,
  MusicNoteIcon,
  QrCodeIcon,
  SparklesIcon,
  StoreIcon,
  TicketIcon,
  TruckIcon,
  UsersIcon,
  UtensilsIcon,
} from '../components/Icons';

function AttendeeCardIcon({ icon }) {
  switch (icon) {
    case 'utensils':
      return <UtensilsIcon className="h-6 w-6" />;
    case 'ticket':
      return <TicketIcon className="h-6 w-6" />;
    case 'qr':
      return <QrCodeIcon className="h-6 w-6" />;
    case 'music':
    default:
      return <MusicNoteIcon className="h-6 w-6" />;
  }
}

export function HomePage() {
  const [foodTruckOpen, setFoodTruckOpen] = useState(false);
  const [sponsorOpen, setSponsorOpen] = useState(false);
  const [volunteerOpen, setVolunteerOpen] = useState(false);
  const showPhotosAndVideos = Boolean(festivalConfig.media.photosAndVideosEnabled);

  const scrollToAttendees = () => {
    scrollToSection('attendees');
  };

  return (
    <div>
      {/* =====================================================================
          1. HERO SECTION (Bold Poster-Inspired Purple-to-Pink Gradient + Optional Ambient Motion)
         ===================================================================== */}
      <section
        className={`relative isolate overflow-hidden text-white ${
          showPhotosAndVideos ? 'bg-emmf-plum' : 'bg-emmf-hero'
        }`}
      >
        {showPhotosAndVideos && (
          <>
            <HeroAmbientVideo
              videos={festivalConfig.media.videos}
              photos={festivalConfig.media.photos}
              fallbackPhoto={festivalConfig.media.heroFallbackPhoto}
            />
            {/* Purple-to-pink gradient overlay letting ~28% of ambient motion breathe through */}
            <div
              className="bg-emmf-hero pointer-events-none absolute inset-0 z-[1] opacity-[0.72]"
              aria-hidden="true"
            />
            <div
              className="pointer-events-none absolute inset-0 z-[2] bg-gradient-to-r from-emmf-plum/30 via-transparent to-emmf-plum/15"
              aria-hidden="true"
            />
          </>
        )}
        <div
          className={`bg-dot-pattern-light pointer-events-none absolute inset-0 z-[3] ${
            showPhotosAndVideos ? 'opacity-65' : 'opacity-75'
          }`}
          aria-hidden="true"
        />
        <div className="pointer-events-none absolute inset-0 z-[4]" aria-hidden="true">
          <PosterBackgroundAccents dense />
        </div>

        <div className="relative z-10 mx-auto max-w-7xl px-4 pb-12 pt-10 sm:px-6 sm:pb-16 sm:pt-14 lg:px-8 lg:pt-16">
          {/* Top Status / Pill Badge */}
          <div className="flex flex-wrap items-center gap-2.5">
            <span className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/15 px-4 py-1.5 font-display text-[11px] font-extrabold uppercase tracking-[0.14em] text-white backdrop-blur-sm sm:text-xs">
              <SparklesIcon className="h-3.5 w-3.5 text-emmf-coral" />
              {festivalConfig.event.admissionBadge}
            </span>
          </div>

          {/* Main Poster Headline + Right Poster Soundwave Card */}
          <div className="mt-6 grid items-center gap-10 lg:grid-cols-12">
            <div className="lg:col-span-8">
              <h1 className="font-display text-4xl font-black uppercase leading-[0.98] tracking-tight text-white drop-shadow-sm sm:text-6xl lg:text-7xl">
                EAST MAIN
                <span className="block bg-gradient-to-r from-white via-white to-amber-100 bg-clip-text text-transparent">
                  MUSIC FEST
                </span>
              </h1>

              {/* Date, Time & Location Subtitle */}
              <div className="mt-5 flex flex-wrap items-center gap-x-4 gap-y-2 text-base font-bold text-white sm:text-xl">
                <span className="inline-flex items-center gap-1.5">
                  <CalendarIcon className="h-5 w-5 text-emmf-coral" />
                  {festivalConfig.event.dateDisplay}
                </span>
                <span className="hidden text-white/50 sm:inline">•</span>
                <span className="inline-flex items-center gap-1.5">
                  <ClockIcon className="h-5 w-5 text-emmf-coral" />
                  {festivalConfig.event.timeDisplay}
                </span>
                <span className="hidden text-white/50 sm:inline">•</span>
                <span className="inline-flex items-center gap-1.5">
                  <MapPinIcon className="h-5 w-5 text-emmf-coral" />
                  {festivalConfig.event.locationShort}
                </span>
              </div>
              <p className="mt-1.5 text-xs font-medium text-white/80">
                {festivalConfig.event.locationFull} ({festivalConfig.event.timeNote})
              </p>

              {/* 1-Sentence Hook */}
              <p className="mt-5 max-w-2xl text-base leading-relaxed text-white/95 sm:text-lg">
                {festivalConfig.event.heroHook}
              </p>

              {/* Three Clear Action Links */}
              <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:flex-wrap sm:items-center">
                <Link
                  to="/apply"
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-emmf-coral px-6 py-3.5 font-display text-xs font-black uppercase tracking-wider text-white shadow-glow-coral transition hover:-translate-y-0.5 hover:brightness-110 sm:text-sm"
                >
                  Apply to Perform
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>

                <Link
                  to="/support"
                  className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-white/80 bg-white/10 px-6 py-3.5 font-display text-xs font-extrabold uppercase tracking-wider text-white backdrop-blur-sm transition hover:bg-white hover:text-emmf-indigo sm:text-sm"
                >
                  <HeartIcon className="h-4 w-4" />
                  Support the Fest
                </Link>

                <button
                  type="button"
                  onClick={scrollToAttendees}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-white/25 bg-emmf-plum/45 px-6 py-3.5 font-display text-xs font-bold uppercase tracking-wider text-white backdrop-blur-sm transition hover:bg-emmf-plum/70 sm:text-sm"
                >
                  Plan Your Visit
                </button>
              </div>
            </div>

            {/* Poster-Inspired Graphic Badge Panel (No Stock Photos) */}
            <div className="lg:col-span-4">
              <div className="relative overflow-hidden rounded-3xl border border-white/25 bg-emmf-plum/45 p-6 shadow-2xl backdrop-blur-md">
                <div className="bg-grid-pattern-light absolute inset-0 opacity-60" aria-hidden="true" />
                <div className="relative">
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-emmf-pink/90 px-3 py-1 font-display text-[10px] font-black uppercase tracking-widest text-white">
                      Oct 9 • 2027
                    </span>
                    <span className="font-display text-xs font-bold uppercase tracking-wider text-white/80">
                      Mason, Ohio
                    </span>
                  </div>

                  <div className="my-5">
                    <SoundwaveGraphic className="h-14 w-full text-white/90" />
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    {festivalConfig.stats.map((stat) => (
                      <div
                        key={stat.label}
                        className="rounded-2xl border border-white/15 bg-white/10 p-3"
                      >
                        <p className="font-display text-2xl font-black text-white">{stat.value}</p>
                        <p className="text-xs font-bold text-emmf-coral">{stat.label}</p>
                        <p className="mt-0.5 text-[11px] text-white/75">{stat.note}</p>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Bottom Bar: MAKE THE MILE + MADE CDC & City of Mason Badges */}
          <MakeTheMileBar />
        </div>
      </section>

      {/* =====================================================================
          2. FOR ATTENDEES & EVENT-DAY COMPANION PREVIEW (#attendees)
         ===================================================================== */}
      <section
        id="attendees"
        className="scroll-mt-20 bg-emmf-offwhite bg-dot-pattern-dark py-16 sm:py-20"
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-emmf-lavender px-3.5 py-1 font-display text-xs font-extrabold uppercase tracking-widest text-emmf-indigo">
              {festivalConfig.attendees.eyebrow}
            </span>
            <h2 className="mt-3 font-display text-3xl font-black uppercase tracking-tight text-emmf-plum sm:text-4xl">
              {festivalConfig.attendees.heading}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-slate-700 sm:text-lg">
              {festivalConfig.attendees.subheading}
            </p>
          </div>

          {/* 4-Card Experience Grid */}
          <div className="mt-10 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {festivalConfig.attendees.cards.map((card, idx) => {
              const iconBg = [
                'bg-emmf-indigo text-white',
                'bg-emmf-purple text-white',
                'bg-emmf-magenta text-white',
                'bg-emmf-coral text-white',
              ][idx % 4];

              return (
                <article
                  key={card.id}
                  className="flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-6 shadow-card transition hover:-translate-y-1 hover:border-emmf-magenta/30"
                >
                  <div>
                    <div className="flex items-center justify-between gap-3">
                      <span
                        className={`flex h-12 w-12 items-center justify-center rounded-2xl shadow-sm ${iconBg}`}
                      >
                        <AttendeeCardIcon icon={card.icon} />
                      </span>
                      <span className="rounded-full bg-emmf-lavender px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emmf-purple">
                        {card.badge}
                      </span>
                    </div>
                    <h3 className="mt-5 font-display text-lg font-extrabold text-emmf-plum">
                      {card.title}
                    </h3>
                    <p className="mt-2 text-sm leading-relaxed text-slate-600">
                      {card.description}
                    </p>
                  </div>
                </article>
              );
            })}
          </div>

          {/* Embedded Festival Map & Guide Section */}
          <FestivalMapSection mapsConfig={festivalConfig.media.maps} />
        </div>
      </section>

      {/* =====================================================================
          3. SCENES FROM THE MASON MILE — DYNAMIC BENTO MOSAIC
         ===================================================================== */}
      {showPhotosAndVideos && (
        <ScenesBentoMosaic
          eyebrow={festivalConfig.scenesGallery.eyebrow}
          heading={festivalConfig.scenesGallery.heading}
          description={festivalConfig.scenesGallery.description}
          photos={festivalConfig.media.photos}
          videos={festivalConfig.media.videos}
          contactEmail={festivalConfig.event.contactEmail}
        />
      )}

      {/* =====================================================================
          4. FOR MUSICIANS OVERVIEW (#musicians)
         ===================================================================== */}
      <section
        id="musicians"
        className={`scroll-mt-20 bg-emmf-offwhite py-16 sm:py-20 ${
          showPhotosAndVideos ? '' : 'border-t border-slate-200/80'
        }`}
      >
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="grid items-start gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <span className="inline-flex items-center gap-2 rounded-full bg-emmf-lavender px-3.5 py-1 font-display text-xs font-extrabold uppercase tracking-widest text-emmf-magenta">
                {festivalConfig.musicians.eyebrow}
              </span>
              <h2 className="mt-3 font-display text-3xl font-black uppercase tracking-tight text-emmf-plum sm:text-4xl">
                {festivalConfig.musicians.heading}
              </h2>
              <p className="mt-3 text-base leading-relaxed text-slate-700 sm:text-lg">
                {festivalConfig.musicians.subheading}
              </p>

              {/* Clear Bulleted Summary */}
              <ul className="mt-8 space-y-4">
                {festivalConfig.musicians.highlights.map((item) => (
                  <li
                    key={item.title}
                    className="flex items-start gap-4 rounded-2xl border border-slate-200/80 bg-white p-4 shadow-sm sm:p-5"
                  >
                    <span className="mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl bg-emmf-hero text-white">
                      <CheckIcon className="h-4 w-4" />
                    </span>
                    <div>
                      <h3 className="font-display text-base font-extrabold text-emmf-plum">
                        {item.title}
                      </h3>
                      <p className="mt-1 text-sm leading-relaxed text-slate-600">{item.detail}</p>
                    </div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Right Column: Featured 2027 Musician Postcard + Promo Kit + CTA */}
            <div className="space-y-6 lg:col-span-5 lg:pt-2">
              {festivalConfig.media.artwork.musicianPostcard && (
                <div className="overflow-hidden rounded-3xl border border-slate-200/90 bg-white shadow-card">
                  <div className="bg-emmf-lavender/60 p-3 sm:p-4">
                    <a
                      href={festivalConfig.media.artwork.musicianPostcard.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="group block overflow-hidden rounded-2xl border border-emmf-indigo/10 shadow-md"
                    >
                      <img
                        src={festivalConfig.media.artwork.musicianPostcard.imageSrc}
                        alt={festivalConfig.media.artwork.musicianPostcard.imageAlt}
                        loading="lazy"
                        decoding="async"
                        className="aspect-[3/2] w-full object-cover transition duration-500 group-hover:scale-[1.02]"
                      />
                    </a>
                  </div>
                  <div className="p-5 sm:p-6">
                    <span className="inline-flex items-center rounded-full bg-emmf-lavender px-3 py-1 font-display text-[11px] font-extrabold uppercase tracking-wider text-emmf-indigo">
                      {festivalConfig.media.artwork.musicianPostcard.badge}
                    </span>
                    <h3 className="mt-2.5 font-display text-lg font-black text-emmf-plum">
                      {festivalConfig.media.artwork.musicianPostcard.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-relaxed text-slate-600">
                      {festivalConfig.media.artwork.musicianPostcard.description}
                    </p>
                    <a
                      href={festivalConfig.media.artwork.musicianPostcard.pdfUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      download="EMMF-2027-Musician-Postcard.pdf"
                      className="mt-4 inline-flex w-full items-center justify-center gap-2 rounded-full border-2 border-emmf-indigo bg-emmf-indigo px-5 py-3 font-display text-xs font-black uppercase tracking-wider text-white transition hover:bg-emmf-purple hover:border-emmf-purple"
                    >
                      <DownloadIcon className="h-4 w-4" />
                      {festivalConfig.media.artwork.musicianPostcard.downloadLabel}
                    </a>
                  </div>
                </div>
              )}

              <div className="relative overflow-hidden rounded-3xl bg-emmf-hero p-6 text-white shadow-glow sm:p-8">
                <div className="bg-dot-pattern-light absolute inset-0 opacity-60" aria-hidden="true" />
                <div className="relative">
                  <div className="flex items-center justify-between gap-2">
                    <span className="inline-flex items-center gap-1.5 rounded-full bg-emmf-coral px-3 py-1 font-display text-[11px] font-black uppercase tracking-wider text-white">
                      <MegaphoneIcon className="h-3.5 w-3.5" />
                      {festivalConfig.musicians.promoKit.badge}
                    </span>
                    <span className="text-xs font-bold uppercase tracking-wider text-white/80">
                      IG + FB Ready
                    </span>
                  </div>

                  <h3 className="mt-4 font-display text-2xl font-black uppercase tracking-tight text-white">
                    {festivalConfig.musicians.promoKit.title}
                  </h3>
                  <p className="mt-3 text-sm leading-relaxed text-white/90 sm:text-base">
                    {festivalConfig.musicians.promoKit.description}
                  </p>

                  {/* Mini Graphic Kit Preview Pills */}
                  <div className="mt-5 flex flex-wrap gap-2 text-xs font-semibold">
                    <span className="rounded-xl border border-white/25 bg-white/15 px-3 py-1.5">
                      1:1 Square Feed Card
                    </span>
                    <span className="rounded-xl border border-white/25 bg-white/15 px-3 py-1.5">
                      9:16 Story Template
                    </span>
                    <span className="rounded-xl border border-white/25 bg-white/15 px-3 py-1.5">
                      Copy-Paste Captions
                    </span>
                  </div>
                </div>
              </div>

              {/* Prominent CTA Card */}
              <div className="rounded-3xl border-2 border-emmf-indigo/15 bg-white p-6 shadow-card sm:p-8">
                <p className="font-display text-xs font-extrabold uppercase tracking-widest text-emmf-indigo">
                  Ready to take the porch?
                </p>
                <h3 className="mt-2 font-display text-xl font-black text-emmf-plum">
                  2027 Performer Applications Are Open
                </h3>
                <p className="mt-2 text-sm text-slate-600">
                  Takes ~3 minutes. Share your act details, optional promo photo &amp; Venmo QR
                  code, and availability for Saturday, October 9, 2027.
                </p>
                <Link
                  to="/apply"
                  className="mt-5 inline-flex w-full items-center justify-center gap-2 rounded-full bg-emmf-cta px-6 py-3.5 font-display text-xs font-black uppercase tracking-wider text-white shadow-glow transition hover:-translate-y-0.5 hover:brightness-110 sm:text-sm"
                >
                  {festivalConfig.musicians.ctaLabel}
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          5. GET INVOLVED: FOOD TRUCKS, BUSINESSES & VOLUNTEERS (#involved)
         ===================================================================== */}
      <section
        id="involved"
        className="scroll-mt-20 relative overflow-hidden bg-emmf-plum py-16 text-white sm:py-20"
      >
        <PosterBackgroundAccents />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 font-display text-xs font-extrabold uppercase tracking-widest text-emmf-coral">
              {festivalConfig.getInvolved.eyebrow}
            </span>
            <h2 className="mt-3 font-display text-3xl font-black uppercase tracking-tight text-white sm:text-4xl">
              {festivalConfig.getInvolved.heading}
            </h2>
            <p className="mt-3 text-base leading-relaxed text-white/80 sm:text-lg">
              {festivalConfig.getInvolved.subheading}
            </p>
          </div>

          {/* 3-Column Card Section */}
          <div className="mt-10 grid gap-6 lg:grid-cols-3">
            {/* Card 1: Food Trucks */}
            <article className="flex flex-col justify-between rounded-3xl border border-white/15 bg-emmf-plumLight/90 p-6 backdrop-blur-sm sm:p-7">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emmf-coral text-white shadow-glow-coral">
                    <TruckIcon className="h-6 w-6" />
                  </span>
                  <span className="rounded-full bg-emmf-coral/20 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-emmf-coral">
                    {festivalConfig.getInvolved.foodTrucks.badge}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-xl font-black text-white">
                  {festivalConfig.getInvolved.foodTrucks.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-white/80">
                  {festivalConfig.getInvolved.foodTrucks.description}
                </p>
              </div>
              <div className="mt-6 pt-2">
                <button
                  type="button"
                  onClick={() => setFoodTruckOpen(true)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emmf-coral px-5 py-3 font-display text-xs font-black uppercase tracking-wider text-white shadow-glow-coral transition hover:brightness-110"
                >
                  {festivalConfig.getInvolved.foodTrucks.ctaLabel}
                  <ArrowRightIcon className="h-4 w-4" />
                </button>
              </div>
            </article>

            {/* Card 2: East Main Businesses & Sponsors */}
            <article className="flex flex-col justify-between rounded-3xl border border-white/15 bg-emmf-plumLight/90 p-6 backdrop-blur-sm sm:p-7">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emmf-pink text-white shadow-glow">
                    <StoreIcon className="h-6 w-6" />
                  </span>
                  <span className="rounded-full bg-emmf-pink/25 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-pink-200">
                    {festivalConfig.getInvolved.businesses.badge}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-xl font-black text-white">
                  {festivalConfig.getInvolved.businesses.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-white/80">
                  {festivalConfig.getInvolved.businesses.description}
                </p>
              </div>
              <div className="mt-6 flex flex-col gap-2.5 pt-2">
                <button
                  type="button"
                  onClick={() => setSponsorOpen(true)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-3 font-display text-xs font-black uppercase tracking-wider text-emmf-indigo transition hover:bg-emmf-lavender"
                >
                  Partner / Sponsor Inquiry
                  <ArrowRightIcon className="h-4 w-4" />
                </button>
                <Link
                  to="/support"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/25 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-white/10"
                >
                  {festivalConfig.getInvolved.businesses.primaryCtaLabel}
                </Link>
              </div>
            </article>

            {/* Card 3: Volunteers */}
            <article className="flex flex-col justify-between rounded-3xl border border-white/15 bg-emmf-plumLight/90 p-6 backdrop-blur-sm sm:p-7">
              <div>
                <div className="flex items-center justify-between gap-2">
                  <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emmf-indigo text-white">
                    <UsersIcon className="h-6 w-6" />
                  </span>
                  <span className="rounded-full bg-white/15 px-3 py-1 text-[11px] font-bold uppercase tracking-wider text-white/90">
                    {festivalConfig.getInvolved.volunteers.badge}
                  </span>
                </div>
                <h3 className="mt-5 font-display text-xl font-black text-white">
                  {festivalConfig.getInvolved.volunteers.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-white/80">
                  {festivalConfig.getInvolved.volunteers.description}
                </p>
                <p className="mt-3 rounded-xl border border-white/10 bg-white/5 p-3 text-xs text-white/75">
                  {festivalConfig.getInvolved.volunteers.note}
                </p>
              </div>
              <div className="mt-6 pt-2">
                <button
                  type="button"
                  onClick={() => setVolunteerOpen(true)}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/30 bg-white/10 px-5 py-3 font-display text-xs font-extrabold uppercase tracking-wider text-white transition hover:bg-white/20"
                >
                  {festivalConfig.getInvolved.volunteers.ctaLabel}
                  <ArrowRightIcon className="h-4 w-4" />
                </button>
              </div>
            </article>
          </div>
        </div>
      </section>

      {/* =====================================================================
          6. FAQ ACCORDION (#faq)
         ===================================================================== */}
      <section
        id="faq"
        className="scroll-mt-20 bg-emmf-offwhite bg-dot-pattern-dark py-16 sm:py-20"
      >
        <div className="mx-auto max-w-4xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <span className="inline-flex items-center gap-2 rounded-full bg-emmf-lavender px-3.5 py-1 font-display text-xs font-extrabold uppercase tracking-widest text-emmf-indigo">
              Frequently Asked Questions
            </span>
            <h2 className="mt-3 font-display text-3xl font-black uppercase tracking-tight text-emmf-plum sm:text-4xl">
              Everything You Need to Know
            </h2>
            <p className="mt-3 text-base text-slate-600">
              Still have a question? Email our volunteer organizing team at{' '}
              <a
                href={`mailto:${festivalConfig.event.contactEmail}`}
                className="font-bold text-emmf-magenta underline decoration-emmf-magenta/40 underline-offset-4 hover:text-emmf-indigo"
              >
                {festivalConfig.event.contactEmail}
              </a>
              .
            </p>
          </div>

          <div className="mt-10">
            <FaqAccordion items={festivalConfig.faqs} />
          </div>
        </div>
      </section>

      {/* Interactive Interest & Inquiry Modals */}
      <FoodTruckModal isOpen={foodTruckOpen} onClose={() => setFoodTruckOpen(false)} />
      <SponsorInquiryModal isOpen={sponsorOpen} onClose={() => setSponsorOpen(false)} />
      <VolunteerModal isOpen={volunteerOpen} onClose={() => setVolunteerOpen(false)} />
    </div>
  );
}
