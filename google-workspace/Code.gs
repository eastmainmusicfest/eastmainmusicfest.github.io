/**
 * ============================================================================
 * EAST MAIN MUSIC FEST (EMMF) 2027 — GOOGLE WORKSPACE FORMS BACKEND
 * ============================================================================
 *
 * Receives submissions from the EMMF static website (GitHub Pages / Docker)
 * and operationalizes them directly inside Google Sheets, Google Drive & Gmail:
 *
 *   1. Routes each form type into its own formatted tab:
 *        - Musicians
 *        - Food Trucks
 *        - Sponsors & Venues
 *        - Volunteers
 *   2. Saves uploaded Musician Promo Photos & Venmo QR codes into Google Drive
 *      and inserts clickable Drive links into the spreadsheet row.
 *   3. Emails the right committee admins (configured in the "Admin Config" tab)
 *      with Reply-To set to the applicant's email so admins can just hit Reply.
 *   4. Sends an automatic confirmation email with Reference ID to the applicant.
 *
 * FIRST-TIME SETUP (works on EastMainMusicFestTest@gmail.com or production):
 *   1. Sign in to Google Drive / Sheets and create a new Google Sheet named
 *      "EMMF 2027 Operations Hub".
 *   2. Go to Extensions -> Apps Script, paste this entire file, and Save.
 *   3. Select `setupOperationsHub` in the function dropdown and click Run.
 *      (Authorize Sheets, Drive, and Gmail permissions when prompted.)
 *   4. Review the "Admin Config" tab in your Sheet to customize admin emails.
 *   5. Click Deploy -> New deployment -> Web app:
 *        - Execute as: Me
 *        - Who has access: Anyone
 *   6. Copy the Web App URL (.../exec) and set it as `VITE_FORM_ENDPOINT`.
 *
 * See google-workspace/SETUP.md in the repo for the complete step-by-step guide.
 */

var CONFIG_SHEET_NAME = 'Admin Config';

var TABS = {
  musicians: 'Musicians',
  foodTrucks: 'Food Trucks',
  sponsors: 'Sponsors & Venues',
  volunteers: 'Volunteers',
};

var FORM_TYPES = {
  MUSICIAN: 'musician-application-2027',
  FOOD_TRUCK: 'food-truck-interest-2027',
  SPONSOR: 'sponsor-inquiry-2027',
  VOLUNTEER: 'volunteer-interest-2027',
};

// Lightweight abuse-prevention constants
var MAX_IMAGE_BYTES = 5 * 1024 * 1024; // 5 MB max per uploaded image
var MAX_CELL_CHARS = 2000; // Prevent oversized text payloads in spreadsheet cells
var ALLOWED_IMAGE_MIME_TYPES = {
  'image/jpeg': '.jpg',
  'image/jpg': '.jpg',
  'image/png': '.png',
  'image/webp': '.webp',
};
var MIN_QUOTA_FOR_AUTOREPLY = 20; // Reserve last 20 daily emails strictly for admin alerts
var MAX_PER_EMAIL_PER_HOUR = 2; // Max submissions per email + form type per hour
var MAX_GLOBAL_PER_HOUR = 60; // Global hourly burst safety cap
var RATE_WINDOW_SECONDS = 3600; // 1 hour

function getTurnstileSecret_() {
  try {
    return String(
      PropertiesService.getScriptProperties().getProperty('TURNSTILE_SECRET_KEY') || ''
    ).trim();
  } catch (e) {
    return '';
  }
}

function getOwnerEmailFallback_() {
  try {
    var email = Session.getEffectiveUser().getEmail();
    if (email && email.indexOf('@') !== -1) return email;
  } catch (e) {
    // Ignore if unavailable
  }
  return 'EastMainMusicFestTest@gmail.com';
}

function buildDefaultConfig_(ownerEmail) {
  return [
    ['Setting', 'Value', 'Notes (Safe for committee members to edit anytime)'],
    ['Event Name', 'East Main Music Fest 2027', 'Used in email subjects and confirmation messages'],
    ['Event Date & Time', 'Saturday, October 9, 2027 • 3:00 PM – 7:00 PM', 'Shown in applicant confirmation emails'],
    ['Primary Reply-To Email', ownerEmail, 'Shown in applicant confirmation emails'],
    ['Default Admin Emails', ownerEmail, 'Comma-separated emails notified on ALL submissions'],
    ['Musician Lead Emails', '', 'Optional extra comma-separated emails for Musician applications'],
    ['Food Truck Lead Emails', '', 'Optional extra comma-separated emails for Food Truck forms'],
    ['Sponsor Lead Emails', '', 'Optional extra comma-separated emails for Sponsor/Host inquiries'],
    ['Volunteer Lead Emails', '', 'Optional extra comma-separated emails for Volunteer sign-ups'],
    ['Send Applicant Auto-Reply', 'TRUE', 'Set to TRUE or FALSE to toggle automatic confirmation emails'],
    ['Pause Submissions', 'FALSE', 'Emergency switch: set to TRUE to temporarily pause all web form submissions'],
    ['Artist Media Drive Folder ID', '', 'Auto-created by setupOperationsHub(); stores promo photos & Venmo QRs'],
  ];
}

var SHEET_DEFINITIONS = {};

