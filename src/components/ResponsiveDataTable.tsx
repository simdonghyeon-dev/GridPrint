import { useId } from 'react';

export type DataTableSpec = {
  caption: string;
  headers: string[];
  rows: string[][];
};

export default function ResponsiveDataTable({ caption, headers, rows }: DataTableSpec) {
  const captionId = useId();

  return (
    <div
      tabIndex={0}
      role="region"
      aria-labelledby={captionId}
      className="table-wrapper rounded-lg border border-slate-200 bg-white focus:outline-none focus-visible:ring-2 focus-visible:ring-blue-500 dark:border-slate-700 dark:bg-slate-900"
    >
      <table className="responsive-data-table text-left text-sm">
        <caption
          id={captionId}
          className="border-b border-slate-200 bg-slate-50 px-4 py-2.5 text-left text-xs font-bold text-slate-700 dark:border-slate-700 dark:bg-slate-800/80 dark:text-slate-200"
        >
          {caption}
        </caption>
        <thead className="bg-slate-100 text-xs font-bold text-slate-800 dark:bg-slate-800 dark:text-slate-200">
          <tr>
            {headers.map((header) => (
              <th
                key={header}
                scope="col"
                className="border-b border-slate-200 px-4 py-3 whitespace-nowrap dark:border-slate-700"
              >
                {header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-slate-200 text-slate-700 dark:divide-slate-800 dark:text-slate-300">
          {rows.map((row, rowIndex) => (
            <tr key={`${row[0]}-${rowIndex}`} className="hover:bg-slate-50/70 dark:hover:bg-slate-800/40">
              {row.map((cell, cellIndex) =>
                cellIndex === 0 ? (
                  <th
                    key={`${cellIndex}-${cell}`}
                    scope="row"
                    className="px-4 py-3 font-bold text-slate-900 dark:text-slate-100 sm:whitespace-nowrap"
                  >
                    {cell}
                  </th>
                ) : (
                  <td
                    key={`${cellIndex}-${cell}`}
                    data-col-label={headers[cellIndex] ?? ''}
                    className="px-4 py-2.5 leading-6"
                  >
                    {cell}
                  </td>
                ),
              )}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
