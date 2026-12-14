import { useEffect, useRef, useState } from 'react';
import type { PointerEvent } from 'react';

type Point = { x: number; y: number };
type Stroke = { points: Point[]; color: string; width: number };
type Mode = 'signature' | 'stamp' | 'draw';
type Design = { label: string; image: string };

const IMAGE_SIZE = 200;
const INK = '#111827';
const SEAL_INK = '#d20b26';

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

function createCanvas() {
  const canvas = document.createElement('canvas');
  canvas.width = IMAGE_SIZE;
  canvas.height = IMAGE_SIZE;
  const context = canvas.getContext('2d');
  if (!context) throw new Error('브라우저에서 이미지를 만들 수 없습니다.');
  return { canvas, context };
}

function makeSignature(text: string, style: number) {
  const { canvas, context } = createCanvas();
  const fonts = [
    { family: '"Segoe Script", "Comic Sans MS", cursive', weight: 600, italic: true, angle: -0.07 },
    { family: 'serif', weight: 600, italic: true, angle: 0.04 },
    { family: 'sans-serif', weight: 700, italic: false, angle: -0.03 },
    { family: 'cursive', weight: 500, italic: true, angle: 0.07 },
  ];
  const selected = fonts[style];
  const fontPrefix = `${selected.italic ? 'italic ' : ''}${selected.weight}`;
  context.font = `${fontPrefix} 48px ${selected.family}`;
  const measuredWidth = context.measureText(text).width;
  const size = measuredWidth > 130 ? 48 * 130 / measuredWidth : 48;

  context.fillStyle = INK;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.translate(IMAGE_SIZE / 2, IMAGE_SIZE / 2);
  context.transform(1, 0, -0.08, 1, 0, 0);
  context.rotate(selected.angle);
  context.font = `${fontPrefix} ${size}px ${selected.family}`;
  context.fillText(text, 0, 0, 130);
  return canvas.toDataURL('image/png');
}

function drawSealText(context: CanvasRenderingContext2D, text: string, twoRows: boolean) {
  context.fillStyle = SEAL_INK;
  context.strokeStyle = SEAL_INK;
  context.textAlign = 'center';
  context.textBaseline = 'middle';
  context.font = 'bold 34px serif';

  if (!twoRows) {
    const characters = Array.from(text);
    const size = Math.min(34, 154 / Math.max(characters.length, 1));
    context.font = `bold ${size}px serif`;
    const spacing = Math.min(37, size * 1.15);
    const startY = IMAGE_SIZE / 2 - ((characters.length - 1) * spacing) / 2;
    characters.forEach((character, index) => {
      const y = startY + index * spacing;
      context.strokeText(character, IMAGE_SIZE / 2, y, 42);
      context.fillText(character, IMAGE_SIZE / 2, y, 42);
    });
    return;
  }

  const characters = Array.from(text);
  const columns = Math.ceil(characters.length / 2);
  const maxWidth = columns > 2 ? 148 : 82;
  const fontSize = Math.min(38, maxWidth / columns);
  const spacingX = columns > 1
    ? Math.min(fontSize * 1.2, (maxWidth - fontSize) / (columns - 1))
    : 0;
  const spacingY = Math.min(48, fontSize * 1.25);
  const rows = [characters.slice(0, columns), characters.slice(columns)];
  context.font = `bold ${fontSize}px serif`;
  rows.forEach((row, rowIndex) => {
    const y = IMAGE_SIZE / 2 + (rowIndex === 0 ? -spacingY / 2 : spacingY / 2);
    const startX = IMAGE_SIZE / 2 - ((row.length - 1) * spacingX) / 2;
    row.forEach((character, index) => {
      const x = startX + index * spacingX;
      context.strokeText(character, x, y, fontSize);
      context.fillText(character, x, y, fontSize);
    });
  });
}

