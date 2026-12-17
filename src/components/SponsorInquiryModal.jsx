import React, { useEffect, useRef, useState } from 'react';
import {
  downloadSubmissionJson,
  submitSponsorInquiry,
} from '../services/formService';
import { CheckIcon, CloseIcon, DownloadIcon, StoreIcon } from './Icons';
import { TurnstileWidget, isTurnstileEnabled } from './TurnstileWidget';

const INTEREST_OPTIONS = [
  'Sponsorship Tier',
  'Host a Porch / Patio Stage',
  'Musician Cash Prize Pot',
  'Food / Retail Festival Special',
  'In-Kind / Raffle Prize',
  'Multiple / Not Sure Yet',
];

const TIER_OPTIONS = [
  'Not sure yet — tell me more',
  'Community Supporter ($250)',
  'Stage / Venue Partner ($500)',
  'Presenting Mile Sponsor ($1,000+)',
  'Custom / Prize Pot / Hosting Only',
];

const INITIAL_FORM = {
  businessName: '',
  contactName: '',
  email: '',
  phone: '',
  interestType: 'Sponsorship Tier',
  preferredTier: 'Not sure yet — tell me more',
  notes: '',
  _hp: '',
};

export function SponsorInquiryModal({ isOpen, onClose, defaultTier = '' }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submissionResult, setSubmissionResult] = useState(null);
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const firstInputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
    if (defaultTier) {
      setForm((prev) => ({ ...prev, preferredTier: defaultTier }));
    }
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        setForm(INITIAL_FORM);
        setErrors({});
        setSubmissionResult(null);
        setTurnstileToken('');
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);

    const focusTimer = window.setTimeout(() => {
      firstInputRef.current?.focus();
    }, 50);

    return () => {
      document.body.style.overflow = prevOverflow;
      window.removeEventListener('keydown', onKeyDown);
      window.clearTimeout(focusTimer);
    };
  }, [isOpen, onClose, defaultTier]);

  if (!isOpen) return null;

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validate = () => {
    const next = {};
    if (!form.businessName.trim()) {
      next.businessName = 'Please enter your business or organization name.';
    }
    if (!form.contactName.trim()) {
      next.contactName = 'Please enter a primary contact name.';
    }
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!form.interestType.trim()) {
      next.interestType = 'Please select how you would like to participate.';
    }
    if (isTurnstileEnabled() && !turnstileToken) {
      next.turnstile = 'Please wait for the security check to complete before submitting.';
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!validate()) return;
    setSubmitting(true);
    setErrors({});
    try {
      const result = await submitSponsorInquiry({
        businessName: form.businessName.trim(),
        contactName: form.contactName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        interestType: form.interestType,
        preferredTier: form.preferredTier,
        notes: form.notes.trim(),
        _hp: form._hp,
        turnstileToken,
      });
      setSubmissionResult(result);
      setTurnstileToken('');
    } catch (err) {
      setTurnstileToken('');
      setTurnstileResetKey((k) => k + 1);
      setErrors({ submit: err.message || 'Could not send your inquiry. Please try again.' });
    } finally {
      setSubmitting(false);
    }
  };

  const handleResetAndClose = () => {
    setForm(INITIAL_FORM);
    setErrors({});
    setSubmissionResult(null);
    setTurnstileToken('');
    onClose();
  };

  const submittedRecord = submissionResult?.record || null;
  const isLiveDelivered = Boolean(submissionResult?.remoteDelivered);

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-emmf-plum/80 p-4 backdrop-blur-sm"
      role="dialog"
      aria-modal="true"
      aria-labelledby="sponsor-modal-title"
    >
      <div className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-white/15 bg-white text-emmf-plum shadow-2xl">
        {/* Top Gradient Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 bg-emmf-hero px-6 py-5 text-white">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
              <StoreIcon className="h-5 w-5" />
            </span>
            <div>
              <h2
                id="sponsor-modal-title"
                className="font-display text-lg font-black uppercase tracking-wide"
              >
                Sponsor &amp; Business Partner Inquiry
              </h2>
              <p className="text-xs text-white/85">
                East Main Music Fest • Saturday, Oct 9, 2027
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleResetAndClose}
            aria-label="Close sponsor inquiry form"
            className="inline-flex h-9 w-9 items-center justify-center rounded-xl bg-white/15 text-white transition hover:bg-white/25"
          >
            <CloseIcon className="h-5 w-5" />
          </button>
        </div>

        {/* Body */}
        <div className="p-6">
          {submittedRecord ? (
            <div className="space-y-5 text-center">
              <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-emerald-100 text-emerald-700">
                <CheckIcon className="h-7 w-7" />
              </div>
              <div>
                <p className="text-xs font-bold uppercase tracking-widest text-emmf-magenta">
                  {isLiveDelivered ? 'Inquiry Received' : 'Inquiry Recorded • Prototype Mode'}
                </p>
                <h3 className="mt-1 font-display text-2xl font-black text-emmf-plum">
                  Thanks, {submittedRecord.data.businessName}!
                </h3>
                <p className="mt-2 text-sm text-slate-600">
                  {isLiveDelivered ? (
                    <>
                      Your partnership inquiry has been sent to our organizing committee (Ref:{' '}
                      <span className="font-mono font-semibold text-emmf-indigo">
                        {submittedRecord.referenceId}
                      </span>
                      ). Watch your inbox at <strong>{submittedRecord.data.email}</strong> for a
                      confirmation email and follow-up.
                    </>
                  ) : (
                    <>
                      Your inquiry was saved locally in prototype mode (Ref:{' '}
                      <span className="font-mono font-semibold text-emmf-indigo">
                        {submittedRecord.referenceId}
                      </span>
                      ). Connect Google Workspace via <code className="text-xs">VITE_FORM_ENDPOINT</code>{' '}
                      to send submissions straight to Google Sheets &amp; Gmail.
                    </>
                  )}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-emmf-offwhite p-4 text-left text-xs text-slate-700">
                <dl className="grid gap-2 sm:grid-cols-2">
                  <div>
                    <dt className="font-semibold text-slate-500">Contact</dt>
                    <dd className="font-medium text-emmf-plum">{submittedRecord.data.contactName}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-slate-500">Interest</dt>
                    <dd className="font-medium text-emmf-plum">{submittedRecord.data.interestType}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-slate-500">Email / Phone</dt>
                    <dd className="font-medium text-emmf-plum">
                      {submittedRecord.data.email}
                      {submittedRecord.data.phone ? ` • ${submittedRecord.data.phone}` : ''}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-slate-500">Preferred Tier</dt>
                    <dd className="font-medium text-emmf-plum">
                      {submittedRecord.data.preferredTier}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="flex flex-col justify-center gap-3 sm:flex-row">
                {!isLiveDelivered && (
                  <button
                    type="button"
                    onClick={() => downloadSubmissionJson(submittedRecord, 'emmf-sponsor')}
                    className="inline-flex items-center justify-center gap-2 rounded-full border-2 border-emmf-indigo px-5 py-2.5 text-sm font-bold text-emmf-indigo transition hover:bg-emmf-indigo hover:text-white"
                  >
                    <DownloadIcon className="h-4 w-4" />
                    Download Submission (JSON)
                  </button>
                )}
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="inline-flex items-center justify-center rounded-full bg-emmf-cta px-6 py-2.5 font-display text-xs font-extrabold uppercase tracking-wider text-white shadow-glow"
                >
                  Done
                </button>
              </div>
            </div>
          ) : (
            <form onSubmit={handleSubmit} noValidate className="space-y-4">
              {/* Invisible anti-spam honeypot */}
              <div className="hidden" aria-hidden="true">
                <label htmlFor="sp-website">Leave this blank</label>
                <input
                  id="sp-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form._hp}
                  onChange={(e) => updateField('_hp', e.target.value)}
                />
              </div>

              <p className="rounded-xl border border-emmf-purple/15 bg-emmf-lavender/60 px-4 py-3 text-xs leading-relaxed text-slate-700">
                Interested in sponsoring EMMF 2027, hosting a musician on your porch or patio, or
                contributing to our business-funded Musician Cash Prize Pot? Tell us a bit below and
                our committee will follow up.
              </p>

              {errors.submit && (
                <div role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-medium text-red-700">
                  {errors.submit}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="sp-business" className="block text-xs font-bold uppercase tracking-wide text-slate-700">
                    Business / Organization <span className="text-emmf-pink">*</span>
                  </label>
                  <input
                    ref={firstInputRef}
                    id="sp-business"
                    type="text"
                    required
                    value={form.businessName}
                    onChange={(e) => updateField('businessName', e.target.value)}
                    placeholder="e.g., East Main Coffee & Bistro"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-emmf-plum placeholder:text-slate-400 focus:border-emmf-magenta"
                  />
                  {errors.businessName && (
                    <p className="mt-1 text-xs font-medium text-red-600">{errors.businessName}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="sp-contact" className="block text-xs font-bold uppercase tracking-wide text-slate-700">
                    Contact Name <span className="text-emmf-pink">*</span>
                  </label>
                  <input
                    id="sp-contact"
                    type="text"
                    required
                    value={form.contactName}
                    onChange={(e) => updateField('contactName', e.target.value)}
                    placeholder="Full name"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-emmf-plum placeholder:text-slate-400 focus:border-emmf-magenta"
                  />
                  {errors.contactName && (
                    <p className="mt-1 text-xs font-medium text-red-600">{errors.contactName}</p>
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="sp-email" className="block text-xs font-bold uppercase tracking-wide text-slate-700">
                    Email Address <span className="text-emmf-pink">*</span>
                  </label>
                  <input
                    id="sp-email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    placeholder="you@business.com"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-emmf-plum placeholder:text-slate-400 focus:border-emmf-magenta"
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs font-medium text-red-600">{errors.email}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="sp-phone" className="block text-xs font-bold uppercase tracking-wide text-slate-700">
                    Phone Number <span className="font-normal normal-case text-slate-400">(optional)</span>
                  </label>
                  <input
                    id="sp-phone"
                    type="tel"
                    value={form.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    placeholder="(513) 555-0199"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-emmf-plum placeholder:text-slate-400 focus:border-emmf-magenta"
                  />
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="sp-interest" className="block text-xs font-bold uppercase tracking-wide text-slate-700">
                    How Would You Like to Partner? <span className="text-emmf-pink">*</span>
                  </label>
                  <select
                    id="sp-interest"
                    value={form.interestType}
                    onChange={(e) => updateField('interestType', e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-emmf-plum focus:border-emmf-magenta"
                  >
                    {INTEREST_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label htmlFor="sp-tier" className="block text-xs font-bold uppercase tracking-wide text-slate-700">
                    Preferred Sponsorship Level
                  </label>
                  <select
                    id="sp-tier"
                    value={form.preferredTier}
                    onChange={(e) => updateField('preferredTier', e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-emmf-plum focus:border-emmf-magenta"
                  >
                    {TIER_OPTIONS.map((opt) => (
                      <option key={opt} value={opt}>
                        {opt}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="sp-notes" className="block text-xs font-bold uppercase tracking-wide text-slate-700">
                  Message / Details <span className="font-normal normal-case text-slate-400">(optional)</span>
                </label>
                <textarea
                  id="sp-notes"
                  rows={3}
                  value={form.notes}
                  onChange={(e) => updateField('notes', e.target.value)}
                  placeholder="Share your porch/patio location, sponsorship ideas, prize pot questions, or preferred callback times..."
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-emmf-plum placeholder:text-slate-400 focus:border-emmf-magenta"
                />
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

              <div className="flex flex-col-reverse gap-3 pt-2 sm:flex-row sm:justify-end">
                <button
                  type="button"
                  onClick={handleResetAndClose}
                  className="rounded-full border border-slate-300 px-5 py-2.5 text-sm font-semibold text-slate-700 transition hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="inline-flex items-center justify-center rounded-full bg-emmf-cta px-6 py-2.5 font-display text-xs font-extrabold uppercase tracking-wider text-white shadow-glow transition hover:brightness-110 disabled:opacity-60"
                >
                  {submitting ? 'Sending...' : 'Send Partnership Inquiry'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
