import { useEffect, useRef, useState } from 'react';
import {
  AlertCircle,
  Download,
  LoaderCircle,
  LockKeyhole,
  Moon,
  RotateCcw,
  Share2,
  Sparkles,
  Sun,
  X,
} from './components/Icons';
import { EditorControls } from './components/EditorControls';
import { PolaroidPreview } from './components/PolaroidPreview';
import { UploadLanding } from './components/UploadLanding';
import { Button } from './components/ui/button';
import type { FilterId } from './lib/filters';
import type { FrameId } from './lib/frames';
import {
  captionFromFile,
  extractPhotoDate,
  formatToday,
  isSupportedImage,
  loadPhoto,
} from './lib/photo';
import {
  EXPORT_MAX_PHOTO_EDGE,
  renderPolaroid,
} from './lib/polaroid';
import {
  createWorkId,
  readWorks,
  removeWork,
  saveWork,
  type SavedWork,
} from './lib/storage';
import type { CanvasInfo, LoadedPhoto } from './types';

const STORAGE_IMAGE_EDGE = 1800;

function imageToDataUrl(image: HTMLImageElement): string {
  const sourceWidth = image.naturalWidth || image.width;
  const sourceHeight = image.naturalHeight || image.height;
  const scale = Math.min(
    1,
    STORAGE_IMAGE_EDGE / Math.max(sourceWidth, sourceHeight),
  );
  const width = Math.max(1, Math.round(sourceWidth * scale));
  const height = Math.max(1, Math.round(sourceHeight * scale));
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return '';
  ctx.fillStyle = '#ffffff';
  ctx.fillRect(0, 0, width, height);
  ctx.imageSmoothingEnabled = true;
  ctx.imageSmoothingQuality = 'high';
  ctx.drawImage(image, 0, 0, width, height);
  return canvas.toDataURL('image/jpeg', 0.87);
}

