import { FILTERS, type FilterId } from './filters';
import { isFrameId, type FrameId } from './frames';
import type { PhotoDateInfo } from './photo';

export interface SavedWork {
  id: string;
  savedAt: number;
  image: string;
  fileName: string;
  fileType: string;
  fileSize: number;
  width: number;
  height: number;
  date: PhotoDateInfo;
  filter: FilterId;
  frame: FrameId;
  caption: string;
  dateText: string;
  showDate: boolean;
  dateEdited: boolean;
}

export const MAX_SAVED_WORKS = 4;
const STORAGE_KEY = 'chhobi-works-v1';

const FILTER_IDS: FilterId[] = FILTERS.map((preset) => preset.id);

function isPhotoDateInfo(value: unknown): value is PhotoDateInfo {
  if (!value || typeof value !== 'object') return false;
  const date = value as Record<string, unknown>;
  return (
    (date.formatted === null || typeof date.formatted === 'string') &&
    (date.source === 'exif' || date.source === 'none')
  );
}

function isSavedWork(value: unknown): value is SavedWork {
  if (!value || typeof value !== 'object') return false;
  const work = value as Record<string, unknown>;
  return (
    typeof work.id === 'string' &&
    work.id.length > 0 &&
    typeof work.savedAt === 'number' &&
    typeof work.image === 'string' &&
    work.image.startsWith('data:image/') &&
    typeof work.fileName === 'string' &&
    typeof work.fileType === 'string' &&
    typeof work.fileSize === 'number' &&
    typeof work.width === 'number' &&
    typeof work.height === 'number' &&
    isPhotoDateInfo(work.date) &&
    FILTER_IDS.includes(work.filter as FilterId) &&
    isFrameId(work.frame) &&
    typeof work.caption === 'string' &&
    typeof work.dateText === 'string' &&
    typeof work.showDate === 'boolean' &&
    typeof work.dateEdited === 'boolean'
  );
}

export function readWorks(): SavedWork[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed: unknown = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed
      .filter(isSavedWork)
      .sort((a, b) => b.savedAt - a.savedAt)
      .slice(0, MAX_SAVED_WORKS);
  } catch {
    return [];
  }
}

export function saveWork(work: SavedWork): SavedWork[] {
  if (typeof window === 'undefined') return [work];
  const others = readWorks().filter((entry) => entry.id !== work.id);
  let next = [work, ...others].slice(0, MAX_SAVED_WORKS);

  while (next.length > 0) {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
      return next;
    } catch {
      next = next.slice(0, -1);
    }
  }

  return readWorks();
}

export function removeWork(id: string): SavedWork[] {
  if (typeof window === 'undefined') return [];
  const next = readWorks().filter((work) => work.id !== id);
  try {
    window.localStorage.setItem(STORAGE_KEY, JSON.stringify(next));
  } catch {
    return readWorks();
  }
  return next;
}

export function createWorkId(): string {
  if (typeof crypto !== 'undefined' && 'randomUUID' in crypto) {
    return crypto.randomUUID();
  }
  return `work-${Date.now().toString(36)}-${Math.random().toString(36).slice(2, 8)}`;
}
