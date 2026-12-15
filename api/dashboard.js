
/**
 * Course Feedback Portal
 * Vercel Admin Dashboard API
 *
 * Aggregate-only dashboard responses.
 * No learner names, emails, phone numbers,
 * individual comments or write actions.
 */

const SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbylQeJEgD045RbL4h7C5Chdz2RHPmldHP7gpBnmgXRv_vqROrGmMyoYisK8UwD6W531mw/exec';

const allowedActions = [
  'getDashboardOverview',
  'getDashboardOverviewDetails',
  'getDashboardBatchComparison',
  'getDashboardBatchModules',
  'getDashboardPendingFeedback',
  'getDashboardModuleComparison',
  'getDashboardTrainerProfiles',
  'getDashboardNeedsAttention'
];

const numericFields = [
  'totalLearners',
  'totalBatches',
  'totalModules',
  'expectedFeedback',
  'receivedFeedback',
  'pendingFeedback',
  'completionRate',
  'averageOverall',
  'averageTeaching',
  'averageContent',
  'averagePace',
  'needsAttention',
  'rejectedRows',
  'totalResponses',
  'registeredLearners',
  'responses',
  'pending',
  'responseRate',
  'total'
];

const textFields = [
  'batchCode',
  'course',
  'module',
  'trainer',
  'week',
  'month',
  'status'
];

const booleanFields = [
  'lowResponse'
];

function sanitize(value, depth = 0) {
  if (depth > 8) {
    throw new Error('Dashboard response is too deeply nested.');
  }

  if (Array.isArray(value)) {
    if (value.length > 5000) {
      throw new Error('Dashboard response is too large.');
    }

    return value.map(item => sanitize(item, depth + 1));
  }

  if (value !== null && typeof value === 'object') {
    const safe = {};

    for (const [key, item] of Object.entries(value)) {
      if (
        numericFields.includes(key) ||
        [
          'totalLearners',
          'expectedFeedback',
          'receivedFeedback',
          'pendingFeedback',
          'completionRate',
          'averageOverall',
          'averageTeaching',
          'averageContent',
          'averagePace'
        ].includes(key)
      ) {
        if (
          typeof item !== 'number' ||
          !Number.isFinite(item)
        ) {
          throw new Error('Invalid dashboard number.');
        }

        safe[key] = item;

      } else if (textFields.includes(key)) {
        if (typeof item !== 'string') {
          throw new Error('Invalid dashboard text.');
        }

        safe[key] = item.slice(0, 200);

      } else if (booleanFields.includes(key)) {
        if (typeof item !== 'boolean') {
          throw new Error('Invalid dashboard flag.');
        }

        safe[key] = item;

      } else if (
        [
          'batches',
          'rows',
          'modules',
          'trainers',
          'trends',
          'breakdown',
          'weeklyTrend'
        ].includes(key)
      ) {
        if (!Array.isArray(item)) {
          throw new Error('Invalid dashboard list.');
        }

        safe[key] = sanitize(item, depth + 1);
      }
    }

    return safe;
  }

  if (typeof value === 'string') {
    return value.slice(0, 200);
  }

  if (typeof value === 'number' && Number.isFinite(value)) {
    return value;
  }

  if (typeof value === 'boolean') {
    return value;
  }

  if (value === null) {
    return null;
  }

  throw new Error('Invalid dashboard data.');
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    return res.status(405).json({
      success: false,
      error: 'Method not allowed.'
    });
  }

  const action = req.body?.action;

  if (!allowedActions.includes(action)) {
    return res.status(400).json({
      success: false,
      error: 'Invalid dashboard action.'
    });
  }

  try {
    const upstream = await fetch(SCRIPT_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8'
      },
      body: JSON.stringify({ action }),
      redirect: 'follow'
    });

    if (!upstream.ok) {
      throw new Error('Apps Script request failed.');
    }

    const raw = await upstream.text();

    if (!raw.trim()) {
      throw new Error('Empty Apps Script response.');
    }

    let result;

    try {
      result = JSON.parse(raw);
    } catch {
      throw new Error('Invalid Apps Script response.');
    }

    if (!result || result.success !== true) {
      throw new Error(
        result?.error || 'Dashboard request failed.'
      );
    }

    if (
      !result.data ||
      typeof result.data !== 'object'
    ) {
      throw new Error('Dashboard data is missing.');
    }

    const safeData = sanitize(result.data);

    return res.status(200).json({
      success: true,
      data: safeData
    });

  } catch (error) {
    console.error('Dashboard API error:', error);

    return res.status(502).json({
      success: false,
      error: 'Could not load dashboard data.'
    });
  }
}
