import { type ReactNode } from 'react';
import { Card } from './Card';
import { EmptyState } from './EmptyState';
import { ErrorState } from './EmptyState';
import { LoadingSpinner } from './LoadingSpinner';

interface DataTableProps<T> {
  columns: Array<{
    key: string;
    header: string;
    render: (item: T) => ReactNode;
    className?: string;
    headerClassName?: string;
  }>;
  items: T[];
  loading?: boolean;
  error?: string;
  emptyTitle?: string;
  emptyDescription?: string;
  emptyAction?: ReactNode;
  onRetry?: () => void;
  rowKey: (item: T) => string | number;
  onRowClick?: (item: T) => void;
  footer?: ReactNode;
}

export function DataTable<T>({
  columns,
  items,
  loading,
  error,
  emptyTitle = 'No records found',
  emptyDescription,
  emptyAction,
  onRetry,
  rowKey,
  onRowClick,
  footer,
}: DataTableProps<T>) {
  return (
    <div className="table-scroll">
      {loading ? (
        <LoadingSpinner label="Loading data..." />
      ) : error ? (
        <ErrorState description={error} onRetry={onRetry} />
      ) : items.length === 0 ? (
        <EmptyState title={emptyTitle} description={emptyDescription} action={emptyAction} />
      ) : (
        <>
          <table className="w-full min-w-[720px] text-left text-sm">
            <thead>
              <tr className="border-b border-slate-200/80 bg-slate-50/80">
                {columns.map((column) => (
                  <th
                    key={column.key}
                    className={`px-4 py-3 text-xs font-bold uppercase tracking-wider text-slate-500 ${column.headerClassName ?? ''}`}
                  >
                    {column.header}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100/90">
              {items.map((item) => (
                <tr
                  key={rowKey(item)}
                  onClick={onRowClick ? () => onRowClick(item) : undefined}
                  className={`transition-colors hover:bg-slate-50/90 ${
                    onRowClick ? 'cursor-pointer' : ''
                  }`}
                >
                  {columns.map((column) => (
                    <td key={column.key} className={`px-4 py-3 align-middle ${column.className ?? ''}`}>
                      {column.render(item)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
          {footer}
        </>
      )}
    </div>
  );
}

export { Card, EmptyState, ErrorState, LoadingSpinner };