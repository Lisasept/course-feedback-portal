
const SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbylQeJEgD045RbL4h7C5Chdz2RHPmldHP7gpBnmgXRv_vqROrGmMyoYisK8UwD6W531mw/exec';

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({
      success: false,
      error: 'Method not allowed.',
    });
  }

  const allowed = [
    'lookupStudent',
    'getModules',
    'checkPreviousFeedback',
    'submitFeedback',
  ];

  if (!req.body || !allowed.includes(req.body.action)) {
    return res.status(400).json({
      success: false,
      error: 'Invalid action.',
    });
  }

  try {
    const upstream = await fetch(SCRIPT_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(req.body),
      redirect: 'follow',
    });

    const raw = await upstream.text();

    if (!upstream.ok) {
      console.error('Apps Script HTTP status:', upstream.status);
      console.error('Apps Script response:', raw.slice(0, 500));

      return res.status(502).json({
        success: false,
        error:
          upstream.status === 401 || upstream.status === 403
            ? 'Google Apps Script access denied. Check the Web App deployment permissions.'
            : `Google Apps Script returned HTTP ${upstream.status}.`,
      });
    }

    if (!raw.trim()) {
      return res.status(502).json({
        success: false,
        error: 'Google Apps Script returned an empty response.',
      });
    }

    let result;

    try {
      result = JSON.parse(raw);
    } catch {
      console.error('Non-JSON response:', raw.slice(0, 500));

      return res.status(502).json({
        success: false,
        error:
          'Google Apps Script returned HTML or non-JSON content. Check the deployment URL and permissions.',
      });
    }

    return res.status(200).json(result);
  } catch (err) {
    console.error('Backend connection error:', err);

    return res.status(502).json({
      success: false,
      error:
        err instanceof Error
          ? err.message
          : 'Could not reach Google Apps Script.',
    });
  }
}
