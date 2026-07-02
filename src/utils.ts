import { AttendanceRecord, Student, Teacher } from './types';

// Export dataset to Excel compatible CSV
export function exportToCSV(data: any[], filename: string, headers: string[]) {
  let csvContent = "data:text/csv;charset=utf-8,";
  
  // Add headers
  csvContent += headers.join(",") + "\n";
  
  // Add rows
  data.forEach((row) => {
    const rowContent = headers.map(header => {
      const val = row[header] ?? '';
      // Escape commas and quotes
      const stringified = String(val).replace(/"/g, '""');
      return `"${stringified}"`;
    }).join(",");
    csvContent += rowContent + "\n";
  });
  
  const encodedUri = encodeURI(csvContent);
  const link = document.createElement("a");
  link.setAttribute("href", encodedUri);
  link.setAttribute("download", `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
}

// Beautiful print representation
export function triggerPrintReport(title: string, data: any[], headers: string[]) {
  const printWindow = window.open('', '_blank');
  if (!printWindow) return;
  
  const rowsHtml = data.map(item => `
    <tr>
      ${headers.map(h => `<td>${item[h] ?? '-'}</td>`).join('')}
    </tr>
  `).join('');
  
  const headersHtml = headers.map(h => `<th>${h.toUpperCase()}</th>`).join('');

  printWindow.document.write(`
    <html>
      <head>
        <title>${title}</title>
        <style>
          body { font-family: 'Inter', sans-serif; color: #1e293b; padding: 40px; }
          .header { display: flex; justify-content: space-between; align-items: center; border-bottom: 2px solid #e2e8f0; padding-bottom: 20px; margin-bottom: 30px; }
          .logo { font-weight: bold; font-size: 24px; color: #2563eb; }
          .title { font-size: 20px; font-weight: 600; margin: 0; }
          .meta { font-size: 12px; color: #64748b; }
          table { width: 100%; border-collapse: collapse; margin-top: 20px; }
          th { background: #f8fafc; text-align: left; padding: 12px; border-bottom: 2px solid #cbd5e1; font-size: 11px; tracking: 0.05em; color: #475569; }
          td { padding: 12px; border-bottom: 1px solid #e2e8f0; font-size: 13px; }
          tr:nth-child(even) { background: #f8fafc; }
          .footer { margin-top: 50px; text-align: center; font-size: 11px; color: #94a3b8; border-top: 1px solid #e2e8f0; padding-top: 20px; }
        </style>
      </head>
      <body>
        <div class="header">
          <div>
            <div class="logo">Smart Attendance</div>
            <div class="meta">Exported on ${new Date().toLocaleDateString()}</div>
          </div>
          <div class="title">${title}</div>
        </div>
        <table>
          <thead>
            <tr>${headersHtml}</tr>
          </thead>
          <tbody>
            ${rowsHtml}
          </tbody>
        </table>
        <div class="footer">
          Generated automatically by Smart Attendance Management System. Confidential Document.
        </div>
        <script>
          window.onload = function() {
            window.print();
            window.onafterprint = function() { window.close(); }
          }
        </script>
      </body>
    </html>
  `);
  printWindow.document.close();
}
