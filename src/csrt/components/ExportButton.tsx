import { useRef, useState, useEffect } from 'react';
import { ChevronDown, FileSpreadsheet, FileText, Download, Table } from 'lucide-react';

type Column<T> = {
  header: string;
  accessor: (row: T) => string | number;
  width?: number;
};

type ExportButtonProps<T> = {
  filename: string;
  title: string;
  subtitle: string;
  sheetName: string;
  columns: Column<T>[];
  rows: T[];
  label?: string;
};

export function ExportButton<T>({
  filename,
  title,
  subtitle,
  sheetName,
  columns,
  rows,
  label = 'Exporter',
}: ExportButtonProps<T>) {
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handler = (e: MouseEvent) => {
      if (ref.current && e.target instanceof Node && !ref.current.contains(e.target)) setOpen(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const handlePDF = () => {
    setOpen(false);
    void import('@/lib/export').then(({ exportPDF }) => exportPDF(filename, title, subtitle, columns, rows));
  };

  const handleExcel = () => {
    setOpen(false);
    void import('@/lib/export').then(({ exportExcel }) => exportExcel(filename, sheetName, columns, rows));
  };

  const handleCSV = () => {
    setOpen(false);
    void import('@/lib/export').then(({ exportCSV }) => exportCSV(filename, columns, rows));
  };

  return (
    <div className="export-wrap" ref={ref}>
      <button className="text-button export-trigger" onClick={() => setOpen(!open)}>
        <Download size={14} /> {label} <ChevronDown size={12} />
      </button>
      {open && (
        <div className="export-menu">
          <button className="export-item" onClick={handlePDF}>
            <FileText size={15} /> PDF
          </button>
          <button className="export-item" onClick={handleExcel}>
            <FileSpreadsheet size={15} /> Excel (.xlsx)
          </button>
          <button className="export-item" onClick={handleCSV}>
            <Table size={15} /> CSV
          </button>
        </div>
      )}
    </div>
  );
}
