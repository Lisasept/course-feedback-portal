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
    let result;

    try {
      result = JSON.parse(raw);
    } catch {
      return res.status(502).json({
        success: false,
        error: 'Backend did not return valid JSON.',
      });
    }

    return res.status(upstream.ok ? 200 : 502).json(result);
  } catch (err) {
    return res.status(502).json({
      success: false,
      error:
        err instanceof Error ? err.message : 'Could not reach the backend.',
    });
  }
}
