import { FormatOptions, Order } from '@repo/types';
import { getRegionalDate } from './date-time';

/**
 * Checks if the given item is the first element in the array.
 */
export const isFirstItem = <T>(array: T[], item: T): boolean => array[0] === item;

/**
 * Checks if the given item is the last element in the array.
 */
export const isLastItem = <T>(array: T[], item: T): boolean => array[array.length - 1] === item;

/**
 * Sorts an array by a specific field with optional ordering.
 * Items with `null` or `undefined` fields are placed at the end.
 */
export const sortArray = <T, K>(
  array: T[],
  getField: (item: T) => K | null | undefined,
  order: Order,
): T[] => {
  // Split valid and null/undefined items
  const [valid, invalid] = array.reduce<[T[], T[]]>(
    ([v, n], item) => (getField(item) == null ? [v, [...n, item]] : [[...v, item], n]),
    [[], []],
  );

  const sortedValid = [...valid].sort((a, b) => {
    const aValue = getField(a);
    const bValue = getField(b);

    if (aValue === bValue) return 0;

    if (typeof aValue === 'string' && typeof bValue === 'string') {
      return order === Order.ASCENDING
        ? aValue.localeCompare(bValue)
        : bValue.localeCompare(aValue);
    }

    if (typeof aValue === 'number' && typeof bValue === 'number') {
      return order === Order.ASCENDING ? aValue - bValue : bValue - aValue;
    }

    if (aValue instanceof Date && bValue instanceof Date) {
      return order === Order.ASCENDING
        ? aValue.getTime() - bValue.getTime()
        : bValue.getTime() - aValue.getTime();
    }

    // Types are inconsistent or non-comparable
    throw new Error(`Cannot compare values of types ${typeof aValue} and ${typeof bValue}`);
  });

  return [...sortedValid, ...invalid];
};

export type GroupedItem<T> = {
  title: string;
  items: T[];
};

export type GroupArrayOptions = {
  dateOptions?: FormatOptions;
  ungroupedTitle?: string;
  booleanLabels?: { trueLabel: string; falseLabel: string };
};

export type GroupableFieldValue = string | number | boolean | Date;

const ISO_DATE_STRING_RE =
  /^\d{4}-\d{2}-\d{2}(?:T\d{2}:\d{2}:\d{2}(?:\.\d+)?(?:Z|[+-]\d{2}:?\d{2})?)?$/;

const toValidDate = (value: unknown): Date | null => {
  if (value instanceof Date) {
    return isNaN(value.getTime()) ? null : value;
  }

  if (typeof value === 'string' && ISO_DATE_STRING_RE.test(value.trim())) {
    const parsed = new Date(value);
    return isNaN(parsed.getTime()) ? null : parsed;
  }

  return null;
};

const toCalendarDayKey = (date: Date, timezone?: string): string => {
  const formatter = new Intl.DateTimeFormat('en-CA', {
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    ...(timezone ? { timeZone: timezone } : {}),
  });

  return formatter.format(date);
};

export const groupArray = <T, K extends GroupableFieldValue>(
  array: T[],
  getField: (item: T) => K | null | undefined,
  options?: GroupArrayOptions,
): GroupedItem<T>[] => {
  const dateOptions = options?.dateOptions;
  const ungroupedTitle = options?.ungroupedTitle ?? 'Ungrouped';
  const trueLabel = options?.booleanLabels?.trueLabel ?? 'True';
  const falseLabel = options?.booleanLabels?.falseLabel ?? 'False';
  const UNGROUPED_KEY = '__empty__';

  const groups = new Map<string, GroupedItem<T>>();

  for (const item of array) {
    const rawKey = getField(item);
    const dateValue = toValidDate(rawKey);

    let bucketKey: string;
    let title: string;

    if (rawKey === null || rawKey === undefined) {
      bucketKey = UNGROUPED_KEY;
      title = ungroupedTitle;
    } else if (dateValue) {
      const dayKey = toCalendarDayKey(dateValue, dateOptions?.timezone);
      bucketKey = `date:${dayKey}:${dateOptions?.locale ?? 'en-GB'}:${dateOptions?.format ?? 'short'}`;
      title = getRegionalDate(dateValue, dateOptions).date;
    } else if (typeof rawKey === 'boolean') {
      bucketKey = `boolean:${rawKey}`;
      title = rawKey ? trueLabel : falseLabel;
    } else if (typeof rawKey === 'number') {
      bucketKey = `number:${rawKey}`;
      title = String(rawKey);
    } else {
      bucketKey = `string:${String(rawKey)}`;
      title = String(rawKey);
    }

    const existing = groups.get(bucketKey);
    if (existing) {
      existing.items.push(item);
    } else {
      groups.set(bucketKey, { title, items: [item] });
    }
  }

  const ungrouped = groups.get(UNGROUPED_KEY);
  if (ungrouped) {
    groups.delete(UNGROUPED_KEY);
    return [...groups.values(), ungrouped];
  }

  return Array.from(groups.values());
};

/**
 * Shuffles an array using Fisher-Yates algorithm.
 */
export const shuffleArray = <T>(array: T[]): T[] => {
  const result = [...array];
  for (let i = result.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [result[i], result[j]] = [result[j]!, result[i]!];
  }
  return result;
};

/**
 * Clean an array of paths: remove fragments (#) and duplicates
 */
export const cleanPaths = (paths: string[]): string[] => {
  const cleaned = paths
    .map((path) => path.split('#')[0])
    .filter((path): path is string => Boolean(path));
  return Array.from(new Set(cleaned));
};
