/**
 * Validasi form bersama (email + kebijakan password).
 * Harus identik dengan backend agilix-console-service (src/utils/password-policy.ts)
 * dan aplikasi POS.
 */

export const EMAIL_INVALID_MESSAGE = 'Format email tidak valid';
export const PASSWORD_POLICY_MESSAGE =
  'Password minimal 8 karakter dan harus mengandung huruf, angka, dan simbol';

export const PASSWORD_MIN_LENGTH = 8;
export const PASSWORD_MAX_LENGTH = 128;

// local@domain.tld — tanpa spasi, label domain alfanumerik/strip, TLD minimal 2 huruf
const EMAIL_REGEX =
  /^[^\s@]+@[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?(?:\.[A-Za-z0-9](?:[A-Za-z0-9-]*[A-Za-z0-9])?)*\.[A-Za-z]{2,}$/;

// 8–128 karakter, minimal 1 huruf, 1 angka, 1 simbol (selain huruf/angka)
export const PASSWORD_POLICY_REGEX = /^(?=.*[A-Za-z])(?=.*[0-9])(?=.*[^A-Za-z0-9]).{8,128}$/;

/** Trim + lowercase, sama seperti transform di backend. */
export const normalizeEmail = (value) =>
  typeof value === 'string' ? value.trim().toLowerCase() : '';

export const isValidEmail = (value) => {
  const email = normalizeEmail(value);
  return email.length > 0 && email.length <= 255 && EMAIL_REGEX.test(email);
};

/** Pesan error email untuk ditampilkan di bawah field ('' jika kosong atau valid). */
export const getEmailError = (value) => {
  if (!normalizeEmail(value)) return '';
  return isValidEmail(value) ? '' : EMAIL_INVALID_MESSAGE;
};

/** Status tiap aturan password untuk checklist live. Password di-trim seperti di backend. */
export const checkPasswordPolicy = (value) => {
  const pw = typeof value === 'string' ? value.trim() : '';
  return {
    length: pw.length >= PASSWORD_MIN_LENGTH && pw.length <= PASSWORD_MAX_LENGTH,
    letter: /[A-Za-z]/.test(pw),
    digit: /[0-9]/.test(pw),
    symbol: /[^A-Za-z0-9]/.test(pw),
  };
};

export const isPasswordPolicyValid = (value) =>
  typeof value === 'string' && PASSWORD_POLICY_REGEX.test(value.trim());

export const PASSWORD_RULES = [
  { key: 'length', label: `Minimal ${PASSWORD_MIN_LENGTH} karakter` },
  { key: 'letter', label: 'Mengandung huruf' },
  { key: 'digit', label: 'Mengandung angka' },
  { key: 'symbol', label: 'Mengandung simbol (mis. !@#$%)' },
];
