import { useEffect, useMemo, useState } from 'react';
import type { ChangeEvent, DragEvent, PointerEvent } from 'react';

type Orientation = 'portrait' | 'landscape';
type NoticeType = 'error' | 'success';
type AdBannerVariant = 'leaderboard' | 'rectangle';

type PrintMetrics = {
  pageWidth: number;
  pageHeight: number;
  imageAreaWidth: number;
  imageAreaHeight: number;
  posterWidth: number;
  posterHeight: number;
  posterAspectRatio: number;
};

const marginOptions = [
  { label: '없음', value: 0 },
  { label: '좁게 5mm', value: 5 },
  { label: '보통 10mm', value: 10 },
  { label: '넓게 15mm', value: 15 },
];

const overlapOptions = [
  { label: '없음', value: 0 },
  { label: '5mm', value: 5 },
  { label: '10mm', value: 10 },
  { label: '15mm', value: 15 },
];

const footerHeightMm = 10;
const a4Portrait = { width: 210, height: 297 };

function clampSplitValue(value: number) {
  if (Number.isNaN(value)) {
    return 1;
  }

  return Math.min(20, Math.max(1, Math.round(value)));
}

function parseSplitValue(value: string) {
  if (value.trim() === '') {
    return 1;
  }

  return clampSplitValue(Number(value));
}

function getEvenSplits(count: number) {
  return Array.from({ length: count - 1 }, (_, index) => (index + 1) / count);
}

function clampRatio(value: number, min: number, max: number) {
  return Math.min(max, Math.max(min, value));
}

function loadImage(src: string) {
  return new Promise<HTMLImageElement>((resolve, reject) => {
    const image = new Image();

    image.onload = () => resolve(image);
    image.onerror = () => reject(new Error('이미지를 불러오지 못했습니다.'));
    image.src = src;
  });
}

function getDownloadName(imageName: string) {
  const baseName = imageName.replace(/\.[^/.]+$/, '').trim();
  return `${baseName || 'gridprint'}-분할인쇄.pdf`;
}

function getPrintMetrics(
  orientation: Orientation,
  columns: number,
  rows: number,
  margin: number,
  overlap: number,
): PrintMetrics {
  const pageWidth = orientation === 'portrait' ? a4Portrait.width : a4Portrait.height;
  const pageHeight = orientation === 'portrait' ? a4Portrait.height : a4Portrait.width;
  const imageAreaWidth = Math.max(10, pageWidth - margin * 2);
  const imageAreaHeight = Math.max(10, pageHeight - margin * 2 - footerHeightMm);
  const posterWidth = columns * imageAreaWidth - (columns - 1) * overlap;
  const posterHeight = rows * imageAreaHeight - (rows - 1) * overlap;

  return {
    pageWidth,
    pageHeight,
    imageAreaWidth,
    imageAreaHeight,
    posterWidth,
    posterHeight,
    posterAspectRatio: posterWidth / posterHeight,
  };
}

