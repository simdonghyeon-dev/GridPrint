import { useState } from 'react';
import type { ChangeEvent, DragEvent } from 'react';

export type ImageSelection = {
  file: File;
  url: string;
  id: number;
};

type ImageDropzoneProps = {
  selection: ImageSelection | null;
  error: string;
  onSelectFile: (file?: File) => void;
};

export default function ImageDropzone({ selection, error, onSelectFile }: ImageDropzoneProps) {
  const [dragging, setDragging] = useState(false);

  const handleChange = (event: ChangeEvent<HTMLInputElement>) => {
    onSelectFile(event.target.files?.[0]);
    event.target.value = '';
  };

  const handleDrop = (event: DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setDragging(false);
    onSelectFile(event.dataTransfer.files[0]);
  };

  return (
    <section
      aria-label="이미지 파일 선택"
      className="rounded-lg border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900"
    >
      <label
        onDragEnter={(event) => {
          event.preventDefault();
          setDragging(true);
        }}
        onDragLeave={() => setDragging(false)}
        onDragOver={(event) => event.preventDefault()}
        onDrop={handleDrop}
        className={`flex cursor-pointer flex-wrap items-center gap-3 rounded-md border-2 border-dashed px-4 py-4 transition focus-within:ring-4 focus-within:ring-blue-200 dark:focus-within:ring-blue-900 ${
          dragging
            ? 'border-blue-500 bg-blue-50 dark:border-blue-400 dark:bg-blue-950/40'
            : 'border-slate-300 bg-slate-50 hover:border-blue-400 dark:border-slate-700 dark:bg-slate-800/60 dark:hover:border-blue-400'
        }`}
      >
        <span
          aria-hidden="true"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-md bg-blue-100 text-xl font-bold text-blue-700 dark:bg-blue-950 dark:text-blue-300"
        >
          +
        </span>
        <span className="min-w-0 flex-1">
          <span className="block text-sm font-bold text-slate-900 dark:text-slate-100">
            이미지 선택 또는 끌어놓기
          </span>
          <span className="block truncate text-xs text-slate-500 dark:text-slate-400">
            {selection
              ? `선택된 원본: ${selection.file.name}`
              : '분할 인쇄와 이미지 압축 도구에서 선택한 원본 이미지를 이어서 사용할 수 있습니다.'}
          </span>
        </span>
        <input className="sr-only" type="file" accept="image/*" onChange={handleChange} />
      </label>
      {error && (
        <p role="alert" className="mt-2 text-sm text-red-700 dark:text-red-400">
          {error}
        </p>
      )}
      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">
        모든 이미지는 외부 서버로 전송되지 않고 현재 브라우저 내부에서만 안전하게 처리됩니다. 압축 결과는 분할 인쇄에 자동 적용되지 않습니다.
      </p>
    </section>
  );
}
