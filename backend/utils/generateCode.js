// utils/generateCode.js
import crypto from 'crypto';

// Generates a 15-character alphanumeric code, matching the format of the
// existing `unique_code` / `user_code` values already sitting in the
// database (e.g. 'XZR6c058GYT5j3z'), so old and new rows look consistent.
export function generateUniqueCode() {
  return crypto
    .randomBytes(16)
    .toString('base64')
    .replace(/[^a-zA-Z0-9]/g, '')
    .slice(0, 15);
}
