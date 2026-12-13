import React from 'react';
import { Link } from 'react-router-dom';
import { festivalConfig } from '../data/festivalConfig';
import { CityOfMasonBadge, MadeCdcBadge, SoundwaveGraphic } from './BrandArtwork';
import { ExternalLinkIcon, MailIcon, MapPinIcon, MusicNoteIcon, SocialIcon } from './Icons';

export function Footer() {
  const enabledSocials = festivalConfig.socialLinks.filter((s) => s.enabled);
  const primarySocials = enabledSocials.filter((s) => s.primary);
  const secondarySocials = enabledSocials.filter((s) => !s.primary);

  return (
    <footer className="bg-emmf-plum text-white">
      {/* Shared Social Media Hub: "Follow & Share the Vibe" */}
      <section
        aria-labelledby="social-hub-heading"
        className="relative overflow-hidden border-t border-white/10 bg-emmf-hero"
      >
        <div className="bg-dot-pattern-light absolute inset-0 opacity-60" aria-hidden="true" />
        <div className="relative mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
          <div className="flex flex-col items-start justify-between gap-6 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <span className="inline-flex items-center gap-2 rounded-full bg-white/15 px-3 py-1 text-xs font-bold uppercase tracking-widest text-white">
                #EastMainMusicFest • #MakeTheMile
              </span>
              <h2
                id="social-hub-heading"
                className="mt-3 font-display text-2xl font-black uppercase tracking-tight text-white sm:text-3xl"
              >
                Follow &amp; Share the Vibe
              </h2>
              <p className="mt-2 text-sm text-white/90 sm:text-base">
                Lineup announcements, local artist spotlights, and festival-day weather or schedule
                updates launch first on Instagram and Facebook.
              </p>
            </div>

            <div className="hidden w-56 lg:block">
              <SoundwaveGraphic className="h-12 w-full text-white/30" />
            </div>
          </div>

          {/* Primary Channels (Instagram & Facebook highlighted) */}
          {primarySocials.length > 0 && (
            <div className="mt-7 grid gap-4 sm:grid-cols-2">
              {primarySocials.map((social) => (
                <a
                  key={social.id}
                  href={social.url}
                  target="_blank"
                  rel="noreferrer"
                  className="group flex items-center justify-between gap-4 rounded-2xl border border-white/25 bg-emmf-plum/55 p-4 backdrop-blur-md transition hover:-translate-y-0.5 hover:border-white/50 hover:bg-emmf-plum/70"
                >
                  <div className="flex items-center gap-4">
                    <span className="flex h-12 w-12 shrink-0 items-center justify-center rounded-xl bg-white text-emmf-magenta shadow-md transition-transform group-hover:scale-105">
                      <SocialIcon id={social.id} className="h-6 w-6" />
                    </span>
                    <div>
                      <div className="flex flex-wrap items-center gap-2">
                        <span className="font-display text-base font-extrabold text-white">
                          {social.name}
                        </span>
                        <span className="rounded-full bg-emmf-coral px-2.5 py-0.5 text-[10px] font-bold uppercase tracking-wider text-white">
                          Main Channel
                        </span>
                        {social.comingSoon && (
                          <span className="rounded-full bg-white/15 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-white/90">
                            Coming Soon
                          </span>
                        )}
                      </div>
                      <p className="mt-0.5 text-sm font-semibold text-white/90">{social.handle}</p>
                      <p className="text-xs text-white/75">{social.note}</p>
                    </div>
                  </div>
                  <ExternalLinkIcon className="h-4 w-4 shrink-0 text-white/60 transition group-hover:text-white" />
                </a>
              ))}
            </div>
          )}

          {/* Secondary / Expandable Channels */}
          {secondarySocials.length > 0 && (
            <div className="mt-4 flex flex-wrap gap-2.5">
              {secondarySocials.map((social) => (
                <a
                  key={social.id}
                  href={social.url}
                  target="_blank"
                  rel="noreferrer"
                  title={`${social.name}: ${social.note}`}
                  className="inline-flex items-center gap-2.5 rounded-full border border-white/20 bg-white/10 px-4 py-2 text-xs font-semibold text-white backdrop-blur-sm transition hover:border-white/45 hover:bg-white/20 sm:text-sm"
                >
                  <SocialIcon id={social.id} className="h-4 w-4" />
                  <span>{social.name}</span>
                  {social.id === 'spotify' && (
                    <span className="hidden text-xs text-white/80 sm:inline">
                      ({social.handle})
                    </span>
                  )}
                  {social.comingSoon && (
                    <span className="rounded-full bg-emmf-plum/60 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wide text-white/85">
                      Soon
                    </span>
                  )}
                </a>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* Main Footer Content */}
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-12">
          {/* Brand & Event Info */}
          <div className="lg:col-span-5">
            <div className="flex items-center gap-3">
              <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-emmf-hero text-white">
                <MusicNoteIcon className="h-5 w-5" />
              </span>
              <div>
                <p className="font-display text-base font-black uppercase tracking-wider text-white">
                  {festivalConfig.event.name}
                </p>
                <p className="text-xs font-semibold text-emmf-coral">
                  {festivalConfig.event.dateDisplay} • {festivalConfig.event.timeDisplay}
                </p>
              </div>
            </div>
            <p className="mt-4 max-w-md text-sm leading-relaxed text-white/75">
              {festivalConfig.event.about}
            </p>
            <div className="mt-4 space-y-2 text-sm text-white/80">
              <p className="flex items-start gap-2">
                <MapPinIcon className="mt-0.5 h-4 w-4 shrink-0 text-emmf-coral" />
                <span>
                  {festivalConfig.event.locationFull} ({festivalConfig.event.mileDescription})
                </span>
              </p>
              <p className="flex items-center gap-2">
                <MailIcon className="h-4 w-4 shrink-0 text-emmf-coral" />
                <a
                  href={`mailto:${festivalConfig.event.contactEmail}`}
                  className="font-semibold text-white underline decoration-emmf-pink/70 underline-offset-4 transition hover:text-emmf-coral"
                >
                  {festivalConfig.event.contactEmail}
                </a>
              </p>
            </div>
          </div>

          {/* Quick Links */}
          <div className="lg:col-span-3">
            <h3 className="font-display text-xs font-extrabold uppercase tracking-[0.16em] text-emmf-coral">
              Explore EMMF
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm">
              <li>
                <Link to="/" className="text-white/80 transition hover:text-white">
                  Festival Home
                </Link>
              </li>
              <li>
                <Link to="/apply" className="text-white/80 transition hover:text-white">
                  2027 Musician Application
                </Link>
              </li>
              <li>
                <Link to="/support" className="text-white/80 transition hover:text-white">
                  Support, Donate &amp; Sponsor
                </Link>
              </li>
              <li>
                <a
                  href={`mailto:${festivalConfig.event.contactEmail}?subject=East%20Main%20Music%20Fest%202027%20Inquiry`}
                  className="text-white/80 transition hover:text-white"
                >
                  Contact Organizing Committee
                </a>
              </li>
            </ul>
          </div>

          {/* Community Partners */}
          <div className="lg:col-span-4">
            <h3 className="font-display text-xs font-extrabold uppercase tracking-[0.16em] text-emmf-coral">
              Community Partners
            </h3>
            <div className="mt-4 flex flex-wrap gap-2.5">
              <MadeCdcBadge compact />
              <CityOfMasonBadge compact />
            </div>
            <ul className="mt-4 space-y-2 text-sm">
              {festivalConfig.partners.map((partner) => (
                <li key={partner.id}>
                  <a
                    href={partner.url}
                    target="_blank"
                    rel="noreferrer"
                    className="inline-flex items-center gap-1.5 text-white/80 transition hover:text-white"
                  >
                    <span className="font-medium">{partner.name}</span>
                    <span className="text-xs text-white/50">({partner.role})</span>
                    <ExternalLinkIcon className="h-3.5 w-3.5 text-white/50" />
                  </a>
                </li>
              ))}
            </ul>
          </div>
        </div>

        {/* Bottom Copyright & Tagline Strip */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-white/10 pt-6 text-xs text-white/60 sm:flex-row">
          <p>
            © {festivalConfig.event.year} {festivalConfig.event.name} • Downtown Mason, Ohio •{' '}
            <span className="font-semibold text-white/80">{festivalConfig.event.tagline}</span>
          </p>
          <p className="text-center sm:text-right">
            Volunteer-led community hub prepared in partnership with MADE CDC &amp; City of Mason.
          </p>
        </div>
      </div>
    </footer>
  );
}
