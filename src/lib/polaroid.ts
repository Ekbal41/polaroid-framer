import { getFilter, type FilterId } from './filters';
import type { FrameId } from './frames';

export interface PolaroidSettings {
  filter: FilterId;
  frame: FrameId;
  caption: string;
  timestamp: string;
  showTimestamp: boolean;
}

export interface PolaroidMetrics {
  width: number;
  height: number;
  photoWidth: number;
  photoHeight: number;
  border: number;
  bottomBorder: number;
}

export const PREVIEW_MAX_PHOTO_EDGE = 1920;
export const EXPORT_MAX_PHOTO_EDGE = 6000;

const MAX_CAPTION_LINES = 3;
const HAND_FONTS = '"Caveat", "Galada", cursive';
const SANS_FONTS = '"DM Sans", "Galada", system-ui, sans-serif';

interface FrameSpec {
  border: number;
  bottom: number;
  uniform: boolean;
  paperTop: string;
  paper: string;
  paperBottom: string;
  ink: string;
  mutedInk: string;
  photoStroke: string;
  photoShadow: string;
  grain: number;
}

const FRAME_SPECS: Record<FrameId, FrameSpec> = {
  classic: {
    border: 0.052,
    bottom: 0.19,
    uniform: false,
    paperTop: '#fcf8f0',
    paper: '#faf5ea',
    paperBottom: '#f6efe2',
    ink: '#2d2822',
    mutedInk: 'rgba(45, 40, 34, 0.66)',
    photoStroke: 'rgba(43, 31, 17, 0.14)',
    photoShadow: 'rgba(48, 34, 18, 0.2)',
    grain: 0.022,
  },
  even: {
    border: 0.075,
    bottom: 0.075,
    uniform: true,
    paperTop: '#fdfbf5',
    paper: '#f9f4ea',
    paperBottom: '#f3ebdd',
    ink: '#2d2822',
    mutedInk: 'rgba(45, 40, 34, 0.64)',
    photoStroke: 'rgba(43, 31, 17, 0.14)',
    photoShadow: 'rgba(48, 34, 18, 0.22)',
    grain: 0.02,
  },
  mini: {
    border: 0.028,
    bottom: 0.075,
    uniform: false,
    paperTop: '#fdfbf6',
    paper: '#fbf8f1',
    paperBottom: '#f5efe4',
    ink: '#2d2822',
    mutedInk: 'rgba(45, 40, 34, 0.64)',
    photoStroke: 'rgba(43, 31, 17, 0.16)',
    photoShadow: 'rgba(48, 34, 18, 0.24)',
    grain: 0.018,
  },
  film: {
    border: 0.045,
    bottom: 0.17,
    uniform: false,
    paperTop: '#26221c',
    paper: '#1c1915',
    paperBottom: '#131210',
    ink: '#f4ede1',
    mutedInk: 'rgba(244, 237, 225, 0.62)',
    photoStroke: 'rgba(255, 255, 255, 0.16)',
    photoShadow: 'rgba(0, 0, 0, 0.55)',
    grain: 0.03,
  },
};

let grainTile: HTMLCanvasElement | null = null;

