import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { festivalConfig } from '../data/festivalConfig';
import {
  downloadSubmissionJson,
  submitMusicianApplication,
} from '../services/formService';
import { PosterBackgroundAccents } from '../components/BrandArtwork';
import { TurnstileWidget, isTurnstileEnabled } from '../components/TurnstileWidget';
import {
  ArrowLeftIcon,
  ArrowRightIcon,
  CheckIcon,
  DownloadIcon,
  MegaphoneIcon,
  MusicNoteIcon,
  UploadIcon,
} from '../components/Icons';

const STEPS = [
  { number: 1, title: 'Performer Info', short: 'Contact & Socials' },
  { number: 2, title: 'Performance Details', short: 'Act, Media & Gear' },
  { number: 3, title: 'Agreement', short: 'Terms & Review' },
  { number: 4, title: 'Confirmation', short: 'Complete' },
];

const INITIAL_FORM = {
  // Step 1: Performer & Contact Info
  email: '',
  fullName: '',
  organizationName: '',
  ageGroup: '', // '18+' | 'under18'
  parentGuardianName: '',
  mobileNumber: '',
  instagramHandle: '',
  facebookUrl: '',
  tiktokOrWebsite: '',
  mediaSampleUrl: '',
  optInPromoKit: true,

  // Step 2: Performance Details
  actDescription: '',
  promoImageName: '',
  promoImagePreview: '',
  venmoQrName: '',
  venmoQrPreview: '',
  tipSignageReady: false,
  tipSignageNotes: '',
  setupTeardownEstimate: '',
  equipmentList: '',
  availableFullWindow: '', // 'yes' | 'no'
  timeRestrictions: '',

  // Step 3: Agreements
  agreements: {
    setupTeardown: false,
    communityTips: false,
    holdHarmless: false,
    familyFriendly: false,
    indemnify: false,
  },

  // Anti-spam honeypot
  _hp: '',
};

