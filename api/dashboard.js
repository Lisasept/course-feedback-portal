const SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbylQeJEgD045RbL4h7C5Chdz2RHPmldHP7gpBnmgXRv_vqROrGmMyoYisK8UwD6W531mw/exec';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({
      success: false,
      error: 'Method not allowed.',
    });
  }

  if (!req.body || req.body.action !== 'getDashboardOverview') {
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
      body: JSON.stringify({
        action: 'getDashboardOverview',
      }),
      redirect: 'follow',
    });

    const raw = await upstream.text();

    if (!upstream.ok) {
      console.error('Dashboard Apps Script status:', upstream.status);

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

    // Allow only aggregate statistics through this public endpoint.
    // Do not return learner names, emails, phone numbers or comments.
    const data = result.data;

    if (!data || typeof data !== 'object') {
      return res.status(502).json({
        success: false,
        error: 'Dashboard statistics are missing.',
      });
    }

    const allowedFields = [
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

    const overview = {};

    for (const field of allowedFields) {
      if (typeof data[field] !== 'number' || !Number.isFinite(data[field])) {
        return res.status(502).json({
          success: false,
          error: 'Dashboard statistics are incomplete.',
        });
      }

      overview[field] = data[field];
    }

    res.setHeader('Cache-Control', 'no-store');

    return res.status(200).json({
      success: true,
      data: overview,
    });
  } catch (err) {
    console.error('Dashboard connection error:', err);

    return res.status(502).json({
      success: false,
      error: 'Could not connect to the dashboard backend.',
    });
  }
}