function createSeededRandom(seed: number) {
  let value = seed >>> 0;
  return () => {
    value += 0x6d2b79f5;
    let t = value;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

function getGrainTile(): HTMLCanvasElement {
  if (grainTile) return grainTile;

  const tile = document.createElement('canvas');
  tile.width = 160;
  tile.height = 160;
  const ctx = tile.getContext('2d');
  if (!ctx) return tile;

  const imageData = ctx.createImageData(tile.width, tile.height);
  const random = createSeededRandom(918273);
  for (let i = 0; i < imageData.data.length; i += 4) {
    const value = Math.round(64 + random() * 128);
    imageData.data[i] = value;
    imageData.data[i + 1] = value;
    imageData.data[i + 2] = value;
    imageData.data[i + 3] = 255;
  }
  ctx.putImageData(imageData, 0, 0);
  grainTile = tile;
  return tile;
}

function hasBengali(text: string): boolean {
  return /[\u0980-\u09ff]/.test(text);
}

function splitGraphemes(value: string): string[] {
  if (typeof Intl !== 'undefined' && 'Segmenter' in Intl) {
    const segmenter = new Intl.Segmenter('bn', { granularity: 'grapheme' });
    return Array.from(segmenter.segment(value), (part) => part.segment);
  }
  return Array.from(value);
}

function wrapText(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
): string[] {
  const paragraphs = text
    .replace(/\r\n/g, '\n')
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean);

  const lines: string[] = [];

  for (const paragraph of paragraphs) {
    const words = paragraph.split(/\s+/).filter(Boolean);
    let current = '';

    for (const word of words) {
      const candidate = current ? `${current} ${word}` : word;
      if (ctx.measureText(candidate).width <= maxWidth) {
        current = candidate;
        continue;
      }

      if (current) {
        lines.push(current);
        current = '';
      }

      if (ctx.measureText(word).width <= maxWidth) {
        current = word;
        continue;
      }

      let chunk = '';
      for (const grapheme of splitGraphemes(word)) {
        if (ctx.measureText(chunk + grapheme).width <= maxWidth) {
          chunk += grapheme;
        } else {
          if (chunk) lines.push(chunk);
          chunk = grapheme;
        }
      }
      current = chunk;
    }

    if (current) lines.push(current);
  }

  return lines;
}

function fitCaption(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  baseSize: number,
): { lines: string[]; size: number; lineHeight: number } {
  let size = baseSize;
  let lines: string[] = [];
  const minSize = Math.max(18, baseSize * 0.68);

  while (size >= minSize) {
    ctx.font = `500 ${size}px ${HAND_FONTS}`;
    lines = wrapText(ctx, text, maxWidth);
    if (lines.length <= MAX_CAPTION_LINES) break;
    size *= 0.93;
  }

  if (lines.length > MAX_CAPTION_LINES) {
    lines = lines.slice(0, MAX_CAPTION_LINES);
    const lastIndex = lines.length - 1;
    let last = lines[lastIndex];
    while (last.length > 1) {
      const candidate = `${last.trimEnd()}…`;
      if (ctx.measureText(candidate).width <= maxWidth) {
        lines[lastIndex] = candidate;
        break;
      }
      last = last.slice(0, -1);
    }
  }

  const lineHeight = size * (hasBengali(text) ? 1.32 : 1.16);
  return { lines, size, lineHeight };
}

function getTracking(text: string, size: number): number {
  return /^[\x20-\x7e]+$/.test(text) ? size * 0.13 : 0;
}

function trackedWidth(
  ctx: CanvasRenderingContext2D,
  text: string,
  tracking: number,
): number {
  const glyphs = Array.from(text);
  const width = glyphs.reduce(
    (total, glyph) => total + ctx.measureText(glyph).width,
    0,
  );
  return width + Math.max(0, glyphs.length - 1) * tracking;
}

function drawTrackedText(
  ctx: CanvasRenderingContext2D,
  text: string,
  centerX: number,
  centerY: number,
  tracking: number,
) {
  const glyphs = Array.from(text);
  const width = trackedWidth(ctx, text, tracking);
  let x = centerX - width / 2;
  const previousAlign = ctx.textAlign;
  ctx.textAlign = 'left';
  for (const glyph of glyphs) {
    ctx.fillText(glyph, x, centerY);
    x += ctx.measureText(glyph).width + tracking;
  }
  ctx.textAlign = previousAlign;
}

function fitTimestamp(
  ctx: CanvasRenderingContext2D,
  text: string,
  maxWidth: number,
  baseSize: number,
): { text: string; size: number; tracking: number } {
  let size = baseSize;
  let display = text.trim();
  const minSize = Math.max(10, baseSize * 0.62);

  while (size > minSize) {
    ctx.font = `600 ${size}px ${SANS_FONTS}`;
    const tracking = getTracking(display, size);
    if (trackedWidth(ctx, display, tracking) <= maxWidth) {
      return { text: display, size, tracking };
    }
    size *= 0.94;
  }

  ctx.font = `600 ${size}px ${SANS_FONTS}`;
  let tracking = getTracking(display, size);
  while (
    display.length > 1 &&
    trackedWidth(ctx, display, tracking) > maxWidth
  ) {
    display = `${display.slice(0, -2).trimEnd()}…`;
    tracking = getTracking(display, size);
  }

  return { text: display, size, tracking };
}

export interface RenderPolaroidOptions {
  maxPhotoEdge?: number;
}

export function renderPolaroid(
  canvas: HTMLCanvasElement,
  image: HTMLImageElement,
  settings: PolaroidSettings,
  options: RenderPolaroidOptions = {},
): PolaroidMetrics {
  const ctx = canvas.getContext('2d');
  if (!ctx) {
    throw new Error('Canvas is not available.');
  }

  const sourceWidth = image.naturalWidth || image.width;
  const sourceHeight = image.naturalHeight || image.height;
  const maxPhotoEdge = options.maxPhotoEdge ?? PREVIEW_MAX_PHOTO_EDGE;
  const scale = Math.min(1, maxPhotoEdge / Math.max(sourceWidth, sourceHeight));
  const photoWidth = Math.max(1, Math.round(sourceWidth * scale));
  const photoHeight = Math.max(1, Math.round(sourceHeight * scale));
  const unit = Math.sqrt(photoWidth * photoHeight);
  const spec = FRAME_SPECS[settings.frame];
  const baseBorder = Math.max(10, Math.round(unit * spec.border));
  const minBottom = Math.max(baseBorder, Math.round(unit * spec.bottom));
  const captionBase = Math.max(24, Math.round(unit * 0.056));
  const timestampBase = Math.max(11, Math.round(unit * 0.0205));
  const maxTextWidth = Math.round(photoWidth * 0.86);

  const measureCanvas = document.createElement('canvas');
  const measure = measureCanvas.getContext('2d');
  if (!measure) throw new Error('Canvas is not available.');

  const captionText = settings.caption.trim();
  const timestampText = settings.showTimestamp
    ? settings.timestamp.trim()
    : '';

  const caption = captionText
    ? fitCaption(measure, captionText, maxTextWidth, captionBase)
    : { lines: [] as string[], size: captionBase, lineHeight: 0 };
  const timestamp = timestampText
    ? fitTimestamp(measure, timestampText, maxTextWidth, timestampBase)
    : { text: '', size: timestampBase, tracking: 0 };

  const captionBlock = caption.lines.length * caption.lineHeight;
  const dateBlock = timestamp.text ? timestamp.size * 1.25 : 0;
  const gap = captionBlock && dateBlock ? Math.round(unit * 0.016) : 0;
  const contentHeight = captionBlock + gap + dateBlock;
  const verticalPadding = Math.max(20, Math.round(baseBorder * 1.55));
  let border = baseBorder;
  let bottomBorder = Math.max(
    minBottom,
    Math.ceil(contentHeight + verticalPadding),
  );

  if (spec.uniform) {
    border = Math.max(baseBorder, Math.ceil(contentHeight + verticalPadding));
    bottomBorder = border;
  }

  const frameWidth = photoWidth + border * 2;
  const frameHeight = border + photoHeight + bottomBorder;

  canvas.width = frameWidth;
  canvas.height = frameHeight;

  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';

  const paper = ctx.createLinearGradient(0, 0, frameWidth, frameHeight);
  paper.addColorStop(0, spec.paperTop);
  paper.addColorStop(0.55, spec.paper);
  paper.addColorStop(1, spec.paperBottom);
  ctx.fillStyle = paper;
  ctx.fillRect(0, 0, frameWidth, frameHeight);

  const grainPattern = ctx.createPattern(getGrainTile(), 'repeat');
  if (grainPattern) {
    ctx.save();
    ctx.globalAlpha = spec.grain;
    ctx.globalCompositeOperation = 'soft-light';
    ctx.fillStyle = grainPattern;
    ctx.fillRect(0, 0, frameWidth, frameHeight);
    ctx.restore();
  }

  const preset = getFilter(settings.filter);

  ctx.save();
  ctx.shadowColor = spec.photoShadow;
  ctx.shadowBlur = Math.max(2, unit * 0.018);
  ctx.shadowOffsetY = Math.max(1, unit * 0.005);
  ctx.filter = preset.canvasFilter;
  ctx.drawImage(image, border, border, photoWidth, photoHeight);
  ctx.restore();

  ctx.save();
  ctx.beginPath();
  ctx.rect(border, border, photoWidth, photoHeight);
  ctx.clip();

  if (preset.tint) {
    ctx.save();
    ctx.globalCompositeOperation = preset.tint.blend;
    ctx.globalAlpha = preset.tint.alpha;
    ctx.fillStyle = preset.tint.color;
    ctx.fillRect(border, border, photoWidth, photoHeight);
    ctx.restore();
  }

  if (preset.vignette > 0) {
    const centerX = border + photoWidth / 2;
    const centerY = border + photoHeight / 2;
    const radius = Math.hypot(photoWidth, photoHeight) * 0.64;
    const vignette = ctx.createRadialGradient(
      centerX,
      centerY,
      Math.min(photoWidth, photoHeight) * 0.32,
      centerX,
      centerY,
      radius,
    );
    vignette.addColorStop(0, 'rgba(36, 23, 10, 0)');
    vignette.addColorStop(0.72, 'rgba(36, 23, 10, 0)');
    vignette.addColorStop(1, `rgba(36, 23, 10, ${preset.vignette})`);
    ctx.fillStyle = vignette;
    ctx.fillRect(border, border, photoWidth, photoHeight);
  }

  if (preset.grain > 0 && grainPattern) {
    ctx.save();
    ctx.globalCompositeOperation = 'overlay';
    ctx.globalAlpha = preset.grain;
    ctx.fillStyle = grainPattern;
    ctx.fillRect(border, border, photoWidth, photoHeight);
    ctx.restore();
  }

  ctx.restore();

  ctx.strokeStyle = spec.photoStroke;
  ctx.lineWidth = Math.max(1, unit * 0.0014);
  ctx.strokeRect(
    border + ctx.lineWidth / 2,
    border + ctx.lineWidth / 2,
    photoWidth - ctx.lineWidth,
    photoHeight - ctx.lineWidth,
  );

  if (contentHeight > 0) {
    const textTop =
      border + photoHeight + Math.max(0, (bottomBorder - contentHeight) / 2);

    ctx.save();
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.direction = 'ltr';
    ctx.fillStyle = spec.ink;

    if (caption.lines.length) {
      ctx.font = `500 ${caption.size}px ${HAND_FONTS}`;
      caption.lines.forEach((line, index) => {
        ctx.fillText(
          line,
          frameWidth / 2,
          textTop + caption.lineHeight * (index + 0.5),
        );
      });
    }

    if (timestamp.text) {
      ctx.fillStyle = spec.mutedInk;
      ctx.font = `600 ${timestamp.size}px ${SANS_FONTS}`;
      const timestampCenterY =
        textTop + captionBlock + gap + timestamp.size * 0.62;
      if (timestamp.tracking > 0) {
        drawTrackedText(
          ctx,
          timestamp.text,
          frameWidth / 2,
          timestampCenterY,
          timestamp.tracking,
        );
      } else {
        ctx.fillText(timestamp.text, frameWidth / 2, timestampCenterY);
      }
    }

    ctx.restore();
  }

  return {
    width: frameWidth,
    height: frameHeight,
    photoWidth,
    photoHeight,
    border,
    bottomBorder,
  };
}
