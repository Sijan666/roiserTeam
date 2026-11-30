/**
 * Utilities for CSV Export & CSV Parsing
 */

export const exportToCSV = (data, filename = "export.csv") => {
  if (!data || !data.length) {
    alert("No data available to export.");
    return;
  }

  const headers = Object.keys(data[0]);
  const csvRows = [];

  // 1. Header row
  csvRows.push(headers.map((header) => `"${header}"`).join(","));

  // 2. Data rows
  data.forEach((row) => {
    const values = headers.map((header) => {
      const val = row[header];
      if (val === null || val === undefined) return '""';
      const escaped = String(val).replace(/"/g, '""');
      return `"${escaped}"`;
    });
    csvRows.push(values.join(","));
  });

  const csvString = "\uFEFF" + csvRows.join("\r\n"); // UTF-8 BOM for Excel Bengali/Special character support
  const blob = new Blob([csvString], { type: "text/csv;charset=utf-8;" });
  const url = URL.createObjectURL(blob);

  const link = document.createElement("a");
  link.setAttribute("href", url);
  link.setAttribute("download", filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
};

export const parseCSVText = (text) => {
  const lines = text.split(/\r\n|\n/).filter((l) => l.trim().length > 0);
  if (lines.length < 2) return [];

  const parseRow = (line) => {
    const row = [];
    let insideQuotes = false;
    let entry = "";

    for (let i = 0; i < line.length; i++) {
      const char = line[i];
      if (char === '"' && (i === 0 || line[i - 1] !== "\\")) {
        insideQuotes = !insideQuotes;
      } else if (char === "," && !insideQuotes) {
        row.push(entry.trim().replace(/^"|"$/g, "").replace(/""/g, '"'));
        entry = "";
      } else {
        entry += char;
      }
    }
    row.push(entry.trim().replace(/^"|"$/g, "").replace(/""/g, '"'));
    return row;
  };

  const headers = parseRow(lines[0]).map((h) => h.toLowerCase().trim());
  const results = [];

  for (let i = 1; i < lines.length; i++) {
    const values = parseRow(lines[i]);
    if (values.length === headers.length) {
      const obj = {};
      headers.forEach((h, idx) => {
        obj[h] = values[idx];
      });
      results.push(obj);
    }
  }

  return results;
};
