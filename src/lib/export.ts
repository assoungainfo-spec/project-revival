import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';
import * as XLSX from 'xlsx';

type Column<T> = {
  header: string;
  accessor: (row: T) => string | number;
  width?: number;
};

export function exportPDF<T>(
  filename: string,
  title: string,
  subtitle: string,
  columns: Column<T>[],
  rows: T[],
) {
  const doc = new jsPDF({ orientation: 'landscape', unit: 'mm', format: 'a4' });
  const pageWidth = doc.internal.pageSize.getWidth();

  doc.setFillColor(13, 35, 66);
  doc.rect(0, 0, pageWidth, 22, 'F');
  doc.setTextColor(255, 255, 255);
  doc.setFontSize(16);
  doc.setFont('helvetica', 'bold');
  doc.text(title, 14, 14);
  doc.setFontSize(10);
  doc.setFont('helvetica', 'normal');
  doc.text(subtitle, 14, 19);

  doc.setTextColor(100, 100, 100);
  doc.setFontSize(8);
  doc.text(
    `Généré le ${new Date().toLocaleDateString('fr-FR', { day: '2-digit', month: 'long', year: 'numeric' })} à ${new Date().toLocaleTimeString('fr-FR', { hour: '2-digit', minute: '2-digit' })}`,
    pageWidth - 14,
    14,
    { align: 'right' },
  );

  autoTable(doc, {
    startY: 28,
    head: [columns.map((c) => c.header)],
    body: rows.map((row) => columns.map((c) => String(c.accessor(row)))),
    theme: 'grid',
    headStyles: { fillColor: [13, 35, 66], textColor: 255, fontSize: 9, fontStyle: 'bold' },
    bodyStyles: { fontSize: 8, textColor: [50, 50, 50] },
    alternateRowStyles: { fillColor: [245, 247, 250] },
    margin: { left: 10, right: 10 },
  });

  const finalY = (doc as unknown as { lastAutoTable: { finalY: number } }).lastAutoTable.finalY;
  doc.setFontSize(7);
  doc.setTextColor(150, 150, 150);
  doc.text(
    `${rows.length} enregistrement(s) · École管理系统 — Document généré automatiquement`,
    14,
    finalY + 8,
  );

  doc.save(`${filename}.pdf`);
}

export function exportExcel<T>(
  filename: string,
  sheetName: string,
  columns: Column<T>[],
  rows: T[],
) {
  const data = rows.map((row) => {
    const obj: Record<string, string | number> = {};
    columns.forEach((c) => { obj[c.header] = c.accessor(row); });
    return obj;
  });

  const ws = XLSX.utils.json_to_sheet(data);
  ws['!cols'] = columns.map((c) => ({ wch: Math.max(c.header.length + 2, (c.width ?? 14)) }));

  const wb = XLSX.utils.book_new();
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  XLSX.writeFile(wb, `${filename}.xlsx`);
}

export function exportCSV<T>(
  filename: string,
  columns: Column<T>[],
  rows: T[],
) {
  const header = columns.map((c) => `"${c.header}"`).join(',');
  const body = rows.map((row) =>
    columns.map((c) => `"${String(c.accessor(row)).replace(/"/g, '""')}"`).join(','),
  );
  const csv = [header, ...body].join('\n');
  const blob = new Blob(['\ufeff' + csv], { type: 'text/csv;charset=utf-8;' });
  const link = document.createElement('a');
  link.href = URL.createObjectURL(blob);
  link.download = `${filename}.csv`;
  link.click();
  URL.revokeObjectURL(link.href);
}
