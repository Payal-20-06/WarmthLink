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
      <div className="bg-white border border-[#dce4ec] rounded-sm py-12 px-6 text-center">
        <p className="text-sm font-semibold text-[#1b2638]">{emptyTitle}</p>
        <p className="mt-1 text-xs text-[#5e7184] max-w-md mx-auto">
          {emptyDescription}
        </p>
        {emptyAction && <div className="mt-4">{emptyAction}</div>}
      </div>
    );
  }

  return (
    <div className="bg-white border border-[#dce4ec] rounded-sm overflow-x-auto">
      <table className="w-full text-left border-collapse min-w-[640px]">
        <thead>
          <tr className="border-b border-[#dce4ec] bg-[#f8fafc]">
            {columns.map((col) => (
              <th
                key={col.key}
                className={`px-4 py-3 text-[11px] font-semibold text-[#5e7184] tracking-wide whitespace-nowrap ${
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
        <tbody className="divide-y divide-[#ebf0f5]">
          {data.map((row) => (
            <tr
              key={row.id}
              className="hover:bg-[#f4f7fa]/70 transition-colors"
            >
              {columns.map((col) => (
                <td
                  key={col.key}
                  className={`px-4 py-3.5 text-sm text-[#1b2638] align-middle ${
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
