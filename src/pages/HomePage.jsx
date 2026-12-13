import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { festivalConfig } from '../data/festivalConfig';
import {
  MakeTheMileBar,
  PosterBackgroundAccents,
  SoundwaveGraphic,
} from '../components/BrandArtwork';
import { FaqAccordion } from '../components/FaqAccordion';
import { FoodTruckModal } from '../components/FoodTruckModal';
import {
  ArrowRightIcon,
  CalendarIcon,
  CameraIcon,
  CheckIcon,
  ClockIcon,
  HeartIcon,
  MailIcon,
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
  const [companionTab, setCompanionTab] = useState('schedule');

  const scrollToAttendees = () => {
    const el = document.getElementById('attendees');
    if (el) el.scrollIntoView({ behavior: 'smooth', block: 'start' });
  };

  return (
    <div>
      {/* =====================================================================
          1. HERO SECTION (Bold Poster-Inspired Purple-to-Pink Gradient)
         ===================================================================== */}
      <section className="relative overflow-hidden bg-emmf-hero text-white">
        <div className="bg-dot-pattern-light absolute inset-0 opacity-75" aria-hidden="true" />
        <PosterBackgroundAccents dense />

        <div className="relative mx-auto max-w-7xl px-4 pb-12 pt-10 sm:px-6 sm:pb-16 sm:pt-14 lg:px-8 lg:pt-16">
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

          {/* 2027 Lineup & Interactive Map — Mobile Event-Day Companion Preview */}
          <div className="mt-12 overflow-hidden rounded-3xl border border-emmf-purple/20 bg-emmf-plum text-white shadow-2xl">
            <div className="grid items-center gap-8 p-6 sm:p-10 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <div className="flex flex-wrap items-center gap-2.5">
                  <span className="rounded-full bg-emmf-coral px-3.5 py-1 font-display text-[11px] font-black uppercase tracking-widest text-white">
                    {festivalConfig.attendees.companionPreview.badge}
                  </span>
                  <span className="text-xs font-semibold uppercase tracking-wider text-white/75">
                    {festivalConfig.attendees.companionPreview.subtitle}
                  </span>
                </div>

                <h3 className="mt-4 font-display text-2xl font-black uppercase tracking-tight text-white sm:text-3xl">
                  {festivalConfig.attendees.companionPreview.title}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-white/85 sm:text-base">
                  {festivalConfig.attendees.companionPreview.description}
                </p>

                <ul className="mt-6 grid gap-3 sm:grid-cols-2">
                  {festivalConfig.attendees.companionPreview.features.map((feat) => (
                    <li
                      key={feat.label}
                      className="rounded-2xl border border-white/10 bg-white/5 p-3.5"
                    >
                      <p className="flex items-center gap-2 font-display text-sm font-bold text-white">
                        <span className="flex h-5 w-5 shrink-0 items-center justify-center rounded-full bg-emmf-pink text-white">
                          <CheckIcon className="h-3 w-3" />
                        </span>
                        {feat.label}
                      </p>
                      <p className="mt-1 pl-7 text-xs text-white/75">{feat.detail}</p>
                    </li>
                  ))}
                </ul>
              </div>

              {/* Interactive Mobile Companion Mockup Frame */}
              <div className="lg:col-span-5">
                <div className="mx-auto max-w-sm rounded-[2rem] border-4 border-white/20 bg-emmf-plumLight p-4 shadow-glow">
                  <div className="mx-auto mb-3 h-1.5 w-16 rounded-full bg-white/20" />
                  <div className="rounded-2xl bg-emmf-hero p-4 text-white">
                    <div className="flex items-center justify-between">
                      <span className="font-display text-xs font-black uppercase tracking-wider">
                        EMMF Event Companion
                      </span>
                      <span className="rounded-full bg-white/20 px-2 py-0.5 text-[10px] font-bold">
                        PREVIEW
                      </span>
                    </div>
                    <p className="mt-1 text-[11px] text-white/85">
                      East Main St • Oct 9, 2027
                    </p>
                  </div>

                  {/* Interactive Preview Tabs */}
                  <div
                    role="tablist"
                    aria-label="Event-Day Companion preview tabs"
                    className="mt-3 grid grid-cols-3 gap-1 rounded-xl bg-white/10 p-1 text-[11px] font-bold"
                  >
                    {[
                      { id: 'schedule', label: 'Lineup' },
                      { id: 'map', label: 'Mile Map' },
                      { id: 'vote', label: 'QR Vote' },
                    ].map((tab) => (
                      <button
                        key={tab.id}
                        type="button"
                        role="tab"
                        aria-selected={companionTab === tab.id}
                        onClick={() => setCompanionTab(tab.id)}
                        className={`rounded-lg py-1.5 transition ${
                          companionTab === tab.id
                            ? 'bg-white text-emmf-indigo shadow-sm'
                            : 'text-white/80 hover:text-white'
                        }`}
                      >
                        {tab.label}
                      </button>
                    ))}
                  </div>

                  {/* Preview Tab Content */}
                  <div className="mt-3 min-h-[175px] rounded-2xl border border-white/10 bg-emmf-plum p-3.5 text-xs">
                    {companionTab === 'schedule' && (
                      <div className="space-y-2.5">
                        {festivalConfig.attendees.companionPreview.sampleSlots.map((slot) => (
                          <div
                            key={slot.time}
                            className="flex items-center justify-between gap-2 rounded-xl border border-white/10 bg-white/5 px-3 py-2"
                          >
                            <div>
                              <p className="font-bold text-white">{slot.act}</p>
                              <p className="text-[11px] text-white/65">{slot.stage}</p>
                            </div>
                            <div className="text-right">
                              <span className="block font-display text-[11px] font-extrabold text-emmf-coral">
                                {slot.time}
                              </span>
                              <span className="text-[10px] text-white/60">{slot.tag}</span>
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {companionTab === 'map' && (
                      <div className="space-y-3">
                        <div className="rounded-xl border border-dashed border-white/25 bg-emmf-indigo/25 p-3">
                          <p className="font-display text-[11px] font-bold uppercase tracking-wider text-emmf-coral">
                            The Mason Mile Corridor
                          </p>
                          {/* Stylized SVG Mason Mile corridor */}
                          <svg
                            viewBox="0 0 260 72"
                            className="mt-2 h-16 w-full"
                            aria-hidden="true"
                          >
                            <line
                              x1="16"
                              y1="38"
                              x2="244"
                              y2="38"
                              stroke="#FFFFFF"
                              strokeOpacity="0.45"
                              strokeWidth="4"
                              strokeDasharray="6 4"
                            />
                            <circle cx="24" cy="38" r="7" fill="#F25C3B" />
                            <circle cx="92" cy="38" r="7" fill="#E91E63" />
                            <circle cx="164" cy="38" r="7" fill="#E91E63" />
                            <circle cx="236" cy="38" r="7" fill="#F25C3B" />
                            <text x="10" y="64" fill="#FFFFFF" fillOpacity="0.8" fontSize="9">
                              Mason-Montg.
                            </text>
                            <text x="195" y="64" fill="#FFFFFF" fillOpacity="0.8" fontSize="9">
                              Dawson St
                            </text>
                            <text x="72" y="20" fill="#FFFFFF" fontSize="9" fontWeight="bold">
                              Porches • Food Trucks • WC
                            </text>
                          </svg>
                        </div>
                        <div className="flex flex-wrap gap-1.5 text-[10px]">
                          <span className="rounded-full bg-emmf-pink/25 px-2.5 py-1 text-white">
                            15+ Stages
                          </span>
                          <span className="rounded-full bg-emmf-coral/25 px-2.5 py-1 text-white">
                            Food Truck Zone
                          </span>
                          <span className="rounded-full bg-white/15 px-2.5 py-1 text-white">
                            Restrooms &amp; Parking
                          </span>
                        </div>
                      </div>
                    )}

                    {companionTab === 'vote' && (
                      <div className="flex flex-col items-center justify-center py-3 text-center">
                        <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emmf-cta text-white shadow-glow">
                          <QrCodeIcon className="h-6 w-6" />
                        </span>
                        <p className="mt-3 font-display text-sm font-extrabold text-white">
                          Event-Day Fan Voting
                        </p>
                        <p className="mt-1 text-[11px] leading-relaxed text-white/75">
                          Scan stage QR codes on October 9, 2027 to vote for your favorite act and
                          help award the Musician Cash Prize Pot!
                        </p>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* =====================================================================
          3. PHOTO & VIDEO GALLERY — COMING SOON STRIP (Deep Plum Surface)
         ===================================================================== */}
      <section className="relative overflow-hidden bg-emmf-plum py-14 text-white sm:py-16">
        <div className="bg-grid-pattern-light absolute inset-0 opacity-45" aria-hidden="true" />
        <div className="relative mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 md:flex-row md:items-end">
            <div>
              <span className="inline-flex items-center gap-2 rounded-full bg-white/10 px-3.5 py-1 font-display text-xs font-extrabold uppercase tracking-widest text-emmf-coral">
                <CameraIcon className="h-3.5 w-3.5" />
                {festivalConfig.galleryComingSoon.eyebrow}
              </span>
              <h2 className="mt-3 font-display text-2xl font-black uppercase tracking-tight text-white sm:text-3xl">
                {festivalConfig.galleryComingSoon.heading}
              </h2>
              <p className="mt-2 max-w-2xl text-sm text-white/80 sm:text-base">
                {festivalConfig.galleryComingSoon.description}
              </p>
            </div>
            <a
              href={`mailto:${festivalConfig.event.contactEmail}?subject=EMMF%20Photos%20%26%20Video%20Submission`}
              className="inline-flex shrink-0 items-center gap-2 self-start rounded-full border border-white/25 bg-white/10 px-4 py-2 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-white/20 md:self-auto"
            >
              <MailIcon className="h-4 w-4" />
              Share Past Photos
            </a>
          </div>

          {/* 4 Poster-Styled Placeholder Gallery Frames */}
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {festivalConfig.galleryComingSoon.frames.map((frame, index) => (
              <div
                key={frame.title}
                className={`group relative overflow-hidden rounded-2xl border border-white/15 bg-gradient-to-br ${frame.accent} p-5`}
              >
                <div className="bg-dot-pattern-light absolute inset-0 opacity-50" aria-hidden="true" />
                <div className="relative flex min-h-[140px] flex-col justify-between">
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-emmf-plum/50 px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                      Reel 0{index + 1} • Coming Soon
                    </span>
                    <MusicNoteIcon className="h-5 w-5 text-white/75" />
                  </div>
                  <div className="mt-6">
                    <h3 className="font-display text-base font-extrabold text-white">
                      {frame.title}
                    </h3>
                    <p className="mt-1 text-xs text-white/85">{frame.subtitle}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          4. FOR MUSICIANS OVERVIEW (#musicians)
         ===================================================================== */}
      <section
        id="musicians"
        className="scroll-mt-20 bg-emmf-offwhite py-16 sm:py-20"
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

            {/* Right Column: Built-In Promo & Repost Kit Callout + CTA */}
            <div className="space-y-6 lg:col-span-5 lg:pt-12">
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
                <Link
                  to="/support"
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-white px-5 py-3 font-display text-xs font-black uppercase tracking-wider text-emmf-indigo transition hover:bg-emmf-lavender"
                >
                  {festivalConfig.getInvolved.businesses.primaryCtaLabel}
                  <ArrowRightIcon className="h-4 w-4" />
                </Link>
                <a
                  href={`mailto:${festivalConfig.event.contactEmail}?subject=East%20Main%20Business%20%2F%20Host%20Venue%20Interest%20(2027)`}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/25 px-5 py-2.5 text-xs font-bold text-white transition hover:bg-white/10"
                >
                  <MailIcon className="h-4 w-4" />
                  {festivalConfig.event.contactEmail}
                </a>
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
                <a
                  href={`mailto:${festivalConfig.event.contactEmail}?subject=EMMF%202027%20Volunteer%20Interest`}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full border border-white/30 bg-white/10 px-5 py-3 font-display text-xs font-extrabold uppercase tracking-wider text-white transition hover:bg-white/20"
                >
                  <MailIcon className="h-4 w-4" />
                  {festivalConfig.getInvolved.volunteers.ctaLabel}
                </a>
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

      {/* Food Truck Interest Modal */}
      <FoodTruckModal isOpen={foodTruckOpen} onClose={() => setFoodTruckOpen(false)} />
    </div>
  );
}
