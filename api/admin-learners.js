
/**
 * COURSE FEEDBACK PORTAL
 * Secure Admin Learner Management API
 *
 * File: api/admin-learners.js
 *
 * Handles:
 * GET  - Fetch available batches
 * POST - Add a new learner
 *
 * Requires an authenticated admin session.
 * Keeps the admin write secret on the server.
 */

import { isAuthenticated } from './_auth.js';

const SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbylQeJEgD045RbL4h7C5Chdz2RHPmldHP7gpBnmgXRv_vqROrGmMyoYisK8UwD6W531mw/exec';


// ========================================
// RESPONSE HELPER
// ========================================

function sendResponse(res, status, data) {
  return res.status(status).json(data);
}


// ========================================
// INPUT VALIDATION
// ========================================

function validateLearner(body) {
  const learnerId = String(
    body.learnerId || ''
  ).trim();

  const name = String(
    body.name || ''
  ).trim();

  const email = String(
    body.email || ''
  ).trim().toLowerCase();

  const phone = String(
    body.phone || ''
  ).trim();

  const batchCode = String(
    body.batchCode || ''
  ).trim();

  if (
    !learnerId ||
    learnerId.length > 60 ||
    /^[=+\-@]/.test(learnerId)
  ) {
    throw new Error('Enter a valid Learner ID.');
  }

  if (
    !name ||
    name.length > 150
  ) {
    throw new Error('Enter a valid learner name.');
  }

  if (
    !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email) ||
    email.length > 254
  ) {
    throw new Error('Enter a valid email address.');
  }

  if (
    phone &&
    !/^[0-9+()\s-]{7,20}$/.test(phone)
  ) {
    throw new Error('Enter a valid phone number.');
  }

  if (
    !batchCode ||
    batchCode.length > 100
  ) {
    throw new Error('Please select a valid batch.');
  }

  return {
    learnerId,
    name,
    email,
    phone,
    batchCode
  };
}


// ========================================
// GOOGLE APPS SCRIPT REQUEST
// ========================================

async function callAppsScript(payload, secret) {
  const response = await fetch(SCRIPT_URL, {
    method: 'POST',

    headers: {
      'Content-Type': 'text/plain;charset=utf-8'
    },

    body: JSON.stringify({
      ...payload,
      adminSecret: secret
    }),

    redirect: 'follow',

    signal: AbortSignal.timeout(25000)
  });

  if (!response.ok) {
    throw new Error(
      'Google Apps Script is unavailable.'
    );
  }

  const raw = await response.text();

  if (!raw.trim()) {
    throw new Error(
      'Google Apps Script returned an empty response.'
    );
  }

  let result;

  try {
    result = JSON.parse(raw);
  } catch {
    throw new Error(
      'Google Apps Script returned an invalid response.'
    );
  }

  return result;
}


// ========================================
// MAIN API HANDLER
// ========================================

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  // ----------------------------------------
  // CHECK ADMIN LOGIN
  // ----------------------------------------

  if (!isAuthenticated(req)) {
    return sendResponse(res, 401, {
      success: false,
      error: 'Admin login required.'
    });
  }

  // ----------------------------------------
  // ALLOWED METHODS
  // ----------------------------------------

  if (
    req.method !== 'GET' &&
    req.method !== 'POST'
  ) {
    return sendResponse(res, 405, {
      success: false,
      error: 'Method not allowed.'
    });
  }

  // ----------------------------------------
  // CHECK SERVER CONFIGURATION
  // ----------------------------------------

  const secret = process.env.ADMIN_WRITE_SECRET;

  if (
    !secret ||
    secret.length < 32
  ) {
    return sendResponse(res, 503, {
      success: false,
      error:
        'Learner management is not configured. Contact the administrator.'
    });
  }

  // ----------------------------------------
  // PREPARE REQUEST
  // ----------------------------------------

  let payload;

  if (req.method === 'GET') {
    payload = {
      action: 'getLearnerBatches'
    };

  } else {
    try {
      const body =
        req.body &&
        typeof req.body === 'object' &&
        !Array.isArray(req.body)
          ? req.body
          : {};

      const learner = validateLearner(body);

      payload = {
        action: 'addLearner',
        ...learner
      };

    } catch (error) {
      return sendResponse(res, 400, {
        success: false,
        error: error.message
      });
    }
  }

  // ----------------------------------------
  // SEND REQUEST TO APPS SCRIPT
  // ----------------------------------------

  try {
    const result = await callAppsScript(
      payload,
      secret
    );

    if (
      !result ||
      result.success !== true
    ) {
      return sendResponse(res, 400, {
        success: false,
        error: String(
          result?.error ||
          'Learner management request failed.'
        ).slice(0, 250)
      });
    }

    // ----------------------------------------
    // SUCCESS
    // ----------------------------------------

    return sendResponse(res, 200, {
      success: true,
      data: result.data
    });

  } catch (error) {
    console.error(
      'Admin Learner API error:',
      error
    );

    return sendResponse(res, 502, {
      success: false,
      error:
        'Unable to connect to Google Sheets. Please try again.'
    });
  }
}