function App() {
  const [photo, setPhoto] = useState<LoadedPhoto | null>(null);
  const [filter, setFilter] = useState<FilterId>('original');
  const [frame, setFrame] = useState<FrameId>('classic');
  const [caption, setCaption] = useState('');
  const [dateText, setDateText] = useState('');
  const [showDate, setShowDate] = useState(false);
  const [dateEdited, setDateEdited] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [fontsReady, setFontsReady] = useState(false);
  const [hasRendered, setHasRendered] = useState(false);
  const [canvasInfo, setCanvasInfo] = useState<CanvasInfo | null>(null);
  const [canShare, setCanShare] = useState(false);
  const [works, setWorks] = useState<SavedWork[]>(() => readWorks());
  const [activeWorkId, setActiveWorkId] = useState<string | null>(null);
  const [theme, setTheme] = useState<'light' | 'dark'>(() => {
    if (typeof window === 'undefined') return 'light';
    const saved = window.localStorage.getItem('chhobi-theme');
    if (saved === 'light' || saved === 'dark') return saved;
    return window.matchMedia('(prefers-color-scheme: dark)').matches
      ? 'dark'
      : 'light';
  });

  const canvasRef = useRef<HTMLCanvasElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  const loadToken = useRef(0);
  const storedImageRef = useRef('');
  const pendingWorkRef = useRef<SavedWork | null>(null);
  const didRestore = useRef(false);

  useEffect(() => {
    let cancelled = false;

    const loadFonts = async () => {
      try {
        if ('fonts' in document) {
          await Promise.allSettled([
            document.fonts.load('500 64px "Caveat"', 'a little moment'),
            document.fonts.load('400 64px "Galada"', 'ছোট্ট মুহূর্ত'),
            document.fonts.load('600 24px "DM Sans"', '12 JUN 2026'),
            document.fonts.load('500 40px "Fraunces"', 'Chhobi'),
          ]);
          await document.fonts.ready;
        }
      } finally {
        if (!cancelled) setFontsReady(true);
      }
    };

    void loadFonts();
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    if (!photo || !fontsReady) return;
    const canvas = canvasRef.current;
    if (!canvas) return;

    let cancelled = false;
    const timer = window.setTimeout(
      () => {
        try {
          const metrics = renderPolaroid(canvas, photo.image, {
            filter,
            frame,
            caption,
            timestamp: dateText,
            showTimestamp: showDate,
          });
          if (cancelled) return;
          setCanvasInfo((previous) =>
            previous?.width === metrics.width &&
            previous.height === metrics.height
              ? previous
              : { width: metrics.width, height: metrics.height },
          );
          setHasRendered(true);
        } catch {
          if (!cancelled) {
            setError('The preview could not be drawn. Try another photo.');
          }
        }
      },
      caption ? 45 : 0,
    );

    return () => {
      cancelled = true;
      window.clearTimeout(timer);
    };
  }, [photo, filter, frame, caption, dateText, showDate, fontsReady]);

  useEffect(() => {
    return () => {
      if (photo) URL.revokeObjectURL(photo.url);
    };
  }, [photo]);

  useEffect(() => {
    if (!error) return;
    const timer = window.setTimeout(() => setError(null), 8000);
    return () => window.clearTimeout(timer);
  }, [error]);

  useEffect(() => {
    document.documentElement.classList.toggle('dark', theme === 'dark');
    window.localStorage.setItem('chhobi-theme', theme);
    const meta = document.querySelector('meta[name="theme-color"]');
    if (meta) {
      meta.setAttribute('content', theme === 'dark' ? '#15120f' : '#f4efe5');
    }
  }, [theme]);

  useEffect(() => {
    const flush = () => {
      if (pendingWorkRef.current) {
        saveWork(pendingWorkRef.current);
        pendingWorkRef.current = null;
      }
    };
    window.addEventListener('pagehide', flush);
    return () => window.removeEventListener('pagehide', flush);
  }, []);

  useEffect(() => {
    if (!photo || !activeWorkId || !storedImageRef.current) return;
    const work: SavedWork = {
      id: activeWorkId,
      savedAt: Date.now(),
      image: storedImageRef.current,
      fileName: photo.file.name,
      fileType: photo.file.type || 'image/jpeg',
      fileSize: photo.size,
      width: photo.width,
      height: photo.height,
      date: photo.date,
      filter,
      frame,
      caption,
      dateText,
      showDate,
      dateEdited,
    };
    pendingWorkRef.current = work;

    const timer = window.setTimeout(() => {
      setWorks(saveWork(work));
      pendingWorkRef.current = null;
    }, 700);

    return () => window.clearTimeout(timer);
  }, [
    photo,
    activeWorkId,
    filter,
    frame,
    caption,
    dateText,
    showDate,
    dateEdited,
  ]);

  useEffect(() => {
    if (didRestore.current) return;
    didRestore.current = true;
    if (works.length > 0) {
      void restoreSavedWork(works[0]);
    }
  }, []);

  useEffect(() => {
    try {
      const probe = new File([new Blob(['chhobi'], { type: 'image/png' })], 'chhobi.png', {
        type: 'image/png',
      });
      setCanShare(Boolean(navigator.canShare?.({ files: [probe] })));
    } catch {
      setCanShare(false);
    }
  }, []);

  const handleFile = async (file: File) => {
    if (!isSupportedImage(file)) {
      setError('That file is not a photo. Choose a JPG, PNG, WebP or AVIF image.');
      return;
    }

    const token = ++loadToken.current;
    setIsLoading(true);
    setError(null);

    try {
      const [loaded, dateInfo] = await Promise.all([
        loadPhoto(file),
        extractPhotoDate(file),
      ]);

      if (token !== loadToken.current) {
        URL.revokeObjectURL(loaded.url);
        return;
      }

      setPhoto({
        file,
        url: loaded.url,
        image: loaded.image,
        width: loaded.image.naturalWidth,
        height: loaded.image.naturalHeight,
        size: file.size,
        date: dateInfo,
      });
      try {
        storedImageRef.current = imageToDataUrl(loaded.image);
      } catch {
        storedImageRef.current = '';
      }
      setActiveWorkId(createWorkId());
      setFrame('classic');
      setCaption(captionFromFile(file.name));
      setFilter('original');
      setDateText(dateInfo.formatted ?? '');
      setShowDate(Boolean(dateInfo.formatted));
      setDateEdited(false);
      setHasRendered(false);
      setCanvasInfo(null);

      if (!photo) {
        window.setTimeout(
          () => window.scrollTo({ top: 0, behavior: 'smooth' }),
          80,
        );
      }
    } catch {
      setError(
        'This photo could not be opened. HEIC files may not work in this browser — try a JPG, PNG or WebP.',
      );
    } finally {
      if (token === loadToken.current) setIsLoading(false);
    }
  };

  const handleInputChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = '';
    if (file) void handleFile(file);
  };

  const openPicker = () => fileInputRef.current?.click();
  const openCamera = () => cameraInputRef.current?.click();

  async function restoreSavedWork(work: SavedWork) {
    const token = ++loadToken.current;
    setIsLoading(true);
    setError(null);

    try {
      const response = await fetch(work.image);
      const blob = await response.blob();
      const file = new File([blob], work.fileName || 'chhobi-photo.jpg', {
        type: blob.type || work.fileType || 'image/jpeg',
      });
      const loaded = await loadPhoto(file);

      if (token !== loadToken.current) {
        URL.revokeObjectURL(loaded.url);
        return;
      }

      storedImageRef.current = work.image;
      setActiveWorkId(work.id);
      setPhoto({
        file,
        url: loaded.url,
        image: loaded.image,
        width: loaded.image.naturalWidth,
        height: loaded.image.naturalHeight,
        size: work.fileSize,
        date: work.date,
      });
      setFilter(work.filter);
      setFrame(work.frame);
      setCaption(work.caption);
      setDateText(work.dateText);
      setShowDate(work.showDate);
      setDateEdited(work.dateEdited);
      setHasRendered(false);
      setCanvasInfo(null);
      window.scrollTo({ top: 0, behavior: 'smooth' });
    } catch {
      setError('That saved work could not be restored. Try uploading the photo again.');
    } finally {
      if (token === loadToken.current) setIsLoading(false);
    }
  }

  const deleteSavedWork = (id: string) => {
    setWorks(removeWork(id));
    if (activeWorkId === id) {
      setActiveWorkId(null);
      storedImageRef.current = '';
      pendingWorkRef.current = null;
    }
  };

  const reset = () => {
    loadToken.current += 1;
    setPhoto(null);
    setCaption('');
    setFilter('original');
    setFrame('classic');
    setActiveWorkId(null);
    storedImageRef.current = '';
    pendingWorkRef.current = null;
    setDateText('');
    setShowDate(false);
    setDateEdited(false);
    setHasRendered(false);
    setCanvasInfo(null);
    setIsLoading(false);
    setIsExporting(false);
    setError(null);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const getFileName = () => {
    const raw =
      caption.trim() ||
      (photo ? photo.file.name.replace(/\.[^.]+$/, '') : '') ||
      'photo';
    const base = raw
      .replace(/[^\p{L}\p{N}_-]+/gu, '-')
      .replace(/^-+|-+$/g, '')
      .slice(0, 60);
    return `chhobi-${base || 'photo'}.png`;
  };

  const canvasToBlob = (canvas: HTMLCanvasElement): Promise<Blob> =>
    new Promise((resolve, reject) => {
      canvas.toBlob((blob) => {
        if (blob) resolve(blob);
        else reject(new Error('Could not create the image.'));
      }, 'image/png');
    });

  const createExportCanvas = async () => {
    if (!photo) throw new Error('No photo loaded.');
    await new Promise<void>((resolve) => window.setTimeout(resolve, 30));

    const sourceMaxEdge = Math.max(
      photo.image.naturalWidth || photo.width,
      photo.image.naturalHeight || photo.height,
    );
    const exportCanvas = document.createElement('canvas');
    renderPolaroid(
      exportCanvas,
      photo.image,
      {
        filter,
        frame,
        caption,
        timestamp: dateText,
        showTimestamp: showDate,
      },
      { maxPhotoEdge: Math.min(Math.max(sourceMaxEdge, 1), EXPORT_MAX_PHOTO_EDGE) },
    );
    return exportCanvas;
  };

  const download = async () => {
    if (!photo) return;
    setIsExporting(true);
    setError(null);
    try {
      const exportCanvas = await createExportCanvas();
      const blob = await canvasToBlob(exportCanvas);
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = getFileName();
      document.body.appendChild(link);
      link.click();
      link.remove();
      window.setTimeout(() => URL.revokeObjectURL(url), 1500);
    } catch {
      setError('Could not download the print. Please try again.');
    } finally {
      setIsExporting(false);
    }
  };

  const share = async () => {
    if (!photo) return;
    setIsExporting(true);
    setError(null);
    try {
      const exportCanvas = await createExportCanvas();
      const blob = await canvasToBlob(exportCanvas);
      const file = new File([blob], getFileName(), { type: 'image/png' });
      if (!navigator.canShare?.({ files: [file] })) {
        throw new Error('Sharing files is not supported.');
      }
      await navigator.share({
        files: [file],
        title: 'A little moment',
        text: caption.trim() || 'Made with Chhobi',
      });
    } catch (shareError) {
      if (
        !(shareError instanceof DOMException) ||
        shareError.name !== 'AbortError'
      ) {
        setError('Sharing is not available here. Download the PNG instead.');
      }
    } finally {
      setIsExporting(false);
    }
  };

  const handleDateTextChange = (value: string) => {
    setDateText(value);
    setDateEdited(true);
  };

  const useToday = () => {
    setDateText(formatToday());
    setShowDate(true);
    setDateEdited(true);
  };

  return (
    <div className="app-shell">
      <header className="topbar">
        <div className="brand" aria-label="Chhobi — instant photo maker">
          <span className="brand-mark" aria-hidden="true">
            <span className="brand-print">
              <span className="brand-print-photo" />
              <span className="brand-print-line" />
            </span>
          </span>
          <span className="brand-copy">
            <span className="brand-name">Chhobi</span>
            <span className="brand-bn" lang="bn">
              ছবি
            </span>
          </span>
        </div>

        <div className="topbar-actions">
          <span className="offline-pill">
            <span className="status-dot" />
            Offline / local
          </span>
          <Button
            type="button"
            variant="outline"
            size="sm"
            className="theme-toggle"
            onClick={() => setTheme((t) => (t === 'dark' ? 'light' : 'dark'))}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
            title={theme === 'dark' ? 'Light mode' : 'Dark mode'}
          >
            {theme === 'dark' ? <Sun size={15} /> : <Moon size={15} />}
            <span>{theme === 'dark' ? 'Light' : 'Dark'}</span>
          </Button>
          {photo && (
            <Button type="button" variant="ghost" size="sm" className="start-over" onClick={reset}>
              <RotateCcw size={14} />
              <span>Start over</span>
            </Button>
          )}
        </div>
      </header>

      {photo ? (
        <main className="editor">
          <PolaroidPreview
            canvasRef={canvasRef}
            photo={photo}
            canvasInfo={canvasInfo}
            hasRendered={hasRendered}
            isLoading={isLoading}
          />
          <EditorControls
            photo={photo}
            filter={filter}
            onFilterChange={setFilter}
            frame={frame}
            onFrameChange={setFrame}
            caption={caption}
            onCaptionChange={setCaption}
            showDate={showDate}
            onShowDateChange={setShowDate}
            dateText={dateText}
            onDateTextChange={handleDateTextChange}
            dateEdited={dateEdited}
            onUseToday={useToday}
            onPick={openPicker}
            onReset={reset}
            onDownload={() => void download()}
            onShare={() => void share()}
            canShare={canShare}
            isExporting={isExporting}
          />
        </main>
      ) : (
        <UploadLanding
          onFile={(file) => void handleFile(file)}
          onPick={openPicker}
          onCamera={openCamera}
          isLoading={isLoading}
          works={works}
          onOpenWork={(work) => void restoreSavedWork(work)}
          onDeleteWork={deleteSavedWork}
        />
      )}

      <footer className="site-footer">
        <span className="footer-privacy">
          <LockKeyhole size={13} />
          Photos never leave this device.
        </span>
        <span className="footer-hand">
          <Sparkles size={12} />
          made for small memories
        </span>
      </footer>

      {photo && (
        <div className="mobile-actions">
          <Button
            type="button"
            className="primary-button mobile-download"
            onClick={() => void download()}
            disabled={isExporting}
          >
            {isExporting ? (
              <LoaderCircle size={18} className="spin" />
            ) : (
              <Download size={18} />
            )}
            {isExporting ? 'Preparing…' : 'Download PNG'}
          </Button>
          {canShare && (
            <Button
              type="button"
              variant="outline"
              size="icon"
              className="mobile-share"
              onClick={() => void share()}
              disabled={isExporting}
              aria-label="Share polaroid"
            >
              <Share2 size={19} />
            </Button>
          )}
        </div>
      )}

      {error && (
        <div className="error-toast" role="alert">
          <AlertCircle size={18} />
          <span>{error}</span>
          <Button
            type="button"
            variant="ghost"
            size="icon"
            className="toast-close"
            onClick={() => setError(null)}
            aria-label="Dismiss message"
          >
            <X size={15} />
          </Button>
        </div>
      )}

      <input
        ref={fileInputRef}
        type="file"
        accept="image/*"
        hidden
        onChange={handleInputChange}
      />
      <input
        ref={cameraInputRef}
        type="file"
        accept="image/*"
        capture="environment"
        hidden
        onChange={handleInputChange}
      />
    </div>
  );
}

export default App;