SHEET_DEFINITIONS[TABS.musicians] = {
  headerColor: '#2E3192',
  statusColumn: 2,
  statusOptions: ['New', 'Reviewing', 'Approved', 'Scheduled', 'Waitlist', 'Declined'],
  headers: [
    'Submitted At',
    'Status',
    'Reference ID',
    'Band / Act Name',
    'Contact Full Name',
    'Email',
    'Mobile Number',
    'Age Group',
    'Parent / Guardian',
    'Act Description & Genre',
    'Setup / Tear-Down',
    'Equipment List',
    'Available 3–7 PM?',
    'Time Restrictions',
    'Instagram',
    'Facebook',
    'TikTok / Website',
    'Audio / Video Sample',
    'Promo Kit Opt-In',
    'Tip Signage Ready',
    'Tip Signage Notes',
    'Promo Photo (Drive Link)',
    'Venmo QR (Drive Link)',
    'All 5 Agreements Confirmed',
    'Assigned Venue',
    'Assigned Time Slot',
    'Committee Notes',
  ],
};

SHEET_DEFINITIONS[TABS.foodTrucks] = {
  headerColor: '#F25C3B',
  statusColumn: 2,
  statusOptions: ['New', 'Reviewing', 'Invited', 'Confirmed', 'Waitlist', 'Declined'],
  headers: [
    'Submitted At',
    'Status',
    'Reference ID',
    'Business / Truck Name',
    'Contact Name',
    'Email',
    'Phone',
    'Cuisine & Menu Highlights',
    'Generator / Power Needs',
    'Additional Notes',
    'Assigned Zone',
    'Permit Verified',
    'Committee Notes',
  ],
};

SHEET_DEFINITIONS[TABS.sponsors] = {
  headerColor: '#C2185B',
  statusColumn: 2,
  statusOptions: ['New', 'Contacted', 'Committed', 'Invoiced', 'Paid / Confirmed', 'Declined'],
  headers: [
    'Submitted At',
    'Status',
    'Reference ID',
    'Business / Organization',
    'Contact Name',
    'Email',
    'Phone',
    'Interest Type',
    'Preferred Tier / Level',
    'Message / Notes',
    'Committee Owner',
    'Follow-Up Notes',
  ],
};

SHEET_DEFINITIONS[TABS.volunteers] = {
  headerColor: '#5B2C8E',
  statusColumn: 2,
  statusOptions: ['New', 'Confirmed', 'Shift Assigned', 'Withdrawn'],
  headers: [
    'Submitted At',
    'Status',
    'Reference ID',
    'Full Name',
    'Email',
    'Phone',
    'Preferred Role',
    'Availability Notes',
    'Additional Notes',
    'Assigned Shift',
    'Committee Notes',
  ],
};

/**
 * ONE-CLICK INITIALIZER:
 * Run this once from the Apps Script editor to build all tabs, headers,
 * status dropdowns, and the Google Drive Artist Media folder.
 */
function setupOperationsHub() {
  var ss = SpreadsheetApp.getActiveSpreadsheet();
  var ownerEmail = getOwnerEmailFallback_();

  // 1. Create or ensure each data tab
  Object.keys(SHEET_DEFINITIONS).forEach(function (tabName) {
    ensureDataSheet_(ss, tabName, SHEET_DEFINITIONS[tabName]);
  });

  // 2. Create or ensure Admin Config tab
  var configSheet = ss.getSheetByName(CONFIG_SHEET_NAME);
  if (!configSheet) {
    var defaultConfig = buildDefaultConfig_(ownerEmail);
    configSheet = ss.insertSheet(CONFIG_SHEET_NAME);
    configSheet.getRange(1, 1, defaultConfig.length, 3).setValues(defaultConfig);
    configSheet.setFrozenRows(1);
    configSheet
      .getRange(1, 1, 1, 3)
      .setBackground('#141124')
      .setFontColor('#FFFFFF')
      .setFontWeight('bold');
    configSheet.setColumnWidth(1, 240);
    configSheet.setColumnWidth(2, 340);
    configSheet.setColumnWidth(3, 440);
  }

  // 3. Auto-create Google Drive folder for Musician uploads if missing
  var cfg = readConfig_(ss);
  if (!cfg['Artist Media Drive Folder ID']) {
    var folder = DriveApp.createFolder('EMMF 2027 Artist Media');
    writeConfigValue_(ss, 'Artist Media Drive Folder ID', folder.getId());
  }

  // 4. Remove untouched default "Sheet1" if empty
  var defaultSheet = ss.getSheetByName('Sheet1');
  if (defaultSheet && ss.getSheets().length > 1 && defaultSheet.getLastRow() === 0) {
    ss.deleteSheet(defaultSheet);
  }

  Logger.log(
    'EMMF 2027 Operations Hub setup complete for ' + ownerEmail + '! Sheet URL: ' + ss.getUrl()
  );
}

/**
 * Health check endpoint — open the Web App URL in a browser to verify deployment.
 */
function doGet() {
  return jsonResponse_({
    ok: true,
    service: 'East Main Music Fest 2027 Forms Backend',
    status: 'ready',
    turnstileRequired: Boolean(getTurnstileSecret_()),
    timestamp: new Date().toISOString(),
  });
}

/**
 * Main webhook receiver for all EMMF website forms.
 * Expects POST body as JSON string (sent with Content-Type: text/plain;charset=utf-8
 * to avoid browser CORS preflight rejections on Apps Script Web Apps).
 */
