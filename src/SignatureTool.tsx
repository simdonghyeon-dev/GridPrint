import { useEffect, useRef, useState } from 'react';
import type { PointerEvent } from 'react';

type Point = { x: number; y: number };
type Stroke = { points: Point[]; color: string; width: number };

function drawStroke(context: CanvasRenderingContext2D, stroke: Stroke, width: number, height: number) {
  const first = stroke.points[0];
  if (!first) return;

  context.strokeStyle = stroke.color;
  context.fillStyle = stroke.color;
  context.lineWidth = stroke.width * width;
  context.lineCap = 'round';
  context.lineJoin = 'round';
  context.beginPath();
  if (stroke.points.length === 1) {
    context.arc(first.x * width, first.y * height, context.lineWidth / 2, 0, Math.PI * 2);
    context.fill();
    return;
  }
  context.moveTo(first.x * width, first.y * height);
  for (const point of stroke.points.slice(1)) {
    context.lineTo(point.x * width, point.y * height);
  }
  context.stroke();
}

function SignatureTool() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const strokesRef = useRef<Stroke[]>([]);
  const activePointerRef = useRef<number | null>(null);
  const [color, setColor] = useState('#111827');
  const [penWidth, setPenWidth] = useState(3);
  const [hasSignature, setHasSignature] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const resize = () => {
      const bounds = canvas.getBoundingClientRect();
      if (!bounds.width || !bounds.height) return;
      const context = canvas.getContext('2d');
      if (!context) {
        setError('브라우저에서 서명 영역을 사용할 수 없습니다.');
        return;
      }
      const ratio = window.devicePixelRatio || 1;
      canvas.width = Math.round(bounds.width * ratio);
      canvas.height = Math.round(bounds.height * ratio);
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      strokesRef.current.forEach((stroke) => drawStroke(context, stroke, bounds.width, bounds.height));
    };

    const observer = new ResizeObserver(resize);
    observer.observe(canvas);
    window.addEventListener('resize', resize);
    resize();
    return () => {
      observer.disconnect();
      window.removeEventListener('resize', resize);
    };
  }, []);

  const getPoint = (event: PointerEvent<HTMLCanvasElement>): Point => {
    const bounds = event.currentTarget.getBoundingClientRect();
    return {
      x: Math.max(0, Math.min(1, (event.clientX - bounds.left) / bounds.width)),
      y: Math.max(0, Math.min(1, (event.clientY - bounds.top) / bounds.height)),
    };
  };

  const startStroke = (event: PointerEvent<HTMLCanvasElement>) => {
    if (activePointerRef.current !== null || (event.pointerType === 'mouse' && event.button !== 0)) return;
    const canvas = event.currentTarget;
    const context = canvas.getContext('2d');
    if (!context) {
      setError('브라우저에서 서명 영역을 사용할 수 없습니다.');
      return;
    }
    event.preventDefault();
    canvas.setPointerCapture(event.pointerId);
    activePointerRef.current = event.pointerId;
    const bounds = canvas.getBoundingClientRect();
    const stroke = { points: [getPoint(event)], color, width: penWidth / bounds.width };
    strokesRef.current.push(stroke);
    drawStroke(context, stroke, bounds.width, bounds.height);
    setHasSignature(true);
    setError('');
  };

  const continueStroke = (event: PointerEvent<HTMLCanvasElement>) => {
    if (activePointerRef.current !== event.pointerId) return;
    const canvas = event.currentTarget;
    const context = canvas.getContext('2d');
    if (!context) {
      setError('브라우저에서 서명 영역을 사용할 수 없습니다.');
      activePointerRef.current = null;
      return;
    }
    const stroke = strokesRef.current[strokesRef.current.length - 1];
    const previous = stroke.points[stroke.points.length - 1];
    const point = getPoint(event);
    stroke.points.push(point);
    const bounds = canvas.getBoundingClientRect();
    drawStroke(context, { ...stroke, points: [previous, point] }, bounds.width, bounds.height);
  };

  const endStroke = (event: PointerEvent<HTMLCanvasElement>) => {
    if (activePointerRef.current === event.pointerId) activePointerRef.current = null;
  };

  const clear = () => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const context = canvas.getContext('2d');
    if (!context) {
      setError('브라우저에서 서명 영역을 사용할 수 없습니다.');
      return;
    }
    strokesRef.current = [];
    activePointerRef.current = null;
    context.clearRect(0, 0, canvas.width, canvas.height);
    setHasSignature(false);
    setError('');
  };

  const download = () => {
    const canvas = canvasRef.current;
    if (!canvas || !hasSignature) return;
    setError('');
    try {
      canvas.toBlob((blob) => {
        if (!blob) {
          setError('서명 이미지를 저장하지 못했습니다.');
          return;
        }
        const url = URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = 'signature.png';
        link.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 1000);
      }, 'image/png');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '서명 이미지를 저장하지 못했습니다.');
    }
  };

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
      <h2 className="text-lg font-bold">서명 그리기</h2>
      <p className="mt-1 text-sm text-slate-500">아래 영역에 마우스나 손가락으로 서명하세요. 서명은 브라우저에서만 처리됩니다.</p>

      <div className="mt-5 flex flex-wrap items-end gap-5">
        <label className="text-sm font-semibold">
          <span className="mb-2 block">펜 색상</span>
          <input type="color" value={color} onChange={(event) => setColor(event.target.value)}
            className="h-10 w-16 cursor-pointer rounded border border-slate-300 bg-white p-1" />
        </label>
        <label className="text-sm font-semibold">
          <span className="mb-2 block">펜 굵기: {penWidth}px</span>
          <input type="range" min="1" max="12" value={penWidth} onChange={(event) => setPenWidth(Number(event.target.value))}
            className="h-10 w-36 accent-blue-600" />
        </label>
      </div>

      <div className="mt-5 max-w-4xl overflow-hidden rounded-lg border border-slate-300 bg-white">
        <canvas
          ref={canvasRef}
          aria-label="서명 입력 영역"
          className="block aspect-[2/1] w-full touch-none cursor-crosshair"
          onPointerDown={startStroke}
          onPointerMove={continueStroke}
          onPointerUp={endStroke}
          onPointerCancel={endStroke}
          onLostPointerCapture={endStroke}
        />
      </div>
      <p className="mt-2 text-xs text-slate-500">저장되는 PNG의 배경은 투명합니다.</p>
      <div className="mt-5 flex flex-wrap gap-3">
        <button type="button" onClick={clear} disabled={!hasSignature}
          className="rounded-lg border border-slate-300 px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50">
          전체 지우기
        </button>
        <button type="button" onClick={download} disabled={!hasSignature}
          className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500">
          PNG 다운로드
        </button>
      </div>
      {error && <p role="alert" className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
    </section>
  );
}

export default SignatureTool;
