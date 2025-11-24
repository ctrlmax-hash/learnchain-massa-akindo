import { sha256 } from '@massalabs/massa-as-sdk';
import { Address } from '@massalabs/massa-as-sdk';
import { stringToBytes } from '@massalabs/as-types';
import { ONE_DAY } from './constants';

/**
 * Generate a unique credential hash for certificate verification
 */
export function generateCredentialHash(
  student: Address,
  courseId: u64,
  timestamp: u64,
): string {
  const data = student.toString() + courseId.toString() + timestamp.toString();
  return bytesToHex(sha256(stringToBytes(data)));
}

/**
 * Convert bytes to hex string
 */
export function bytesToHex(bytes: StaticArray<u8>): string {
  let hex = '';
  for (let i: u32 = 0; i < u32(bytes.length); i++) {
    const byte = bytes[i];
    const h = byte.toString(16);
    hex += (h.length == 1 ? '0' : '') + h;
  }
  return hex;
}

/**
 * Hash a string for answer verification
 */
export function hashString(input: string): string {
  return bytesToHex(sha256(stringToBytes(input)));
}

/**
 * Calculate delay in milliseconds for days
 */
export function daysToMilliseconds(days: u64): u64 {
  return days * ONE_DAY;
}

/**
 * Calculate days from milliseconds
 */
export function millisecondsToDays(ms: u64): u64 {
  return ms / ONE_DAY;
}

/**
 * Check if array contains value
 */
export function arrayContains<T>(arr: T[], value: T): boolean {
  for (let i: u32 = 0; i < u32(arr.length); i++) {
    if (arr[i] == value) return true;
  }
  return false;
}

/**
 * Generate verification URL for certificate
 */
export function generateVerificationUrl(credentialHash: string): string {
  // In production, this would be the actual domain
  return 'https://learnchain.massa/verify/' + credentialHash;
}

/**
 * Calculate percentage
 */
export function calculatePercentage(part: u64, total: u64): u8 {
  if (total == 0) return 0;
  const result = (part * 100) / total;
  if (result > 255) return 255;
  return result as u8;
}
