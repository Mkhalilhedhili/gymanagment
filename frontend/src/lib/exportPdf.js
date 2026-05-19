import jsPDF from 'jspdf';

export function exportRowsToPdf(title, rows, columns, fileName = 'gympro-export.pdf') {
  const doc = new jsPDF();
  const margin = 14;
  let y = 18;

  doc.setFontSize(16);
  doc.text(title, margin, y);
  y += 10;
  doc.setFontSize(9);
  doc.text(`Generated ${new Date().toLocaleString()}`, margin, y);
  y += 10;

  const widths = columns.map((column) => column.width || 38);
  doc.setFont(undefined, 'bold');
  columns.forEach((column, index) => {
    doc.text(column.label, margin + widths.slice(0, index).reduce((a, b) => a + b, 0), y);
  });
  doc.setFont(undefined, 'normal');
  y += 7;

  rows.forEach((row) => {
    if (y > 280) {
      doc.addPage();
      y = 18;
    }
    columns.forEach((column, index) => {
      const x = margin + widths.slice(0, index).reduce((a, b) => a + b, 0);
      const value = String(column.value ? column.value(row) : row[column.key] ?? '-');
      doc.text(value.slice(0, 28), x, y);
    });
    y += 7;
  });

  doc.save(fileName);
}