function doPost(e) {
  var lock = LockService.getScriptLock();
  try {
    lock.waitLock(20000);
  } catch (lockErr) {
    return jsonResponse_({
      ok: false,
      error: 'Server is busy processing another submission. Please try again in a moment.',
    });
  }

  try {
    var rawBody = e && e.postData && e.postData.contents ? e.postData.contents : '';
    if (!rawBody) {
      return jsonResponse_({ ok: false, error: 'Empty submission payload.' });
    }

    var payload = JSON.parse(rawBody);
    var data = payload.data || {};

    // Honeypot anti-spam check: silently accept bots without saving or emailing
    if (payload._hp || data._hp || data.websiteTrap) {
      return jsonResponse_({
        ok: true,
        referenceId: payload.referenceId || 'EMMF-IGNORED',
        savedToSheet: false,
      });
    }

    var ss = SpreadsheetApp.getActiveSpreadsheet();
    var cfg = readConfig_(ss);

    // 1. Optional emergency pause switch in Admin Config
    if (String(cfg['Pause Submissions'] || 'FALSE').toUpperCase() === 'TRUE') {
      return jsonResponse_({
        ok: false,
        error:
          'Online submissions are temporarily paused. Please email ' +
          (cfg['Primary Reply-To Email'] || getOwnerEmailFallback_()) +
          ' directly.',
      });
    }

    // 2. Cloudflare Turnstile verification (active whenever TURNSTILE_SECRET_KEY is set in Script Properties)
    var turnstileCheck = verifyTurnstile_(payload.turnstileToken);
    if (!turnstileCheck.ok) {
      return jsonResponse_({ ok: false, error: turnstileCheck.error });
    }

    var formType = String(payload.formType || '');
    var referenceId = String(payload.referenceId || createFallbackRef_());
    var submittedAt = payload.submittedAt ? new Date(payload.submittedAt) : new Date();

    // 3. Per-email & global hourly rate limit guard
    var rateCheck = checkRateLimit_(formType, data.email);
    if (!rateCheck.ok) {
      return jsonResponse_({ ok: false, error: rateCheck.error });
    }

    var result;
    if (formType === FORM_TYPES.MUSICIAN) {
      result = handleMusician_(ss, cfg, referenceId, submittedAt, data);
    } else if (formType === FORM_TYPES.FOOD_TRUCK) {
      result = handleFoodTruck_(ss, cfg, referenceId, submittedAt, data);
    } else if (formType === FORM_TYPES.SPONSOR) {
      result = handleSponsor_(ss, cfg, referenceId, submittedAt, data);
    } else if (formType === FORM_TYPES.VOLUNTEER) {
      result = handleVolunteer_(ss, cfg, referenceId, submittedAt, data);
    } else {
      return jsonResponse_({ ok: false, error: 'Unsupported formType: ' + formType });
    }

    return jsonResponse_({
      ok: true,
      referenceId: referenceId,
      formType: formType,
      savedToSheet: true,
      tabName: result.tabName,
      adminNotified: result.adminNotified,
      applicantConfirmed: result.applicantConfirmed,
      warnings: result.warnings,
    });
  } catch (err) {
    Logger.log('doPost error: ' + err + '\n' + (err.stack || ''));
    return jsonResponse_({
      ok: false,
      error: 'Unable to record submission: ' + err.message,
    });
  } finally {
    lock.releaseLock();
  }
}

/* ============================================================================
 * FORM HANDLERS
 * ========================================================================== */