function App() {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [imageName, setImageName] = useState('');
  const [columnsInput, setColumnsInput] = useState('2');
  const [rowsInput, setRowsInput] = useState('2');
  const [orientation, setOrientation] = useState<Orientation>('portrait');
  const [margin, setMargin] = useState(5);
  const [overlap, setOverlap] = useState(5);
  const [isDragging, setIsDragging] = useState(false);
  const [isGenerating, setIsGenerating] = useState(false);
  const [notice, setNotice] = useState<{ type: NoticeType; message: string } | null>(null);

  const columns = useMemo(() => parseSplitValue(columnsInput), [columnsInput]);
  const rows = useMemo(() => parseSplitValue(rowsInput), [rowsInput]);
  const [verticalSplits, setVerticalSplits] = useState(() => getEvenSplits(2));
  const [horizontalSplits, setHorizontalSplits] = useState(() => getEvenSplits(2));
  const totalPages = useMemo(() => columns * rows, [columns, rows]);
  const paperLabel = orientation === 'portrait' ? 'A4 세로' : 'A4 가로';
  const printMetrics = useMemo(
    () => getPrintMetrics(orientation, columns, rows, margin, overlap),
    [columns, margin, orientation, overlap, rows],
  );

  useEffect(() => {
    return () => {
      if (imageUrl) {
        URL.revokeObjectURL(imageUrl);
      }
    };
  }, [imageUrl]);

  useEffect(() => {
    setVerticalSplits(getEvenSplits(columns));
  }, [columns]);

  useEffect(() => {
    setHorizontalSplits(getEvenSplits(rows));
  }, [rows]);

  const showInvalidFileNotice = () => {
    setNotice({
      type: 'error',
      message: '이미지 파일만 업로드할 수 있습니다. PNG, JPG, WEBP 파일을 선택해 주세요.',
    });
  };

  const handleImageFile = (file?: File) => {
    if (!file) {
      return;
    }

    if (!file.type.startsWith('image/')) {
      showInvalidFileNotice();
      return;
    }

    if (imageUrl) {
      URL.revokeObjectURL(imageUrl);
    }

    setImageUrl(URL.createObjectURL(file));
    setImageName(file.name);
    setNotice(null);
  };

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    handleImageFile(event.target.files?.[0]);
    event.target.value = '';
  };

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setIsDragging(false);
    handleImageFile(event.dataTransfer.files[0]);
  };

  const handleDownloadPdf = async () => {
    if (!imageUrl) {
      setNotice({ type: 'error', message: '먼저 이미지를 업로드해 주세요.' });
      return;
    }

    setIsGenerating(true);
    setNotice(null);

    try {
      const { jsPDF } = await import('jspdf');
      const sourceImage = await loadImage(imageUrl);
      const pdf = new jsPDF({
        orientation,
        unit: 'mm',
        format: 'a4',
      });

      const {
        pageWidth,
        pageHeight,
        imageAreaWidth,
        imageAreaHeight,
        posterWidth,
        posterHeight,
      } = printMetrics;
      const canvas = document.createElement('canvas');
      const context = canvas.getContext('2d');

      if (!context) {
        throw new Error('브라우저에서 캔버스를 사용할 수 없습니다.');
      }

      let pageNumber = 1;
      const xBounds = [0, ...verticalSplits, 1];
      const yBounds = [0, ...horizontalSplits, 1];
      const overlapRatioX = overlap / posterWidth;
      const overlapRatioY = overlap / posterHeight;

      for (let row = 0; row < rows; row += 1) {
        for (let column = 0; column < columns; column += 1) {
          if (pageNumber > 1) {
            pdf.addPage();
          }

          const cropStartX = Math.max(0, xBounds[column] - (column > 0 ? overlapRatioX : 0));
          const cropEndX = Math.min(1, xBounds[column + 1] + (column < columns - 1 ? overlapRatioX : 0));
          const cropStartY = Math.max(0, yBounds[row] - (row > 0 ? overlapRatioY : 0));
          const cropEndY = Math.min(1, yBounds[row + 1] + (row < rows - 1 ? overlapRatioY : 0));
          const sourceX = cropStartX * sourceImage.naturalWidth;
          const sourceY = cropStartY * sourceImage.naturalHeight;
          const sourceWidth = (cropEndX - cropStartX) * sourceImage.naturalWidth;
          const sourceHeight = (cropEndY - cropStartY) * sourceImage.naturalHeight;
          const clampedWidth = Math.min(sourceWidth, sourceImage.naturalWidth - sourceX);
          const clampedHeight = Math.min(sourceHeight, sourceImage.naturalHeight - sourceY);

          canvas.width = Math.max(1, Math.round(clampedWidth));
          canvas.height = Math.max(1, Math.round(clampedHeight));
          context.fillStyle = '#ffffff';
          context.fillRect(0, 0, canvas.width, canvas.height);
          context.drawImage(
            sourceImage,
            sourceX,
            sourceY,
            clampedWidth,
            clampedHeight,
            0,
            0,
            canvas.width,
            canvas.height,
          );

          pdf.addImage(
            canvas.toDataURL('image/jpeg', 0.95),
            'JPEG',
            margin,
            margin,
            imageAreaWidth,
            imageAreaHeight,
          );
          pdf.setFont('helvetica', 'normal');
          pdf.setFontSize(9);
          pdf.setTextColor(71, 85, 105);
          pdf.text(`${pageNumber} / ${totalPages}`, pageWidth / 2, pageHeight - Math.max(5, margin / 2), {
            align: 'center',
          });

          pageNumber += 1;
        }
      }

      pdf.save(getDownloadName(imageName));
      setNotice({ type: 'success', message: 'PDF 다운로드가 시작되었습니다.' });
    } catch (error) {
      setNotice({
        type: 'error',
        message: error instanceof Error ? error.message : 'PDF 생성 중 오류가 발생했습니다.',
      });
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <main className="min-h-screen bg-white text-slate-950">
      <header className="border-b border-slate-200 bg-white">
        <div className="mx-auto flex w-full max-w-7xl items-center justify-between px-8 py-6">
          <div className="flex items-center gap-4">
            <div className="flex h-11 w-11 items-center justify-center rounded-lg bg-blue-600 text-lg font-black text-white">
              분
            </div>
            <div>
              <h1 className="text-2xl font-bold tracking-normal text-slate-950">분할인쇄 도우미</h1>
              <p className="mt-1 text-sm text-slate-500">
                큰 이미지나 포스터를 A4 여러 장으로 나눠 인쇄하세요.
              </p>
            </div>
          </div>
          <div className="rounded-lg border border-blue-100 bg-blue-50 px-5 py-3 text-right">
            <p className="text-xs font-semibold text-blue-700">현재 설정 출력</p>
            <p className="mt-1 text-2xl font-bold text-blue-700">{totalPages}장</p>
          </div>
        </div>
      </header>

      <div className="mx-auto w-full max-w-7xl px-8 pt-5">
        <AdBanner label="상단 광고" slotId="top-leaderboard" variant="leaderboard" />
      </div>

      <div className="mx-auto grid w-full max-w-7xl gap-6 px-8 py-6 lg:grid-cols-[380px_minmax(0,1fr)]">
        <aside className="h-fit rounded-lg border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-5">
            <h2 className="text-lg font-bold text-slate-950">인쇄 설정</h2>
            <p className="mt-1 text-sm text-slate-500">이미지와 출력 기준을 선택하세요.</p>
          </div>

          <div className="space-y-5">
            <div>
              <label className="mb-2 block text-sm font-semibold text-slate-800">이미지 파일</label>
              <label
                onDragEnter={() => setIsDragging(true)}
                onDragLeave={() => setIsDragging(false)}
                onDragOver={(event) => event.preventDefault()}
                onDrop={handleDrop}
                className={`flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed px-4 py-7 text-center transition ${
                  isDragging
                    ? 'border-blue-500 bg-blue-50'
                    : 'border-slate-300 bg-slate-50 hover:border-blue-400 hover:bg-blue-50'
                }`}
              >
                <span className="flex h-10 w-10 items-center justify-center rounded-lg bg-white text-xl font-semibold text-blue-600 shadow-sm">
                  +
                </span>
                <span className="mt-3 text-sm font-bold text-slate-950">클릭하거나 파일을 끌어놓기</span>
                <span className="mt-1 text-xs text-slate-500">PNG, JPG, WEBP 이미지 지원</span>
                <input className="sr-only" type="file" accept="image/*" onChange={handleFileChange} />
              </label>
              {imageName && (
                <p className="mt-2 truncate rounded-md bg-slate-50 px-3 py-2 text-xs font-medium text-slate-600" title={imageName}>
                  선택된 파일: {imageName}
                </p>
              )}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <NumberInput label="가로 분할" value={columnsInput} onChange={setColumnsInput} />
              <NumberInput label="세로 분할" value={rowsInput} onChange={setRowsInput} />
            </div>

            <fieldset>
              <legend className="mb-2 text-sm font-semibold text-slate-800">A4 방향</legend>
              <div className="grid grid-cols-2 gap-2 rounded-lg bg-slate-100 p-1">
                <SegmentButton
                  active={orientation === 'portrait'}
                  label="세로"
                  onClick={() => setOrientation('portrait')}
                />
                <SegmentButton
                  active={orientation === 'landscape'}
                  label="가로"
                  onClick={() => setOrientation('landscape')}
                />
              </div>
            </fieldset>

            <SelectField label="여백" value={margin} options={marginOptions} onChange={setMargin} />
            <SelectField label="겹침 영역" value={overlap} options={overlapOptions} onChange={setOverlap} />

            <div className="rounded-lg border border-slate-200 bg-slate-50 p-4">
              <div className="flex items-center justify-between border-b border-slate-200 pb-3">
                <span className="text-sm font-bold text-slate-800">출력 요약</span>
                <span className="rounded-md bg-blue-600 px-2.5 py-1 text-xs font-bold text-white">
                  {totalPages}장
                </span>
              </div>
              <dl className="mt-3 grid grid-cols-2 gap-3 text-sm">
                <SummaryItem label="용지" value={paperLabel} />
                <SummaryItem label="분할" value={`${columns} x ${rows}`} />
                <SummaryItem label="여백" value={`${margin}mm`} />
                <SummaryItem label="겹침" value={`${overlap}mm`} />
              </dl>
            </div>

            <div className="space-y-3">
              <button
                type="button"
                onClick={handleDownloadPdf}
                disabled={!imageUrl || isGenerating}
                className="flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-blue-600 px-4 text-sm font-bold text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500"
              >
                {isGenerating && (
                  <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                )}
                {isGenerating ? 'PDF 생성 중' : 'PDF 다운로드'}
              </button>

              {notice && <NoticeBox type={notice.type} message={notice.message} />}
            </div>

            <AdBanner label="설정 패널 광고" slotId="settings-rectangle" variant="rectangle" />
          </div>
        </aside>

        <section className="min-h-[720px] rounded-lg border border-slate-200 bg-white shadow-sm">
          <div className="flex items-center justify-between border-b border-slate-200 px-6 py-4">
            <div>
              <h2 className="text-lg font-bold text-slate-950">분할 인쇄 미리보기</h2>
              <p className="mt-1 text-sm text-slate-500">
                {imageUrl
                  ? `A4 ${orientation === 'portrait' ? '세로' : '가로'} 기준, 여백 ${margin}mm, 겹침 ${overlap}mm`
                  : '이미지를 업로드하면 실제 출력 비율에 맞춘 분할선이 표시됩니다.'}
              </p>
            </div>
            <div className="flex items-center gap-2">
              <InfoPill label="출력" value={`${totalPages}장`} strong />
              <InfoPill label="분할" value={`${columns} x ${rows}`} />
            </div>
          </div>

          <div className="flex min-h-[642px] items-center justify-center bg-white p-6">
            {imageUrl ? (
              <PrintPreview
                columns={columns}
                rows={rows}
                imageUrl={imageUrl}
                margin={margin}
                metrics={printMetrics}
                overlap={overlap}
                setHorizontalSplits={setHorizontalSplits}
                setVerticalSplits={setVerticalSplits}
                horizontalSplits={horizontalSplits}
                verticalSplits={verticalSplits}
                totalPages={totalPages}
              />
            ) : (
              <EmptyPreview />
            )}
          </div>
        </section>
      </div>
    </main>
  );
}

