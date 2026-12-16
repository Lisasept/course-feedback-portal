
import {
  verifyCredentials,
  createSession,
  setSessionCookie
} from './_auth.js';

export default async function handler(req, res) {
  res.setHeader('Cache-Control', 'no-store');

  // Only POST requests are allowed.
  if (req.method !== 'POST') {
    return res.status(405).json({
      success: false,
      error: 'Method not allowed.'
    });
  }

  // Check whether the required environment variables exist.
  const usernameConfigured =
    typeof process.env.ADMIN_USERNAME === 'string' &&
    process.env.ADMIN_USERNAME.length > 0;

  const passwordConfigured =
    typeof process.env.ADMIN_PASSWORD === 'string' &&
    process.env.ADMIN_PASSWORD.length > 0;

  const secretConfigured =
    typeof process.env.ADMIN_SESSION_SECRET === 'string' &&
    process.env.ADMIN_SESSION_SECRET.length >= 32;

  if (
    !usernameConfigured ||
    !passwordConfigured ||
    !secretConfigured
  ) {
    // Log only configuration status, never secret values.
    console.error('Admin authentication configuration:', {
      usernameConfigured,
      passwordConfigured,
      secretConfigured
    });

    return res.status(500).json({
      success: false,
      error: 'Login service is unavailable.'
    });
  }

  const { username, password } = req.body || {};

  // Validate the submitted credentials.
  if (
    typeof username !== 'string' ||
    typeof password !== 'string' ||
    username.length > 200 ||
    password.length > 500
  ) {
    return res.status(400).json({
      success: false,
      error: 'Please enter a valid username and password.'
    });
  }

  try {
    // Compare with credentials stored securely in Vercel.
    const valid = verifyCredentials(username, password);

    if (!valid) {
      return res.status(401).json({
        success: false,
        error: 'Incorrect username or password.'
      });
    }

    // Create a signed admin session.
    const token = createSession(username);

    // Store the session in a secure, HttpOnly cookie.
    setSessionCookie(res, token);

    return res.status(200).json({
      success: true,
      message: 'Login successful.'
    });

  } catch (error) {
    // Log the error message only, never credentials.
    console.error(
      'Admin login failed:',
      error instanceof Error
        ? error.message
        : 'Unknown server error'
    );

    return res.status(500).json({
      success: false,
      error: 'Login service is unavailable.'
    });
  }
}
