export function downloadCSV(filename, rows, columns) {
  if (!rows || rows.length === 0) return;

  const headers = columns.map((col) => `"${String(col.label).replace(/"/g, '""')}"`).join(",");

  const body = rows.map((row) =>
    columns
      .map((col) => {
        const raw = typeof col.accessor === "function" ? col.accessor(row) : row[col.accessor];
        const safe = raw === null || raw === undefined ? "" : String(raw);
        return `"${safe.replace(/"/g, '""')}"`;
      })
      .join(",")
  );

  const csvContent = [headers, ...body].join("\n");
  const blob = new Blob([csvContent], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.href = url;
  link.setAttribute("download", `${filename}.csv`);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}
