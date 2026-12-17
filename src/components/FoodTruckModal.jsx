import React, { useEffect, useRef, useState } from 'react';
import {
  downloadSubmissionJson,
  submitFoodTruckInterest,
} from '../services/formService';
import { CheckIcon, CloseIcon, DownloadIcon, TruckIcon } from './Icons';
import { TurnstileWidget, isTurnstileEnabled } from './TurnstileWidget';

const INITIAL_FORM = {
  businessName: '',
  contactName: '',
  email: '',
  phone: '',
  cuisineType: '',
  generatorNeeds: '',
  notes: '',
  _hp: '',
};

export function FoodTruckModal({ isOpen, onClose }) {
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
    if (!form.businessName.trim()) next.businessName = 'Please enter your food truck or business name.';
    if (!form.contactName.trim()) next.contactName = 'Please enter a primary contact name.';
    if (!form.email.trim() || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      next.email = 'Please enter a valid email address.';
    }
    if (!form.phone.trim()) next.phone = 'Please enter a phone number.';
    if (!form.cuisineType.trim()) next.cuisineType = 'Please share your cuisine or menu style.';
    if (!form.generatorNeeds.trim()) {
      next.generatorNeeds = 'Please describe your generator/power specs or write "Self-contained / quiet inverter".';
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
      const result = await submitFoodTruckInterest({
        businessName: form.businessName.trim(),
        contactName: form.contactName.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        cuisineType: form.cuisineType.trim(),
        generatorNeeds: form.generatorNeeds.trim(),
        notes: form.notes.trim(),
        _hp: form._hp,
        turnstileToken,
      });
      setSubmissionResult(result);
      setTurnstileToken('');
    } catch (err) {
      setTurnstileToken('');
      setTurnstileResetKey((k) => k + 1);
      setErrors({ submit: err.message || 'Could not save your inquiry. Please try again.' });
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
      aria-labelledby="food-truck-modal-title"
    >
      <div className="relative max-h-[90vh] w-full max-w-xl overflow-y-auto rounded-3xl border border-white/15 bg-white text-emmf-plum shadow-2xl">
        {/* Top Gradient Header */}
        <div className="sticky top-0 z-10 flex items-center justify-between gap-4 bg-emmf-hero px-6 py-5 text-white">
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/15">
              <TruckIcon className="h-5 w-5" />
            </span>
            <div>
              <h2
                id="food-truck-modal-title"
                className="font-display text-lg font-black uppercase tracking-wide"
              >
                2027 Food Truck Interest
              </h2>
              <p className="text-xs text-white/85">
                East Main Music Fest • Saturday, Oct 9, 2027
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={handleResetAndClose}
            aria-label="Close food truck interest form"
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
                  {isLiveDelivered ? 'Interest Received' : 'Interest Recorded • Prototype Mode'}
                </p>
                <h3 className="mt-1 font-display text-2xl font-black text-emmf-plum">
                  Thanks, {submittedRecord.data.businessName}!
                </h3>
                <p className="mt-2 text-sm text-slate-600">
                  {isLiveDelivered ? (
                    <>
                      Your food truck interest form has been sent to our organizing committee (Ref:{' '}
                      <span className="font-mono font-semibold text-emmf-indigo">
                        {submittedRecord.referenceId}
                      </span>
                      ). Watch your inbox at <strong>{submittedRecord.data.email}</strong> for a
                      confirmation email and next steps.
                    </>
                  ) : (
                    <>
                      Your food truck interest form has been saved locally in this prototype (Ref:{' '}
                      <span className="font-mono font-semibold text-emmf-indigo">
                        {submittedRecord.referenceId}
                      </span>
                      ). Our committee will follow up once 2027 vendor placement opens.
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
                    <dt className="font-semibold text-slate-500">Cuisine</dt>
                    <dd className="font-medium text-emmf-plum">{submittedRecord.data.cuisineType}</dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-slate-500">Email / Phone</dt>
                    <dd className="font-medium text-emmf-plum">
                      {submittedRecord.data.email} • {submittedRecord.data.phone}
                    </dd>
                  </div>
                  <div>
                    <dt className="font-semibold text-slate-500">Generator / Power</dt>
                    <dd className="font-medium text-emmf-plum">
                      {submittedRecord.data.generatorNeeds}
                    </dd>
                  </div>
                </dl>
              </div>

              <div className="flex flex-col justify-center gap-3 sm:flex-row">
                {!isLiveDelivered && (
                  <button
                    type="button"
                    onClick={() => downloadSubmissionJson(submittedRecord, 'emmf-food-truck')}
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
                <label htmlFor="ft-website">Leave this blank</label>
                <input
                  id="ft-website"
                  type="text"
                  tabIndex={-1}
                  autoComplete="off"
                  value={form._hp}
                  onChange={(e) => updateField('_hp', e.target.value)}
                />
              </div>
              <p className="rounded-xl border border-emmf-purple/15 bg-emmf-lavender/60 px-4 py-3 text-xs leading-relaxed text-slate-700">
                Share your truck details below so our organizing committee can coordinate East Main
                Street placement, quiet generator zones, and health/permitting timelines.
              </p>

              {errors.submit && (
                <div role="alert" className="rounded-xl bg-red-50 p-3 text-sm font-medium text-red-700">
                  {errors.submit}
                </div>
              )}

              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="ft-business" className="block text-xs font-bold uppercase tracking-wide text-slate-700">
                    Business / Truck Name <span className="text-emmf-pink">*</span>
                  </label>
                  <input
                    ref={firstInputRef}
                    id="ft-business"
                    type="text"
                    required
                    value={form.businessName}
                    onChange={(e) => updateField('businessName', e.target.value)}
                    placeholder="e.g., Mason Street Tacos"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-emmf-plum placeholder:text-slate-400 focus:border-emmf-magenta"
                  />
                  {errors.businessName && (
                    <p className="mt-1 text-xs font-medium text-red-600">{errors.businessName}</p>
                  )}
                </div>

                <div>
                  <label htmlFor="ft-contact" className="block text-xs font-bold uppercase tracking-wide text-slate-700">
                    Contact Name <span className="text-emmf-pink">*</span>
                  </label>
                  <input
                    id="ft-contact"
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
                  <label htmlFor="ft-email" className="block text-xs font-bold uppercase tracking-wide text-slate-700">
                    Email Address <span className="text-emmf-pink">*</span>
                  </label>
                  <input
                    id="ft-email"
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

                <div>
                  <label htmlFor="ft-phone" className="block text-xs font-bold uppercase tracking-wide text-slate-700">
                    Phone Number <span className="text-emmf-pink">*</span>
                  </label>
                  <input
                    id="ft-phone"
                    type="tel"
                    required
                    value={form.phone}
                    onChange={(e) => updateField('phone', e.target.value)}
                    placeholder="(513) 555-0199"
                    className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-emmf-plum placeholder:text-slate-400 focus:border-emmf-magenta"
                  />
                  {errors.phone && (
                    <p className="mt-1 text-xs font-medium text-red-600">{errors.phone}</p>
                  )}
                </div>
              </div>

              <div>
                <label htmlFor="ft-cuisine" className="block text-xs font-bold uppercase tracking-wide text-slate-700">
                  Cuisine Type &amp; Menu Highlights <span className="text-emmf-pink">*</span>
                </label>
                <input
                  id="ft-cuisine"
                  type="text"
                  required
                  value={form.cuisineType}
                  onChange={(e) => updateField('cuisineType', e.target.value)}
                  placeholder="e.g., Wood-fired pizza, gourmet grilled cheese, shaved ice & lemonade"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-emmf-plum placeholder:text-slate-400 focus:border-emmf-magenta"
                />
                {errors.cuisineType && (
                  <p className="mt-1 text-xs font-medium text-red-600">{errors.cuisineType}</p>
                )}
              </div>

              <div>
                <label htmlFor="ft-generator" className="block text-xs font-bold uppercase tracking-wide text-slate-700">
                  Generator Specs / Power Needs <span className="text-emmf-pink">*</span>
                </label>
                <input
                  id="ft-generator"
                  type="text"
                  required
                  value={form.generatorNeeds}
                  onChange={(e) => updateField('generatorNeeds', e.target.value)}
                  placeholder="e.g., Quiet Honda inverter generator (~58 dB), or 30A power needed"
                  className="mt-1.5 w-full rounded-xl border border-slate-300 bg-white px-3.5 py-2.5 text-sm text-emmf-plum placeholder:text-slate-400 focus:border-emmf-magenta"
                />
                {errors.generatorNeeds && (
                  <p className="mt-1 text-xs font-medium text-red-600">{errors.generatorNeeds}</p>
                )}
              </div>

              <div>
                <label htmlFor="ft-notes" className="block text-xs font-bold uppercase tracking-wide text-slate-700">
                  Additional Notes (Truck Length, Social Handle, etc.)
                </label>
                <textarea
                  id="ft-notes"
                  rows={3}
                  value={form.notes}
                  onChange={(e) => updateField('notes', e.target.value)}
                  placeholder="Optional: truck/trailer length, serving window side, Instagram handle..."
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
                  {submitting ? 'Saving...' : 'Submit Food Truck Interest'}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