function AdBanner({
  label,
  slotId,
  variant,
}: {
  label: string;
  slotId: string;
  variant: AdBannerVariant;
}) {
  const isLeaderboard = variant === 'leaderboard';

  return (
    <div
      id={slotId}
      data-ad-slot={slotId}
      className={`flex items-center justify-center rounded-lg border border-dashed border-slate-300 bg-slate-50 text-center text-slate-400 ${
        isLeaderboard ? 'min-h-[90px] w-full' : 'min-h-[250px] w-full'
      }`}
    >
      <div>
        <p className="text-xs font-bold uppercase tracking-[0.2em] text-slate-400">AD</p>
        <p className="mt-1 text-sm font-semibold text-slate-500">{label}</p>
        <p className="mt-1 text-xs text-slate-400">
          {isLeaderboard ? '728 x 90 권장' : '300 x 250 권장'}
        </p>
      </div>
    </div>
  );
}

function NumberInput({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-slate-800">{label}</span>
      <input
        type="number"
        min={1}
        max={20}
        value={value}
        onChange={(event) => {
          const nextValue = event.target.value;

          if (nextValue === '') {
            onChange('');
            return;
          }

          onChange(String(clampSplitValue(Number(nextValue))));
        }}
        onBlur={() => {
          if (value.trim() === '') {
            onChange('1');
          }
        }}
        className="h-11 w-full rounded-md border border-slate-300 bg-white px-3 text-base font-semibold text-slate-950 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
      />
    </label>
  );
}

