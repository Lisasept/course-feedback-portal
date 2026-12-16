
import {
  verifyCredentials,
  createSession,
  setSessionCookie
} from './_auth.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  if (req.method !== 'POST') {
    return res.status(405).json({
      success: false,
      error: 'Method not allowed.'
    });
  }

  const { username, password } = req.body || {};

  if (
    typeof username !== 'string' ||
    typeof password !== 'string' ||
    username.length > 200 ||
    password.length > 500
  ) {
    return res.status(400).json({
      success: false,
      error: 'Invalid login request.'
    });
  }

  try {
    if (!verifyCredentials(username, password)) {
      return res.status(401).json({
        success: false,
        error: 'Incorrect username or password.'
      });
    }

    const token = createSession(username);
    setSessionCookie(res, token);

    return res.status(200).json({
      success: true
    });
  } catch (error) {
    console.error('Admin login configuration error.');

    return res.status(500).json({
      success: false,
      error: 'Login service is unavailable.'
    });
  }
}