function makeStamp(text: string, style: number) {
  const { canvas, context } = createCanvas();
  context.strokeStyle = SEAL_INK;
  context.lineWidth = 2.5;

  if (style === 0 || style === 1) {
    context.strokeRect(7, 7, IMAGE_SIZE - 14, IMAGE_SIZE - 14);
  } else if (style === 2) {
    context.beginPath();
    context.ellipse(IMAGE_SIZE / 2, IMAGE_SIZE / 2, 45, 91, 0, 0, Math.PI * 2);
    context.stroke();
  } else {
    context.beginPath();
    context.arc(IMAGE_SIZE / 2, IMAGE_SIZE / 2, 91, 0, Math.PI * 2);
    context.stroke();
  }

  drawSealText(context, text, style !== 1);
  return canvas.toDataURL('image/png');
}

function SignatureTool() {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const strokesRef = useRef<Stroke[]>([]);
  const activePointerRef = useRef<number | null>(null);
  const [mode, setMode] = useState<Mode>('signature');
  const [name, setName] = useState('');
  const [designs, setDesigns] = useState<Design[]>([]);
  const [selectedDesign, setSelectedDesign] = useState(0);
  const [color, setColor] = useState(INK);
  const [penWidth, setPenWidth] = useState(3);
  const [hasSignature, setHasSignature] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (mode !== 'draw') return;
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
  }, [mode]);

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
    const ratio = window.devicePixelRatio || 1;
    const targetWidth = Math.round(bounds.width * ratio);
    const targetHeight = Math.round(bounds.height * ratio);
    if (bounds.width && bounds.height && (canvas.width !== targetWidth || canvas.height !== targetHeight)) {
      canvas.width = targetWidth;
      canvas.height = targetHeight;
      context.setTransform(ratio, 0, 0, ratio, 0, 0);
      strokesRef.current.forEach((existing) => drawStroke(context, existing, bounds.width, bounds.height));
    }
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

  const createDesigns = () => {
    const value = name.trim();
    if (!value) {
      setError('이름을 입력해주세요.');
      setDesigns([]);
      return;
    }
    try {
      const isStamp = mode === 'stamp';
      const text = isStamp && !value.endsWith('인') ? `${value}인` : value;
      const labels = isStamp
        ? ['사각형 도장', '정사각형 도장', '타원형 도장', '원형 도장']
        : ['흘림체', '명조체', '고딕체', '필기체'];
      const images = labels.map((_, index) =>
        isStamp ? makeStamp(text, index) : makeSignature(text, index),
      );
      setDesigns(labels.map((label, index) => ({ label, image: images[index] })));
      setSelectedDesign(0);
      setError('');
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '이미지를 만들지 못했습니다.');
      setDesigns([]);
    }
  };

  const download = () => {
    if (mode === 'draw') {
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
      return;
    }

    const design = designs[selectedDesign];
    if (!design) return;
    const link = document.createElement('a');
    link.href = design.image;
    link.download = mode === 'stamp' ? 'stamp.png' : 'signature.png';
    link.click();
    setError('');
  };

  const changeMode = (nextMode: Mode) => {
    setMode(nextMode);
    setDesigns([]);
    setError('');
  };

  return (
    <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
      <h2 className="text-lg font-bold dark:text-slate-50">전자서명/도장 만들기</h2>
      <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">이름으로 이미지를 만들거나 직접 서명을 그릴 수 있습니다. 이미지는 브라우저에서만 처리됩니다.</p>

      <div className="mt-5 grid grid-cols-3 border-b border-slate-200 dark:border-slate-700" role="tablist" aria-label="만들기 방식">
        {([
          ['signature', '서명 만들기'],
          ['stamp', '도장 만들기'],
          ['draw', '직접 서명'],
        ] as const).map(([value, label]) => (
          <button
            key={value}
            type="button"
            role="tab"
            aria-selected={mode === value}
            onClick={() => changeMode(value)}
            className={`border-b-2 px-2 py-3 text-sm font-bold ${
              mode === value
                ? 'border-blue-700 text-blue-800 dark:border-blue-400 dark:text-blue-300'
                : 'border-transparent text-slate-500 hover:text-slate-800 dark:text-slate-400 dark:hover:text-slate-200'
            }`}
          >
            {label}
          </button>
        ))}
      </div>

      {mode !== 'draw' ? (
        <>
          <div className="mt-5 flex flex-wrap items-end gap-3">
            <label className="min-w-[220px] flex-1 text-sm font-semibold dark:text-slate-200">
              <span className="mb-2 block">이름</span>
              <input
                type="text"
                maxLength={14}
                value={name}
                onChange={(event) => setName(event.target.value)}
                onKeyDown={(event) => { if (event.key === 'Enter') createDesigns(); }}
                placeholder="이름을 입력하세요"
                className="h-11 w-full rounded-md border border-slate-300 bg-white px-3 font-normal outline-none focus:border-blue-600 focus:ring-2 focus:ring-blue-100 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:focus:border-blue-400 dark:focus:ring-blue-900"
              />
            </label>
            <span className="pb-3 text-xs text-slate-500 dark:text-slate-400">{name.length}/14</span>
            <button type="button" onClick={createDesigns}
              className="h-11 rounded-md border border-blue-700 px-5 text-sm font-bold text-blue-800 hover:bg-blue-50 dark:border-blue-400 dark:text-blue-300 dark:hover:bg-blue-950/50">
              만들기
            </button>
          </div>

          <div className="mt-5 grid min-h-52 grid-cols-2 gap-2 rounded-lg border border-dashed border-slate-300 p-3 dark:border-slate-700 dark:bg-slate-950/40 sm:grid-cols-4">
            {designs.length ? designs.map((design, index) => (
              <button
                key={`${design.label}-${index}`}
                type="button"
                aria-pressed={selectedDesign === index}
                onClick={() => setSelectedDesign(index)}
                className={`paper-surface flex min-h-28 flex-col items-center justify-center gap-1 rounded-md border bg-white p-2 transition ${
                  selectedDesign === index ? 'border-blue-600 ring-2 ring-blue-300' : 'border-slate-200 hover:border-blue-300'
                }`}
              >
                <img src={design.image} alt="" className="h-24 w-24 object-contain" />
                <span className="text-xs font-medium text-slate-700">{design.label}</span>
              </button>
            )) : (
              <p className="col-span-full self-start py-2 text-sm text-slate-400 dark:text-slate-500">
                이름을 입력하고 만들기를 누르면 스타일을 선택할 수 있습니다.
              </p>
            )}
          </div>
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
            PNG는 200 × 200px 투명 캔버스로 저장됩니다. 도장 글씨는 ‘홍길 / 동인’처럼 두 줄로 배치하며, 이름 뒤에 ‘인’을 붙입니다.
          </p>
        </>
      ) : (
        <>
          <p className="mt-4 text-sm text-slate-500 dark:text-slate-400">아래 영역에 마우스나 손가락으로 서명하세요.</p>
          <div className="mt-4 flex flex-wrap items-end gap-5">
            <label className="text-sm font-semibold dark:text-slate-200">
              <span className="mb-2 block">펜 색상</span>
              <input type="color" value={color} onChange={(event) => setColor(event.target.value)}
                className="h-10 w-16 cursor-pointer rounded border border-slate-300 bg-white p-1 dark:border-slate-700 dark:bg-slate-800" />
            </label>
            <label className="text-sm font-semibold dark:text-slate-200">
              <span className="mb-2 block">펜 굵기: {penWidth}px</span>
              <input type="range" min="1" max="12" value={penWidth} onChange={(event) => setPenWidth(Number(event.target.value))}
                className="h-10 w-36 accent-blue-600" />
            </label>
          </div>
          <div className="paper-surface mt-4 max-w-4xl overflow-hidden rounded-lg border border-slate-300 bg-white dark:border-slate-600">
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
          <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">직접 그린 서명도 배경이 투명한 PNG로 저장됩니다.</p>
        </>
      )}

      <div className="mt-5 flex flex-wrap gap-3">
        {mode === 'draw' && (
          <button type="button" onClick={clear} disabled={!hasSignature}
            className="rounded-lg border border-slate-300 px-5 py-3 text-sm font-bold text-slate-700 hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800">
            전체 지우기
          </button>
        )}
        <button type="button" onClick={download}
          disabled={mode === 'draw' ? !hasSignature : designs.length === 0}
          className="rounded-lg bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 dark:disabled:bg-slate-800 dark:disabled:text-slate-500">
          PNG 다운로드
        </button>
      </div>
      {error && <p role="alert" className="mt-4 rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300">{error}</p>}
    </section>
  );
}

export default SignatureTool;
