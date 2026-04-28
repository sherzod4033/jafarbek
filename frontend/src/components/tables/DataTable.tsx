import { useEffect, useMemo, useRef, useState, type ReactNode } from 'react';

export interface DataTableColumn<T> {
  header: string;
  render: (row: T) => ReactNode;
  align?: 'left' | 'center' | 'right';
}

export interface DataTableRowAction<T> {
  label: string;
  onAction: (row: T) => void;
  tone?: 'default' | 'danger';
}

interface DataTableProps<T> {
  rows: T[];
  columns: DataTableColumn<T>[];
  getRowKey: (row: T) => string | number;
  density?: 'compact' | 'comfortable';
  rowActions?: DataTableRowAction<T>[];
  bulkActions?: Array<{
    label: string;
    onAction: (rows: T[]) => void;
    tone?: 'default' | 'danger';
  }>;
}

export function DataTable<T>({
  rows,
  columns,
  getRowKey,
  density = 'comfortable',
  rowActions = [],
  bulkActions = []
}: DataTableProps<T>): JSX.Element {
  const [selectedKeys, setSelectedKeys] = useState<Set<string>>(new Set());
  const [openMenuRowKey, setOpenMenuRowKey] = useState<string | null>(null);
  const menuRef = useRef<HTMLDivElement | null>(null);

  const rowKeyMap = useMemo(() => {
    const map = new Map<string, T>();
    for (const row of rows) {
      map.set(String(getRowKey(row)), row);
    }
    return map;
  }, [getRowKey, rows]);

  const selectedRows = useMemo(() => {
    const result: T[] = [];
    for (const key of selectedKeys) {
      const row = rowKeyMap.get(key);
      if (row) {
        result.push(row);
      }
    }
    return result;
  }, [rowKeyMap, selectedKeys]);

  const selectedCount = selectedRows.length;
  const allRowKeys = useMemo(() => rows.map((row) => String(getRowKey(row))), [getRowKey, rows]);
  const allSelected = rows.length > 0 && allRowKeys.every((key) => selectedKeys.has(key));
  const rowPadding = density === 'compact' ? '8px 8px' : '12px 8px';

  useEffect(() => {
    if (!openMenuRowKey) {
      return;
    }

    const handleClickOutside = (event: MouseEvent): void => {
      if (!menuRef.current) {
        return;
      }
      if (event.target instanceof Node && !menuRef.current.contains(event.target)) {
        setOpenMenuRowKey(null);
      }
    };

    window.addEventListener('mousedown', handleClickOutside);
    return () => window.removeEventListener('mousedown', handleClickOutside);
  }, [openMenuRowKey]);

  useEffect(() => {
    if (!openMenuRowKey) {
      return;
    }
    if (!rows.some((row) => String(getRowKey(row)) === openMenuRowKey)) {
      setOpenMenuRowKey(null);
    }
  }, [getRowKey, openMenuRowKey, rows]);

  const toggleRow = (key: string): void => {
    setSelectedKeys((prev) => {
      const next = new Set(prev);
      if (next.has(key)) {
        next.delete(key);
      } else {
        next.add(key);
      }
      return next;
    });
  };

  const toggleSelectAll = (): void => {
    setSelectedKeys((prev) => {
      if (rows.length === 0) {
        return prev;
      }

      const next = new Set(prev);
      if (allSelected) {
        for (const key of allRowKeys) {
          next.delete(key);
        }
        return next;
      }

      for (const key of allRowKeys) {
        next.add(key);
      }
      return next;
    });
  };

  const clearSelection = (): void => {
    setSelectedKeys(new Set());
  };

  return (
    <div style={{ display: 'grid', gap: 10 }}>
      {selectedCount > 0 ? (
        <div
          style={{
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'space-between',
            border: '1px solid #dbe3ef',
            borderRadius: 10,
            padding: '8px 10px',
            background: '#f8fafc'
          }}
        >
          <strong style={{ fontSize: 13 }}>{selectedCount} выбрано</strong>
          <div style={{ display: 'flex', gap: 8 }}>
            {bulkActions.map((action) => (
              <button
                key={action.label}
                type="button"
                onClick={() => action.onAction(selectedRows)}
                style={{
                  border: '1px solid #cbd5e1',
                  background: action.tone === 'danger' ? '#fff1f2' : '#ffffff',
                  color: action.tone === 'danger' ? '#9f1239' : '#0f172a',
                  borderRadius: 8,
                  padding: '6px 10px',
                  cursor: 'pointer'
                }}
              >
                {action.label}
              </button>
            ))}
            <button
              type="button"
              onClick={clearSelection}
              style={{
                border: '1px solid #cbd5e1',
                background: '#ffffff',
                borderRadius: 8,
                padding: '6px 10px',
                cursor: 'pointer'
              }}
            >
              Очистить
            </button>
          </div>
        </div>
      ) : null}
      <div className="table-card">
        <div className="table-scroll-wrap">
          <table style={{ width: '100%', borderCollapse: 'separate', borderSpacing: 0 }}>
            <thead>
              <tr>
                <th
                  style={{ textAlign: 'left', padding: rowPadding, borderBottom: '1px solid #e5e7eb', width: 36, fontSize: 14 }}
                >
                  <input type="checkbox" checked={allSelected} onChange={toggleSelectAll} aria-label="Выбрать все строки" />
                </th>
                {columns.map((column) => (
                  <th
                    key={column.header}
                    style={{
                      textAlign: column.align ?? 'left',
                      padding: rowPadding,
                      borderBottom: '1px solid #e5e7eb',
                      fontSize: 12,
                      color: '#475569',
                      fontWeight: 700,
                      whiteSpace: 'nowrap'
                    }}
                  >
                    {column.header}
                  </th>
                ))}
                {rowActions.length > 0 ? (
                  <th
                    style={{
                      textAlign: 'right',
                      padding: rowPadding,
                      borderBottom: '1px solid #e5e7eb',
                      width: 56,
                      fontSize: 12,
                      color: '#475569',
                      fontWeight: 700
                    }}
                  >
                    Действия
                  </th>
                ) : null}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const rowKey = String(getRowKey(row));
                const isSelected = selectedKeys.has(rowKey);

                return (
                  <tr key={rowKey} style={{ background: isSelected ? '#f8fafc' : 'transparent' }}>
                    <td style={{ padding: rowPadding, borderBottom: '1px solid #f1f5f9' }}>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => toggleRow(rowKey)}
                        aria-label="Выбрать строку"
                      />
                    </td>
                    {columns.map((column) => (
                      <td
                        key={column.header}
                        style={{
                          padding: rowPadding,
                          borderBottom: '1px solid #f1f5f9',
                          textAlign: column.align ?? 'left',
                          fontVariantNumeric: column.align === 'right' ? 'tabular-nums' : undefined,
                          whiteSpace: column.align === 'right' ? 'nowrap' : undefined
                        }}
                      >
                        {column.render(row)}
                      </td>
                    ))}
                    {rowActions.length > 0 ? (
                      <td style={{ padding: rowPadding, borderBottom: '1px solid #f1f5f9', textAlign: 'right' }}>
                        <div ref={openMenuRowKey === rowKey ? menuRef : undefined} style={{ position: 'relative', display: 'inline-flex' }}>
                          <button
                            type="button"
                            aria-label={`Действия для строки ${rowKey}`}
                            onClick={() => setOpenMenuRowKey((prev) => (prev === rowKey ? null : rowKey))}
                            style={{
                              border: '1px solid #cbd5e1',
                              background: '#ffffff',
                              borderRadius: 8,
                              padding: '4px 8px',
                              cursor: 'pointer',
                              minWidth: 34,
                              lineHeight: 1
                            }}
                          >
                            ⋯
                          </button>
                          {openMenuRowKey === rowKey ? (
                            <div
                              style={{
                                position: 'absolute',
                                right: 0,
                                top: 'calc(100% + 6px)',
                                background: '#ffffff',
                                border: '1px solid #dbe3ef',
                                borderRadius: 10,
                                boxShadow: '0 12px 24px rgba(15, 23, 42, 0.12)',
                                minWidth: 170,
                                padding: 6,
                                display: 'grid',
                                gap: 4,
                                zIndex: 40
                              }}
                            >
                              {rowActions.map((action) => (
                                <button
                                  key={action.label}
                                  type="button"
                                  onClick={() => {
                                    action.onAction(row);
                                    setOpenMenuRowKey(null);
                                  }}
                                  style={{
                                    textAlign: 'left',
                                    border: '1px solid transparent',
                                    borderRadius: 8,
                                    background: 'transparent',
                                    color: action.tone === 'danger' ? '#9f1239' : '#0f172a',
                                    padding: '7px 8px',
                                    cursor: 'pointer'
                                  }}
                                >
                                  {action.label}
                                </button>
                              ))}
                            </div>
                          ) : null}
                        </div>
                      </td>
                    ) : null}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
