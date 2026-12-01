import { useEffect, useState } from 'react';
import type { ChangeEvent, DragEvent } from 'react';
import CompressTool from './CompressTool';
import PrintTool from './PrintTool';
import SignatureTool from './SignatureTool';

type Tool = 'print' | 'compress' | 'signature';
type Selection = { file: File; url: string; id: number };

function App() {
  const [tool, setTool] = useState<Tool>('print');
  const [selection, setSelection] = useState<Selection | null>(null);
  const [dragging, setDragging] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => () => {
    if (selection) URL.revokeObjectURL(selection.url);
  }, [selection]);

  const selectFile = (file?: File) => {
    if (!file) return;
    if (!file.type.startsWith('image/')) {
      setError('이미지 파일만 선택할 수 있습니다.');
      return;
    }

    const url = URL.createObjectURL(file);
    setSelection((previous) => ({
      file,
      url,
      id: (previous?.id ?? 0) + 1,
    }));
    setError('');
  };

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    selectFile(event.target.files?.[0]);
    event.target.value = '';
  };

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setDragging(false);
    selectFile(event.dataTransfer.files[0]);
  };

  return (
    <div className="min-h-screen bg-slate-100 text-slate-950 md:flex">
      <aside className="bg-slate-900 text-white md:min-h-screen md:w-56 md:shrink-0">
        <div className="border-b border-slate-700 px-5 py-5">
          <div className="text-xl font-bold">GridPrint</div>
          <p className="mt-1 text-xs text-slate-400">이미지 도구</p>
        </div>
        <nav aria-label="도구 선택" className="flex gap-2 p-3 md:flex-col">
          {([
            ['print', '분할 인쇄'],
            ['compress', '이미지 압축'],
            ['signature', '서명 만들기'],
          ] as const).map(([value, label]) => (
            <button
              key={value}
              type="button"
              aria-current={tool === value ? 'page' : undefined}
              onClick={() => setTool(value)}
              className={`flex-1 rounded-md px-2 py-3 text-center text-sm font-semibold transition md:flex-none md:px-4 md:text-left ${
                tool === value ? 'bg-blue-600 text-white' : 'text-slate-300 hover:bg-slate-800 hover:text-white'
              }`}
            >
              {label}
            </button>
          ))}
        </nav>
      </aside>

      <main className="min-w-0 flex-1">
        <header className="border-b border-slate-200 bg-white px-4 py-5 sm:px-8">
          <h1 className="text-2xl font-bold">
            {tool === 'print' ? '분할 인쇄' : tool === 'compress' ? '이미지 압축' : '서명 만들기'}
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            {tool === 'print'
              ? '큰 이미지를 A4 여러 장으로 나누어 인쇄하세요.'
              : tool === 'compress'
                ? '이미지의 화질과 포맷을 선택해 압축하세요.'
                : '이름으로 서명·도장을 만들거나 직접 서명해 투명 PNG로 저장하세요.'}
          </p>
        </header>

        <div className="mx-auto max-w-[1600px] space-y-5 p-4 sm:p-6">
          <section hidden={tool === 'signature'} aria-label="공통 이미지 선택" className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm">
            <label
              onDragEnter={(event) => { event.preventDefault(); setDragging(true); }}
              onDragLeave={() => setDragging(false)}
              onDragOver={(event) => event.preventDefault()}
              onDrop={handleDrop}
              className={`flex cursor-pointer flex-wrap items-center gap-3 rounded-md border-2 border-dashed px-4 py-4 transition focus-within:ring-4 focus-within:ring-blue-200 ${
                dragging ? 'border-blue-500 bg-blue-50' : 'border-slate-300 bg-slate-50 hover:border-blue-400'
              }`}
            >
              <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-blue-100 text-xl font-bold text-blue-700">+</span>
              <span className="min-w-0 flex-1">
                <span className="block text-sm font-bold">이미지 선택 또는 끌어놓기</span>
                <span className="block truncate text-xs text-slate-500" title={selection?.file.name}>
                  {selection ? `선택된 원본: ${selection.file.name}` : '두 도구에서 같은 원본 이미지를 사용합니다.'}
                </span>
              </span>
              <input className="sr-only" type="file" accept="image/*" onChange={handleChange} />
            </label>
            {error && <p role="alert" className="mt-2 text-sm text-red-700">{error}</p>}
            <p className="mt-2 text-xs text-slate-500">이미지는 서버에 업로드되지 않습니다. 압축 결과는 인쇄에 자동 적용되지 않습니다.</p>
          </section>

          <div hidden={tool !== 'print'}>
            <PrintTool imageUrl={selection?.url ?? null} imageName={selection?.file.name ?? ''} />
          </div>
          <div hidden={tool !== 'compress'}>
            <CompressTool key={selection?.id ?? 0} file={selection?.file ?? null} imageUrl={selection?.url ?? null} />
          </div>
          <div hidden={tool !== 'signature'}>
            <SignatureTool />
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;
