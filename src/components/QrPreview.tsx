import { useEffect, useRef } from 'react';
import QRCode from 'qrcode';

interface QrPreviewProps {
  value: string;
  size?: number;
}

export function QrPreview({ value, size = 180 }: QrPreviewProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || !value) return;
    let active = true;

    QRCode.toCanvas(
      canvas,
      value,
      {
        width: size,
        margin: 2,
        errorCorrectionLevel: 'M',
        color: {
          dark: '#0F172A',
          light: '#FFFFFF',
        },
      },
      () => {
        if (!active) return;
      },
    );

    return () => {
      active = false;
    };
  }, [value, size]);

  return (
    <div className="inline-flex items-center justify-center rounded-2xl bg-white p-3 ring-1 ring-slate-200 dark:ring-white/10">
      <canvas ref={canvasRef} width={size} height={size} className="block rounded-md" />
    </div>
  );
}
