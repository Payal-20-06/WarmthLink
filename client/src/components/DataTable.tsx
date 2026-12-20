import React from 'react';

export interface TableColumn<T> {
  key: string;
  header: string;
  align?: 'left' | 'right' | 'center';
  render: (row: T) => React.ReactNode;
}

interface DataTableProps<T extends { id: string }> {
  columns: TableColumn<T>[];
  data: T[];
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: React.ReactNode;
}

export function DataTable<T extends { id: string }>({
  columns,
  data,
  emptyTitle = 'No matching records',
  emptyDescription = 'Try adjusting your search query or filters.',
  emptyAction,
}: DataTableProps<T>) {
  if (data.length === 0) {
    return (
      <div className="bg-white border border-[#dce6f2] rounded-lg py-14 px-6 text-center shadow-[0_1px_2px_rgba(11,22,40,0.03)]">
        <p className="font-display text-sm font-bold text-[#0b1628]">{emptyTitle}</p>
        <p className="mt-1.5 text-xs text-[#52657a] max-w-md mx-auto leading-relaxed">
          {emptyDescription}
        </p>
        {emptyAction && <div className="mt-5">{emptyAction}</div>}
      </div>
    );
  }

  return (
    <div className="bg-white border border-[#dce6f2] rounded-lg overflow-x-auto shadow-[0_1px_2px_rgba(11,22,40,0.03)]">
      <table className="w-full text-left border-collapse min-w-[640px]">
        <thead>
          <tr className="border-b border-[#dce6f2] bg-[#f8fafc]">
            {columns.map((col) => (
              <th
                key={col.key}
                className={`px-5 py-3.5 text-[11px] font-semibold uppercase tracking-wider text-[#52657a] whitespace-nowrap ${
                  col.align === 'right'
                    ? 'text-right'
                    : col.align === 'center'
                    ? 'text-center'
                    : 'text-left'
                }`}
              >
                {col.header}
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-[#e7eef6]">
          {data.map((row) => (
            <tr
              key={row.id}
              className="hover:bg-[#f4f7fb]/80 transition-colors"
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={`px-5 py-3.5 text-sm text-[#0b1628] align-middle ${
                    col.align === 'right'
                      ? 'text-right tabular-nums'
                      : col.align === 'center'
                      ? 'text-center'
                      : 'text-left'
                  }`}
                >
                  {col.render(row)}
                </td>
              ))}
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
