import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import type { PointerEvent as ReactPointerEvent } from 'react';
import ImageDropzone, { type ImageSelection } from './components/ImageDropzone';

type PresetId = 'half' | 'passport' | 'square' | 'custom';
type OutputFormat = 'image/jpeg' | 'image/png';

type Preset = {
  id: PresetId;
  label: string;
  desc: string;
  widthMm?: number;
  heightMm?: number;
  aspect?: number;
};

const PRESETS: Preset[] = [
  { id: 'half', label: '반명함 / 이력서', desc: '3 × 4 cm', widthMm: 30, heightMm: 40 },
  { id: 'passport', label: '여권 / 운전면허', desc: '3.5 × 4.5 cm', widthMm: 35, heightMm: 45 },
  { id: 'square', label: '프로필 정사각형', desc: '1 : 1 비율', aspect: 1 },
  { id: 'custom', label: '직접 입력 (px)', desc: '원하는 크기 지정' },
];

function mmToPx(mm: number, dpi: number): number {
  return Math.round((mm / 25.4) * dpi);
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export default function IdPhotoCropTool({
  selection,
  error,
  onSelectFile,
}: {
  selection: ImageSelection | null;
  error: string;
  onSelectFile: (file?: File) => void;
}) {
  const [presetId, setPresetId] = useState<PresetId>('half');
  const [dpi, setDpi] = useState<number>(300);
  const [customWidth, setCustomWidth] = useState<number>(354);
  const [customHeight, setCustomHeight] = useState<number>(472);
  const [zoom, setZoom] = useState<number>(1);
  const [offset, setOffset] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const [rotation, setRotation] = useState<number>(0);
  const [showGuide, setShowGuide] = useState<boolean>(true);
  const [format, setFormat] = useState<OutputFormat>('image/jpeg');
  const [quality, setQuality] = useState<number>(0.92);
  const [outputSize, setOutputSize] = useState<number | null>(null);
  const [imageEl, setImageEl] = useState<HTMLImageElement | null>(null);

  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const dragStateRef = useRef<{ active: boolean; startX: number; startY: number; origX: number; origY: number }>({
    active: false,
    startX: 0,
    startY: 0,
    origX: 0,
    origY: 0,
  });

  // Load selected image
  useEffect(() => {
    if (!selection) {
      setImageEl(null);
      setOutputSize(null);
      return;
    }
    const img = new Image();
    img.onload = () => {
      setImageEl(img);
      setZoom(1);
      setOffset({ x: 0, y: 0 });
      setRotation(0);
    };
    img.src = selection.url;
  }, [selection]);

  // Target output dimensions in px
  const targetSize = useMemo(() => {
    if (presetId === 'half') {
      return { width: mmToPx(30, dpi), height: mmToPx(40, dpi) };
    }
    if (presetId === 'passport') {
      return { width: mmToPx(35, dpi), height: mmToPx(45, dpi) };
    }
    if (presetId === 'square') {
      const side = dpi >= 300 ? 600 : 400;
      return { width: side, height: side };
    }
    return {
      width: Math.max(50, Math.min(4000, Math.round(customWidth || 354))),
      height: Math.max(50, Math.min(4000, Math.round(customHeight || 472))),
    };
  }, [presetId, dpi, customWidth, customHeight]);

  // Helper to draw cropped image onto any canvas
  const drawToCanvas = useCallback(
    (canvas: HTMLCanvasElement, includeGuide: boolean) => {
      const ctx = canvas.getContext('2d');
      if (!ctx) return;

      const w = canvas.width;
      const h = canvas.height;
      ctx.save();
      ctx.fillStyle = '#ffffff';
      ctx.fillRect(0, 0, w, h);

      if (imageEl) {
        const isRotated = rotation % 180 !== 0;
        const imgW = isRotated ? imageEl.naturalHeight : imageEl.naturalWidth;
        const imgH = isRotated ? imageEl.naturalWidth : imageEl.naturalHeight;

        const baseScale = Math.max(w / imgW, h / imgH);
        const scale = baseScale * zoom;

        ctx.translate(w / 2 + offset.x * w, h / 2 + offset.y * h);
        ctx.rotate((rotation * Math.PI) / 180);
        ctx.drawImage(
          imageEl,
          (-imageEl.naturalWidth * scale) / 2,
          (-imageEl.naturalHeight * scale) / 2,
          imageEl.naturalWidth * scale,
          imageEl.naturalHeight * scale,
        );
      }
      ctx.restore();

      if (includeGuide && imageEl) {
        ctx.save();
        ctx.strokeStyle = 'rgba(37, 99, 235, 0.85)';
        ctx.lineWidth = Math.max(1.5, w * 0.004);
        ctx.setLineDash([6, 4]);

        // Head top (~12%)
        const yTop = h * 0.12;
        const yEye = h * 0.42;
        const yChin = h * 0.72;

        [yTop, yEye, yChin].forEach((y) => {
          ctx.beginPath();
          ctx.moveTo(0, y);
          ctx.lineTo(w, y);
          ctx.stroke();
        });

        // Vertical center line
        ctx.strokeStyle = 'rgba(37, 99, 235, 0.45)';
        ctx.beginPath();
        ctx.moveTo(w / 2, 0);
        ctx.lineTo(w / 2, h);
        ctx.stroke();

        // Oval guide
        ctx.setLineDash([4, 4]);
        ctx.strokeStyle = 'rgba(255, 255, 255, 0.85)';
        ctx.beginPath();
        ctx.ellipse(w / 2, h * 0.43, w * 0.27, h * 0.31, 0, 0, Math.PI * 2);
        ctx.stroke();

        // Labels
        ctx.setLineDash([]);
        ctx.font = `bold ${Math.max(10, Math.round(w * 0.032))}px sans-serif`;
        ctx.fillStyle = 'rgba(30, 58, 138, 0.9)';
        ctx.fillText('머리끝', 8, yTop - 4);
        ctx.fillText('눈높이', 8, yEye - 4);
        ctx.fillText('턱선', 8, yChin - 4);
        ctx.restore();
      }
    },
    [imageEl, rotation, zoom, offset],
  );

  // Render preview canvas
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const maxPreview = 420;
    const ratio = targetSize.width / targetSize.height;
    let pw = maxPreview;
    let ph = maxPreview / ratio;
    if (ph > maxPreview) {
      ph = maxPreview;
      pw = maxPreview * ratio;
    }
    canvas.width = Math.round(pw);
    canvas.height = Math.round(ph);
    drawToCanvas(canvas, showGuide);
  }, [targetSize, drawToCanvas, showGuide]);

  // Estimate output file size (debounced)
  useEffect(() => {
    if (!imageEl) {
      setOutputSize(null);
      return;
    }
    const timer = setTimeout(() => {
      const outCanvas = document.createElement('canvas');
      outCanvas.width = targetSize.width;
      outCanvas.height = targetSize.height;
      drawToCanvas(outCanvas, false);
      outCanvas.toBlob(
        (blob) => {
          if (blob) setOutputSize(blob.size);
        },
        format,
        format === 'image/jpeg' ? quality : undefined,
      );
    }, 180);
    return () => clearTimeout(timer);
  }, [imageEl, targetSize, drawToCanvas, format, quality]);

  const handlePointerDown = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!imageEl) return;
    e.currentTarget.setPointerCapture(e.pointerId);
    dragStateRef.current = {
      active: true,
      startX: e.clientX,
      startY: e.clientY,
      origX: offset.x,
      origY: offset.y,
    };
  };

  const handlePointerMove = (e: ReactPointerEvent<HTMLCanvasElement>) => {
    if (!dragStateRef.current.active || !canvasRef.current) return;
    const rect = canvasRef.current.getBoundingClientRect();
    const dx = (e.clientX - dragStateRef.current.startX) / rect.width;
    const dy = (e.clientY - dragStateRef.current.startY) / rect.height;
    setOffset({
      x: dragStateRef.current.origX + dx,
      y: dragStateRef.current.origY + dy,
    });
  };

  const handlePointerUp = () => {
    dragStateRef.current.active = false;
  };

  const handleReset = () => {
    setZoom(1);
    setOffset({ x: 0, y: 0 });
    setRotation(0);
  };

  const handleDownload = () => {
    if (!imageEl) return;
    const outCanvas = document.createElement('canvas');
    outCanvas.width = targetSize.width;
    outCanvas.height = targetSize.height;
    drawToCanvas(outCanvas, false);

    const ext = format === 'image/png' ? 'png' : 'jpg';
    const fileName = `id-photo-${targetSize.width}x${targetSize.height}.${ext}`;
    outCanvas.toBlob(
      (blob) => {
        if (!blob) return;
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = fileName;
        link.click();
        setTimeout(() => URL.revokeObjectURL(url), 1000);
      },
      format,
      format === 'image/jpeg' ? quality : undefined,
    );
  };

  return (
    <div className="grid gap-6 lg:grid-cols-[360px_minmax(0,1fr)]">
      {/* 좌측 설정 패널 */}
      <div className="space-y-5 rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div>
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">1. 사진 선택</h2>
          <div className="mt-2">
            <ImageDropzone
              selection={selection}
              error={error}
              onSelectFile={onSelectFile}
            />
          </div>
        </div>

        <div>
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">2. 규격 선택</h2>
          <div className="mt-2 grid grid-cols-2 gap-2">
            {PRESETS.map((p) => {
              const active = presetId === p.id;
              return (
                <button
                  key={p.id}
                  type="button"
                  onClick={() => setPresetId(p.id)}
                  className={`rounded-lg border px-3 py-2.5 text-left transition ${
                    active
                      ? 'border-blue-600 bg-blue-50 text-blue-900 dark:border-blue-500 dark:bg-blue-950/60 dark:text-blue-200'
                      : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700'
                  }`}
                >
                  <span className="block text-xs font-bold">{p.label}</span>
                  <span className="block text-[11px] text-slate-500 dark:text-slate-400">{p.desc}</span>
                </button>
              );
            })}
          </div>

          {presetId === 'custom' ? (
            <div className="mt-3 grid grid-cols-2 gap-2">
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                가로 (px)
                <input
                  type="number"
                  min={50}
                  max={4000}
                  value={customWidth}
                  onChange={(e) => setCustomWidth(Number(e.target.value))}
                  className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                />
              </label>
              <label className="block text-xs font-medium text-slate-600 dark:text-slate-300">
                세로 (px)
                <input
                  type="number"
                  min={50}
                  max={4000}
                  value={customHeight}
                  onChange={(e) => setCustomHeight(Number(e.target.value))}
                  className="mt-1 w-full rounded-md border border-slate-300 bg-white px-2.5 py-1.5 text-sm dark:border-slate-700 dark:bg-slate-800"
                />
              </label>
            </div>
          ) : (
            <div className="mt-3 flex items-center justify-between gap-2 text-xs">
              <span className="font-medium text-slate-600 dark:text-slate-300">해상도 (DPI)</span>
              <div className="flex gap-1.5">
                {[150, 300].map((val) => (
                  <button
                    key={val}
                    type="button"
                    onClick={() => setDpi(val)}
                    className={`rounded-md border px-2.5 py-1 font-semibold ${
                      dpi === val
                        ? 'border-blue-600 bg-blue-600 text-white'
                        : 'border-slate-300 text-slate-700 dark:border-slate-700 dark:text-slate-300'
                    }`}
                  >
                    {val} DPI
                  </button>
                ))}
              </div>
            </div>
          )}

          <p className="mt-2 rounded-md bg-slate-50 px-3 py-2 text-xs text-slate-600 dark:bg-slate-800/70 dark:text-slate-300">
            출력 크기: <strong className="text-slate-900 dark:text-white">{targetSize.width} × {targetSize.height} px</strong>
            {outputSize !== null && (
              <span> · 예상 용량: <strong className="text-blue-700 dark:text-blue-300">{formatBytes(outputSize)}</strong></span>
            )}
          </p>
        </div>

        <div>
          <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">3. 저장 설정</h2>
          <div className="mt-2 flex gap-2">
            {([
              { id: 'image/jpeg', label: 'JPG (권장)' },
              { id: 'image/png', label: 'PNG (무손실)' },
            ] as const).map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setFormat(item.id)}
                className={`flex-1 rounded-md border py-1.5 text-xs font-bold ${
                  format === item.id
                    ? 'border-blue-600 bg-blue-600 text-white'
                    : 'border-slate-300 text-slate-700 dark:border-slate-700 dark:text-slate-300'
                }`}
              >
                {item.label}
              </button>
            ))}
          </div>

          {format === 'image/jpeg' && (
            <div className="mt-3">
              <div className="flex justify-between text-xs text-slate-600 dark:text-slate-300">
                <span>화질 (Quality)</span>
                <span className="font-bold">{Math.round(quality * 100)}%</span>
              </div>
              <input
                type="range"
                min={0.3}
                max={1}
                step={0.02}
                value={quality}
                onChange={(e) => setQuality(Number(e.target.value))}
                className="mt-1 w-full accent-blue-600"
              />
            </div>
          )}
        </div>
      </div>

      {/* 우측 미리보기 및 조작 영역 */}
      <div className="flex flex-col justify-between rounded-xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <div>
          <div className="flex flex-wrap items-center justify-between gap-2 pb-3">
            <h2 className="text-sm font-bold text-slate-900 dark:text-slate-100">
              미리보기 {imageEl ? '(마우스·터치로 위치 이동)' : ''}
            </h2>
            <label className="inline-flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-600 dark:text-slate-300">
              <input
                type="checkbox"
                checked={showGuide}
                onChange={(e) => setShowGuide(e.target.checked)}
                className="rounded accent-blue-600"
              />
              얼굴 가이드선 표시
            </label>
          </div>

          <div className="flex min-h-[340px] items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-950/60">
            {imageEl ? (
              <canvas
                ref={canvasRef}
                onPointerDown={handlePointerDown}
                onPointerMove={handlePointerMove}
                onPointerUp={handlePointerUp}
                onPointerCancel={handlePointerUp}
                className="max-h-[420px] max-w-full cursor-grab touch-none rounded border border-slate-300 shadow-md active:cursor-grabbing dark:border-slate-700"
              />
            ) : (
              <p className="text-center text-sm text-slate-500 dark:text-slate-400">
                왼쪽에서 사진을 선택하면 여기에 규격 미리보기와 얼굴 가이드선이 표시됩니다.
              </p>
            )}
          </div>
        </div>

        <div className="mt-5 space-y-4">
          <div className="flex flex-wrap items-center gap-4">
            <label className="flex min-w-[200px] flex-1 items-center gap-3 text-xs font-medium text-slate-600 dark:text-slate-300">
              <span className="shrink-0">확대 {zoom.toFixed(2)}×</span>
              <input
                type="range"
                min={1}
                max={3}
                step={0.02}
                value={zoom}
                disabled={!imageEl}
                onChange={(e) => setZoom(Number(e.target.value))}
                className="w-full accent-blue-600"
              />
            </label>
            <button
              type="button"
              disabled={!imageEl}
              onClick={() => setRotation((r) => (r + 90) % 360)}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              90° 회전
            </button>
            <button
              type="button"
              disabled={!imageEl}
              onClick={handleReset}
              className="rounded-lg border border-slate-300 px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-50 disabled:opacity-40 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
            >
              위치 초기화
            </button>
          </div>

          <button
            type="button"
            disabled={!imageEl}
            onClick={handleDownload}
            className="w-full rounded-lg bg-blue-600 py-3 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300 dark:disabled:bg-slate-700"
          >
            규격 사진 다운로드 ({targetSize.width} × {targetSize.height} px)
          </button>
        </div>
      </div>
    </div>
  );
}
