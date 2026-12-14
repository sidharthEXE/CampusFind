const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const DATE_REGEX = /^\d{4}-\d{2}-\d{2}$/;
const UNIVERSITY_EMAIL_DOMAIN = 'brainwareuniversity.ac.in';
const UNIVERSITY_EMAIL_ERROR = 'Please use your official Brainware University email address.';

function normalizeEmail(email) {
  return typeof email === 'string' ? email.trim().toLowerCase() : '';
}

function isValidEmail(email) {
  const normalized = normalizeEmail(email);
  return Boolean(normalized) && EMAIL_REGEX.test(normalized);
}

function isUniversityEmail(email) {
  const normalized = normalizeEmail(email);
  if (!isValidEmail(normalized)) return false;
  const parts = normalized.split('@');
  return parts.length === 2 && parts[0].length > 0 && parts[1] === UNIVERSITY_EMAIL_DOMAIN;
}

function isNonEmptyString(value, minLen = 1, maxLen = 5000) {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  return trimmed.length >= minLen && trimmed.length <= maxLen;
}

function isPositiveInt(value) {
  const num = Number(value);
  return Number.isInteger(num) && num > 0;
}

function isValidDateString(value) {
  if (typeof value !== 'string' || !DATE_REGEX.test(value)) return false;
  const parsed = new Date(`${value}T00:00:00Z`);
  return !Number.isNaN(parsed.getTime());
}

function parsePagination(query) {
  const page = Math.max(1, parseInt(query.page, 10) || 1);
  const limit = Math.min(50, Math.max(1, parseInt(query.limit, 10) || 12));
  const offset = (page - 1) * limit;
  return { page, limit, offset };
}

module.exports = {
  UNIVERSITY_EMAIL_DOMAIN,
  UNIVERSITY_EMAIL_ERROR,
  normalizeEmail,
  isValidEmail,
  isUniversityEmail,
  isNonEmptyString,
  isPositiveInt,
  isValidDateString,
  parsePagination,
};