function SegmentButton({
  active,
  label,
  onClick,
}: {
  active: boolean;
  label: string;
  onClick: () => void;
}) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`h-10 rounded-md text-sm font-semibold transition ${
        active
          ? 'bg-white text-blue-700 shadow-sm'
          : 'text-slate-600 hover:bg-white/70 hover:text-slate-950'
      }`}
    >
      {label}
    </button>
  );
}

function SelectField({
  label,
  value,
  options,
  onChange,
}: {
  label: string;
  value: number;
  options: { label: string; value: number }[];
  onChange: (value: number) => void;
}) {
  return (
    <label className="block">
      <span className="mb-2 block text-sm font-semibold text-slate-800">{label}</span>
      <select
        value={value}
        onChange={(event) => onChange(Number(event.target.value))}
        className="h-11 w-full rounded-md border border-slate-300 bg-white px-3 text-sm font-semibold text-slate-950 outline-none transition focus:border-blue-500 focus:ring-4 focus:ring-blue-100"
      >
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
    </label>
  );
}

function SummaryItem({ label, value }: { label: string; value: string }) {
  return (
    <div>
      <dt className="text-xs font-medium text-slate-500">{label}</dt>
      <dd className="mt-1 font-semibold text-slate-950">{value}</dd>
    </div>
  );
}

