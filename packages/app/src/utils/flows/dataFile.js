// A flow can run once per row of a data file; the columns of a row become variables ({{name}}) of that run.

const asText = (value) => (value !== null && typeof value === 'object' ? JSON.stringify(value) : String(value ?? ''));

// RFC 4180: fields split by commas, a quoted field may hold commas, line breaks and "" for a quote.
const parseCsvLines = (text) => {
  const lines = [];
  let line = [];
  let field = '';
  let quoted = false;
  for (let position = 0; position < text.length; position++) {
    const char = text[position];
    if (quoted) {
      if (char === '"' && text[position + 1] === '"') {
        field += '"';
        position += 1;
      } else if (char === '"') {
        quoted = false;
      } else {
        field += char;
      }
    } else if (char === '"' && field === '') {
      quoted = true;
    } else if (char === ',') {
      line.push(field);
      field = '';
    } else if (char === '\n' || char === '\r') {
      if (char === '\r' && text[position + 1] === '\n') position += 1;
      line.push(field);
      lines.push(line);
      line = [];
      field = '';
    } else {
      field += char;
    }
  }
  if (quoted) throw new Error('A quoted field is never closed');
  line.push(field);
  lines.push(line);
  return lines.filter((cells) => cells.some((cell) => cell.trim() !== ''));
};

const parseCsv = (text) => {
  const [header, ...rows] = parseCsvLines(text.replace(/^﻿/, ''));
  if (!header) return [];
  const columns = header.map((name) => name.trim());
  if (columns.some((name) => !name)) throw new Error('Every column of the first line needs a name');
  return rows.map((cells) => Object.fromEntries(columns.map((name, index) => [name, cells[index] ?? ''])));
};

const parseJson = (text) => {
  const parsed = JSON.parse(text);
  if (!Array.isArray(parsed) || parsed.some((row) => row === null || typeof row !== 'object' || Array.isArray(row))) {
    throw new Error('The file must hold a list of objects, one per run');
  }
  return parsed.map((row) => Object.fromEntries(Object.entries(row).map(([name, value]) => [name, asText(value)])));
};

/** The rows of a data file, each a map of column to text: a JSON list of objects, or a CSV whose first line names the columns. Throws a message the user can read. */
export const parseDataFile = (text, fileName) => {
  const rows = /\.json$/i.test(fileName) ? parseJson(text) : parseCsv(text);
  if (!rows.length) throw new Error('The file has no rows');
  return rows;
};
