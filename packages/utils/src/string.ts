import { Frequency, Priority } from '@repo/types';

/**
 * Capitalize the first letter of a string
 */
export const capitalizeWord = (value: string): string => {
  const trimmed = value.trim().toLowerCase();
  // Use .charAt(0) because it safely returns an empty string '' if index 0 doesn't exist,
  // instead of undefined.
  return trimmed ? trimmed.charAt(0).toUpperCase() + trimmed.slice(1) : '';
};

/**
 * Capitalize every word in a string
 */
export const capitalizeWords = (words: string): string =>
  words
    .trim()
    .toLowerCase()
    .replace(/\b\p{L}/gu, (char) => char.toUpperCase()); // Unicode-safe (Already fine!)

/**
 * Get initials from words (e.g. "John Doe" → "JD")
 */
export const initialize = (words: string): string =>
  words
    .trim()
    .split(/\s+/)
    .filter(Boolean)
    // word.charAt(0) prevents the 'undefined' type error
    .map((word) => word.charAt(0).toUpperCase())
    .join('');

/**
 * Split full name into first and last parts
 */
export const segmentFullName = (fullName: string): { first: string; last: string } => {
  const trimmed = fullName.trim();
  if (!trimmed) return { first: '', last: '' };

  const parts = trimmed.split(/\s+/);

  // parts[0] triggers the error because TypeScript thinks it could be undefined.
  // Since we already checked !trimmed, we know parts[0] exists, so we can use a fallback.
  return parts.length === 1
    ? { first: parts[0] ?? '', last: '' }
    : { first: parts.slice(0, -1).join(' '), last: parts.at(-1) ?? '' };
};

/**
 * Fuzzy search/filter for arrays of objects based on field value.
 * Matches characters in order regardless of spacing.
 *
 * @param items - array to search
 * @param searchString - string to search for
 * @param getField - function to extract searchable string from item
 * @returns filtered array
 */
export const filterSearch = <T>(
  items: T[],
  searchString: string,
  getField: (item: T) => string | undefined,
): T[] => {
  if (!searchString.trim()) return items;

  const normalizedSearch = searchString.toLowerCase().replace(/\s+/g, '');

  return items.filter((item) => {
    const fieldValue = getField(item);
    if (!fieldValue) return false;

    const normalizedField = fieldValue.toLowerCase().replace(/\s+/g, '');
    let searchIndex = 0;

    for (let i = 0; i < normalizedField.length && searchIndex < normalizedSearch.length; i++) {
      if (normalizedField[i] === normalizedSearch[searchIndex]) searchIndex++;
    }

    return searchIndex === normalizedSearch.length;
  });
};

/**
 * Extract the local part of an email (before @)
 */
export const getEmailLocalPart = (email: string): string => {
  const atIndex = email.indexOf('@');
  return atIndex !== -1 ? email.slice(0, atIndex) : email;
};

/**
 * Generates a unique title with an incremental suffix if duplicates exist.
 * e.g., "New Note" -> "New Note 1", or "Project" -> "Project 1"
 */
export function generateCopyTitle(
  targetTitle: string | undefined | null,
  existingTitles: string[],
  defaultTitle = 'New Note',
): string {
  const baseTitle = targetTitle?.trim() || defaultTitle;
  const escapedBase = baseTitle.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const titleRegex = new RegExp(`^${escapedBase}(?: (\\d+))?$`);

  let maxNumber = -1; // -1 means baseTitle doesn't exist at all yet

  for (const title of existingTitles) {
    const match = title.match(titleRegex);
    if (match) {
      // If "Base Title 2", num is 2. If exact "Base Title", num is 0.
      const num = match[1] ? parseInt(match[1], 10) : 0;
      if (num > maxNumber) {
        maxNumber = num;
      }
    }
  }

  // If the title doesn't exist yet, return it directly without suffix.
  if (maxNumber === -1) {
    return baseTitle;
  }

  // Otherwise, append the next numeric suffix
  return `${baseTitle} ${maxNumber + 1}`;
}

export interface PriorityDetails {
  label: string;
  color: string;
  colorStyle: string;
}

const PRIORITY_MAP: Record<Priority, PriorityDetails> = {
  ['URGENT_IMPORTANT']: {
    label: 'Priority 1',
    color: 'red',
    colorStyle: 'var(--mantine-color-red-6)',
  },
  ['NOT_URGENT_IMPORTANT']: {
    label: 'Priority 2',
    color: 'yellow',
    colorStyle: 'var(--mantine-color-yellow-6)',
  },
  ['URGENT_UNIMPORTANT']: {
    label: 'Priority 3',
    color: 'blue',
    colorStyle: 'var(--mantine-color-blue-6)',
  },
  ['NOT_URGENT_UNIMPORTANT']: {
    label: 'Priority 4',
    color: 'gray',
    colorStyle: 'var(--mantine-color-gray-6)',
  },
};

/**
 * Returns the label and color mapping for a given Priority enum value.
 */
export const getPriorityDetails = (priority: Priority): PriorityDetails => {
  return PRIORITY_MAP[priority];
};

export interface FrequencyDetails {
  label: string;
}

const FREQUENCY_MAP: Record<Frequency, FrequencyDetails> = {
  ['DAILY']: {
    label: 'Day',
  },
  ['WEEKLY']: {
    label: 'Week',
  },
  ['MONTHLY']: {
    label: 'Month',
  },
  ['ANNUALLY']: {
    label: 'Year',
  },
};

/**
 * Returns the label and color mapping for a given Frequency enum value.
 */
export const getFrequencyDetails = (frequency: Frequency): FrequencyDetails => {
  return FREQUENCY_MAP[frequency];
};