function NoticeBox({ type, message }: { type: NoticeType; message: string }) {
  const isSuccess = type === 'success';

  return (
    <p
      className={`rounded-md border px-3 py-2 text-sm font-medium ${
        isSuccess
          ? 'border-green-200 bg-green-50 text-green-700'
          : 'border-red-200 bg-red-50 text-red-700'
      }`}
    >
      {message}
    </p>
  );
}

function InfoPill({ label, value, strong = false }: { label: string; value: string; strong?: boolean }) {
  return (
    <div
      className={`rounded-md border px-3 py-2 text-right ${
        strong ? 'border-blue-100 bg-blue-50' : 'border-slate-200 bg-white'
      }`}
    >
      <span className={`block text-[11px] font-semibold ${strong ? 'text-blue-700' : 'text-slate-500'}`}>
        {label}
      </span>
      <span className={`text-sm font-bold ${strong ? 'text-blue-700' : 'text-slate-800'}`}>{value}</span>
    </div>
  );
}

function EmptyPreview() {
  return (
    <div className="flex w-full max-w-3xl flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 px-8 py-16 text-center">
      <div className="grid h-40 w-28 grid-cols-2 grid-rows-3 gap-1 rounded-md border border-blue-200 bg-white p-2 shadow-sm">
        {Array.from({ length: 6 }, (_, index) => (
          <div key={index} className="rounded-sm border border-blue-100 bg-blue-50" />
        ))}
      </div>
      <h3 className="mt-6 text-xl font-bold text-slate-950">이미지를 업로드하면 미리보기가 표시됩니다</h3>
      <p className="mt-2 max-w-md text-sm leading-6 text-slate-500">
        왼쪽 패널에서 파일을 선택하거나 끌어놓으면 분할선, 페이지 번호, 여백과 겹침 설정을 바로 확인할 수 있습니다.
      </p>
    </div>
  );
}