export function ApplyPage() {
  const [step, setStep] = useState(1);
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submissionResult, setSubmissionResult] = useState(null);
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const updateAgreement = (id, checked) => {
    setForm((prev) => ({
      ...prev,
      agreements: { ...prev.agreements, [id]: checked },
    }));
    if (errors[id]) {
      setErrors((prev) => ({ ...prev, [id]: undefined }));
    }
  };

  const handleImageUpload = (event, nameField, previewField) => {
    const file = event.target.files?.[0];
    if (!file) return;

    if (!['image/jpeg', 'image/png', 'image/jpg', 'image/webp'].includes(file.type)) {
      setErrors((prev) => ({
        ...prev,
        [previewField]: 'Please select a JPG or PNG image file.',
      }));
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setErrors((prev) => ({
        ...prev,
        [previewField]: 'Image must be 5 MB or smaller.',
      }));
      return;
    }

    const reader = new FileReader();
    reader.onload = () => {
      setForm((prev) => ({
        ...prev,
        [nameField]: file.name,
        [previewField]: typeof reader.result === 'string' ? reader.result : '',
      }));
      setErrors((prev) => ({ ...prev, [previewField]: undefined }));
    };
    reader.readAsDataURL(file);
  };

  const clearImage = (nameField, previewField) => {
    setForm((prev) => ({ ...prev, [nameField]: '', [previewField]: '' }));
  };

  const validateStep1 = () => {
    const next = {};
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!form.fullName.trim()) {
      next.fullName = 'Please enter your full name.';
    }
    if (!form.ageGroup) {
      next.ageGroup = 'Please select your age group.';
    }
    if (form.ageGroup === 'under18' && !form.parentGuardianName.trim()) {
      next.parentGuardianName =
        'Parent/Guardian name is required for performers under 18.';
    }
    if (!form.mobileNumber.trim()) {
      next.mobileNumber = 'Please enter a mobile phone number.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const validateStep2 = () => {
    const next = {};
    if (!form.actDescription.trim()) {
      next.actDescription = 'Please share a short description of your act and music genre.';
    }
    if (!form.setupTeardownEstimate.trim()) {
      next.setupTeardownEstimate = 'Please provide an estimated setup & tear-down time.';
    }
    if (!form.equipmentList.trim()) {
      next.equipmentList = 'Please list the instruments and PA/sound gear you plan to bring.';
    }
    if (!form.availableFullWindow) {
      next.availableFullWindow = 'Please let us know if you are available anytime from 3:00–7:00 PM.';
    }
    if (form.availableFullWindow === 'no' && !form.timeRestrictions.trim()) {
      next.timeRestrictions = 'Please specify your time restrictions between 3:00 PM and 7:00 PM.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const validateStep3 = () => {
    const next = {};
    festivalConfig.musicianAgreements.forEach((clause) => {
      if (!form.agreements[clause.id]) {
        next[clause.id] = 'You must agree to this term to submit your application.';
      }
    });
    if (isTurnstileEnabled() && !turnstileToken) {
      next.turnstile = 'Please wait for the security check to complete before submitting.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleNext = () => {
    if (step === 1 && !validateStep1()) return;
    if (step === 2 && !validateStep2()) return;
    setStep((prev) => prev + 1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBack = () => {
    setErrors({});
    setStep((prev) => Math.max(1, prev - 1));
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validateStep3()) return;

    setSubmitting(true);
    try {
      const payload = {
        ...form,
        email: form.email.trim(),
        fullName: form.fullName.trim(),
        organizationName: form.organizationName.trim(),
        parentGuardianName: form.ageGroup === 'under18' ? form.parentGuardianName.trim() : '',
        mobileNumber: form.mobileNumber.trim(),
        instagramHandle: form.instagramHandle.trim(),
        facebookUrl: form.facebookUrl.trim(),
        tiktokOrWebsite: form.tiktokOrWebsite.trim(),
        mediaSampleUrl: form.mediaSampleUrl.trim(),
        actDescription: form.actDescription.trim(),
        tipSignageNotes: form.tipSignageNotes.trim(),
        setupTeardownEstimate: form.setupTeardownEstimate.trim(),
        equipmentList: form.equipmentList.trim(),
        timeRestrictions:
          form.availableFullWindow === 'no' ? form.timeRestrictions.trim() : '',
        turnstileToken,
      };

      const result = await submitMusicianApplication(payload);
      setSubmissionResult(result);
      setTurnstileToken('');
      setStep(4);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch (err) {
      setTurnstileToken('');
      setTurnstileResetKey((k) => k + 1);
      setErrors({ submit: err.message || 'Could not submit application. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleReset = () => {
    setForm(INITIAL_FORM);
    setErrors({});
    setSubmissionResult(null);
    setTurnstileToken('');
    setTurnstileResetKey((k) => k + 1);
    setStep(1);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const submittedRecord = submissionResult?.record || null;
  const isLiveDelivered = Boolean(submissionResult?.remoteDelivered);

  const progressPercent = ((step - 1) / (STEPS.length - 1)) * 100;

  return (
    <div className="bg-emmf-offwhite pb-16">
      {/* Compact Theme Header Banner */}
      <section className="relative overflow-hidden bg-emmf-hero text-white">
        <div className="bg-dot-pattern-light absolute inset-0 opacity-65" aria-hidden="true" />
        <PosterBackgroundAccents />

        <div className="relative mx-auto max-w-4xl px-4 pb-12 pt-8 sm:px-6 lg:px-8">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full border border-white/25 bg-white/10 px-4 py-1.5 text-xs font-bold uppercase tracking-wider text-white backdrop-blur-sm transition hover:bg-white/20"
          >
            <ArrowLeftIcon className="h-3.5 w-3.5" />
            Back to Home
          </Link>

          <div className="mt-5 flex flex-wrap items-center gap-3">
            <span className="inline-flex h-11 w-11 items-center justify-center rounded-2xl bg-white/15 text-white">
              <MusicNoteIcon className="h-6 w-6" />
            </span>
            <div>
              <p className="font-display text-xs font-extrabold uppercase tracking-[0.18em] text-emmf-coral">
                {festivalConfig.event.dateDisplay} • {festivalConfig.event.timeDisplay}
              </p>
              <h1 className="font-display text-2xl font-black uppercase tracking-tight text-white sm:text-4xl">
                2027 Musician Application
              </h1>
            </div>
          </div>

          <p className="mt-3 max-w-2xl text-sm text-white/90 sm:text-base">
            Apply to play a 45-minute set along East Main Street in Downtown Mason. Acts play for
            tips and are eligible for our 2027 business-funded Musician Cash Prize Pot.
          </p>

          {/* 4-Step Progress Bar */}
          <div className="mt-8">
            <div className="relative h-2 overflow-hidden rounded-full bg-white/20">
              <div
                className="h-full rounded-full bg-emmf-coral transition-all duration-300"
                style={{ width: `${Math.max(8, progressPercent)}%` }}
              />
            </div>

            <ol className="mt-4 grid grid-cols-4 gap-2">
              {STEPS.map((s) => {
                const isActive = step === s.number;
                const isCompleted = step > s.number;
                return (
                  <li key={s.number} className="flex flex-col items-start sm:flex-row sm:items-center sm:gap-2.5">
                    <span
                      className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full font-display text-xs font-black ${
                        isCompleted
                          ? 'bg-emerald-400 text-emmf-plum'
                          : isActive
                            ? 'bg-emmf-coral text-white ring-2 ring-white'
                            : 'bg-white/15 text-white/70'
                      }`}
                    >
                      {isCompleted ? <CheckIcon className="h-4 w-4" /> : s.number}
                    </span>
                    <span className="mt-1 leading-tight sm:mt-0">
                      <span
                        className={`block font-display text-[11px] font-extrabold uppercase tracking-wide sm:text-xs ${
                          isActive || isCompleted ? 'text-white' : 'text-white/65'
                        }`}
                      >
                        {s.title}
                      </span>
                      <span className="hidden text-[11px] text-white/70 sm:block">{s.short}</span>
                    </span>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>
      </section>

      {/* Main Form Card */}
      <div className="mx-auto -mt-6 max-w-4xl px-4 sm:px-6 lg:px-8">
        <div className="relative z-10 rounded-3xl border border-slate-200/80 bg-white p-6 shadow-card sm:p-10">
          {/* =================================================================
              STEP 1: PERFORMER & CONTACT INFO
             ================================================================= */}
          {step === 1 && (
            <div className="space-y-6">
              <div>
                <p className="font-display text-xs font-extrabold uppercase tracking-widest text-emmf-magenta">
                  Step 1 of 4
                </p>
                <h2 className="mt-1 font-display text-2xl font-black text-emmf-plum">
                  Performer &amp; Contact Information
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Tell us who you are and how our organizing committee can reach you with set times
                  and promo materials.
                </p>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="email" className="block text-xs font-bold uppercase tracking-wide text-slate-700">
                    Email Address <span className="text-emmf-pink">*</span>
                  </label>
                  <input
                    id="email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    placeholder="performer@example.com"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-emmf-plum placeholder:text-slate-400 focus:border-emmf-magenta"
                  />
                  {errors.email && <p className="mt-1 text-xs font-medium text-red-600">{errors.email}</p>}
                </div>

                <div>
                  <label htmlFor="fullName" className="block text-xs font-bold uppercase tracking-wide text-slate-700">
                    Full Name <span className="text-emmf-pink">*</span>
                  </label>
                  <input
                    id="fullName"
                    type="text"
                    required
                    value={form.fullName}
                    onChange={(e) => updateField('fullName', e.target.value)}
                    placeholder="Primary contact full name"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-emmf-plum placeholder:text-slate-400 focus:border-emmf-magenta"
                  />
                  {errors.fullName && <p className="mt-1 text-xs font-medium text-red-600">{errors.fullName}</p>}
                </div>
              </div>

              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label htmlFor="organizationName" className="block text-xs font-bold uppercase tracking-wide text-slate-700">
                    Band, Theater Company, or Organization Name{' '}
                    <span className="font-normal normal-case text-slate-400">(optional)</span>
                  </label>
                  <input
                    id="organizationName"
                    type="text"
                    value={form.organizationName}
                    onChange={(e) => updateField('organizationName', e.target.value)}
                    placeholder="e.g., The Mason Porch Acoustic Trio"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-emmf-plum placeholder:text-slate-400 focus:border-emmf-magenta"
                  />
                </div>

                <div>
                  <label htmlFor="mobileNumber" className="block text-xs font-bold uppercase tracking-wide text-slate-700">
                    Mobile Number <span className="text-emmf-pink">*</span>
                  </label>
                  <input
                    id="mobileNumber"
                    type="tel"
                    required
                    value={form.mobileNumber}
                    onChange={(e) => updateField('mobileNumber', e.target.value)}
                    placeholder="(513) 555-0142"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-emmf-plum placeholder:text-slate-400 focus:border-emmf-magenta"
                  />
                  {errors.mobileNumber && (
                    <p className="mt-1 text-xs font-medium text-red-600">{errors.mobileNumber}</p>
                  )}
                </div>
              </div>

              {/* Age Radio Group */}
              <fieldset className="rounded-2xl border border-slate-200 bg-emmf-offwhite p-4 sm:p-5">
                <legend className="px-1 text-xs font-bold uppercase tracking-wide text-slate-700">
                  Performer Age <span className="text-emmf-pink">*</span>
                </legend>
                <div className="mt-2 grid gap-3 sm:grid-cols-2">
                  <label
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 transition ${
                      form.ageGroup === '18+'
                        ? 'border-emmf-magenta bg-white ring-2 ring-emmf-magenta/20'
                        : 'border-slate-200 bg-white/70 hover:border-slate-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="ageGroup"
                      value="18+"
                      checked={form.ageGroup === '18+'}
                      onChange={(e) => updateField('ageGroup', e.target.value)}
                      className="h-4 w-4 accent-emmf-magenta"
                    />
                    <span className="text-sm font-semibold text-emmf-plum">18 or older</span>
                  </label>

                  <label
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 transition ${
                      form.ageGroup === 'under18'
                        ? 'border-emmf-magenta bg-white ring-2 ring-emmf-magenta/20'
                        : 'border-slate-200 bg-white/70 hover:border-slate-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="ageGroup"
                      value="under18"
                      checked={form.ageGroup === 'under18'}
                      onChange={(e) => updateField('ageGroup', e.target.value)}
                      className="h-4 w-4 accent-emmf-magenta"
                    />
                    <span className="text-sm font-semibold text-emmf-plum">Under 18</span>
                  </label>
                </div>

                <p className="mt-2.5 text-xs text-slate-600">
                  Youth performers are enthusiastically welcome! Performers under 18 must be
                  accompanied on-site by a parent or legal guardian.
                </p>
                {errors.ageGroup && (
                  <p className="mt-1.5 text-xs font-medium text-red-600">{errors.ageGroup}</p>
                )}

                {form.ageGroup === 'under18' && (
                  <div className="mt-4">
                    <label
                      htmlFor="parentGuardianName"
                      className="block text-xs font-bold uppercase tracking-wide text-slate-700"
                    >
                      Parent / Guardian Full Name <span className="text-emmf-pink">*</span>
                    </label>
                    <input
                      id="parentGuardianName"
                      type="text"
                      required
                      value={form.parentGuardianName}
                      onChange={(e) => updateField('parentGuardianName', e.target.value)}
                      placeholder="Name of accompanying parent or guardian"
                      className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-emmf-plum placeholder:text-slate-400 focus:border-emmf-magenta"
                    />
                    {errors.parentGuardianName && (
                      <p className="mt-1 text-xs font-medium text-red-600">
                        {errors.parentGuardianName}
                      </p>
                    )}
                  </div>
                )}
              </fieldset>

              {/* Social Media & Music Links (New for 2027 Promo & Vetting) */}
              <div className="rounded-2xl border border-emmf-purple/20 bg-emmf-lavender/45 p-5">
                <div className="flex flex-wrap items-center justify-between gap-2">
                  <div>
                    <h3 className="font-display text-base font-extrabold text-emmf-plum">
                      Social Media &amp; Music Links
                    </h3>
                    <p className="text-xs text-slate-600">
                      New for 2027 — helps our committee review acts and tag you in festival promo!
                    </p>
                  </div>
                  <span className="inline-flex items-center gap-1 rounded-full bg-emmf-indigo px-3 py-1 text-[10px] font-bold uppercase tracking-wider text-white">
                    <MegaphoneIcon className="h-3 w-3" />
                    Promo &amp; Vetting
                  </span>
                </div>

                <div className="mt-4 grid gap-4 sm:grid-cols-2">
                  <div>
                    <label htmlFor="instagramHandle" className="block text-xs font-bold uppercase tracking-wide text-slate-700">
                      Instagram Handle <span className="font-normal normal-case text-slate-400">(optional)</span>
                    </label>
                    <input
                      id="instagramHandle"
                      type="text"
                      value={form.instagramHandle}
                      onChange={(e) => updateField('instagramHandle', e.target.value)}
                      placeholder="@yourbandname"
                      className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-emmf-plum placeholder:text-slate-400 focus:border-emmf-magenta"
                    />
                  </div>

                  <div>
                    <label htmlFor="facebookUrl" className="block text-xs font-bold uppercase tracking-wide text-slate-700">
                      Facebook Page URL <span className="font-normal normal-case text-slate-400">(optional)</span>
                    </label>
                    <input
                      id="facebookUrl"
                      type="url"
                      value={form.facebookUrl}
                      onChange={(e) => updateField('facebookUrl', e.target.value)}
                      placeholder="https://facebook.com/yourpage"
                      className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-emmf-plum placeholder:text-slate-400 focus:border-emmf-magenta"
                    />
                  </div>

                  <div>
                    <label htmlFor="tiktokOrWebsite" className="block text-xs font-bold uppercase tracking-wide text-slate-700">
                      TikTok or Website <span className="font-normal normal-case text-slate-400">(optional)</span>
                    </label>
                    <input
                      id="tiktokOrWebsite"
                      type="text"
                      value={form.tiktokOrWebsite}
                      onChange={(e) => updateField('tiktokOrWebsite', e.target.value)}
                      placeholder="@tiktokhandle or https://yourband.com"
                      className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-emmf-plum placeholder:text-slate-400 focus:border-emmf-magenta"
                    />
                  </div>

                  <div>
                    <label htmlFor="mediaSampleUrl" className="block text-xs font-bold uppercase tracking-wide text-slate-700">
                      Audio / Video Sample Link{' '}
                      <span className="font-normal normal-case text-slate-400">(optional)</span>
                    </label>
                    <input
                      id="mediaSampleUrl"
                      type="url"
                      value={form.mediaSampleUrl}
                      onChange={(e) => updateField('mediaSampleUrl', e.target.value)}
                      placeholder="YouTube, Spotify, SoundCloud, or IG Reel"
                      className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-emmf-plum placeholder:text-slate-400 focus:border-emmf-magenta"
                    />
                  </div>
                </div>

                <label className="mt-4 flex cursor-pointer items-start gap-3 rounded-xl border border-emmf-purple/15 bg-white p-3.5">
                  <input
                    type="checkbox"
                    checked={form.optInPromoKit}
                    onChange={(e) => updateField('optInPromoKit', e.target.checked)}
                    className="mt-0.5 h-4 w-4 shrink-0 accent-emmf-magenta"
                  />
                  <span className="text-sm font-medium text-emmf-plum">
                    Send me ready-to-post promo graphics &amp; captions if selected so I can share
                    with my followers
                  </span>
                </label>
              </div>

              <div className="flex justify-end pt-2">
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center gap-2 rounded-full bg-emmf-cta px-7 py-3.5 font-display text-xs font-black uppercase tracking-wider text-white shadow-glow transition hover:brightness-110"
                >
                  Continue to Performance Details
                  <ArrowRightIcon className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* =================================================================
              STEP 2: PERFORMANCE DETAILS
             ================================================================= */}
          {step === 2 && (
            <div className="space-y-6">
              <div>
                <p className="font-display text-xs font-extrabold uppercase tracking-widest text-emmf-magenta">
                  Step 2 of 4
                </p>
                <h2 className="mt-1 font-display text-2xl font-black text-emmf-plum">
                  Performance Details &amp; Logistics
                </h2>
              </div>

              {/* Required Callout Notice */}
              <div
                role="note"
                className="rounded-2xl border-l-4 border-emmf-coral bg-amber-50/90 p-4 text-sm text-slate-800"
              >
                <p className="font-display text-xs font-extrabold uppercase tracking-wider text-emmf-coral">
                  Important Scheduling &amp; Volume Note
                </p>
                <p className="mt-1 leading-relaxed">
                  Specific time slots and venue locations are <strong>not guaranteed</strong> and
                  are assigned to create the best mix along East Main Street. Sound volume may be
                  adjusted at the EMMF Team&apos;s discretion to respect neighboring performers and
                  businesses.
                </p>
              </div>

              {/* Act Description */}
              <div>
                <label htmlFor="actDescription" className="block text-xs font-bold uppercase tracking-wide text-slate-700">
                  Short Description of Act &amp; Music Genre <span className="text-emmf-pink">*</span>
                </label>
                <textarea
                  id="actDescription"
                  rows={4}
                  required
                  value={form.actDescription}
                  onChange={(e) => updateField('actDescription', e.target.value)}
                  placeholder="Tell us about your sound, genre (acoustic folk, classic rock, jazz trio, indie pop, etc.), and number of performers..."
                  className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-emmf-plum placeholder:text-slate-400 focus:border-emmf-magenta"
                />
                {errors.actDescription && (
                  <p className="mt-1 text-xs font-medium text-red-600">{errors.actDescription}</p>
                )}
              </div>

              {/* Image Uploads: Promo Image + Venmo QR Code */}
              <div className="grid gap-5 md:grid-cols-2">
                {/* Promo Image Upload */}
                <div className="rounded-2xl border border-slate-200 bg-emmf-offwhite p-4">
                  <label htmlFor="promoImage" className="block text-xs font-bold uppercase tracking-wide text-slate-700">
                    Promo Image <span className="font-normal normal-case text-slate-400">(optional JPG/PNG)</span>
                  </label>
                  <p className="mt-1 text-xs text-slate-500">
                    Used for lineup previews and your personalized 2027 promo graphic.
                  </p>

                  {form.promoImagePreview ? (
                    <div className="mt-3 space-y-2">
                      <img
                        src={form.promoImagePreview}
                        alt="Promo upload preview"
                        className="h-40 w-full rounded-xl border border-slate-200 object-cover"
                      />
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="truncate font-medium text-slate-700">
                          {form.promoImageName}
                        </span>
                        <button
                          type="button"
                          onClick={() => clearImage('promoImageName', 'promoImagePreview')}
                          className="font-bold text-red-600 hover:underline"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ) : (
                    <label
                      htmlFor="promoImage"
                      className="mt-3 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-white px-4 py-6 text-center transition hover:border-emmf-magenta"
                    >
                      <UploadIcon className="h-6 w-6 text-emmf-indigo" />
                      <span className="mt-2 text-xs font-bold text-emmf-plum">
                        Click to upload promo photo
                      </span>
                      <span className="mt-0.5 text-[11px] text-slate-500">JPG or PNG up to 5 MB</span>
                      <input
                        id="promoImage"
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={(e) =>
                          handleImageUpload(e, 'promoImageName', 'promoImagePreview')
                        }
                        className="sr-only"
                      />
                    </label>
                  )}
                  {errors.promoImagePreview && (
                    <p className="mt-1.5 text-xs font-medium text-red-600">
                      {errors.promoImagePreview}
                    </p>
                  )}
                </div>

                {/* Venmo QR Code Upload */}
                <div className="rounded-2xl border border-slate-200 bg-emmf-offwhite p-4">
                  <label htmlFor="venmoQr" className="block text-xs font-bold uppercase tracking-wide text-slate-700">
                    Venmo QR Code <span className="font-normal normal-case text-slate-400">(optional JPG/PNG)</span>
                  </label>
                  <p className="mt-1 text-xs text-slate-500">
                    Helps attendees tip digitally right from the sidewalk or online lineup.
                  </p>

                  {form.venmoQrPreview ? (
                    <div className="mt-3 space-y-2">
                      <img
                        src={form.venmoQrPreview}
                        alt="Venmo QR code preview"
                        className="h-40 w-full rounded-xl border border-slate-200 bg-white object-contain p-2"
                      />
                      <div className="flex items-center justify-between gap-2 text-xs">
                        <span className="truncate font-medium text-slate-700">
                          {form.venmoQrName}
                        </span>
                        <button
                          type="button"
                          onClick={() => clearImage('venmoQrName', 'venmoQrPreview')}
                          className="font-bold text-red-600 hover:underline"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  ) : (
                    <label
                      htmlFor="venmoQr"
                      className="mt-3 flex cursor-pointer flex-col items-center justify-center rounded-xl border-2 border-dashed border-slate-300 bg-white px-4 py-6 text-center transition hover:border-emmf-magenta"
                    >
                      <UploadIcon className="h-6 w-6 text-emmf-magenta" />
                      <span className="mt-2 text-xs font-bold text-emmf-plum">
                        Click to upload Venmo QR
                      </span>
                      <span className="mt-0.5 text-[11px] text-slate-500">JPG or PNG up to 5 MB</span>
                      <input
                        id="venmoQr"
                        type="file"
                        accept="image/png,image/jpeg,image/webp"
                        onChange={(e) => handleImageUpload(e, 'venmoQrName', 'venmoQrPreview')}
                        className="sr-only"
                      />
                    </label>
                  )}
                  {errors.venmoQrPreview && (
                    <p className="mt-1.5 text-xs font-medium text-red-600">
                      {errors.venmoQrPreview}
                    </p>
                  )}

                  {/* Tip Signage Readiness Checkbox + Note */}
                  <div className="mt-3 space-y-2 border-t border-slate-200 pt-3">
                    <label className="flex cursor-pointer items-start gap-2.5">
                      <input
                        type="checkbox"
                        checked={form.tipSignageReady}
                        onChange={(e) => updateField('tipSignageReady', e.target.checked)}
                        className="mt-0.5 h-4 w-4 shrink-0 accent-emmf-magenta"
                      />
                      <span className="text-xs font-semibold text-emmf-plum">
                        I already have my own tip jar / printed QR signage ready for event day
                      </span>
                    </label>
                    <input
                      type="text"
                      aria-label="Tip signage notes"
                      value={form.tipSignageNotes}
                      onChange={(e) => updateField('tipSignageNotes', e.target.value)}
                      placeholder="Optional note (e.g., Venmo @handle or need help printing QR sign)"
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs text-emmf-plum placeholder:text-slate-400 focus:border-emmf-magenta"
                    />
                  </div>
                </div>
              </div>

              {/* Setup / Tear-down & Equipment */}
              <div className="grid gap-5 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="setupTeardownEstimate"
                    className="block text-xs font-bold uppercase tracking-wide text-slate-700"
                  >
                    Setup &amp; Tear-Down Time Estimate <span className="text-emmf-pink">*</span>
                  </label>
                  <input
                    id="setupTeardownEstimate"
                    type="text"
                    required
                    value={form.setupTeardownEstimate}
                    onChange={(e) => updateField('setupTeardownEstimate', e.target.value)}
                    placeholder="e.g., 10 min setup / 10 min tear-down"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-emmf-plum placeholder:text-slate-400 focus:border-emmf-magenta"
                  />
                  {errors.setupTeardownEstimate && (
                    <p className="mt-1 text-xs font-medium text-red-600">
                      {errors.setupTeardownEstimate}
                    </p>
                  )}
                </div>

                <div>
                  <label
                    htmlFor="equipmentList"
                    className="block text-xs font-bold uppercase tracking-wide text-slate-700"
                  >
                    Equipment List (Instruments &amp; PA) <span className="text-emmf-pink">*</span>
                  </label>
                  <textarea
                    id="equipmentList"
                    rows={3}
                    required
                    value={form.equipmentList}
                    onChange={(e) => updateField('equipmentList', e.target.value)}
                    placeholder="e.g., 2 acoustic guitars, cajon, battery-powered Bose S1 Pro PA, 2 vocal mics"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 px-4 py-2.5 text-sm text-emmf-plum placeholder:text-slate-400 focus:border-emmf-magenta"
                  />
                  {errors.equipmentList && (
                    <p className="mt-1 text-xs font-medium text-red-600">{errors.equipmentList}</p>
                  )}
                </div>
              </div>

              {/* Availability Radio */}
              <fieldset className="rounded-2xl border border-slate-200 bg-emmf-offwhite p-4 sm:p-5">
                <legend className="px-1 text-xs font-bold uppercase tracking-wide text-slate-700">
                  Are you available anytime between 3:00 PM and 7:00 PM on Oct 9, 2027?{' '}
                  <span className="text-emmf-pink">*</span>
                </legend>
                <div className="mt-2 grid gap-3 sm:grid-cols-2">
                  <label
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 transition ${
                      form.availableFullWindow === 'yes'
                        ? 'border-emmf-magenta bg-white ring-2 ring-emmf-magenta/20'
                        : 'border-slate-200 bg-white/70 hover:border-slate-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="availableFullWindow"
                      value="yes"
                      checked={form.availableFullWindow === 'yes'}
                      onChange={(e) => updateField('availableFullWindow', e.target.value)}
                      className="h-4 w-4 accent-emmf-magenta"
                    />
                    <span className="text-sm font-semibold text-emmf-plum">
                      Yes — open to any 45-minute slot
                    </span>
                  </label>

                  <label
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border p-3.5 transition ${
                      form.availableFullWindow === 'no'
                        ? 'border-emmf-magenta bg-white ring-2 ring-emmf-magenta/20'
                        : 'border-slate-200 bg-white/70 hover:border-slate-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="availableFullWindow"
                      value="no"
                      checked={form.availableFullWindow === 'no'}
                      onChange={(e) => updateField('availableFullWindow', e.target.value)}
                      className="h-4 w-4 accent-emmf-magenta"
                    />
                    <span className="text-sm font-semibold text-emmf-plum">
                      No — I have specific time restrictions
                    </span>
                  </label>
                </div>
                {errors.availableFullWindow && (
                  <p className="mt-1.5 text-xs font-medium text-red-600">
                    {errors.availableFullWindow}
                  </p>
                )}

                {form.availableFullWindow === 'no' && (
                  <div className="mt-4">
                    <label
                      htmlFor="timeRestrictions"
                      className="block text-xs font-bold uppercase tracking-wide text-slate-700"
                    >
                      Specific Time Restrictions <span className="text-emmf-pink">*</span>
                    </label>
                    <textarea
                      id="timeRestrictions"
                      rows={2}
                      required
                      value={form.timeRestrictions}
                      onChange={(e) => updateField('timeRestrictions', e.target.value)}
                      placeholder="e.g., Available between 3:00 PM and 5:00 PM only"
                      className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-4 py-2.5 text-sm text-emmf-plum placeholder:text-slate-400 focus:border-emmf-magenta"
                    />
                    {errors.timeRestrictions && (
                      <p className="mt-1 text-xs font-medium text-red-600">
                        {errors.timeRestrictions}
                      </p>
                    )}
                  </div>
                )}
              </fieldset>

              <div className="flex flex-col-reverse justify-between gap-3 pt-2 sm:flex-row">
                <button
                  type="button"
                  onClick={handleBack}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-300 px-6 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-100"
                >
                  <ArrowLeftIcon className="h-4 w-4" />
                  Back
                </button>
                <button
                  type="button"
                  onClick={handleNext}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-emmf-cta px-7 py-3.5 font-display text-xs font-black uppercase tracking-wider text-white shadow-glow transition hover:brightness-110"
                >
                  Continue to Agreement
                  <ArrowRightIcon className="h-4 w-4" />
                </button>
              </div>
            </div>
          )}

          {/* =================================================================
              STEP 3: PERFORMANCE AGREEMENT
             ================================================================= */}
          {step === 3 && (
            <form onSubmit={handleSubmit} noValidate className="space-y-6">
              {/* Invisible anti-spam honeypot */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="musician-website-trap">Leave this blank</label>
                <input
                  id="musician-website-trap"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form._hp}
                  onChange={(e) => updateField('_hp', e.target.value)}
                />
              </div>
              <div>
                <p className="font-display text-xs font-extrabold uppercase tracking-widest text-emmf-magenta">
                  Step 3 of 4
                </p>
                <h2 className="mt-1 font-display text-2xl font-black text-emmf-plum">
                  Performance Agreement
                </h2>
                <p className="mt-1 text-sm text-slate-600">
                  Please review and confirm all five community performance agreements below to
                  complete your 2027 application.
                </p>
              </div>

              {errors.submit && (
                <div role="alert" className="rounded-xl bg-red-50 p-4 text-sm font-medium text-red-700">
                  {errors.submit}
                </div>
              )}

              <div className="space-y-3">
                {festivalConfig.musicianAgreements.map((clause, idx) => {
                  const checked = !!form.agreements[clause.id];
                  return (
                    <div
                      key={clause.id}
                      className={`rounded-2xl border p-4 transition ${
                        checked
                          ? 'border-emmf-magenta/45 bg-emmf-lavender/40'
                          : errors[clause.id]
                            ? 'border-red-300 bg-red-50/40'
                            : 'border-slate-200 bg-white'
                      }`}
                    >
                      <label className="flex cursor-pointer items-start gap-3.5">
                        <input
                          type="checkbox"
                          checked={checked}
                          onChange={(e) => updateAgreement(clause.id, e.target.checked)}
                          className="mt-1 h-5 w-5 shrink-0 accent-emmf-magenta"
                        />
                        <div>
                          <span className="block font-display text-xs font-extrabold uppercase tracking-wider text-emmf-indigo">
                            I Agree ({idx + 1} of 5) <span className="text-emmf-pink">*</span>
                          </span>
                          <span className="mt-1 block text-sm leading-relaxed text-slate-700">
                            {clause.label}
                          </span>
                        </div>
                      </label>
                      {errors[clause.id] && (
                        <p className="mt-2 pl-8 text-xs font-medium text-red-600">
                          {errors[clause.id]}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>

              {/* Compact Review Box */}
              <div className="rounded-2xl border border-slate-200 bg-emmf-offwhite p-4 text-xs text-slate-700">
                <p className="font-display text-xs font-extrabold uppercase tracking-wider text-emmf-plum">
                  Quick Application Check
                </p>
                <div className="mt-2 grid gap-2 sm:grid-cols-2">
                  <p>
                    <span className="font-semibold text-slate-500">Performer:</span>{' '}
                    {form.organizationName
                      ? `${form.organizationName} (${form.fullName})`
                      : form.fullName}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-500">Contact:</span> {form.email} •{' '}
                    {form.mobileNumber}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-500">Setup/Tear-down:</span>{' '}
                    {form.setupTeardownEstimate}
                  </p>
                  <p>
                    <span className="font-semibold text-slate-500">Availability:</span>{' '}
                    {form.availableFullWindow === 'yes'
                      ? 'Anytime 3:00–7:00 PM'
                      : form.timeRestrictions}
                  </p>
                </div>
              </div>

              <TurnstileWidget
                onTokenChange={(token) => {
                  setTurnstileToken(token);
                  if (token && errors.turnstile) {
                    setErrors((prev) => ({ ...prev, turnstile: undefined }));
                  }
                }}
                resetKey={turnstileResetKey}
                error={errors.turnstile}
              />

              <div className="flex flex-col-reverse justify-between gap-3 pt-2 sm:flex-row">
                <button
                  type="button"
                  onClick={handleBack}
                  className="inline-flex items-center justify-center gap-2 rounded-full border border-slate-300 px-6 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-100"
                >
                  <ArrowLeftIcon className="h-4 w-4" />
                  Back
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center gap-2 rounded-full bg-emmf-cta px-8 py-3.5 font-display text-xs font-black uppercase tracking-wider text-white shadow-glow transition hover:brightness-110 disabled:opacity-60"
                >
                  {submitting ? 'Submitting...' : 'Submit 2027 Application'}
                  <CheckIcon className="h-4 w-4" />
                </button>
              </div>
            </form>
          )}

          {/* =================================================================
              STEP 4: CONFIRMATION & PROTOTYPE HANDLER
             ================================================================= */}
          {step === 4 && submittedRecord && (
            <div className="space-y-6">
              <div className="text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                  <CheckIcon className="h-8 w-8" />
                </div>
                <p className="mt-4 font-display text-xs font-extrabold uppercase tracking-widest text-emmf-magenta">
                  {isLiveDelivered
                    ? 'Application Received'
                    : 'Application Submitted • Prototype Handler Active'}
                </p>
                <h2 className="mt-1 font-display text-3xl font-black text-emmf-plum">
                  You&apos;re on the 2027 Roster List!
                </h2>
                <p className="mx-auto mt-2 max-w-xl text-sm leading-relaxed text-slate-600">
                  {isLiveDelivered ? (
                    <>
                      Thank you, <strong>{submittedRecord.data.fullName}</strong>! Your 2027
                      application has been received by the East Main Music Fest committee. Check{' '}
                      <strong>{submittedRecord.data.email}</strong> for a confirmation email with
                      your reference ID.
                    </>
                  ) : (
                    <>
                      Thank you, <strong>{submittedRecord.data.fullName}</strong>! Your submission
                      has been saved locally in this prototype via{' '}
                      <code className="rounded bg-emmf-lavender px-1.5 py-0.5 text-xs font-semibold text-emmf-indigo">
                        formService.js
                      </code>{' '}
                      (ready to wire to Google Workspace via <code className="text-xs">VITE_FORM_ENDPOINT</code>).
                    </>
                  )}
                </p>
                <p className="mt-2 inline-flex items-center gap-2 rounded-full bg-emmf-lavender px-4 py-1 font-mono text-xs font-bold text-emmf-indigo">
                  Reference ID: {submittedRecord.referenceId}
                </p>
              </div>

              {/* Submission Summary Card */}
              <div className="rounded-2xl border border-slate-200 bg-emmf-offwhite p-5 sm:p-6">
                <h3 className="font-display text-sm font-extrabold uppercase tracking-wider text-emmf-indigo">
                  Submission Summary
                </h3>

                <dl className="mt-4 grid gap-4 text-sm sm:grid-cols-2">
                  <div>
                    <dt className="text-xs font-bold uppercase tracking-wide text-slate-500">
                      Act / Performer
                    </dt>
                    <dd className="mt-0.5 font-semibold text-emmf-plum">
                      {submittedRecord.data.organizationName || submittedRecord.data.fullName}
                    </dd>
                    {submittedRecord.data.organizationName && (
                      <dd className="text-xs text-slate-600">
                        Contact: {submittedRecord.data.fullName}
                      </dd>
                    )}
                  </div>

                  <div>
                    <dt className="text-xs font-bold uppercase tracking-wide text-slate-500">
                      Contact Details
                    </dt>
                    <dd className="mt-0.5 font-semibold text-emmf-plum">
                      {submittedRecord.data.email}
                    </dd>
                    <dd className="text-xs text-slate-600">
                      {submittedRecord.data.mobileNumber} •{' '}
                      {submittedRecord.data.ageGroup === 'under18'
                        ? `Under 18 (Guardian: ${submittedRecord.data.parentGuardianName})`
                        : '18 or older'}
                    </dd>
                  </div>

                  <div className="sm:col-span-2">
                    <dt className="text-xs font-bold uppercase tracking-wide text-slate-500">
                      Act Description &amp; Genre
                    </dt>
                    <dd className="mt-0.5 text-slate-700">{submittedRecord.data.actDescription}</dd>
                  </div>

                  <div>
                    <dt className="text-xs font-bold uppercase tracking-wide text-slate-500">
                      Setup / Tear-Down &amp; Gear
                    </dt>
                    <dd className="mt-0.5 font-medium text-emmf-plum">
                      {submittedRecord.data.setupTeardownEstimate}
                    </dd>
                    <dd className="text-xs text-slate-600">{submittedRecord.data.equipmentList}</dd>
                  </div>

                  <div>
                    <dt className="text-xs font-bold uppercase tracking-wide text-slate-500">
                      Availability &amp; Promo Kit
                    </dt>
                    <dd className="mt-0.5 font-medium text-emmf-plum">
                      {submittedRecord.data.availableFullWindow === 'yes'
                        ? 'Available anytime 3:00–7:00 PM'
                        : `Restrictions: ${submittedRecord.data.timeRestrictions}`}
                    </dd>
                    <dd className="text-xs text-slate-600">
                      Promo Kit Opt-In: {submittedRecord.data.optInPromoKit ? 'Yes' : 'No'} • Tip
                      Signage Ready: {submittedRecord.data.tipSignageReady ? 'Yes' : 'Not yet'}
                    </dd>
                  </div>

                  {(submittedRecord.data.instagramHandle ||
                    submittedRecord.data.facebookUrl ||
                    submittedRecord.data.tiktokOrWebsite ||
                    submittedRecord.data.mediaSampleUrl) && (
                    <div className="sm:col-span-2">
                      <dt className="text-xs font-bold uppercase tracking-wide text-slate-500">
                        Social &amp; Media Links
                      </dt>
                      <dd className="mt-1 flex flex-wrap gap-2 text-xs">
                        {submittedRecord.data.instagramHandle && (
                          <span className="rounded-full bg-white px-3 py-1 font-medium text-emmf-plum shadow-sm">
                            IG: {submittedRecord.data.instagramHandle}
                          </span>
                        )}
                        {submittedRecord.data.facebookUrl && (
                          <span className="rounded-full bg-white px-3 py-1 font-medium text-emmf-plum shadow-sm">
                            FB: {submittedRecord.data.facebookUrl}
                          </span>
                        )}
                        {submittedRecord.data.tiktokOrWebsite && (
                          <span className="rounded-full bg-white px-3 py-1 font-medium text-emmf-plum shadow-sm">
                            Web/TikTok: {submittedRecord.data.tiktokOrWebsite}
                          </span>
                        )}
                        {submittedRecord.data.mediaSampleUrl && (
                          <span className="rounded-full bg-white px-3 py-1 font-medium text-emmf-plum shadow-sm">
                            Sample: {submittedRecord.data.mediaSampleUrl}
                          </span>
                        )}
                      </dd>
                    </div>
                  )}
                </dl>

                {/* Optional Image Previews */}
                {(submittedRecord.data.promoImagePreview || submittedRecord.data.venmoQrPreview) && (
                  <div className="mt-5 grid gap-4 border-t border-slate-200 pt-4 sm:grid-cols-2">
                    {submittedRecord.data.promoImagePreview && (
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                          Promo Image Attached
                        </p>
                        <img
                          src={submittedRecord.data.promoImagePreview}
                          alt="Submitted promo preview"
                          className="mt-2 h-32 w-full rounded-xl border border-slate-200 object-cover"
                        />
                      </div>
                    )}
                    {submittedRecord.data.venmoQrPreview && (
                      <div>
                        <p className="text-xs font-bold uppercase tracking-wide text-slate-500">
                          Venmo QR Attached
                        </p>
                        <img
                          src={submittedRecord.data.venmoQrPreview}
                          alt="Submitted Venmo QR preview"
                          className="mt-2 h-32 w-full rounded-xl border border-slate-200 bg-white object-contain p-2"
                        />
                      </div>
                    )}
                  </div>
                )}
              </div>

              {/* Action Buttons */}
              <div className="flex flex-col items-center justify-center gap-3 sm:flex-row">
                <button
                  type="button"
                  onClick={() => downloadSubmissionJson(submittedRecord, 'emmf-musician-2027')}
                  className="inline-flex w-full items-center justify-center gap-2 rounded-full bg-emmf-indigo px-6 py-3.5 font-display text-xs font-black uppercase tracking-wider text-white shadow-sm transition hover:bg-emmf-purple sm:w-auto"
                >
                  <DownloadIcon className="h-4 w-4" />
                  Download Submission (JSON)
                </button>

                <button
                  type="button"
                  onClick={handleReset}
                  className="inline-flex w-full items-center justify-center rounded-full border-2 border-emmf-magenta px-6 py-3 font-display text-xs font-extrabold uppercase tracking-wider text-emmf-magenta transition hover:bg-emmf-magenta hover:text-white sm:w-auto"
                >
                  Submit Another Act
                </button>

                <Link
                  to="/"
                  className="inline-flex w-full items-center justify-center rounded-full border border-slate-300 px-6 py-3 text-sm font-bold text-slate-700 transition hover:bg-slate-100 sm:w-auto"
                >
                  Return to Home
                </Link>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
