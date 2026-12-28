import { type ClassValue, clsx } from 'clsx';
import { twMerge } from 'tailwind-merge';

import { config } from './lguConfig';

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export function formatDate(date: Date): string {
  return new Intl.DateTimeFormat('en-PH', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  }).format(date);
}

export function truncateText(text: string, maxLength: number): string {
  if (text.length <= maxLength) return text;
  return text.slice(0, maxLength) + '...';
}

export const getRandomNumber = (min: number, max: number): number => {
  return Math.floor(Math.random() * (max - min + 1)) + min;
};

/**
 * Convert phone number to tel: URI format (E.164)
 * Handles various formats:
 * - "555-0101 ext 3000" → "tel:+63535550101" (local number, area code from config)
 * - "053 555 0101" → "tel:+63535550101"
 * - "0927 509 1198" → "tel:+639275091198"
 */
export function toTelUri(phone: string | null): string | null {
  if (!phone) return null;

  // Remove extension keywords and everything after
  const mainNumber = phone
    .split(/(?:ext|ex|x|,)\s*/i)[0]
    .replace(/[^\d+]/g, ''); // Keep only digits

  if (!mainNumber) return null;

  // Handle different formats
  if (mainNumber.length === 7) {
    // Local: 5550101 → add the configured area code → +63535550101
    return `tel:+63${config.location.phoneAreaCode}${mainNumber}`;
  } else if (mainNumber.length === 10 && mainNumber.startsWith('0')) {
    // With area code: 0535550101 → +63535550101 (remove leading 0)
    return `tel:+63${mainNumber.slice(1)}`;
  } else if (mainNumber.length === 11 && mainNumber.startsWith('0')) {
    // Mobile: 09275091198 → +639275091198
    return `tel:+63${mainNumber.slice(1)}`;
  }

  return null;
}