function PrintPreview({
  columns,
  horizontalSplits,
  rows,
  imageUrl,
  margin,
  metrics,
  overlap,
  setHorizontalSplits,
  setVerticalSplits,
  totalPages,
  verticalSplits,
}: {
  columns: number;
  horizontalSplits: number[];
  rows: number;
  imageUrl: string;
  margin: number;
  metrics: PrintMetrics;
  overlap: number;
  setHorizontalSplits: (value: number[]) => void;
  setVerticalSplits: (value: number[]) => void;
  totalPages: number;
  verticalSplits: number[];
}) {
  const [activeDrag, setActiveDrag] = useState<{ axis: 'x' | 'y'; index: number } | null>(null);
  const xBounds = [0, ...verticalSplits, 1];
  const yBounds = [0, ...horizontalSplits, 1];
  const overlapRatioX = overlap / metrics.posterWidth;
  const overlapRatioY = overlap / metrics.posterHeight;
  const pages = Array.from({ length: totalPages }, (_, index) => {
    const column = index % columns;
    const row = Math.floor(index / columns);
    const left = xBounds[column] * 100;
    const top = yBounds[row] * 100;
    const width = (xBounds[column + 1] - xBounds[column]) * 100;
    const height = (yBounds[row + 1] - yBounds[row]) * 100;

    return {
      pageNumber: index + 1,
      left,
      top,
      width,
      height,
      centerX: left + width / 2,
      centerY: top + height / 2,
    };
  });

  const verticalOverlapBands =
    overlap > 0
      ? verticalSplits.map((split, index) => {
          return {
            left: Math.max(0, split - overlapRatioX / 2) * 100,
            width: Math.min(1, overlapRatioX) * 100,
            index,
          };
        })
      : [];
  const horizontalOverlapBands =
    overlap > 0
      ? horizontalSplits.map((split, index) => {
          return {
            top: Math.max(0, split - overlapRatioY / 2) * 100,
            height: Math.min(1, overlapRatioY) * 100,
            index,
          };
        })
      : [];

  const updateDraggedSplit = (event: PointerEvent<HTMLDivElement>) => {
    if (!activeDrag) {
      return;
    }

    const bounds = event.currentTarget.getBoundingClientRect();
    const rawRatio =
      activeDrag.axis === 'x'
        ? (event.clientX - bounds.left) / bounds.width
        : (event.clientY - bounds.top) / bounds.height;
    const currentSplits = activeDrag.axis === 'x' ? verticalSplits : horizontalSplits;
    const previous = activeDrag.index === 0 ? 0.03 : currentSplits[activeDrag.index - 1] + 0.03;
    const next =
      activeDrag.index === currentSplits.length - 1
        ? 0.97
        : currentSplits[activeDrag.index + 1] - 0.03;
    const nextSplits = [...currentSplits];
    nextSplits[activeDrag.index] = clampRatio(rawRatio, previous, next);

    if (activeDrag.axis === 'x') {
      setVerticalSplits(nextSplits);
    } else {
      setHorizontalSplits(nextSplits);
    }
  };

  const resetSplits = () => {
    setVerticalSplits(getEvenSplits(columns));
    setHorizontalSplits(getEvenSplits(rows));
  };

  return (
    <div className="flex w-full flex-col items-center gap-4">
      <div className="flex w-full max-w-5xl items-center justify-between gap-3 rounded-md border border-blue-100 bg-blue-50 px-3 py-2 text-sm text-blue-800">
        <span className="font-medium">파란 분할선을 드래그해서 자를 위치를 조정할 수 있습니다.</span>
        <button
          type="button"
          onClick={resetSplits}
          className="rounded-md border border-blue-200 bg-white px-3 py-1.5 text-xs font-bold text-blue-700 transition hover:bg-blue-100"
        >
          균등 분할
        </button>
      </div>
      <div
        className="relative max-w-5xl touch-none overflow-hidden rounded-lg border border-slate-300 bg-white shadow-sm"
        onPointerLeave={() => setActiveDrag(null)}
        onPointerMove={updateDraggedSplit}
        onPointerUp={() => setActiveDrag(null)}
        style={{
          aspectRatio: `${metrics.posterWidth} / ${metrics.posterHeight}`,
          width: `min(100%, calc(70vh * ${metrics.posterAspectRatio}))`,
        }}
      >
        <img src={imageUrl} alt="분할 인쇄 미리보기" className="h-full w-full select-none object-fill" />
        <div className="pointer-events-none absolute inset-0">
          {verticalOverlapBands.map((band, index) => (
            <div
              key={`vertical-overlap-${index}`}
              className="absolute top-0 h-full bg-amber-300/35"
              style={{ left: `${band.left}%`, width: `${band.width}%` }}
            />
          ))}
          {horizontalOverlapBands.map((band, index) => (
            <div
              key={`horizontal-overlap-${index}`}
              className="absolute left-0 w-full bg-amber-300/35"
              style={{ top: `${band.top}%`, height: `${band.height}%` }}
            />
          ))}
          {pages.map((page) => (
            <div
              key={`page-border-${page.pageNumber}`}
              className="absolute border-2 border-white/95 shadow-[inset_0_0_0_1px_rgba(37,99,235,0.95)]"
              style={{
                left: `${page.left}%`,
                top: `${page.top}%`,
                width: `${page.width}%`,
                height: `${page.height}%`,
              }}
            />
          ))}
          {pages.map((page) => (
            <div
              key={`page-number-${page.pageNumber}`}
              className="absolute flex h-9 min-w-9 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-blue-600 px-2 text-sm font-bold text-white shadow-lg ring-2 ring-white"
              style={{
                left: `${page.centerX}%`,
                top: `${page.centerY}%`,
              }}
            >
              {page.pageNumber}
            </div>
          ))}
          {verticalSplits.map((split, index) => (
            <button
              key={`vertical-handle-${index}`}
              type="button"
              aria-label={`세로 분할선 ${index + 1} 이동`}
              className="pointer-events-auto absolute top-0 z-20 h-full w-4 -translate-x-1/2 cursor-ew-resize bg-blue-600/0 outline-none transition hover:bg-blue-600/10 focus:bg-blue-600/10"
              onPointerDown={(event) => {
                event.preventDefault();
                setActiveDrag({ axis: 'x', index });
              }}
              style={{ left: `${split * 100}%` }}
            >
              <span className="absolute left-1/2 top-0 h-full w-1 -translate-x-1/2 bg-blue-600 shadow-[0_0_0_1px_rgba(255,255,255,0.95)]" />
              <span className="absolute left-1/2 top-1/2 h-8 w-3 -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-600 shadow ring-2 ring-white" />
            </button>
          ))}
          {horizontalSplits.map((split, index) => (
            <button
              key={`horizontal-handle-${index}`}
              type="button"
              aria-label={`가로 분할선 ${index + 1} 이동`}
              className="pointer-events-auto absolute left-0 z-20 h-4 w-full -translate-y-1/2 cursor-ns-resize bg-blue-600/0 outline-none transition hover:bg-blue-600/10 focus:bg-blue-600/10"
              onPointerDown={(event) => {
                event.preventDefault();
                setActiveDrag({ axis: 'y', index });
              }}
              style={{ top: `${split * 100}%` }}
            >
              <span className="absolute left-0 top-1/2 h-1 w-full -translate-y-1/2 bg-blue-600 shadow-[0_0_0_1px_rgba(255,255,255,0.95)]" />
              <span className="absolute left-1/2 top-1/2 h-3 w-8 -translate-x-1/2 -translate-y-1/2 rounded-full bg-blue-600 shadow ring-2 ring-white" />
            </button>
          ))}
          <div className="absolute inset-0 border-2 border-blue-600" />
        </div>
      </div>

      <div className="grid w-full max-w-5xl gap-2 text-sm text-slate-700 sm:grid-cols-3">
        <PreviewStat label="미리보기 비율" value={`${Math.round(metrics.posterWidth)} x ${Math.round(metrics.posterHeight)}mm`} />
        <PreviewStat label="페이지당 이미지 영역" value={`${Math.round(metrics.imageAreaWidth)} x ${Math.round(metrics.imageAreaHeight)}mm`} />
        <PreviewStat label="여백 / 겹침" value={`${margin}mm / ${overlap}mm`} />
      </div>
    </div>
  );
}

function PreviewStat({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-slate-200 bg-white px-3 py-2">
      <span className="block text-xs font-medium text-slate-500">{label}</span>
      <span className="font-semibold text-slate-950">{value}</span>
    </div>
  );
}

export default App;