function handleMusician_(ss, cfg, referenceId, submittedAt, d) {
  var tabName = TABS.musicians;
  var sheet = ensureDataSheet_(ss, tabName, SHEET_DEFINITIONS[tabName]);
  var warnings = [];

  var actLabel = d.organizationName || d.fullName || 'Unnamed Act';
  var promoUrl = '';
  var venmoUrl = '';

  // Save uploaded base64 images to Google Drive if provided
  if (d.promoImagePreview || d.venmoQrPreview) {
    try {
      var artistFolder = getOrCreateArtistFolder_(ss, cfg, actLabel + ' (' + referenceId + ')');
      if (d.promoImagePreview) {
        promoUrl = saveDataUrlToDrive_(
          artistFolder,
          d.promoImagePreview,
          d.promoImageName || 'promo-photo.jpg',
          'promo-'
        );
      }
      if (d.venmoQrPreview) {
        venmoUrl = saveDataUrlToDrive_(
          artistFolder,
          d.venmoQrPreview,
          d.venmoQrName || 'venmo-qr.png',
          'venmo-qr-'
        );
      }
    } catch (driveErr) {
      warnings.push('Image upload warning: ' + driveErr.message);
      Logger.log('Drive save failed: ' + driveErr);
    }
  }

  var agreements = d.agreements || {};
  var allAgreed =
    Boolean(agreements.setupTeardown) &&
    Boolean(agreements.communityTips) &&
    Boolean(agreements.holdHarmless) &&
    Boolean(agreements.familyFriendly) &&
    Boolean(agreements.indemnify);

  var row = [
    submittedAt,
    'New',
    safeCell_(referenceId),
    safeCell_(d.organizationName || ''),
    safeCell_(d.fullName || ''),
    safeCell_(d.email || ''),
    safeCell_(d.mobileNumber || ''),
    d.ageGroup === 'under18' ? 'Under 18' : '18+',
    safeCell_(d.parentGuardianName || ''),
    safeCell_(d.actDescription || ''),
    safeCell_(d.setupTeardownEstimate || ''),
    safeCell_(d.equipmentList || ''),
    d.availableFullWindow === 'yes' ? 'Yes (3–7 PM)' : 'No (Restrictions)',
    safeCell_(d.timeRestrictions || ''),
    safeCell_(d.instagramHandle || ''),
    safeCell_(d.facebookUrl || ''),
    safeCell_(d.tiktokOrWebsite || ''),
    safeCell_(d.mediaSampleUrl || ''),
    d.optInPromoKit ? 'Yes' : 'No',
    d.tipSignageReady ? 'Yes' : 'Not Yet',
    safeCell_(d.tipSignageNotes || ''),
    promoUrl || (d.promoImageName ? 'Upload pending (' + d.promoImageName + ')' : ''),
    venmoUrl || (d.venmoQrName ? 'Upload pending (' + d.venmoQrName + ')' : ''),
    allAgreed ? 'Yes (5/5)' : 'Incomplete',
    '', // Assigned Venue
    '', // Assigned Time Slot
    '', // Committee Notes
  ];

  var rowIndex = appendRowWithStatus_(sheet, row, SHEET_DEFINITIONS[tabName]);

  var summaryLines = [
    ['Reference ID', referenceId],
    ['Act / Band', actLabel],
    ['Primary Contact', d.fullName || ''],
    ['Email', d.email || ''],
    ['Mobile', d.mobileNumber || ''],
    [
      'Age Group',
      d.ageGroup === 'under18'
        ? 'Under 18 (Guardian: ' + (d.parentGuardianName || 'N/A') + ')'
        : '18 or older',
    ],
    ['Act & Genre', d.actDescription || ''],
    [
      'Availability',
      d.availableFullWindow === 'yes'
        ? 'Anytime 3:00–7:00 PM'
        : 'Restrictions: ' + (d.timeRestrictions || ''),
    ],
    ['Setup / Tear-Down', d.setupTeardownEstimate || ''],
    ['Equipment', d.equipmentList || ''],
    ['Instagram', d.instagramHandle || '—'],
    ['Facebook', d.facebookUrl || '—'],
    ['TikTok / Website', d.tiktokOrWebsite || '—'],
    ['Audio/Video Sample', d.mediaSampleUrl || '—'],
    ['Promo Kit Opt-In', d.optInPromoKit ? 'Yes' : 'No'],
    [
      'Tip Signage Ready',
      (d.tipSignageReady ? 'Yes' : 'Not yet') +
        (d.tipSignageNotes ? ' — ' + d.tipSignageNotes : ''),
    ],
    ['Promo Photo', promoUrl || 'Not provided'],
    ['Venmo QR Code', venmoUrl || 'Not provided'],
  ];

  var adminNotified = sendAdminEmail_(
    ss,
    cfg,
    'Musician Lead Emails',
    '[EMMF 2027] New Musician Application: ' + actLabel,
    'New 2027 Musician Application',
    summaryLines,
    d.email,
    tabName,
    rowIndex,
    warnings
  );

  var applicantConfirmed = sendApplicantConfirmation_(
    cfg,
    d.email,
    d.fullName || actLabel,
    'We received your East Main Music Fest 2027 Musician Application!',
    referenceId,
    'Thank you for applying to perform at ' +
      cfg['Event Name'] +
      ' on ' +
      cfg['Event Date & Time'] +
      ' along East Main Street in Downtown Mason! Our volunteer organizing committee will review your application and follow up with schedule and porch/venue assignments as we finalize the 2027 lineup.',
    [
      ['Reference ID', referenceId],
      ['Act / Performer', actLabel],
      [
        'Availability',
        d.availableFullWindow === 'yes'
          ? 'Anytime 3:00–7:00 PM'
          : d.timeRestrictions || 'Restricted',
      ],
      ['Promo Photo', promoUrl ? 'Received' : 'None uploaded'],
      ['Venmo QR', venmoUrl ? 'Received' : 'None uploaded'],
    ],
    warnings
  );

  return {
    tabName: tabName,
    adminNotified: adminNotified,
    applicantConfirmed: applicantConfirmed,
    warnings: warnings,
  };
}

function handleFoodTruck_(ss, cfg, referenceId, submittedAt, d) {
  var tabName = TABS.foodTrucks;
  var sheet = ensureDataSheet_(ss, tabName, SHEET_DEFINITIONS[tabName]);
  var warnings = [];

  var row = [
    submittedAt,
    'New',
    safeCell_(referenceId),
    safeCell_(d.businessName || ''),
    safeCell_(d.contactName || ''),
    safeCell_(d.email || ''),
    safeCell_(d.phone || ''),
    safeCell_(d.cuisineType || ''),
    safeCell_(d.generatorNeeds || ''),
    safeCell_(d.notes || ''),
    '', // Assigned Zone
    '', // Permit Verified
    '', // Committee Notes
  ];

  var rowIndex = appendRowWithStatus_(sheet, row, SHEET_DEFINITIONS[tabName]);

  var summaryLines = [
    ['Reference ID', referenceId],
    ['Truck / Business', d.businessName || ''],
    ['Contact Name', d.contactName || ''],
    ['Email', d.email || ''],
    ['Phone', d.phone || ''],
    ['Cuisine & Menu', d.cuisineType || ''],
    ['Generator / Power', d.generatorNeeds || ''],
    ['Notes', d.notes || '—'],
  ];

  var adminNotified = sendAdminEmail_(
    ss,
    cfg,
    'Food Truck Lead Emails',
    '[EMMF 2027] New Food Truck Interest: ' + (d.businessName || 'Vendor'),
    'New 2027 Food Truck Interest',
    summaryLines,
    d.email,
    tabName,
    rowIndex,
    warnings
  );

  var applicantConfirmed = sendApplicantConfirmation_(
    cfg,
    d.email,
    d.contactName || d.businessName,
    'We received your East Main Music Fest 2027 Food Truck Interest!',
    referenceId,
    'Thank you for your interest in serving at ' +
      cfg['Event Name'] +
      ' on ' +
      cfg['Event Date & Time'] +
      '! Our committee has logged your truck details and will follow up with placement zones, load-in instructions, and permitting timelines.',
    [
      ['Reference ID', referenceId],
      ['Truck / Business', d.businessName || ''],
      ['Cuisine', d.cuisineType || ''],
      ['Generator / Power', d.generatorNeeds || ''],
    ],
    warnings
  );

  return {
    tabName: tabName,
    adminNotified: adminNotified,
    applicantConfirmed: applicantConfirmed,
    warnings: warnings,
  };
}

