export const UNIVERSITY_EMAIL_DOMAIN = 'brainwareuniversity.ac.in';
export const UNIVERSITY_EMAIL_ERROR =
  'Please use your official Brainware University email address.';

const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normalizeEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

export function isValidEmail(email) {
  const normalized = normalizeEmail(email);
  return Boolean(normalized) && EMAIL_REGEX.test(normalized);
}

export function isUniversityEmail(email) {
  const normalized = normalizeEmail(email);
  if (!isValidEmail(normalized)) return false;
  const parts = normalized.split('@');
  return parts.length === 2 && parts[0].length > 0 && parts[1] === UNIVERSITY_EMAIL_DOMAIN;
}
