
import crypto from 'node:crypto';

const COOKIE_NAME = 'cf_admin_session';
const SESSION_SECONDS = 8 * 60 * 60;

function getSecret() {
  const secret = process.env.ADMIN_SESSION_SECRET;

  if (!secret || secret.length < 32) {
    throw new Error('ADMIN_SESSION_SECRET is not configured.');
  }

  return secret;
}

function sign(value) {
  return crypto
    .createHmac('sha256', getSecret())
    .update(value)
    .digest('base64url');
}

function safeEqual(a, b) {
  const left = Buffer.from(String(a));
  const right = Buffer.from(String(b));

  if (left.length !== right.length) return false;

  return crypto.timingSafeEqual(left, right);
}

export function verifyCredentials(username, password) {
  const expectedUsername = process.env.ADMIN_USERNAME;
  const expectedPassword = process.env.ADMIN_PASSWORD;

  if (!expectedUsername || !expectedPassword) {
    throw new Error('Admin credentials are not configured.');
  }

  return (
    safeEqual(username, expectedUsername) &&
    safeEqual(password, expectedPassword)
  );
}

export function createSession(username) {
  const payload = Buffer.from(
    JSON.stringify({
      username,
      exp: Math.floor(Date.now() / 1000) + SESSION_SECONDS
    })
  ).toString('base64url');

  return `${payload}.${sign(payload)}`;
}

export function isAuthenticated(req) {
  try {
    const cookies = String(req.headers.cookie || '')
      .split(';')
      .map(part => part.trim());

    const cookie = cookies.find(part =>
      part.startsWith(`${COOKIE_NAME}=`)
    );

    if (!cookie) return false;

    const token = cookie.slice(COOKIE_NAME.length + 1);
    const parts = token.split('.');

    if (parts.length !== 2) return false;

    const [payload, signature] = parts;

    if (!safeEqual(signature, sign(payload))) {
      return false;
    }

    const session = JSON.parse(
      Buffer.from(payload, 'base64url').toString('utf8')
    );

    return (
      typeof session.exp === 'number' &&
      session.exp > Math.floor(Date.now() / 1000) &&
      session.username === process.env.ADMIN_USERNAME
    );
  } catch {
    return false;
  }
}

export function setSessionCookie(res, token) {
  res.setHeader(
    'Set-Cookie',
    `${COOKIE_NAME}=${token}; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=${SESSION_SECONDS}`
  );
}

export function clearSessionCookie(res) {
  res.setHeader(
    'Set-Cookie',
    `${COOKIE_NAME}=; HttpOnly; Secure; SameSite=Strict; Path=/; Max-Age=0`
  );
}