function handleSponsor_(ss, cfg, referenceId, submittedAt, d) {
  var tabName = TABS.sponsors;
  var sheet = ensureDataSheet_(ss, tabName, SHEET_DEFINITIONS[tabName]);
  var warnings = [];

  var row = [
    submittedAt,
    'New',
    safeCell_(referenceId),
    safeCell_(d.businessName || ''),
    safeCell_(d.contactName || ''),
    safeCell_(d.email || ''),
    safeCell_(d.phone || ''),
    safeCell_(d.interestType || ''),
    safeCell_(d.preferredTier || ''),
    safeCell_(d.notes || ''),
    '', // Committee Owner
    '', // Follow-Up Notes
  ];

  var rowIndex = appendRowWithStatus_(sheet, row, SHEET_DEFINITIONS[tabName]);

  var summaryLines = [
    ['Reference ID', referenceId],
    ['Business / Org', d.businessName || ''],
    ['Contact Name', d.contactName || ''],
    ['Email', d.email || ''],
    ['Phone', d.phone || '—'],
    ['Interest Type', d.interestType || ''],
    ['Preferred Tier', d.preferredTier || '—'],
    ['Notes', d.notes || '—'],
  ];

  var adminNotified = sendAdminEmail_(
    ss,
    cfg,
    'Sponsor Lead Emails',
    '[EMMF 2027] New Business / Sponsor Inquiry: ' + (d.businessName || 'Partner'),
    'New 2027 Business / Sponsor Inquiry',
    summaryLines,
    d.email,
    tabName,
    rowIndex,
    warnings
  );

  var applicantConfirmed = sendApplicantConfirmation_(
    cfg,
    d.email,
    d.contactName || d.businessName,
    'Thank you for inquiring about partnering with East Main Music Fest 2027!',
    referenceId,
    'Thank you for reaching out about supporting ' +
      cfg['Event Name'] +
      ' on ' +
      cfg['Event Date & Time'] +
      '! A member of our organizing committee (in partnership with MADE CDC) will follow up with you shortly to discuss sponsorship, hosting a porch/patio stage, or supporting the 2027 Musician Cash Prize Pot.',
    [
      ['Reference ID', referenceId],
      ['Business / Org', d.businessName || ''],
      ['Interest', d.interestType || ''],
      ['Preferred Tier', d.preferredTier || 'Not specified'],
    ],
    warnings
  );

  return {
    tabName: tabName,
    adminNotified: adminNotified,
    applicantConfirmed: applicantConfirmed,
    warnings: warnings,
  };
}

function handleVolunteer_(ss, cfg, referenceId, submittedAt, d) {
  var tabName = TABS.volunteers;
  var sheet = ensureDataSheet_(ss, tabName, SHEET_DEFINITIONS[tabName]);
  var warnings = [];

  var row = [
    submittedAt,
    'New',
    safeCell_(referenceId),
    safeCell_(d.fullName || ''),
    safeCell_(d.email || ''),
    safeCell_(d.phone || ''),
    safeCell_(d.preferredRole || ''),
    safeCell_(d.availability || ''),
    safeCell_(d.notes || ''),
    '', // Assigned Shift
    '', // Committee Notes
  ];

  var rowIndex = appendRowWithStatus_(sheet, row, SHEET_DEFINITIONS[tabName]);

  var summaryLines = [
    ['Reference ID', referenceId],
    ['Volunteer Name', d.fullName || ''],
    ['Email', d.email || ''],
    ['Phone', d.phone || '—'],
    ['Preferred Role', d.preferredRole || ''],
    ['Availability', d.availability || '—'],
    ['Notes', d.notes || '—'],
  ];

  var adminNotified = sendAdminEmail_(
    ss,
    cfg,
    'Volunteer Lead Emails',
    '[EMMF 2027] New Volunteer Interest: ' + (d.fullName || 'Volunteer'),
    'New 2027 Volunteer Sign-Up',
    summaryLines,
    d.email,
    tabName,
    rowIndex,
    warnings
  );

  var applicantConfirmed = sendApplicantConfirmation_(
    cfg,
    d.email,
    d.fullName,
    'Thanks for joining the East Main Music Fest 2027 Volunteer List!',
    referenceId,
    'Thank you for offering to help make ' +
      cfg['Event Name'] +
      ' come alive on ' +
      cfg['Event Date & Time'] +
      '! You are on our early volunteer interest list, and we will reach out when formal shift sign-ups open in Spring 2027.',
    [
      ['Reference ID', referenceId],
      ['Preferred Role', d.preferredRole || 'Anywhere needed'],
      ['Availability', d.availability || 'Flexible'],
    ],
    warnings
  );

  return {
    tabName: tabName,
    adminNotified: adminNotified,
    applicantConfirmed: applicantConfirmed,
    warnings: warnings,
  };
}

/* ============================================================================
 * SHEET, DRIVE & EMAIL HELPERS
 * ========================================================================== */

