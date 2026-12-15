
const SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbylQeJEgD045RbL4h7C5Chdz2RHPmldHP7gpBnmgXRv_vqROrGmMyoYisK8UwD6W531mw/exec';

const allowedActions = [
  'getDashboardOverview',
  'getDashboardBatchComparison',
];

const overviewFields = [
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
];

const batchFields = [
  'totalLearners',
  'expectedFeedback',
  'receivedFeedback',
  'pendingFeedback',
  'completionRate',
  'averageOverall',
];

function validNumbers(object, fields) {
  return (
    object !== null &&
    typeof object === 'object' &&
    fields.every(
      (field) =>
        typeof object[field] === 'number' &&
        Number.isFinite(object[field])
    )
  );
}

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    return res.status(405).json({
      success: false,
      error: 'Method not allowed.',
    });
  }

  const action = req.body?.action;

  if (!allowedActions.includes(action)) {
    return res.status(400).json({
      success: false,
      error: 'Invalid dashboard action.',
    });
  }

  try {
    const upstream = await fetch(SCRIPT_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify({ action }),
      redirect: 'follow',
    });

    const raw = await upstream.text();

    if (!upstream.ok) {
      console.error(
        'Dashboard Apps Script status:',
        upstream.status
      );

      return res.status(502).json({
        success: false,
        error: 'Unable to retrieve dashboard information.',
      });
    }

    if (!raw.trim()) {
      return res.status(502).json({
        success: false,
        error: 'Dashboard returned an empty response.',
      });
    }

    let result;

    try {
      result = JSON.parse(raw);
    } catch {
      return res.status(502).json({
        success: false,
        error: 'Dashboard returned an invalid response.',
      });
    }

    if (!result || result.success !== true) {
      return res.status(502).json({
        success: false,
        error: 'Dashboard data could not be retrieved.',
      });
    }

    const data = result.data;

    if (!data || typeof data !== 'object') {
      return res.status(502).json({
        success: false,
        error: 'Dashboard statistics are missing.',
      });
    }

    // EXISTING OVERVIEW DASHBOARD
    if (action === 'getDashboardOverview') {
      if (!validNumbers(data, overviewFields)) {
        return res.status(502).json({
          success: false,
          error: 'Dashboard statistics are incomplete.',
        });
      }

      const overview = {};

      for (const field of overviewFields) {
        overview[field] = data[field];
      }

      return res.status(200).json({
        success: true,
        data: overview,
      });
    }

    // NEW BATCH COMPARISON DASHBOARD
    if (
      !Number.isInteger(data.totalBatches) ||
      !Array.isArray(data.batches) ||
      data.totalBatches !== data.batches.length
    ) {
      return res.status(502).json({
        success: false,
        error: 'Batch statistics are incomplete.',
      });
    }

    const batches = [];

    for (const batch of data.batches) {
      if (
        !batch ||
        typeof batch.batchCode !== 'string' ||
        !validNumbers(batch, batchFields)
      ) {
        return res.status(502).json({
          success: false,
          error: 'Invalid batch statistics.',
        });
      }

      const safeBatch = {
        batchCode: batch.batchCode,
      };

      for (const field of batchFields) {
        safeBatch[field] = batch[field];
      }

      batches.push(safeBatch);
    }

    return res.status(200).json({
      success: true,
      data: {
        totalBatches: data.totalBatches,
        batches,
      },
    });
  } catch (err) {
    console.error('Dashboard connection error:', err);

    return res.status(502).json({
      success: false,
      error: 'Could not connect to the dashboard backend.',
    });
  }
}
