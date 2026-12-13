/**
 * ============================================================================
 * EAST MAIN MUSIC FEST — FORM SUBMISSION SERVICE
 * ============================================================================
 *
 * PROTOTYPE MODE (DEFAULT):
 * Submissions are validated and stored locally in the browser's `localStorage`
 * so committee members and MADE CDC stakeholders can test forms offline or on
 * GitHub Pages and download clean JSON records.
 *
 * PRODUCTION WIRING GUIDE (FOR MADE CDC / DEVELOPERS):
 * Set `VITE_FORM_ENDPOINT` in your `.env` file (or replace `CONFIG.endpoint`
 * below) to send submissions to any backend:
 *
 * 1) Formspree:
 *    VITE_FORM_ENDPOINT=https://formspree.io/f/your_form_id
 *
 * 2) Google Sheets via Google Apps Script Web App:
 *    Deploy an Apps Script `doPost(e)` web app and set its URL as
 *    VITE_FORM_ENDPOINT (use `mode: 'no-cors'` if needed).
 *
 * 3) Wix Velo HTTP Function (e.g., if MADE CDC connects to their Wix site):
 *    Create `backend/http-functions.js` with `post_emmfSubmission(request)`
 *    and set VITE_FORM_ENDPOINT=https://www.madecdc.org/_functions/emmfSubmission
 *
 * 4) Custom Webhook / n8n / Make.com / Zapier / Local AI Machine API:
 *    Point VITE_FORM_ENDPOINT to your webhook URL to receive JSON payloads.
 */

const STORAGE_KEYS = {
  musician: 'emmf_2027_musician_submissions',
  foodTruck: 'emmf_2027_food_truck_submissions',
};

const FORM_ENDPOINT = import.meta.env?.VITE_FORM_ENDPOINT || '';

/**
 * Generates a short human-readable reference ID for confirmation screens.
 */
function createReferenceId(prefix) {
  const random = Math.random().toString(36).substring(2, 7).toUpperCase();
  const stamp = new Date().toISOString().slice(2, 10).replace(/-/g, '');
  return `${prefix}-${stamp}-${random}`;
}

/**
 * Safely persists submission records to localStorage.
 * Strips oversized base64 image data if localStorage quota is exceeded.
 */
function saveToLocalStorage(storageKey, record) {
  try {
    const existing = JSON.parse(window.localStorage.getItem(storageKey) || '[]');
    existing.unshift(record);
    window.localStorage.setItem(storageKey, JSON.stringify(existing));
    return { savedLocally: true };
  } catch {
    // Fallback if uploaded preview images exceed browser localStorage quota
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
 * Optional remote webhook POST when VITE_FORM_ENDPOINT is configured.
 */
async function postToRemoteEndpoint(payload) {
  if (!FORM_ENDPOINT) {
    return { mode: 'prototype-local', remoteDelivered: false };
  }

  const response = await fetch(FORM_ENDPOINT, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      Accept: 'application/json',
    },
    body: JSON.stringify(payload),
  });

  if (!response.ok) {
    throw new Error(`Submission endpoint returned HTTP ${response.status}`);
  }

  return { mode: 'remote-webhook', remoteDelivered: true };
}

/**
 * Submit a 2027 Musician Registration Application.
 * @param {object} formData
 */
export async function submitMusicianApplication(formData) {
  const record = {
    referenceId: createReferenceId('EMMF-ACT'),
    formType: 'musician-application-2027',
    submittedAt: new Date().toISOString(),
    data: formData,
  };

  const localResult = saveToLocalStorage(STORAGE_KEYS.musician, record);
  const remoteResult = await postToRemoteEndpoint(record);

  return {
    ok: true,
    record,
    ...localResult,
    ...remoteResult,
  };
}

/**
 * Submit a 2027 Food Truck Interest Form.
 * @param {object} formData
 */
export async function submitFoodTruckInterest(formData) {
  const record = {
    referenceId: createReferenceId('EMMF-TRUCK'),
    formType: 'food-truck-interest-2027',
    submittedAt: new Date().toISOString(),
    data: formData,
  };

  const localResult = saveToLocalStorage(STORAGE_KEYS.foodTruck, record);
  const remoteResult = await postToRemoteEndpoint(record);

  return {
    ok: true,
    record,
    ...localResult,
    ...remoteResult,
  };
}

/**
 * Read saved local prototype submissions (useful for committee demos).
 */
export function getLocalSubmissions(type = 'musician') {
  const key = type === 'foodTruck' ? STORAGE_KEYS.foodTruck : STORAGE_KEYS.musician;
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