function ensureDataSheet_(ss, tabName, def) {
  var sheet = ss.getSheetByName(tabName);
  if (!sheet) {
    sheet = ss.insertSheet(tabName);
  }
  if (sheet.getLastRow() === 0) {
    sheet.getRange(1, 1, 1, def.headers.length).setValues([def.headers]);
    sheet.setFrozenRows(1);
    sheet
      .getRange(1, 1, 1, def.headers.length)
      .setBackground(def.headerColor)
      .setFontColor('#FFFFFF')
      .setFontWeight('bold')
      .setWrap(true);
    sheet.setRowHeight(1, 32);
    for (var c = 1; c <= def.headers.length; c++) {
      sheet.setColumnWidth(c, c === 1 ? 155 : 175);
    }
  }
  return sheet;
}

function appendRowWithStatus_(sheet, rowValues, def) {
  var nextRow = sheet.getLastRow() + 1;
  var range = sheet.getRange(nextRow, 1, 1, rowValues.length);
  range.setValues([rowValues]);
  sheet.getRange(nextRow, 1).setNumberFormat('yyyy-mm-dd hh:mm');

  if (def.statusColumn && def.statusOptions && def.statusOptions.length > 0) {
    var rule = SpreadsheetApp.newDataValidation()
      .requireValueInList(def.statusOptions, true)
      .setAllowInvalid(true)
      .build();
    sheet.getRange(nextRow, def.statusColumn).setDataValidation(rule);
  }

  return nextRow;
}

function readConfig_(ss) {
  var ownerEmail = getOwnerEmailFallback_();
  var map = {
    'Event Name': 'East Main Music Fest 2027',
    'Event Date & Time': 'Saturday, October 9, 2027 • 3:00 PM – 7:00 PM',
    'Primary Reply-To Email': ownerEmail,
    'Default Admin Emails': ownerEmail,
    'Musician Lead Emails': '',
    'Food Truck Lead Emails': '',
    'Sponsor Lead Emails': '',
    'Volunteer Lead Emails': '',
    'Send Applicant Auto-Reply': 'TRUE',
    'Pause Submissions': 'FALSE',
    'Artist Media Drive Folder ID': '',
  };

  var sheet = ss.getSheetByName(CONFIG_SHEET_NAME);
  if (!sheet || sheet.getLastRow() < 2) return map;

  var rows = sheet.getRange(2, 1, sheet.getLastRow() - 1, 2).getValues();
  rows.forEach(function (pair) {
    var key = String(pair[0] || '').trim();
    var val = String(pair[1] === null || pair[1] === undefined ? '' : pair[1]).trim();
    if (key) {
      map[key] = val;
    }
  });
  return map;
}

function writeConfigValue_(ss, key, value) {
  var sheet = ss.getSheetByName(CONFIG_SHEET_NAME);
  if (!sheet) return;
  var lastRow = sheet.getLastRow();
  if (lastRow >= 2) {
    var keys = sheet.getRange(2, 1, lastRow - 1, 1).getValues();
    for (var i = 0; i < keys.length; i++) {
      if (String(keys[i][0]).trim() === key) {
        sheet.getRange(i + 2, 2).setValue(value);
        return;
      }
    }
  }
  sheet.appendRow([key, value, '']);
}

