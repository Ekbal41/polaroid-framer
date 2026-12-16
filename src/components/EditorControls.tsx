import {
  CalendarDays,
  Download,
  LockKeyhole,
  RefreshCw,
  Share2,
  Sparkles,
  X,
} from './Icons';
import { FILTERS, type FilterId } from '../lib/filters';
import { FRAMES, type FrameId } from '../lib/frames';
import { formatFileSize } from '../lib/photo';
import type { LoadedPhoto } from '../types';
import { Button } from './ui/button';
import { Input } from './ui/input';
import { Switch } from './ui/switch';
import { Textarea } from './ui/textarea';

interface EditorControlsProps {
  photo: LoadedPhoto;
  filter: FilterId;
  onFilterChange: (filter: FilterId) => void;
  frame: FrameId;
  onFrameChange: (frame: FrameId) => void;
  caption: string;
  onCaptionChange: (value: string) => void;
  showDate: boolean;
  onShowDateChange: (value: boolean) => void;
  dateText: string;
  onDateTextChange: (value: string) => void;
  dateEdited: boolean;
  onUseToday: () => void;
  onPick: () => void;
  onReset: () => void;
  onDownload: () => void;
  onShare: () => void;
  canShare: boolean;
  isExporting: boolean;
}

export function EditorControls({
  photo,
  filter,
  onFilterChange,
  frame,
  onFrameChange,
  caption,
  onCaptionChange,
  showDate,
  onShowDateChange,
  dateText,
  onDateTextChange,
  dateEdited,
  onUseToday,
  onPick,
  onReset,
  onDownload,
  onShare,
  canShare,
  isExporting,
}: EditorControlsProps) {
  const hasMetadataDate = photo.date.source === 'exif';
  const dateFromMetadata = hasMetadataDate && !dateEdited && Boolean(dateText);

  return (
    <section className="controls-panel" aria-labelledby="editor-title">
      <div className="controls-heading">
        <div>
          <p className="eyebrow eyebrow-small">03 / PRINT SETTINGS</p>
          <h2 id="editor-title">Adjust output</h2>
        </div>
        <span className="local-note">
          <LockKeyhole size={13} />
          LOCAL
        </span>
      </div>

      <div className="photo-summary">
        <img className="photo-thumb" src={photo.url} alt="" />
        <div className="photo-summary-text">
          <span className="photo-name" title={photo.file.name}>
            {photo.file.name}
          </span>
          <span className="photo-sub">
            {photo.width} × {photo.height} · {formatFileSize(photo.size)}
          </span>
        </div>
        <Button
          type="button"
          variant="outline"
          size="sm"
          className="small-button"
          onClick={onPick}
          disabled={isExporting}
        >
          <RefreshCw size={14} />
          Replace
        </Button>
        <Button
          type="button"
          variant="outline"
          size="icon"
          className="icon-button"
          onClick={onReset}
          aria-label="Start over with a new photo"
          title="Start over"
          disabled={isExporting}
        >
          <X size={17} />
        </Button>
      </div>

      <div className="control-section">
        <div className="control-label">
          <span>Filter</span>
          <span className="control-hint">
            {FILTERS.find((preset) => preset.id === filter)?.label}
          </span>
        </div>
        <div className="filter-rail" role="group" aria-label="Photo filter">
          {FILTERS.map((preset) => (
            <button
              type="button"
              key={preset.id}
              className={`filter-option${
                filter === preset.id ? ' is-active' : ''
              }`}
              onClick={() => onFilterChange(preset.id)}
              aria-pressed={filter === preset.id}
              aria-label={`${preset.label} filter`}
            >
              <span className="filter-thumb">
                <img
                  src={photo.url}
                  alt=""
                  draggable={false}
                  style={{ filter: preset.thumbnailFilter }}
                />
                {preset.tint && (
                  <span
                    className="filter-tint"
                    style={{
                      backgroundColor: preset.tint.color,
                      opacity: Math.min(0.5, preset.tint.alpha * 2.5),
                    }}
                  />
                )}
              </span>
              <span className="filter-name">{preset.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="control-section">
        <div className="control-label">
          <span>Frame</span>
          <span className="control-hint">
            {FRAMES.find((option) => option.id === frame)?.hint}
          </span>
        </div>
        <div className="frame-rail" role="group" aria-label="Frame style">
          {FRAMES.map((option) => (
            <button
              type="button"
              key={option.id}
              data-frame={option.id}
              className={`frame-option${
                frame === option.id ? ' is-active' : ''
              }`}
              onClick={() => onFrameChange(option.id)}
              aria-pressed={frame === option.id}
              aria-label={`${option.label} frame`}
            >
              <span className="frame-swatch">
                <span className="frame-swatch-photo" />
                <span className="frame-swatch-line" />
              </span>
              <span className="frame-name">{option.label}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="control-section">
        <div className="control-label">
          <span>Caption</span>
          <span className="control-hint">from file name · editable</span>
          <span className="language-badge">
            EN <span>+</span>{' '}
            <span lang="bn" className="language-bn">
              বাংলা
            </span>
          </span>
        </div>
        <div className="caption-field">
          <Textarea
            id="caption"
            className="caption-input"
            value={caption}
            onChange={(event) => onCaptionChange(event.target.value)}
            placeholder="a little moment… / একটা ছোট্ট মুহূর্ত…"
            maxLength={90}
            rows={2}
            spellCheck={false}
            aria-describedby="caption-help"
          />
          <span className="caption-count" aria-hidden="true">
            {caption.length}/90
          </span>
        </div>
        <p className="field-note" id="caption-help">
          Starts with your file name — edit it freely. Hand-lettered in English
          or Bangla, three lines max.
        </p>
      </div>

      <div className="control-section">
        <div className="control-label">
          <span>DATE STAMP</span>
          <Switch
            checked={showDate}
            onCheckedChange={onShowDateChange}
            aria-label="Show date stamp"
          />
        </div>

        <div className="metadata-readout">
          <span className="metadata-key">PHOTO METADATA</span>
          {hasMetadataDate ? (
            <>
              <span className="metadata-tag">{photo.date.tag}</span>
              <code title={photo.date.raw}>{photo.date.raw}</code>
            </>
          ) : (
            <span className="metadata-empty">NO DATE TAG FOUND</span>
          )}
        </div>

        {showDate ? (
          <>
            <label className="date-input-wrap" htmlFor="date-stamp">
              <CalendarDays size={17} strokeWidth={1.8} />
              <Input
                id="date-stamp"
                type="text"
                className="date-text-input"
                value={dateText}
                onChange={(event) => onDateTextChange(event.target.value)}
                placeholder="e.g. Summer 1999 or 12 Jun 2026"
                maxLength={48}
                autoFocus={!dateText && !hasMetadataDate}
                autoComplete="off"
              />
              {dateText && (
                <Button
                  type="button"
                  variant="ghost"
                  size="icon"
                  className="clear-date"
                  onClick={() => onDateTextChange('')}
                  aria-label="Clear date"
                >
                  <X size={14} />
                </Button>
              )}
            </label>
            <div className="field-note date-note">
              {dateFromMetadata ? (
                <>
                  <Sparkles size={13} />
                  Pulled from this photo’s metadata
                </>
              ) : dateText ? (
                <>Added by you</>
              ) : (
                <>
                  <button type="button" className="inline-button" onClick={onUseToday}>
                    Use today’s date
                  </button>
                </>
              )}
            </div>
          </>
        ) : (
          <div className="field-note date-note date-off">
            {hasMetadataDate
              ? 'Date found in the photo and ready to use.'
              : 'No date found in this photo.'}
            <button
              type="button"
              className="inline-button"
              onClick={() => onShowDateChange(true)}
            >
              Add a date
            </button>
          </div>
        )}
      </div>

      <div className="desktop-actions">
        <Button
          type="button"
          className="primary-button download-button"
          onClick={onDownload}
          disabled={isExporting}
        >
          <Download size={18} />
          <span>{isExporting ? 'Preparing…' : 'Download PNG'}</span>
          <span className="button-detail">Print-ready</span>
        </Button>
        {canShare && (
          <Button
            type="button"
            variant="outline"
            size="icon"
            className="share-button"
            onClick={onShare}
            disabled={isExporting}
            aria-label="Share polaroid"
            title="Share"
          >
            <Share2 size={18} />
          </Button>
        )}
      </div>

      <p className="controls-footnote">
        Auto-saved in this browser. Nothing is uploaded.
      </p>
    </section>
  );
}
