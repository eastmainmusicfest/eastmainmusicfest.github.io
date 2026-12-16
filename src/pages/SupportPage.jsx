import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { festivalConfig } from '../data/festivalConfig';
import { MadeCdcBadge, PosterBackgroundAccents } from '../components/BrandArtwork';
import { SponsorInquiryModal } from '../components/SponsorInquiryModal';
import {
  ArrowLeftIcon,
  CheckIcon,
  ExternalLinkIcon,
  HeartIcon,
  MailIcon,
  SparklesIcon,
  StoreIcon,
} from '../components/Icons';

export function SupportPage() {
  const [sponsorModalOpen, setSponsorModalOpen] = useState(false);
  const { fundraising, event } = festivalConfig;
  const percentFunded =
    fundraising.goalAmount > 0
      ? Math.min(100, Math.round((fundraising.raisedAmount / fundraising.goalAmount) * 100))
      : 0;

  const formatMoney = (amount) =>
    `${fundraising.currencySymbol}${Number(amount).toLocaleString('en-US')}`;

  const sponsorMailto = `mailto:${event.contactEmail}?subject=${encodeURIComponent(
    fundraising.sponsorLane.inquirySubject
  )}&body=${encodeURIComponent(fundraising.sponsorLane.inquiryBody)}`;

  return (
    <div className="bg-emmf-offwhite pb-16">
      {/* =====================================================================
          HEADER BANNER
         ===================================================================== */}
      <section className="relative overflow-hidden bg-emmf-hero text-white">
        <div className="bg-dot-pattern-light absolute inset-0 opacity-65" aria-hidden="true" />
        <PosterBackgroundAccents dense />

        <div className="relative mx-auto max-w-6xl px-4 pb-16 pt-8 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-white backdrop-blur-sm transition hover:bg-white/20"
          >
            <ArrowLeftIcon className="h-3.5 w-3.5" />
            Back to Home
          </Link>

          <div className="mt-6 max-w-3xl">
            <span className="inline-flex items-center gap-2 rounded-full border border-amber-200/40 bg-emmf-plum/60 px-4 py-1.5 text-xs font-bold text-amber-100 backdrop-blur-sm">
              <SparklesIcon className="h-3.5 w-3.5 text-emmf-coral" />
              {fundraising.prototypeBadge}
            </span>

            <h1 className="mt-4 font-display text-3xl font-black uppercase leading-tight tracking-tight text-white sm:text-5xl">
              {fundraising.headline}
            </h1>
            <p className="mt-3 text-base leading-relaxed text-white/90 sm:text-lg">
              {fundraising.subheadline}
            </p>
          </div>
        </div>
      </section>

      {/* =====================================================================
          VISUAL COMMUNITY FUNDRAISING TRACKER
         ===================================================================== */}
      <section aria-labelledby="tracker-heading" className="mx-auto -mt-8 max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="relative z-10 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-card sm:p-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="font-display text-xs font-extrabold uppercase tracking-widest text-emmf-magenta">
                {fundraising.goalLabel}
              </p>
              <h2
                id="tracker-heading"
                className="mt-1 font-display text-2xl font-black text-emmf-plum sm:text-3xl"
              >
                {formatMoney(fundraising.raisedAmount)}{' '}
                <span className="text-lg font-bold text-slate-400 sm:text-xl">
                  / {formatMoney(fundraising.goalAmount)} Community Goal
                </span>
              </h2>
            </div>

            <span className="inline-flex self-start rounded-full bg-emmf-lavender px-4 py-1.5 font-display text-xs font-extrabold uppercase tracking-wider text-emmf-indigo sm:self-auto">
              {percentFunded}% Funded • Configurable Mockup
            </span>
          </div>

          {/* Progress Bar */}
          <div
            className="mt-5 h-4 w-full overflow-hidden rounded-full bg-emmf-lavender"
            role="progressbar"
            aria-valuenow={fundraising.raisedAmount}
            aria-valuemin={0}
            aria-valuemax={fundraising.goalAmount}
            aria-label="Community fundraising goal progress"
          >
            <div
              className="h-full rounded-full bg-emmf-cta transition-all duration-500"
              style={{ width: `${Math.max(4, percentFunded)}%` }}
            />
          </div>

          <p className="mt-2.5 text-xs text-slate-500">{fundraising.trackerCaption}</p>

          {/* What Community Funding Supports */}
          <div className="mt-7 grid gap-4 md:grid-cols-3">
            {fundraising.allocations.map((item) => (
              <div
                key={item.title}
                className="rounded-2xl border border-slate-200/80 bg-emmf-offwhite p-4"
              >
                <div className="flex items-center gap-2.5">
                  <span className={`h-3 w-3 shrink-0 rounded-full ${item.accent}`} />
                  <h3 className="font-display text-sm font-extrabold text-emmf-plum">
                    {item.title}
                  </h3>
                </div>
                <p className="mt-2 text-xs leading-relaxed text-slate-600">{item.description}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* =====================================================================
          TWO CLEAR SUPPORT LANES (SIDE-BY-SIDE CARDS)
         ===================================================================== */}
      <section className="mx-auto mt-10 max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="grid gap-8 lg:grid-cols-12">
          {/* LANE 1: COMMUNITY DONATIONS (Individuals & Music Fans) */}
          <article className="flex flex-col justify-between rounded-3xl border border-slate-200/80 bg-white p-6 shadow-card sm:p-8 lg:col-span-5">
            <div>
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emmf-cta text-white shadow-glow">
                  <HeartIcon className="h-6 w-6" />
                </span>
                <div>
                  <p className="font-display text-[11px] font-extrabold uppercase tracking-widest text-emmf-magenta">
                    {fundraising.communityLane.subtitle}
                  </p>
                  <h2 className="font-display text-2xl font-black text-emmf-plum">
                    {fundraising.communityLane.title}
                  </h2>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-slate-700 sm:text-base">
                {fundraising.communityLane.description}
              </p>

              {/* Suggested Impact Amounts */}
              <div className="mt-6">
                <p className="text-xs font-bold uppercase tracking-wider text-slate-500">
                  Suggested Community Gifts
                </p>
                <div className="mt-2.5 grid grid-cols-4 gap-2">
                  {fundraising.communityLane.suggestedAmounts.map((amt) => (
                    <a
                      key={amt}
                      href={fundraising.communityLane.donateUrl}
                      target="_blank"
                      rel="noreferrer"
                      title={fundraising.communityLane.donatePlaceholderNote}
                      className="flex items-center justify-center rounded-xl border border-emmf-purple/20 bg-emmf-lavender/60 py-2.5 font-display text-sm font-black text-emmf-indigo transition hover:border-emmf-magenta hover:bg-emmf-magenta hover:text-white"
                    >
                      {amt}
                    </a>
                  ))}
                </div>
              </div>

              <ul className="mt-6 space-y-2.5 text-sm text-slate-600">
                <li className="flex items-start gap-2.5">
                  <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-emmf-magenta" />
                  <span>Helps keep East Main Music Fest 100% free &amp; open to all ages</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-emmf-magenta" />
                  <span>Boosts our 2027 community reward pot for local Mason performers</span>
                </li>
                <li className="flex items-start gap-2.5">
                  <CheckIcon className="mt-0.5 h-4 w-4 shrink-0 text-emmf-magenta" />
                  <span>Supports event-day signage, QR voting cards, and punch card prizes</span>
                </li>
              </ul>
            </div>

            <div className="mt-8 space-y-3 border-t border-slate-100 pt-6">
              <a
                href={fundraising.communityLane.donateUrl}
                target="_blank"
                rel="noreferrer"
                title={fundraising.communityLane.donatePlaceholderNote}
                className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emmf-cta px-6 py-3.5 font-display text-xs font-black uppercase tracking-wider text-white shadow-glow transition hover:-translate-y-0.5 hover:brightness-110 sm:text-sm"
              >
                <HeartIcon className="h-4 w-4" />
                Donate Now
                <ExternalLinkIcon className="h-4 w-4" />
              </a>

              {fundraising.communityLane.isPlaceholderDonateUrl && (
                <p className="rounded-xl bg-amber-50 px-3 py-2 text-center text-[11px] font-medium text-amber-900">
                  {fundraising.communityLane.donatePlaceholderNote}
                </p>
              )}

              <a
                href={fundraising.communityLane.madeCdcSupportUrl}
                target="_blank"
                rel="noreferrer"
                className="inline-flex w-full items-center justify-center gap-2 rounded-full border-2 border-emmf-indigo/25 bg-emmf-offwhite px-5 py-3 text-xs font-bold text-emmf-indigo transition hover:border-emmf-indigo hover:bg-emmf-indigo hover:text-white"
              >
                {fundraising.communityLane.madeCdcSupportLabel}
                <ExternalLinkIcon className="h-3.5 w-3.5" />
              </a>
            </div>
          </article>

          {/* LANE 2: LOCAL BUSINESS SPONSORSHIPS & MUSICIAN PRIZE POT */}
          <article className="flex flex-col justify-between rounded-3xl border border-emmf-purple/20 bg-emmf-plum p-6 text-white shadow-2xl sm:p-8 lg:col-span-7">
            <div>
              <div className="flex items-center gap-3">
                <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-emmf-indigo text-white">
                  <StoreIcon className="h-6 w-6" />
                </span>
                <div>
                  <p className="font-display text-[11px] font-extrabold uppercase tracking-widest text-emmf-coral">
                    {fundraising.sponsorLane.subtitle}
                  </p>
                  <h2 className="font-display text-2xl font-black text-white">
                    {fundraising.sponsorLane.title}
                  </h2>
                </div>
              </div>

              <p className="mt-4 text-sm leading-relaxed text-white/85 sm:text-base">
                {fundraising.sponsorLane.description}
              </p>

              {/* 3 Editable Example Tiers */}
              <div className="mt-6 space-y-4">
                {fundraising.sponsorLane.tiers.map((tier) => (
                  <div
                    key={tier.name}
                    className={`rounded-2xl border p-4 sm:p-5 ${
                      tier.highlight
                        ? 'border-emmf-coral bg-gradient-to-br from-emmf-purple/60 to-emmf-magenta/35 shadow-glow'
                        : 'border-white/15 bg-white/5'
                    }`}
                  >
                    <div className="flex flex-wrap items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <h3 className="font-display text-base font-black text-white sm:text-lg">
                          {tier.name}
                        </h3>
                        {tier.highlight && (
                          <span className="rounded-full bg-emmf-coral px-2.5 py-0.5 text-[10px] font-black uppercase tracking-wider text-white">
                            Popular
                          </span>
                        )}
                      </div>
                      <span className="font-display text-lg font-black text-emmf-coral">
                        {tier.suggestedAmount}
                      </span>
                    </div>

                    <ul className="mt-3 grid gap-1.5 text-xs text-white/85 sm:grid-cols-2">
                      {tier.benefits.map((benefit) => (
                        <li key={benefit} className="flex items-start gap-2">
                          <CheckIcon className="mt-0.5 h-3.5 w-3.5 shrink-0 text-emmf-coral" />
                          <span>{benefit}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                ))}
              </div>
            </div>

            <div className="mt-8 flex flex-col items-stretch justify-between gap-4 border-t border-white/15 pt-6 sm:flex-row sm:items-center">
              <div className="space-y-1">
                <p className="text-xs text-white/75">
                  Custom packages, in-kind raffle prizes &amp; East Main porch host partnerships are
                  always welcome.
                </p>
                <a
                  href={sponsorMailto}
                  className="inline-flex items-center gap-1.5 text-xs font-semibold text-white/75 underline decoration-white/30 underline-offset-4 transition hover:text-white"
                >
                  Or email {event.contactEmail} directly
                </a>
              </div>
              <button
                type="button"
                onClick={() => setSponsorModalOpen(true)}
                className="inline-flex shrink-0 items-center justify-center gap-2 rounded-full bg-emmf-coral px-6 py-3.5 font-display text-xs font-black uppercase tracking-wider text-white shadow-glow-coral transition hover:-translate-y-0.5 hover:brightness-110 sm:text-sm"
              >
                <MailIcon className="h-4 w-4" />
                Inquire About Sponsoring
              </button>
            </div>
          </article>
        </div>
      </section>

      {/* =====================================================================
          GOVERNANCE NOTE AT BOTTOM
         ===================================================================== */}
      <section className="mx-auto mt-10 max-w-6xl px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col items-start justify-between gap-5 rounded-3xl border border-emmf-indigo/15 bg-emmf-plum p-6 text-white sm:flex-row sm:items-center sm:px-8">
          <div className="max-w-3xl">
            <p className="font-display text-xs font-extrabold uppercase tracking-widest text-emmf-coral">
              Partnership &amp; Financial Governance
            </p>
            <p className="mt-1.5 text-sm leading-relaxed text-white/90">
              {fundraising.governanceNote}
            </p>
          </div>
          <div className="shrink-0">
            <MadeCdcBadge />
          </div>
        </div>
      </section>
      <SponsorInquiryModal
        isOpen={sponsorModalOpen}
        onClose={() => setSponsorModalOpen(false)}
      />
    </div>
  );
}
