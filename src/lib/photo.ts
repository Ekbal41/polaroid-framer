import exifr from 'exifr';

export interface PhotoDateInfo {
  formatted: string | null;
  source: 'exif' | 'none';
  tag?: string;
  raw?: string;
}

const MONTHS = [
  'JAN',
  'FEB',
  'MAR',
  'APR',
  'MAY',
  'JUN',
  'JUL',
  'AUG',
  'SEP',
  'OCT',
  'NOV',
  'DEC',
];

export function formatFriendlyDate(
  year: number,
  month: number,
  day: number,
  hours?: number,
  minutes?: number,
): string | null {
  if (
    !Number.isInteger(year) ||
    !Number.isInteger(month) ||
    !Number.isInteger(day) ||
    year < 1800 ||
    year > 2200 ||
    month < 1 ||
    month > 12 ||
    day < 1 ||
    day > 31
  ) {
    return null;
  }

  const check = new Date(Date.UTC(year, month - 1, day));
  if (
    check.getUTCFullYear() !== year ||
    check.getUTCMonth() !== month - 1 ||
    check.getUTCDate() !== day
  ) {
    return null;
  }

  const datePart = `${String(day).padStart(2, '0')} ${MONTHS[month - 1]} ${year}`;
  if (
    hours === undefined ||
    minutes === undefined ||
    !Number.isInteger(hours) ||
    !Number.isInteger(minutes) ||
    hours < 0 ||
    hours > 23 ||
    minutes < 0 ||
    minutes > 59
  ) {
    return datePart;
  }

  const period = hours >= 12 ? 'PM' : 'AM';
  const hour12 = hours % 12 || 12;
  return `${datePart} · ${hour12}:${String(minutes).padStart(2, '0')} ${period}`;
}

export function formatExifDate(raw: unknown): string | null {
  if (raw instanceof Date && !Number.isNaN(raw.getTime())) {
    return formatFriendlyDate(
      raw.getFullYear(),
      raw.getMonth() + 1,
      raw.getDate(),
      raw.getHours(),
      raw.getMinutes(),
    );
  }

  if (typeof raw !== 'string') return null;

  const value = raw.replace(/\0/g, '').trim();
  const match = value.match(
    /^(\d{4})[:\-/]?(\d{1,2})[:\-/]?(\d{1,2})(?:[ T](\d{1,2}):?(\d{2})(?::?\d{2})?)?/,
  );
  if (!match) return null;

  return formatFriendlyDate(
    Number(match[1]),
    Number(match[2]),
    Number(match[3]),
    match[4] === undefined ? undefined : Number(match[4]),
    match[5] === undefined ? undefined : Number(match[5]),
  );
}

export function formatToday(): string {
  const now = new Date();
  return (
    formatFriendlyDate(
      now.getFullYear(),
      now.getMonth() + 1,
      now.getDate(),
      now.getHours(),
      now.getMinutes(),
    ) ?? ''
  );
}

export async function extractPhotoDate(file: File): Promise<PhotoDateInfo> {
  try {
    const data = (await exifr.parse(file, {
      pick: [
        'DateTimeOriginal',
        'DateTimeDigitized',
        'CreateDate',
        'ModifyDate',
        'DateTime',
        'DateCreated',
      ],
      reviveValues: false,
      translateValues: false,
    })) as Record<string, unknown> | undefined;

    if (data) {
      for (const tag of [
        'DateTimeOriginal',
        'DateTimeDigitized',
        'CreateDate',
        'ModifyDate',
        'DateTime',
        'DateCreated',
      ]) {
        const value = data[tag];
        const formatted = formatExifDate(value);
        if (formatted) {
          return {
            formatted,
            source: 'exif',
            tag,
            raw:
              value instanceof Date
                ? value.toISOString()
                : String(value ?? '').replace(/\0/g, '').trim(),
          };
        }
      }
    }
  } catch {
    // A missing or malformed EXIF block should never block the photo.
  }

  return { formatted: null, source: 'none' };
}

export function loadPhoto(
  file: File,
): Promise<{ url: string; image: HTMLImageElement }> {
  return new Promise((resolve, reject) => {
    const url = URL.createObjectURL(file);
    const image = new Image();
    image.decoding = 'async';
    image.onload = () => {
      if (!image.naturalWidth || !image.naturalHeight) {
        URL.revokeObjectURL(url);
        reject(new Error('The image has no readable dimensions.'));
        return;
      }
      resolve({ url, image });
    };
    image.onerror = () => {
      URL.revokeObjectURL(url);
      reject(new Error('The browser could not decode this image.'));
    };
    image.src = url;
  });
}

export function formatFileSize(bytes: number): string {
  if (bytes < 1024 * 1024) {
    return `${Math.max(1, Math.round(bytes / 1024))} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

export function captionFromFile(name: string): string {
  return name
    .replace(/\.[^.]+$/, '')
    .replace(/[_]+/g, ' ')
    .replace(/[-]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim()
    .slice(0, 90);
}

export function isSupportedImage(file: File): boolean {
  return file.type.startsWith('image/') || /\.(jpe?g|png|webp|avif)$/i.test(file.name);
}
