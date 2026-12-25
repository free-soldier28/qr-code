import { useCallback, useEffect, useRef, useState } from 'react';
import jsQR from 'jsqr';
import {
  Camera,
  CameraOff,
  Flashlight,
  FlashlightOff,
  ImageUp,
  RefreshCw,
  Square,
} from 'lucide-react';
import type { TranslationDict } from '../i18n/translations';
import type { ScanSource } from '../types';
import { PWAInstallButton } from './PWAInstallButton';

interface ScannerPanelProps {
  dict: TranslationDict;
  onScan: (content: string, source: ScanSource) => void;
  onNotify: (text: string, tone?: 'neutral' | 'success' | 'error') => void;
}

type CameraStatus = 'idle' | 'starting' | 'active' | 'denied' | 'not_found' | 'error';

interface ExtendedTrackCapabilities extends MediaTrackCapabilities {
  torch?: boolean;
}

export function ScannerPanel({ dict, onScan, onNotify }: ScannerPanelProps) {
  const videoRef = useRef<HTMLVideoElement | null>(null);
  const captureCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const overlayCanvasRef = useRef<HTMLCanvasElement | null>(null);
  const streamRef = useRef<MediaStream | null>(null);
  const rafRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const lastDecodedRef = useRef<{ value: string; at: number }>({ value: '', at: 0 });
  const mountedRef = useRef(true);

  const [status, setStatus] = useState<CameraStatus>('idle');
  const [facingMode, setFacingMode] = useState<'environment' | 'user'>('environment');
  const [torchSupported, setTorchSupported] = useState(false);
  const [torchEnabled, setTorchEnabled] = useState(false);
  const [isDragging, setIsDragging] = useState(false);
  const [hasMultipleCameras, setHasMultipleCameras] = useState(false);

  const stopStream = useCallback(() => {
    if (rafRef.current !== null) {
      cancelAnimationFrame(rafRef.current);
      rafRef.current = null;
    }
    if (streamRef.current) {
      streamRef.current.getTracks().forEach((track) => track.stop());
      streamRef.current = null;
    }
    if (videoRef.current) {
      videoRef.current.srcObject = null;
    }
    const overlay = overlayCanvasRef.current;
    if (overlay) {
      const ctx = overlay.getContext('2d');
      ctx?.clearRect(0, 0, overlay.width, overlay.height);
    }
    setTorchSupported(false);
    setTorchEnabled(false);
  }, []);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      stopStream();
    };
  }, [stopStream]);

  useEffect(() => {
    if (!navigator.mediaDevices?.enumerateDevices) return;
    navigator.mediaDevices
      .enumerateDevices()
      .then((devices) => {
        if (!mountedRef.current) return;
        const videoInputs = devices.filter((d) => d.kind === 'videoinput');
        setHasMultipleCameras(videoInputs.length > 1);
      })
      .catch(() => {
        // Ignore device enumeration errors
      });
  }, [status]);

  const drawBoundingPolygon = useCallback(
    (
      location: {
        topLeftCorner: { x: number; y: number };
        topRightCorner: { x: number; y: number };
        bottomRightCorner: { x: number; y: number };
        bottomLeftCorner: { x: number; y: number };
      },
      sourceWidth: number,
      sourceHeight: number,
    ) => {
      const overlay = overlayCanvasRef.current;
      if (!overlay) return;
      overlay.width = sourceWidth;
      overlay.height = sourceHeight;
      const ctx = overlay.getContext('2d');
      if (!ctx) return;

      ctx.clearRect(0, 0, sourceWidth, sourceHeight);
      ctx.beginPath();
      ctx.moveTo(location.topLeftCorner.x, location.topLeftCorner.y);
      ctx.lineTo(location.topRightCorner.x, location.topRightCorner.y);
      ctx.lineTo(location.bottomRightCorner.x, location.bottomRightCorner.y);
      ctx.lineTo(location.bottomLeftCorner.x, location.bottomLeftCorner.y);
      ctx.closePath();
      ctx.lineWidth = Math.max(3, sourceWidth / 140);
      ctx.strokeStyle = '#10B981';
      ctx.fillStyle = 'rgba(16, 185, 129, 0.16)';
      ctx.fill();
      ctx.stroke();

      window.setTimeout(() => {
        if (!mountedRef.current) return;
        const currentCtx = overlay.getContext('2d');
        currentCtx?.clearRect(0, 0, overlay.width, overlay.height);
      }, 450);
    },
    [],
  );

  const scanLoop = useCallback(() => {
    const video = videoRef.current;
    const canvas = captureCanvasRef.current;
    if (!video || !canvas || !streamRef.current) return;

    if (video.readyState === video.HAVE_ENOUGH_DATA && video.videoWidth > 0) {
      const maxWidth = 720;
      const scale = Math.min(1, maxWidth / video.videoWidth);
      const width = Math.max(1, Math.floor(video.videoWidth * scale));
      const height = Math.max(1, Math.floor(video.videoHeight * scale));

      if (canvas.width !== width || canvas.height !== height) {
        canvas.width = width;
        canvas.height = height;
      }

      const ctx = canvas.getContext('2d', { willReadFrequently: true });
      if (ctx) {
        ctx.drawImage(video, 0, 0, width, height);
        const imageData = ctx.getImageData(0, 0, width, height);
        const code = jsQR(imageData.data, width, height, {
          inversionAttempts: 'attemptBoth',
        });

        if (code && code.data) {
          const now = Date.now();
          const isCooldownDuplicate =
            code.data === lastDecodedRef.current.value &&
            now - lastDecodedRef.current.at < 2600;

          drawBoundingPolygon(code.location, width, height);

          if (!isCooldownDuplicate) {
            lastDecodedRef.current = { value: code.data, at: now };
            onScan(code.data, 'camera');
          }
        }
      }
    }

    rafRef.current = requestAnimationFrame(scanLoop);
  }, [drawBoundingPolygon, onScan]);

  const startCamera = useCallback(
    async (mode: 'environment' | 'user' = facingMode) => {
      stopStream();
      setStatus('starting');

      if (!navigator.mediaDevices || typeof navigator.mediaDevices.getUserMedia !== 'function') {
        setStatus('not_found');
        return;
      }

      try {
        let stream: MediaStream;
        try {
          stream = await navigator.mediaDevices.getUserMedia({
            video: {
              facingMode: { ideal: mode },
              width: { ideal: 1280 },
              height: { ideal: 720 },
            },
            audio: false,
          });
        } catch (err) {
          const errName = err instanceof DOMException ? err.name : '';
          if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
            throw err;
          }
          stream = await navigator.mediaDevices.getUserMedia({
            video: true,
            audio: false,
          });
        }

        if (!mountedRef.current) {
          stream.getTracks().forEach((track) => track.stop());
          return;
        }

        streamRef.current = stream;
        const video = videoRef.current;
        if (video) {
          video.srcObject = stream;
          await video.play();
        }

        const track = stream.getVideoTracks()[0];
        if (track && typeof track.getCapabilities === 'function') {
          const caps = track.getCapabilities() as ExtendedTrackCapabilities;
          setTorchSupported(Boolean(caps.torch));
        }

        setStatus('active');
        rafRef.current = requestAnimationFrame(scanLoop);
      } catch (err) {
        if (!mountedRef.current) return;
        const errName = err instanceof DOMException ? err.name : '';
        if (errName === 'NotAllowedError' || errName === 'PermissionDeniedError') {
          setStatus('denied');
        } else if (errName === 'NotFoundError' || errName === 'DevicesNotFoundError') {
          setStatus('not_found');
        } else {
          setStatus('error');
        }
      }
    },
    [facingMode, scanLoop, stopStream],
  );

  const handleStopCamera = useCallback(() => {
    stopStream();
    setStatus('idle');
  }, [stopStream]);

  const handleSwitchCamera = useCallback(() => {
    const nextMode = facingMode === 'environment' ? 'user' : 'environment';
    setFacingMode(nextMode);
    if (status === 'active' || status === 'starting') {
      void startCamera(nextMode);
    }
  }, [facingMode, startCamera, status]);

  const handleToggleTorch = useCallback(async () => {
    const track = streamRef.current?.getVideoTracks()[0];
    if (!track) return;
    const next = !torchEnabled;
    try {
      await track.applyConstraints({
        advanced: [{ torch: next } as MediaTrackConstraintSet],
      });
      setTorchEnabled(next);
    } catch {
      setTorchSupported(false);
    }
  }, [torchEnabled]);

  const decodeImageFile = useCallback(
    (file: File) => {
      if (!file.type.startsWith('image/')) {
        onNotify(dict.scanner.imageReadError, 'error');
        return;
      }

      const objectUrl = URL.createObjectURL(file);
      const img = new Image();
      img.onload = () => {
        try {
          const maxDim = 1600;
          const scale = Math.min(1, maxDim / Math.max(img.naturalWidth, img.naturalHeight));
          const width = Math.max(1, Math.floor(img.naturalWidth * scale));
          const height = Math.max(1, Math.floor(img.naturalHeight * scale));

          const canvas = document.createElement('canvas');
          canvas.width = width;
          canvas.height = height;
          const ctx = canvas.getContext('2d', { willReadFrequently: true });
          if (!ctx) {
            onNotify(dict.scanner.imageReadError, 'error');
            return;
          }

          ctx.fillStyle = '#FFFFFF';
          ctx.fillRect(0, 0, width, height);
          ctx.drawImage(img, 0, 0, width, height);
          const imageData = ctx.getImageData(0, 0, width, height);
          const code = jsQR(imageData.data, width, height, {
            inversionAttempts: 'attemptBoth',
          });

          if (code && code.data) {
            lastDecodedRef.current = { value: code.data, at: Date.now() };
            onScan(code.data, 'image');
          } else {
            onNotify(dict.scanner.noQrFound, 'error');
          }
        } catch {
          onNotify(dict.scanner.imageReadError, 'error');
        } finally {
          URL.revokeObjectURL(objectUrl);
        }
      };
      img.onerror = () => {
        URL.revokeObjectURL(objectUrl);
        onNotify(dict.scanner.imageReadError, 'error');
      };
      img.src = objectUrl;
    },
    [dict.scanner.imageReadError, dict.scanner.noQrFound, onNotify, onScan],
  );

  // Allow Ctrl+V / Cmd+V screenshot paste anywhere while scanner is mounted
  useEffect(() => {
    const handlePaste = (event: ClipboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && (target.tagName === 'INPUT' || target.tagName === 'TEXTAREA')) {
        return;
      }
      const items = event.clipboardData?.items;
      if (!items) return;
      for (let i = 0; i < items.length; i++) {
        if (items[i].type.startsWith('image/')) {
          const file = items[i].getAsFile();
          if (file) {
            event.preventDefault();
            decodeImageFile(file);
            return;
          }
        }
      }
    };

    window.addEventListener('paste', handlePaste);
    return () => window.removeEventListener('paste', handlePaste);
  }, [decodeImageFile]);

  const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      decodeImageFile(file);
    }
    event.target.value = '';
  };

  const handleDrop = (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    setIsDragging(false);
    const file = event.dataTransfer.files?.[0];
    if (file) {
      decodeImageFile(file);
    }
  };

  const renderFallbackCopy = () => {
    switch (status) {
      case 'denied':
        return {
          title: dict.scanner.permissionDeniedTitle,
          hint: dict.scanner.permissionDeniedHint,
          icon: <CameraOff className="w-7 h-7" aria-hidden="true" />,
        };
      case 'not_found':
        return {
          title: dict.scanner.noCameraTitle,
          hint: dict.scanner.noCameraHint,
          icon: <CameraOff className="w-7 h-7" aria-hidden="true" />,
        };
      case 'error':
        return {
          title: dict.scanner.cameraErrorTitle,
          hint: dict.scanner.cameraErrorHint,
          icon: <CameraOff className="w-7 h-7" aria-hidden="true" />,
        };
      case 'starting':
        return {
          title: dict.scanner.startingCamera,
          hint: dict.scanner.scanningActive,
          icon: <Camera className="w-7 h-7" aria-hidden="true" />,
        };
      default:
        return {
          title: dict.scanner.idleTitle,
          hint: dict.scanner.idleHint,
          icon: <Camera className="w-7 h-7" aria-hidden="true" />,
        };
    }
  };

  const fallback = renderFallbackCopy();

  return (
    <section
      aria-label={dict.scanner.title}
      onDragOver={(e) => {
        e.preventDefault();
        setIsDragging(true);
      }}
      onDragLeave={() => setIsDragging(false)}
      onDrop={handleDrop}
      className="flex flex-col gap-5"
    >
      <div className="flex flex-col gap-1">
        <h1 className="text-2xl sm:text-3xl font-semibold tracking-tight text-slate-900 dark:text-slate-100 text-balance">
          {dict.scanner.title}
        </h1>
        <p className="text-sm text-slate-600 dark:text-slate-400">
          {dict.scanner.subtitle}
        </p>
      </div>

      {/* Optical viewfinder */}
      <div
        className={`relative aspect-[4/3] sm:aspect-[16/11] w-full overflow-hidden rounded-2xl bg-[#11151B] transition-shadow duration-200 ${
          isDragging ? 'ring-2 ring-emerald-500 ring-offset-2 ring-offset-[#F6F7F9] dark:ring-offset-[#0B0D10]' : 'ring-1 ring-slate-900/10 dark:ring-white/10'
        }`}
      >
        <video
          ref={videoRef}
          playsInline
          muted
          autoPlay
          className={`h-full w-full object-cover transition-opacity duration-200 ${
            status === 'active' ? 'opacity-100' : 'opacity-0'
          }`}
        />

        <canvas
          ref={overlayCanvasRef}
          className="pointer-events-none absolute inset-0 h-full w-full object-cover"
        />
        <canvas ref={captureCanvasRef} className="hidden" />

        {/* Viewfinder corner brackets when active */}
        {status === 'active' && (
          <div className="pointer-events-none absolute inset-0 flex items-center justify-center p-8 sm:p-12">
            <div className="relative h-full max-h-[240px] w-full max-w-[240px] aspect-square">
              <span className="absolute top-0 left-0 h-7 w-7 rounded-tl-lg border-t-[3px] border-l-[3px] border-emerald-400" />
              <span className="absolute top-0 right-0 h-7 w-7 rounded-tr-lg border-t-[3px] border-r-[3px] border-emerald-400" />
              <span className="absolute bottom-0 left-0 h-7 w-7 rounded-bl-lg border-b-[3px] border-l-[3px] border-emerald-400" />
              <span className="absolute bottom-0 right-0 h-7 w-7 rounded-br-lg border-b-[3px] border-r-[3px] border-emerald-400" />

              <div className="scan-beam-track">
                <div className="scan-beam-line">
                  <div className="h-[2px] w-full bg-gradient-to-r from-transparent via-emerald-400 to-transparent" />
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Active guidance caption */}
        {status === 'active' && (
          <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent px-4 pt-8 pb-3.5 text-center">
            <p className="text-xs font-medium text-white/95">{dict.scanner.scanningActive}</p>
          </div>
        )}

        {/* Idle / permission / error overlay */}
        {status !== 'active' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center px-6 text-center">
            <div className="mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-white/10 text-slate-100">
              {fallback.icon}
            </div>
            <h2 className="text-base font-semibold text-white">
              {isDragging ? dict.scanner.dropHint : fallback.title}
            </h2>
            <p className="mt-1.5 max-w-sm text-sm leading-relaxed text-slate-300">
              {isDragging ? dict.scanner.uploadImage : fallback.hint}
            </p>
          </div>
        )}

        {/* Dragging indicator overlay when camera is active */}
        {isDragging && status === 'active' && (
          <div className="absolute inset-0 flex items-center justify-center bg-black/70 px-6 text-center backdrop-blur-sm">
            <p className="text-base font-medium text-white">{dict.scanner.dropHint}</p>
          </div>
        )}
      </div>

      {/* Primary controls bar */}
      <div className="flex flex-wrap items-center gap-2.5">
        {status === 'active' || status === 'starting' ? (
          <button
            type="button"
            onClick={handleStopCamera}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-slate-900 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-slate-800 active:scale-[0.98] dark:bg-slate-100 dark:text-slate-900 dark:hover:bg-white cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F7F9] dark:focus-visible:ring-offset-[#0B0D10]"
          >
            <Square className="h-4 w-4 fill-current" aria-hidden="true" />
            <span>{dict.scanner.stopCamera}</span>
          </button>
        ) : (
          <button
            type="button"
            onClick={() => void startCamera(facingMode)}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-emerald-700 px-5 py-2.5 text-sm font-semibold text-white transition-colors hover:bg-emerald-800 active:scale-[0.98] dark:bg-emerald-500 dark:text-emerald-950 dark:hover:bg-emerald-400 cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 focus-visible:ring-offset-2 focus-visible:ring-offset-[#F6F7F9] dark:focus-visible:ring-offset-[#0B0D10]"
          >
            <Camera className="h-4 w-4" aria-hidden="true" />
            <span>{dict.scanner.startCamera}</span>
          </button>
        )}

        <button
          type="button"
          onClick={() => fileInputRef.current?.click()}
          className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-white px-4 py-2.5 text-sm font-medium text-slate-900 ring-1 ring-slate-200 transition-colors hover:bg-slate-50 active:scale-[0.98] dark:bg-[#14171C] dark:text-slate-100 dark:ring-white/10 dark:hover:bg-white/[0.06] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
        >
          <ImageUp className="h-4 w-4 text-slate-500 dark:text-slate-400" aria-hidden="true" />
          <span>{dict.scanner.uploadImage}</span>
        </button>

        {status === 'active' && hasMultipleCameras && (
          <button
            type="button"
            onClick={handleSwitchCamera}
            aria-label={dict.scanner.switchCamera}
            className="inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl bg-white px-3.5 py-2.5 text-sm font-medium text-slate-800 ring-1 ring-slate-200 transition-colors hover:bg-slate-50 dark:bg-[#14171C] dark:text-slate-100 dark:ring-white/10 dark:hover:bg-white/[0.06] cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500"
          >
            <RefreshCw className="h-4 w-4 text-slate-500 dark:text-slate-400" aria-hidden="true" />
            <span className="hidden sm:inline">{dict.scanner.switchCamera}</span>
          </button>
        )}

        {status === 'active' && torchSupported && (
          <button
            type="button"
            onClick={() => void handleToggleTorch()}
            aria-label={torchEnabled ? dict.scanner.torchOn : dict.scanner.torchOff}
            className={`inline-flex min-h-[44px] items-center justify-center gap-2 rounded-xl px-3.5 py-2.5 text-sm font-medium ring-1 transition-colors cursor-pointer whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-emerald-500 ${
              torchEnabled
                ? 'bg-amber-50 text-amber-900 ring-amber-300 dark:bg-amber-500/20 dark:text-amber-200 dark:ring-amber-400/40'
                : 'bg-white text-slate-800 ring-slate-200 hover:bg-slate-50 dark:bg-[#14171C] dark:text-slate-100 dark:ring-white/10 dark:hover:bg-white/[0.06]'
            }`}
          >
            {torchEnabled ? (
              <Flashlight className="h-4 w-4" aria-hidden="true" />
            ) : (
              <FlashlightOff className="h-4 w-4 text-slate-500 dark:text-slate-400" aria-hidden="true" />
            )}
            <span className="hidden sm:inline">
              {torchEnabled ? dict.scanner.torchOn : dict.scanner.torchOff}
            </span>
          </button>
        )}

        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={handleFileChange}
          className="hidden"
        />

        <PWAInstallButton dict={dict} variant="inline" />
      </div>

      <p className="text-xs text-slate-500 dark:text-slate-400">
        {dict.scanner.pasteHint}
      </p>
    </section>
  );
}
