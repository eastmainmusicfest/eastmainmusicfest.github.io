/**
 * ============================================================================
 * EAST MAIN MUSIC FEST — FORM SUBMISSION SERVICE
 * ============================================================================
 *
 * LIVE MODE (GOOGLE WORKSPACE / WEBHOOK):
 * Set `VITE_FORM_ENDPOINT` (in `.env` or GitHub Actions Variables/Secrets) to
 * your deployed Google Apps Script Web App URL:
 *   https://script.google.com/macros/s/.../exec
 *
 * Google Apps Script Web Apps do not respond to CORS OPTIONS preflight
 * requests, so when posting to `script.google.com` we send a CORS-safelisted
 * `Content-Type: text/plain;charset=utf-8` request with the JSON string body
 * and follow redirects to read the real JSON response.
 *
 * PROTOTYPE MODE (FALLBACK WHEN `VITE_FORM_ENDPOINT` IS BLANK):
 * Submissions are validated and stored locally in the browser's `localStorage`
 * so committee members can demo all forms offline with JSON export.
 *
 * See `google-workspace/SETUP.md` for full Google Sheets + Drive + Gmail setup.
 */

const STORAGE_KEYS = {
  musician: 'emmf_2027_musician_submissions',
  foodTruck: 'emmf_2027_food_truck_submissions',
  sponsor: 'emmf_2027_sponsor_submissions',
  volunteer: 'emmf_2027_volunteer_submissions',
};

const FORM_ENDPOINT = (import.meta.env?.VITE_FORM_ENDPOINT || '').trim();

/**
 * Returns true when a live remote form endpoint (e.g. Google Apps Script) is configured.
 */
export function isLiveFormEndpointConfigured() {
  return Boolean(FORM_ENDPOINT);
}

/**
 * Generates a short human-readable reference ID for confirmation screens.
 */
function createReferenceId(prefix) {
  const random = Math.random().toString(36).substring(2, 7).toUpperCase();
  const stamp = new Date().toISOString().slice(2, 10).replace(/-/g, '');
  return `${prefix}-${stamp}-${random}`;
}

/**
 * Safely persists submission records to localStorage as a client-side backup.
 * Strips oversized base64 image data if localStorage quota is exceeded.
 */
function saveToLocalStorage(storageKey, record) {
  try {
    const existing = JSON.parse(window.localStorage.getItem(storageKey) || '[]');
    existing.unshift(record);
    window.localStorage.setItem(storageKey, JSON.stringify(existing));
    return { savedLocally: true };
  } catch {
    try {
      const compactRecord = {
        ...record,
        data: {
          ...record.data,
          promoImagePreview: record.data?.promoImageName ? '[Stored in downloaded JSON only]' : null,
          venmoQrPreview: record.data?.venmoQrName ? '[Stored in downloaded JSON only]' : null,
        },
      };
      const existing = JSON.parse(window.localStorage.getItem(storageKey) || '[]');
      existing.unshift(compactRecord);
      window.localStorage.setItem(storageKey, JSON.stringify(existing));
      return { savedLocally: true, compacted: true };
    } catch {
      return { savedLocally: false };
    }
  }
}

/**
 * Posts a submission record to the configured remote endpoint.
 * Automatically uses CORS-safelisted `text/plain;charset=utf-8` for Google Apps Script.
 */
async function postToRemoteEndpoint(payload) {
  if (!FORM_ENDPOINT) {
    return { mode: 'prototype-local', remoteDelivered: false };
  }

  const isGoogleAppsScript = /script\.google(usercontent)?\.com/i.test(FORM_ENDPOINT);

  const response = await fetch(FORM_ENDPOINT, {
    method: 'POST',
    redirect: 'follow',
    headers: isGoogleAppsScript
      ? { 'Content-Type': 'text/plain;charset=utf-8' }
      : {
          'Content-Type': 'application/json',
          Accept: 'application/json',
        },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`Submission endpoint returned HTTP ${response.status}. Please try again.`);
  }

  // Parse JSON response when available and check for application-level errors
  let responseData = null;
  try {
    const text = await response.text();
    if (text) {
      responseData = JSON.parse(text);
    }
  } catch {
    // Non-JSON 2xx responses (e.g. generic webhooks) are still treated as success
  }

  if (responseData && responseData.ok === false) {
    throw new Error(responseData.error || 'Could not save your submission. Please try again.');
  }

  return {
    mode: isGoogleAppsScript ? 'google-workspace' : 'remote-webhook',
    remoteDelivered: true,
    remoteMeta: responseData,
  };
}

/**
 * Shared submission pipeline for all 4 EMMF forms.
 */
async function submitFormRecord({ storageKey, prefix, formType, formData }) {
  const { _hp = '', turnstileToken = '', ...cleanData } = formData || {};

  const record = {
    referenceId: createReferenceId(prefix),
    formType,
    submittedAt: new Date().toISOString(),
    data: cleanData,
  };

  // Remote delivery first so network/server errors surface cleanly to the user
  const remoteResult = await postToRemoteEndpoint({ ...record, _hp, turnstileToken });
  const localResult = saveToLocalStorage(storageKey, record);

  return {
    ok: true,
    record,
    ...localResult,
    ...remoteResult,
  };
}

/**
 * Submit a 2027 Musician Registration Application.
 */
export async function submitMusicianApplication(formData) {
  return submitFormRecord({
    storageKey: STORAGE_KEYS.musician,
    prefix: 'EMMF-ACT',
    formType: 'musician-application-2027',
    formData,
  });
}

/**
 * Submit a 2027 Food Truck Interest Form.
 */
export async function submitFoodTruckInterest(formData) {
  return submitFormRecord({
    storageKey: STORAGE_KEYS.foodTruck,
    prefix: 'EMMF-TRUCK',
    formType: 'food-truck-interest-2027',
    formData,
  });
}

/**
 * Submit a 2027 Business Sponsor / Host Venue Inquiry.
 */
export async function submitSponsorInquiry(formData) {
  return submitFormRecord({
    storageKey: STORAGE_KEYS.sponsor,
    prefix: 'EMMF-SPONSOR',
    formType: 'sponsor-inquiry-2027',
    formData,
  });
}

/**
 * Submit a 2027 Volunteer Interest Form.
 */
export async function submitVolunteerInterest(formData) {
  return submitFormRecord({
    storageKey: STORAGE_KEYS.volunteer,
    prefix: 'EMMF-VOL',
    formType: 'volunteer-interest-2027',
    formData,
  });
}

/**
 * Read saved local submissions (useful for committee demos/debugging).
 */
export function getLocalSubmissions(type = 'musician') {
  const key = STORAGE_KEYS[type] || STORAGE_KEYS.musician;
  try {
    return JSON.parse(window.localStorage.getItem(key) || '[]');
  } catch {
    return [];
  }
}

/**
 * Trigger a browser download of a submission record as formatted JSON.
 */
export function downloadSubmissionJson(record, filenamePrefix = 'emmf-submission') {
  const safeId = (record?.referenceId || 'record').toLowerCase();
  const blob = new Blob([JSON.stringify(record, null, 2)], {
    type: 'application/json',
  });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.download = `${filenamePrefix}-${safeId}.json`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
