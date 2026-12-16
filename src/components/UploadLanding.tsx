import { useRef, useState } from 'react';
import {
  ArrowUpRight,
  Camera,
  CalendarDays,
  Download,
  ImagePlus,
  LoaderCircle,
  LockKeyhole,
  WifiOff,
  X,
} from './Icons';
import type { SavedWork } from '../lib/storage';

interface UploadLandingProps {
  onFile: (file: File) => void;
  onPick: () => void;
  onCamera: () => void;
  isLoading: boolean;
  works: SavedWork[];
  onOpenWork: (work: SavedWork) => void;
  onDeleteWork: (id: string) => void;
}

function savedAtLabel(savedAt: number): string {
  return new Date(savedAt)
    .toLocaleDateString('en-GB', { day: '2-digit', month: 'short' })
    .toUpperCase();
}

export function UploadLanding({
  onFile,
  onPick,
  onCamera,
  isLoading,
  works,
  onOpenWork,
  onDeleteWork,
}: UploadLandingProps) {
  const [isDragging, setIsDragging] = useState(false);
  const dragDepth = useRef(0);

  const handleDragEnter = (event: React.DragEvent) => {
    event.preventDefault();
    dragDepth.current += 1;
    setIsDragging(true);
  };

  const handleDragOver = (event: React.DragEvent) => {
    event.preventDefault();
    if (event.dataTransfer) {
      event.dataTransfer.dropEffect = 'copy';
    }
  };

  const handleDragLeave = (event: React.DragEvent) => {
    event.preventDefault();
    dragDepth.current = Math.max(0, dragDepth.current - 1);
    if (dragDepth.current === 0) setIsDragging(false);
  };

  const handleDrop = (event: React.DragEvent) => {
    event.preventDefault();
    dragDepth.current = 0;
    setIsDragging(false);
    if (isLoading) return;
    const file = event.dataTransfer.files?.[0];
    if (file) onFile(file);
  };

  return (
    <main className="landing">
      <section className="landing-copy" aria-labelledby="landing-title">
        <div className="panel-heading">
          <span>01 / SOURCE</span>
          <span className="panel-status">LOCAL</span>
        </div>

        <h1 id="landing-title">Frame a photo.</h1>

        <p className="landing-lead">
          Load an image. The tool reads its metadata date, builds a frame to its
          exact aspect ratio, and writes a print-ready PNG. Nothing leaves this
          device.
        </p>

        <div className="upload-card">
          <button
            type="button"
            className={`dropzone${isDragging ? ' is-dragging' : ''}${
              isLoading ? ' is-loading' : ''
            }`}
            onClick={onPick}
            onDragEnter={handleDragEnter}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            disabled={isLoading}
            aria-label="Choose a photo to turn into a polaroid"
          >
            {isLoading ? (
              <>
                <span className="upload-icon loading-icon">
                  <LoaderCircle size={25} strokeWidth={1.8} />
                </span>
                <span className="dropzone-title">Reading file…</span>
                <span className="dropzone-hint">
                  Looking for EXIF / XMP date tags and decoding the image.
                </span>
              </>
            ) : (
              <>
                <span className="upload-icon">
                  <ImagePlus size={25} strokeWidth={1.8} />
                </span>
                <span className="dropzone-title">
                  {isDragging
                    ? 'Release to load'
                    : 'Drop a photo here / click to browse'}
                </span>
                <span className="dropzone-hint">
                  JPG · PNG · WebP · AVIF — EXIF date read automatically
                </span>
                <span className="dropzone-cta">
                  Browse files
                  <ArrowUpRight size={15} strokeWidth={2} />
                </span>
              </>
            )}
          </button>

          <div className="upload-footer">
            <span className="privacy-note">
              <LockKeyhole size={13} strokeWidth={1.8} />
              Local processing
            </span>
            <button
              type="button"
              className="camera-link"
              onClick={onCamera}
              disabled={isLoading}
            >
              <Camera size={15} strokeWidth={1.9} />
              Use camera
            </button>
          </div>
        </div>

        <div className="feature-row" aria-label="Tool specifications">
          <span className="feature-pill">
            <CalendarDays size={14} />
            <b>DATE</b>
            <span>EXIF / XMP auto-read</span>
          </span>
          <span className="feature-pill">
            <span className="feature-bn" lang="bn">
              অ
            </span>
            <b>CAPTION</b>
            <span>EN + বাংলা handwriting</span>
          </span>
          <span className="feature-pill">
            <WifiOff size={14} />
            <b>MODE</b>
            <span>Offline / local</span>
          </span>
          <span className="feature-pill">
            <Download size={14} />
            <b>OUTPUT</b>
            <span>Lossless PNG</span>
          </span>
        </div>

        {works.length > 0 && (
          <section className="recent-works" aria-label="Recent prints">
            <div className="recent-heading">
              <span>Recent prints</span>
              <span className="recent-heading-count">{works.length}</span>
            </div>
            <div className="recent-strip">
              {works.map((work) => (
                <div className="recent-card" key={work.id}>
                  <button
                    type="button"
                    className="recent-open"
                    onClick={() => onOpenWork(work)}
                    disabled={isLoading}
                    title={`Open ${work.caption.trim() || work.fileName}`}
                  >
                    <img className="recent-thumb" src={work.image} alt="" />
                    <span className="recent-text">
                      {work.caption.trim() || work.fileName}
                    </span>
                    <span className="recent-date">
                      {savedAtLabel(work.savedAt)}
                    </span>
                  </button>
                  <button
                    type="button"
                    className="recent-delete"
                    onClick={() => onDeleteWork(work.id)}
                    disabled={isLoading}
                    aria-label={`Delete saved print ${
                      work.caption.trim() || work.fileName
                    }`}
                    title="Delete saved print"
                  >
                    <X size={11} />
                  </button>
                </div>
              ))}
            </div>
          </section>
        )}
      </section>

      <section className="landing-visual" aria-hidden="true">
        <div className="panel-heading">
          <span>02 / OUTPUT PREVIEW</span>
          <span className="panel-status">SAMPLE</span>
        </div>
        <span className="visual-glow" />
        <div className="sample-stack">
          <div className="sample-back-card" />
          <div className="sample-polaroid">
            <div className="sample-photo">
              <svg
                viewBox="0 0 560 420"
                preserveAspectRatio="xMidYMid slice"
                role="presentation"
              >
                <defs>
                  <linearGradient id="sample-sky" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#dca77b" />
                    <stop offset="52%" stopColor="#f1d3a8" />
                    <stop offset="100%" stopColor="#d7a37a" />
                  </linearGradient>
                  <linearGradient id="sample-sea" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#a8836d" />
                    <stop offset="100%" stopColor="#6f5e52" />
                  </linearGradient>
                  <linearGradient id="sample-hill" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#7c6658" />
                    <stop offset="100%" stopColor="#b08368" />
                  </linearGradient>
                  <filter id="sample-soft">
                    <feGaussianBlur stdDeviation="0.35" />
                  </filter>
                </defs>
                <rect width="560" height="420" fill="url(#sample-sky)" />
                <circle
                  cx="386"
                  cy="141"
                  r="54"
                  fill="#f7e3ad"
                  opacity="0.94"
                  filter="url(#sample-soft)"
                />
                <path
                  d="M0 273 C76 228 118 239 178 268 C230 293 266 283 319 251 C379 214 421 230 469 255 C510 276 540 272 560 263 L560 420 L0 420 Z"
                  fill="url(#sample-hill)"
                  opacity="0.92"
                />
                <path
                  d="M0 315 C88 290 152 315 228 327 C316 341 402 314 486 306 C518 303 544 309 560 314 L560 420 L0 420 Z"
                  fill="#5e5047"
                  opacity="0.78"
                />
                <rect y="336" width="560" height="84" fill="url(#sample-sea)" />
                <g
                  fill="none"
                  stroke="#f2d7b2"
                  strokeLinecap="round"
                  opacity="0.5"
                >
                  <path d="M48 365 C100 356 134 373 184 364" strokeWidth="2.5" />
                  <path d="M286 382 C342 371 380 388 438 377" strokeWidth="2" />
                  <path d="M384 353 C420 347 453 358 492 351" strokeWidth="2" />
                  <path d="M116 399 C155 392 189 402 226 396" strokeWidth="1.8" />
                </g>
                <g fill="#403b35" opacity="0.75">
                  <path d="M91 330 C89 287 93 257 102 225 C108 251 108 290 108 330 Z" />
                  <path d="M103 235 C123 220 139 212 155 206 C138 224 124 239 112 257 Z" />
                  <path d="M105 259 C126 252 147 252 166 257 C145 268 126 276 111 286 Z" />
                  <path d="M98 292 C120 282 142 280 161 284 C140 296 121 305 105 314 Z" />
                </g>
                <g fill="#f9e9c8" opacity="0.5">
                  <circle cx="188" cy="87" r="2.2" />
                  <circle cx="227" cy="58" r="1.6" />
                  <circle cx="490" cy="83" r="1.8" />
                </g>
              </svg>
              <span className="sample-photo-wash" />
            </div>

            <div className="sample-caption">
              <span className="sample-caption-text">a little moment</span>
              <span className="sample-caption-bn" lang="bn">
                ছোট্ট একটা মুহূর্ত
              </span>
              <span className="sample-date">12 JUN 2026 · 8:14 AM</span>
            </div>
          </div>

          <span className="tape" />
          <span className="sample-sticker">
            <span>EN</span>
            <span className="sticker-plus">+</span>
            <span lang="bn">বাংলা</span>
          </span>
        </div>

        <p className="visual-note">ASPECT RATIO PRESERVED · PNG EXPORT</p>
      </section>
    </main>
  );
}
