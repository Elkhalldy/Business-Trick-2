export function downloadCsv(filename: string, headers: string[], rows: (string | number)[][]) {
  const escapeCell = (val: string | number) => {
    const str = String(val ?? "");
    if (str.includes(",") || str.includes('"') || str.includes("\n")) {
      return `"${str.replace(/"/g, '""')}"`;
    }
    return str;
  };

  // UTF-8 BOM ensures Arabic displays cleanly when opened in Microsoft Excel
  const bom = "\uFEFF";
  const csvContent =
    bom +
    [headers.map(escapeCell).join(","), ...rows.map((r) => r.map(escapeCell).join(","))].join("\n");

  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename.endsWith(".csv") ? filename : `${filename}.csv`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

export function downloadExecutiveHtmlReport(filename: string, title: string, subtitle: string, sectionsHtml: string) {
  const html = `<!doctype html>
<html lang="ar" dir="rtl">
<head>
  <meta charset="UTF-8" />
  <title>${title} — Business Trick</title>
  <link href="https://fonts.googleapis.com/css2?family=Cairo:wght@600;700;800&family=IBM+Plex+Sans+Arabic:wght@400;500;600&display=swap" rel="stylesheet" />
  <style>
    body { font-family: 'IBM Plex Sans Arabic', 'Cairo', sans-serif; background: #070D1B; color: #F1F5F9; margin: 0; padding: 36px; line-height: 1.7; }
    .container { max-width: 980px; margin: 0 auto; }
    .header { border-bottom: 1px solid rgba(212,175,55,0.35); padding-bottom: 20px; margin-bottom: 28px; display: flex; justify-content: space-between; align-items: flex-end; gap: 16px; }
    h1 { font-family: 'Cairo', sans-serif; color: #E5C158; margin: 0 0 6px; font-size: 28px; }
    h2 { font-family: 'Cairo', sans-serif; color: #E5C158; font-size: 19px; margin: 28px 0 12px; border-bottom: 1px solid rgba(255,255,255,0.1); padding-bottom: 6px; }
    .brand { font-family: 'Cairo', sans-serif; color: #CBD5E1; font-size: 13px; text-align: left; }
    .subtitle { color: #94A3B8; margin: 0; font-size: 15px; }
    .card { background: #0E172A; border: 1px solid rgba(255,255,255,0.1); border-radius: 12px; padding: 18px 20px; margin-bottom: 16px; }
    table { width: 100%; border-collapse: collapse; margin-top: 10px; font-size: 14px; }
    th, td { border: 1px solid rgba(255,255,255,0.12); padding: 10px 12px; text-align: right; }
    th { background: #131F38; color: #E5C158; font-family: 'Cairo', sans-serif; }
    ul { margin: 8px 0; padding-right: 20px; }
    li { margin-bottom: 6px; }
    .footer { margin-top: 40px; padding-top: 16px; border-top: 1px solid rgba(255,255,255,0.1); font-size: 12px; color: #94A3B8; display: flex; justify-content: space-between; }
    @media print {
      body { background: #fff; color: #0f172a; padding: 16px; }
      .card { background: #f8fafc; border-color: #cbd5e1; }
      h1, h2, th { color: #0f172a; }
      th { background: #e2e8f0; }
      td, th { border-color: #cbd5e1; }
    }
  </style>
</head>
<body>
  <div class="container">
    <div class="header">
      <div>
        <h1>${title}</h1>
        <p class="subtitle">${subtitle}</p>
      </div>
      <div class="brand">
        <strong>Business Trick</strong><br/>
        Management Business Solution<br/>
        تاريخ التقرير: ${new Date().toLocaleDateString("ar-EG")}
      </div>
    </div>
    ${sectionsHtml}
    <div class="footer">
      <span>تم إنشاء هذا التقرير التنفيذي عبر منصة Business Trick بمنهجية أحمد الخالدي</span>
      <span>للطباعة كـ PDF اضغط Ctrl + P داخل المتصفح</span>
    </div>
  </div>
</body>
</html>`;

  const blob = new Blob([html], { type: "text/html;charset=utf-8;" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename.endsWith(".html") ? filename : `${filename}.html`;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
