
const SCRIPT_URL =
  'https://script.google.com/macros/s/AKfycbylQeJEgD045RbL4h7C5Chdz2RHPmldHP7gpBnmgXRv_vqROrGmMyoYisK8UwD6W531mw/exec'

export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({
      success: false,
      error: 'Method not allowed.',
    })
  }

  const allowedActions = [
    'lookupStudent',
    'getModules',
    'checkPreviousFeedback',
    'submitFeedback',
  ]

  if (!req.body || !allowedActions.includes(req.body.action)) {
    return res.status(400).json({
      success: false,
      error: 'Invalid action.',
    })
  }

  try {
    const upstream = await fetch(SCRIPT_URL, {
      method: 'POST',
      headers: {
        'Content-Type': 'text/plain;charset=utf-8',
      },
      body: JSON.stringify(req.body),
      redirect: 'follow',
    })

    const raw = await upstream.text()

    console.log('Google Apps Script status:', upstream.status)
    console.log('Google Apps Script URL:', upstream.url)
    console.log('Google Apps Script response:', raw.slice(0, 500))

    if (!raw.trim()) {
      return res.status(502).json({
        success: false,
        error: 'Google Apps Script returned an empty response.',
        debugStatus: upstream.status,
      })
    }

    let result

    try {
      result = JSON.parse(raw)
    } catch {
      return res.status(502).json({
        success: false,
        error: 'Google Apps Script returned HTML or non-JSON content.',
        debugStatus: upstream.status,
        debugPreview: raw.slice(0, 200),
      })
    }

    return res.status(upstream.ok ? 200 : 502).json(result)
  } catch (err) {
    console.error('Google Apps Script connection error:', err)

    return res.status(502).json({
      success: false,
      error: 'Could not connect to Google Apps Script.',
      details: err instanceof Error ? err.message : 'Unknown error',
    })
  }
}
