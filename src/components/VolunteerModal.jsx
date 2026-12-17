import React, { useEffect, useRef, useState } from 'react';
import {
  downloadSubmissionJson,
  submitVolunteerInterest,
} from '../services/formService';
import { CheckIcon, CloseIcon, DownloadIcon, UsersIcon } from './Icons';
import { TurnstileWidget, isTurnstileEnabled } from './TurnstileWidget';

const ROLE_OPTIONS = [
  'Anywhere Needed',
  'Musician Check-In & Hospitality',
  'Punch Cards & Welcome Booth',
  'Stage / Street Ambassador',
  'Setup / Tear-Down Crew',
  'Event Planning Committee',
];

const INITIAL_FORM = {
  fullName: '',
  email: '',
  phone: '',
  preferredRole: 'Anywhere Needed',
  availability: '',
  notes: '',
  _hp: '',
};

export function VolunteerModal({ isOpen, onClose }) {
  const [form, setForm] = useState(INITIAL_FORM);
  const [errors, setErrors] = useState({});
  const [submitting, setSubmitting] = useState(false);
  const [submissionResult, setSubmissionResult] = useState(null);
  const [turnstileToken, setTurnstileToken] = useState('');
  const [turnstileResetKey, setTurnstileResetKey] = useState(0);
  const firstInputRef = useRef(null);

  useEffect(() => {
    if (!isOpen) return;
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
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  const updateField = (field, value) => {
    setForm((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: undefined }));
    }
  };

  const validate = () => {
    const next = {};
    if (!form.fullName.trim()) {
      next.fullName = 'Please enter your full name.';
    }
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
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
      const result = await submitVolunteerInterest({
        fullName: form.fullName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        preferredRole: form.preferredRole,
        availability: form.availability.trim(),
        notes: form.notes.trim(),
        _hp: form._hp,
        turnstileToken,
      });
      setSubmissionResult(result);
      setTurnstileToken('');
    } catch (err) {
      setTurnstileToken('');
      setTurnstileResetKey((k) => k + 1);
      setErrors({ submit: err.message || 'Could not save your interest. Please try again.' });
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
      aria-labelledby="volunteer-modal-title"
    >
      <div className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-white/15 bg-white text-emmf-plum shadow-2xl">
        {/* Top Gradient Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 bg-emmf-hero px-6 py-5 text-white">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
              <UsersIcon className="h-5 w-5" />
            </span>
            <div>
              <h2
                id="volunteer-modal-title"
                className="font-display text-lg font-black uppercase tracking-wide"
              >
                2027 Volunteer Interest List
              </h2>
              <p className="text-xs text-white/85">
                East Main Music Fest • Saturday, Oct 9, 2027
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleResetAndClose}
            aria-label="Close volunteer interest form"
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
                  {isLiveDelivered ? "You're on the List!" : 'Interest Recorded • Prototype Mode'}
                </p>
                <h3 className="mt-1 font-display text-2xl font-black text-emmf-plum">
                  Thank you, {submittedRecord.data.fullName}!
                </h3>
                <p className="mt-2 text-sm text-slate-600">
                  {isLiveDelivered ? (
                    <>
                      You&apos;re officially on our 2027 Volunteer Interest List (Ref:{' '}
                      <span className="font-mono font-semibold text-emmf-indigo">
                        {submittedRecord.referenceId}
                      </span>
                      ). We&apos;ve sent a confirmation to{' '}
                      <strong>{submittedRecord.data.email}</strong> and will reach out when shift
                      sign-ups open.
                    </>
                  ) : (
                    <>
                      Your volunteer interest was saved locally in prototype mode (Ref:{' '}
                      <span className="font-mono font-semibold text-emmf-indigo">
                        {submittedRecord.referenceId}
                      </span>
                      ). Connect Google Workspace via <code className="text-xs">VITE_FORM_ENDPOINT</code>{' '}
                      to send sign-ups straight to Google Sheets &amp; Gmail.
                    </>
                  )}
                </p>
              </div>

              <div className="rounded-2xl border border-slate-200 bg-emmf-offwhite p-4 text-left text-xs text-slate-700">
                <dl className="grid gap-2 sm:grid-cols-2">
                  <div>
                    <dt className="font-semibold text-slate-500">Email</dt>
                    <dd className="font-medium text-emmf-plum">{submittedRecord.data.email}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-slate-500">Preferred Role</dt>
                    <dd className="font-medium text-emmf-plum">
                      {submittedRecord.data.preferredRole}
                    </dd>
                  </div>
                  {submittedRecord.data.phone && (
                    <div>
                      <dt className="font-semibold text-slate-500">Phone</dt>
                      <dd className="font-medium text-emmf-plum">{submittedRecord.data.phone}</dd>
                    </div>
                  )}
                  {submittedRecord.data.availability && (
                    <div>
                      <dt className="font-semibold text-slate-500">Availability</dt>
                      <dd className="font-medium text-emmf-plum">
                        {submittedRecord.data.availability}
                      </dd>
                    </div>
                  )}
                </dl>
              </div>

              <div className="flex flex-col justify-center gap-3 sm:flex-row">
                {!isLiveDelivered && (
                  <button
                    type="button"
                    onClick={() => downloadSubmissionJson(submittedRecord, 'emmf-volunteer')}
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
                <label htmlFor="vol-website">Leave this blank</label>
                <input
                  id="vol-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form._hp}
                  onChange={(e) => updateField('_hp', e.target.value)}
                />
              </div>

              <p className="rounded-xl border border-emmf-purple/15 bg-emmf-lavender/60 px-4 py-3 text-xs leading-relaxed text-slate-700">
                Join our early volunteer interest list! Formal event-day shift sign-ups open in
                Spring 2027, and we&apos;ll email you first with available roles.
              </p>

              {errors.submit && (
                <div role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-medium text-red-700">
                  {errors.submit}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="vol-name" className="block text-xs font-bold uppercase tracking-wide text-slate-700">
                    Full Name <span className="text-emmf-pink">*</span>
                  </label>
                  <input
                    ref={firstInputRef}
                    id="vol-name"
                    type="text"
                    required
                    value={form.fullName}
                    onChange={(e) => updateField('fullName', e.target.value)}
                    placeholder="Your full name"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-emmf-plum placeholder:text-slate-400 focus:border-emmf-magenta"
                  />
                  {errors.fullName && (
                    <p className="mt-1 text-xs font-medium text-red-600">{errors.fullName}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="vol-email" className="block text-xs font-bold uppercase tracking-wide text-slate-700">
                    Email Address <span className="text-emmf-pink">*</span>
                  </label>
                  <input
                    id="vol-email"
                    type="email"
                    required
                    value={form.email}
                    onChange={(e) => updateField('email', e.target.value)}
                    placeholder="you@example.com"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-emmf-plum placeholder:text-slate-400 focus:border-emmf-magenta"
                  />
                  {errors.email && (
                    <p className="mt-1 text-xs font-medium text-red-600">{errors.email}</p>
                  )}
                </div>
              </div>

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="vol-phone" className="block text-xs font-bold uppercase tracking-wide text-slate-700">
                    Mobile Phone <span className="font-normal normal-case text-slate-400">(optional)</span>
                  </label>
                  <input
                    id="vol-phone"
                    type="tel"
                    value={form.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    placeholder="(513) 555-0199"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-emmf-plum placeholder:text-slate-400 focus:border-emmf-magenta"
                  />
                </div>

                <div>
                  <label htmlFor="vol-role" className="block text-xs font-bold uppercase tracking-wide text-slate-700">
                    Preferred Role
                  </label>
                  <select
                    id="vol-role"
                    value={form.preferredRole}
                    onChange={(e) => updateField('preferredRole', e.target.value)}
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-emmf-plum focus:border-emmf-magenta"
                  >
                    {ROLE_OPTIONS.map((role) => (
                      <option key={role} value={role}>
                        {role}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label htmlFor="vol-availability" className="block text-xs font-bold uppercase tracking-wide text-slate-700">
                  Availability on Oct 9, 2027{' '}
                  <span className="font-normal normal-case text-slate-400">(optional)</span>
                </label>
                <input
                  id="vol-availability"
                  type="text"
                  value={form.availability}
                  onChange={(e) => updateField('availability', e.target.value)}
                  placeholder="e.g., Full afternoon (2–8 PM), Setup only, or Flexible"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-emmf-plum placeholder:text-slate-400 focus:border-emmf-magenta"
                />
              </div>

              <div>
                <label htmlFor="vol-notes" className="block text-xs font-bold uppercase tracking-wide text-slate-700">
                  Anything Else We Should Know?{' '}
                  <span className="font-normal normal-case text-slate-400">(optional)</span>
                </label>
                <textarea
                  id="vol-notes"
                  rows={2}
                  value={form.notes}
                  onChange={(e) => updateField('notes', e.target.value)}
                  placeholder="Optional: student community service hours, volunteering with a friend/group, past EMMF experience..."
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
                  {submitting ? 'Saving...' : 'Join Volunteer List'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
