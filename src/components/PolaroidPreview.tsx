import type { RefObject } from 'react';
import { LoaderCircle, ScanLine } from './Icons';
import type { CanvasInfo, LoadedPhoto } from '../types';

interface PolaroidPreviewProps {
  canvasRef: RefObject<HTMLCanvasElement | null>;
  photo: LoadedPhoto;
  canvasInfo: CanvasInfo | null;
  hasRendered: boolean;
  isLoading: boolean;
}

export function PolaroidPreview({
  canvasRef,
  photo,
  canvasInfo,
  hasRendered,
  isLoading,
}: PolaroidPreviewProps) {
  const ratio = photo.width / photo.height;
  const ratioLabel =
    Math.abs(ratio - 1) < 0.02
      ? '1:1'
      : Math.abs(ratio - 4 / 3) < 0.03
        ? '4:3'
        : Math.abs(ratio - 3 / 4) < 0.03
          ? '3:4'
          : Math.abs(ratio - 3 / 2) < 0.03
            ? '3:2'
            : Math.abs(ratio - 2 / 3) < 0.03
              ? '2:3'
              : `${ratio.toFixed(2)}:1`;

  return (
    <section className="preview-column" aria-label="Polaroid preview">
      <div className="preview-topline">
        <span className="preview-label">Your print</span>
        <span className="live-badge">
          <span className="live-dot" />
          Live preview
        </span>
      </div>

      <div className="preview-stage">
        <span className="stage-glow" aria-hidden="true" />
        <div className="print-holder">
          <canvas
            ref={canvasRef}
            className={`polaroid-canvas${hasRendered ? ' is-ready' : ''}`}
            role="img"
            aria-label="Your polaroid with frame, filter, caption and date"
          />
          {(!hasRendered || isLoading) && (
            <div className="preview-loading" role="status">
              <LoaderCircle size={22} className="spin" />
              <span>{isLoading ? 'Framing…' : 'Loading paper…'}</span>
            </div>
          )}
        </div>
      </div>

      <div className="preview-meta">
        <span className="meta-status">
          <ScanLine size={14} strokeWidth={1.8} />
          Auto frame · shape kept
        </span>
        <span className="meta-dimensions">
          {ratioLabel}
          {canvasInfo
            ? ` · ${canvasInfo.width} × ${canvasInfo.height} px`
            : ''}
        </span>
      </div>
    </section>
  );
}