function getOrCreateArtistFolder_(ss, cfg, subfolderName) {
  var rootFolder;
  var folderId = cfg['Artist Media Drive Folder ID'];
  if (folderId) {
    try {
      rootFolder = DriveApp.getFolderById(folderId);
    } catch (e) {
      rootFolder = null;
    }
  }
  if (!rootFolder) {
    rootFolder = DriveApp.createFolder('EMMF 2027 Artist Media');
    writeConfigValue_(ss, 'Artist Media Drive Folder ID', rootFolder.getId());
  }

  var safeName = String(subfolderName || 'Artist')
    .replace(/[\\/:*?"<>|]+/g, '-')
    .slice(0, 90);
  return rootFolder.createFolder(safeName);
}

function saveDataUrlToDrive_(folder, dataUrl, originalName, prefix) {
  var match = String(dataUrl).match(/^data:(image\/[a-zA-Z0-9.+-]+);base64,(.+)$/);
  if (!match) return '';

  var mimeType = match[1].toLowerCase();
  var ext = ALLOWED_IMAGE_MIME_TYPES[mimeType];
  if (!ext) {
    throw new Error('Unsupported image type (' + mimeType + '). Only JPG, PNG, and WebP are allowed.');
  }

  var base64Body = match[2];
  var bytes = Utilities.base64Decode(base64Body);
  if (bytes.length > MAX_IMAGE_BYTES) {
    throw new Error('Uploaded image exceeds the 5 MB size limit.');
  }

  var cleanName = String(originalName || 'upload' + ext)
    .replace(/[^a-zA-Z0-9._-]+/g, '-')
    .slice(0, 60);
  if (!/\.(jpe?g|png|webp)$/i.test(cleanName)) {
    cleanName = cleanName + ext;
  }
  var fileName = (prefix || '') + cleanName;

  var blob = Utilities.newBlob(bytes, mimeType, fileName);
  var file = folder.createFile(blob);
  return file.getUrl();
}

function verifyTurnstile_(token) {
  var secretKey = getTurnstileSecret_();
  if (!secretKey) {
    return { ok: true, enforced: false };
  }

  var cleanToken = String(token || '').trim();
  if (!cleanToken) {
    return {
      ok: false,
      error: 'Please complete the security check before submitting.',
    };
  }

  try {
    var response = UrlFetchApp.fetch('https://challenges.cloudflare.com/turnstile/v0/siteverify', {
      method: 'post',
      payload: {
        secret: secretKey,
        response: cleanToken,
      },
      muteHttpExceptions: true,
    });
    var result = JSON.parse(response.getContentText() || '{}');
    if (result && result.success === true) {
      return { ok: true, enforced: true };
    }
    Logger.log('Turnstile verification rejected: ' + JSON.stringify(result));
    return {
      ok: false,
      error: 'Security verification failed or expired. Please try submitting again.',
    };
  } catch (err) {
    Logger.log('Turnstile verification error: ' + err);
    return {
      ok: false,
      error: 'Could not verify security check right now. Please try again in a moment.',
    };
  }
}

function checkRateLimit_(formType, email) {
  try {
    var cache = CacheService.getScriptCache();

    // Global hourly burst cap
    var globalKey = 'emmf_rl_global';
    var globalCount = parseInt(cache.get(globalKey) || '0', 10) || 0;
    if (globalCount >= MAX_GLOBAL_PER_HOUR) {
      return {
        ok: false,
        error: 'Too many submissions right now. Please try again in a few minutes.',
      };
    }

    // Per-email + formType hourly cap (prevents duplicates & manual spam)
    var normalizedEmail = String(email || '').trim().toLowerCase();
    var emailKey = '';
    var emailCount = 0;
    if (normalizedEmail) {
      var hashBytes = Utilities.computeDigest(
        Utilities.DigestAlgorithm.SHA_256,
        formType + ':' + normalizedEmail
      );
      var hashHex = hashBytes
        .map(function (b) {
          return ('0' + ((b + 256) % 256).toString(16)).slice(-2);
        })
        .join('')
        .slice(0, 24);
      emailKey = 'emmf_rl_' + hashHex;
      emailCount = parseInt(cache.get(emailKey) || '0', 10) || 0;
      if (emailCount >= MAX_PER_EMAIL_PER_HOUR) {
        return {
          ok: false,
          error:
            'We already received a recent submission from this email address. Please wait a bit before submitting again, or email us directly.',
        };
      }
    }

    cache.put(globalKey, String(globalCount + 1), RATE_WINDOW_SECONDS);
    if (emailKey) {
      cache.put(emailKey, String(emailCount + 1), RATE_WINDOW_SECONDS);
    }
    return { ok: true };
  } catch (err) {
    Logger.log('Rate limit cache warning: ' + err);
    return { ok: true };
  }
}

function parseEmailList_(raw) {
  return String(raw || '')
    .split(/[,\n;]+/)
    .map(function (s) {
      return s.trim();
    })
    .filter(function (s) {
      return s && s.indexOf('@') !== -1;
    });
}

function sendAdminEmail_(
  ss,
  cfg,
  leadConfigKey,
  subject,
  heading,
  rows,
  replyToEmail,
  tabName,
  rowIndex,
  warnings
) {
  try {
    var recipients = parseEmailList_(cfg['Default Admin Emails'])
      .concat(parseEmailList_(cfg[leadConfigKey]))
      .filter(function (email, idx, arr) {
        return arr.indexOf(email) === idx;
      });

    if (recipients.length === 0) return false;

    var sheetObj = ss.getSheetByName(tabName);
    var sheetLink = ss.getUrl() + (sheetObj ? '#gid=' + sheetObj.getSheetId() : '');

    var textBody =
      heading +
      '\n\n' +
      rows
        .map(function (r) {
          return r[0] + ': ' + r[1];
        })
        .join('\n') +
      '\n\nView in Google Sheet (' +
      tabName +
      ', Row ' +
      rowIndex +
      '): ' +
      sheetLink;

    var htmlRows = rows
      .map(function (r) {
        var val = String(r[1] || '');
        var formattedVal =
          val.indexOf('http://') === 0 || val.indexOf('https://') === 0
            ? '<a href="' + escapeHtml_(val) + '">' + escapeHtml_(val) + '</a>'
            : escapeHtml_(val).replace(/\n/g, '<br>');
        return (
          '<tr>' +
          '<td style="padding:8px 12px;border-bottom:1px solid #eee;font-weight:700;color:#2E3192;width:180px;vertical-align:top;">' +
          escapeHtml_(r[0]) +
          '</td>' +
          '<td style="padding:8px 12px;border-bottom:1px solid #eee;color:#141124;">' +
          formattedVal +
          '</td>' +
          '</tr>'
        );
      })
      .join('');

    var htmlBody =
      '<div style="font-family:Arial,Helvetica,sans-serif;max-width:640px;margin:0 auto;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden;">' +
      '<div style="background:linear-gradient(135deg,#2E3192,#C2185B);color:#ffffff;padding:20px 24px;">' +
      '<div style="font-size:11px;letter-spacing:1.5px;text-transform:uppercase;opacity:0.85;">East Main Music Fest 2027 • Admin Notification</div>' +
      '<h2 style="margin:6px 0 0;font-size:20px;">' +
      escapeHtml_(heading) +
      '</h2>' +
      '</div>' +
      '<div style="padding:20px 24px;background:#ffffff;">' +
      '<table style="width:100%;border-collapse:collapse;font-size:14px;">' +
      htmlRows +
      '</table>' +
      '<div style="margin-top:20px;">' +
      '<a href="' +
      escapeHtml_(sheetLink) +
      '" style="display:inline-block;background:#2E3192;color:#ffffff;text-decoration:none;padding:10px 18px;border-radius:999px;font-weight:700;font-size:13px;">Open "' +
      escapeHtml_(tabName) +
      '" Tab (Row ' +
      rowIndex +
      ')</a>' +
      '</div>' +
      '<p style="margin-top:16px;font-size:12px;color:#64748b;">Tip: Hit Reply in Gmail to respond directly to the applicant.</p>' +
      '</div></div>';

    var options = {
      name: cfg['Event Name'] || 'East Main Music Fest',
      htmlBody: htmlBody,
    };
    if (replyToEmail && String(replyToEmail).indexOf('@') !== -1) {
      options.replyTo = String(replyToEmail).trim();
    }

    MailApp.sendEmail(recipients.join(','), subject, textBody, options);
    return true;
  } catch (err) {
    warnings.push('Admin email warning: ' + err.message);
    Logger.log('Admin email failed: ' + err);
    return false;
  }
}

function sendApplicantConfirmation_(
  cfg,
  toEmail,
  recipientName,
  subject,
  referenceId,
  introText,
  summaryRows,
  warnings
) {
  var enabled = String(cfg['Send Applicant Auto-Reply'] || 'TRUE').toUpperCase() !== 'FALSE';
  if (!enabled || !toEmail || String(toEmail).indexOf('@') === -1) return false;

  // Reserve the last 20 daily Gmail quota slots strictly for committee admin notifications
  try {
    if (MailApp.getRemainingDailyQuota() <= MIN_QUOTA_FOR_AUTOREPLY) {
      warnings.push('Applicant auto-reply skipped to preserve daily admin email quota.');
      return false;
    }
  } catch (quotaErr) {
    // Continue if quota check is unavailable
  }

  try {
    var greeting = recipientName ? 'Hi ' + recipientName + ',' : 'Hi there,';
    var contactEmail = cfg['Primary Reply-To Email'] || getOwnerEmailFallback_();

    var textBody =
      greeting +
      '\n\n' +
      introText +
      '\n\n' +
      summaryRows
        .map(function (r) {
          return r[0] + ': ' + r[1];
        })
        .join('\n') +
      '\n\nQuestions? Reply to this email or contact us at ' +
      contactEmail +
      '.\n\n— East Main Music Fest Organizing Committee\nDowntown Mason, OH • Make The Mile';

    var htmlSummary = summaryRows
      .map(function (r) {
        return (
          '<tr>' +
          '<td style="padding:6px 10px;border-bottom:1px solid #eee;font-weight:700;color:#5B2C8E;width:150px;">' +
          escapeHtml_(r[0]) +
          '</td>' +
          '<td style="padding:6px 10px;border-bottom:1px solid #eee;color:#141124;">' +
          escapeHtml_(r[1]) +
          '</td>' +
          '</tr>'
        );
      })
      .join('');

    var htmlBody =
      '<div style="font-family:Arial,Helvetica,sans-serif;max-width:600px;margin:0 auto;border:1px solid #e5e7eb;border-radius:12px;overflow:hidden;">' +
      '<div style="background:linear-gradient(135deg,#2E3192,#E91E63);color:#ffffff;padding:22px 24px;">' +
      '<div style="font-size:11px;letter-spacing:1.5px;text-transform:uppercase;opacity:0.9;">Make The Mile • Downtown Mason, OH</div>' +
      '<h2 style="margin:6px 0 0;font-size:21px;">' +
      escapeHtml_(cfg['Event Name'] || 'East Main Music Fest 2027') +
      '</h2>' +
      '</div>' +
      '<div style="padding:24px;background:#ffffff;color:#141124;font-size:14px;line-height:1.6;">' +
      '<p style="margin-top:0;">' +
      escapeHtml_(greeting) +
      '</p>' +
      '<p>' +
      escapeHtml_(introText) +
      '</p>' +
      '<table style="width:100%;border-collapse:collapse;margin:18px 0;background:#FAF8FC;border-radius:8px;font-size:13px;">' +
      htmlSummary +
      '</table>' +
      '<p style="font-size:13px;color:#475569;">Have a question or update? Simply reply to this email or write to <a href="mailto:' +
      escapeHtml_(contactEmail) +
      '">' +
      escapeHtml_(contactEmail) +
      '</a> and include reference <strong>' +
      escapeHtml_(referenceId) +
      '</strong>.</p>' +
      '<p style="margin-bottom:0;font-weight:700;color:#2E3192;">— East Main Music Fest Organizing Committee</p>' +
      '</div></div>';

    MailApp.sendEmail(String(toEmail).trim(), subject, textBody, {
      name: cfg['Event Name'] || 'East Main Music Fest',
      replyTo: contactEmail,
      htmlBody: htmlBody,
    });
    return true;
  } catch (err) {
    warnings.push('Confirmation email warning: ' + err.message);
    Logger.log('Applicant email failed: ' + err);
    return false;
  }
}

/**
 * Prevent spreadsheet formula injection and overly long cell payloads
 * while preserving clean display text (e.g. "@bandname" or "+1 ...").
 */
function safeCell_(value) {
  var str = String(value === null || value === undefined ? '' : value).trim();
  if (str.length > MAX_CELL_CHARS) {
    str = str.slice(0, MAX_CELL_CHARS) + '…';
  }
  if (/^[=+\-@]/.test(str)) {
    return "'" + str;
  }
  return str;
}

function escapeHtml_(str) {
  return String(str === null || str === undefined ? '' : str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function createFallbackRef_() {
  var rand = Math.random().toString(36).substring(2, 7).toUpperCase();
  return 'EMMF-' + rand;
}

function jsonResponse_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(
    ContentService.MimeType.JSON
  );
}
