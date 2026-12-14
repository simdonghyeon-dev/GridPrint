import { useEffect, useState } from 'react';

type OutputType = 'original' | 'image/jpeg' | 'image/png' | 'image/webp';
type Result = { blob: Blob; name: string };

const extensions: Record<string, string> = {
  'image/jpeg': 'jpg',
  'image/png': 'png',
  'image/webp': 'webp',
};

function formatBytes(bytes: number) {
  return bytes < 1024 * 1024 ? `${(bytes / 1024).toFixed(1)} KB` : `${(bytes / 1024 / 1024).toFixed(2)} MB`;
}

function encodeImage(url: string, type: string, quality: number): Promise<Blob> {
  return new Promise((resolve, reject) => {
    const image = new Image();
    image.onerror = () => reject(new Error('이미지를 읽을 수 없습니다.'));
    image.onload = () => {
      try {
        const canvas = document.createElement('canvas');
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        const context = canvas.getContext('2d');
        if (!context) throw new Error('브라우저에서 캔버스를 사용할 수 없습니다.');
        if (type === 'image/jpeg') {
          context.fillStyle = '#ffffff';
          context.fillRect(0, 0, canvas.width, canvas.height);
        }
        context.drawImage(image, 0, 0);
        canvas.toBlob((blob) => {
          if (!blob || blob.type !== type) {
            reject(new Error('브라우저가 선택한 출력 포맷을 지원하지 않습니다.'));
          } else {
            resolve(blob);
          }
        }, type, quality);
      } catch (error) {
        reject(error);
      }
    };
    image.src = url;
  });
}

function CompressTool({ file, imageUrl }: { file: File | null; imageUrl: string | null }) {
  const [quality, setQuality] = useState(0.8);
  const [format, setFormat] = useState<OutputType>('original');
  const [keepName, setKeepName] = useState(true);
  const [result, setResult] = useState<Result | null>(null);
  const [resultUrl, setResultUrl] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const outputType = format === 'original' ? file?.type : format;

  useEffect(() => {
    if (!result) {
      setResultUrl(null);
      return;
    }
    const url = URL.createObjectURL(result.blob);
    setResultUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [result]);

  const compress = async () => {
    if (!file || !imageUrl) return;
    setResult(null);
    setError('');
    if (!outputType || !extensions[outputType]) {
      setError('원본 포맷을 출력할 수 없습니다. JPEG, PNG 또는 WebP를 선택해 주세요.');
      return;
    }

    setBusy(true);
    try {
      const blob = await encodeImage(imageUrl, outputType, quality);
      const base = file.name.replace(/\.[^/.]+$/, '') || 'image';
      setResult({ blob, name: `${base}${keepName ? '' : '-compressed'}.${extensions[outputType]}` });
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : '이미지 처리 중 오류가 발생했습니다.');
    } finally {
      setBusy(false);
    }
  };

  const changeResult = () => {
    setResult(null);
    setError('');
  };

  return (
    <div className="grid gap-6 xl:grid-cols-[340px_minmax(0,1fr)]">
      <section className="h-fit rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-bold dark:text-slate-50">압축 설정</h2>
        <p className="mt-1 text-sm text-slate-500 dark:text-slate-400">원본 해상도를 유지하며 다시 인코딩합니다.</p>
        <div className="mt-5 space-y-5">
          <label className="block text-sm font-semibold dark:text-slate-200">
            <span className="mb-2 block">화질: {quality.toFixed(1)}</span>
            <input className="w-full accent-blue-600" type="range" min="0.1" max="1" step="0.1" value={quality}
              disabled={busy || outputType === 'image/png'}
              onChange={(event) => { setQuality(Number(event.target.value)); changeResult(); }} />
          </label>
          <label className="block text-sm font-semibold dark:text-slate-200">
            <span className="mb-2 block">출력 포맷</span>
            <select className="h-11 w-full rounded-md border border-slate-300 bg-white px-3 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100" value={format} disabled={busy}
              onChange={(event) => { setFormat(event.target.value as OutputType); changeResult(); }}>
              <option value="original">원본 유지</option>
              <option value="image/jpeg">JPEG</option>
              <option value="image/png">PNG</option>
              <option value="image/webp">WebP</option>
            </select>
          </label>
          <label className="block text-sm font-semibold dark:text-slate-200">
            <span className="mb-2 block">출력 파일명</span>
            <select className="h-11 w-full rounded-md border border-slate-300 bg-white px-3 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100" value={keepName ? 'original' : 'suffix'} disabled={busy}
              onChange={(event) => { setKeepName(event.target.value === 'original'); changeResult(); }}>
              <option value="original">파일명 유지</option>
              <option value="suffix">파일명에 -compressed 추가</option>
            </select>
          </label>
          <p className="text-xs leading-5 text-slate-500 dark:text-slate-400">
            PNG는 화질 설정이 적용되지 않으며 용량이 줄지 않을 수 있습니다. JPEG는 투명 영역을 흰색으로 채웁니다.
          </p>
          <button type="button" onClick={compress} disabled={!file || busy}
            className="h-12 w-full rounded-lg bg-blue-600 px-4 text-sm font-bold text-white hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-slate-300 disabled:text-slate-500 dark:disabled:bg-slate-800 dark:disabled:text-slate-500">
            {busy ? '압축 중...' : '압축 시작'}
          </button>
          {error && <p role="alert" className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/60 dark:text-red-300">{error}</p>}
          {busy && <p role="status" className="text-sm text-slate-500 dark:text-slate-400">브라우저에서 이미지를 처리하고 있습니다.</p>}
        </div>
      </section>

      <section className="rounded-lg border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900">
        <h2 className="text-lg font-bold dark:text-slate-50">압축 전후 비교</h2>
        {result && file ? (
          <div className="mt-5 space-y-5">
            <dl className="grid gap-3 sm:grid-cols-3">
              <ResultItem label="원본 용량" value={formatBytes(file.size)} />
              <ResultItem label="결과 용량" value={formatBytes(result.blob.size)} />
              <ResultItem label="용량 변화" value={file.size ? `${(Math.abs(1 - result.blob.size / file.size) * 100).toFixed(1)}% ${result.blob.size > file.size ? '증가' : '감소'}` : '계산 불가'} />
            </dl>
            {result.blob.size > file.size && <p className="text-sm font-semibold text-amber-700 dark:text-amber-400">압축 결과의 용량이 원본보다 커졌습니다.</p>}
            <p className="break-all text-sm text-slate-600 dark:text-slate-300">결과 파일: {result.name}</p>
            {resultUrl && <a href={resultUrl} download={result.name} className="inline-flex rounded-lg bg-blue-600 px-5 py-3 text-sm font-bold text-white hover:bg-blue-700">다운로드</a>}
          </div>
        ) : (
          <p className="mt-5 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-5 py-12 text-center text-sm text-slate-500 dark:border-slate-700 dark:bg-slate-800/50 dark:text-slate-400">
            이미지를 선택하고 압축을 시작하면 결과가 표시됩니다.
          </p>
        )}
      </section>
    </div>
  );
}

function ResultItem({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-md border border-slate-200 bg-slate-50 p-4 dark:border-slate-700 dark:bg-slate-800/70">
      <dt className="text-xs text-slate-500 dark:text-slate-400">{label}</dt>
      <dd className="mt-1 text-lg font-bold dark:text-slate-100">{value}</dd>
    </div>
  );
}

export default CompressTool;
