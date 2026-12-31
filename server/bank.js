// Problem sets loaded from a spreadsheet saved as CSV. Reads and checks the
// file, and turns stored problems into sources that sit alongside the templates.
import { TOPICS } from '../shared/topics.js';
import { parseAnswer } from './problems.js';

const COLUMNS = ['id', 'topic', 'type', 'rating', 'problem', 'answer', 'solution'];
const OPTIONAL = ['type'];

/** Splits CSV text into { line, cells }, allowing quoted cells with commas, quotes and line breaks. */
export function parseCsv(text) {
  const rows = [];
  let cells = [], cell = '', quoted = false, line = 1, start = 1;
  const endRow = () => {
    cells.push(cell.trim());
    if (cells.some(Boolean)) rows.push({ line: start, cells });
    cells = [];
    cell = '';
  };
  const s = text.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n');
  for (let i = 0; i < s.length; i++) {
    const c = s[i];
    if (c === '\n') line++;
    if (quoted) {
      if (c !== '"') cell += c;
      else if (s[i + 1] === '"') { cell += '"'; i++; } else quoted = false;
    } else if (c === '"' && !cell.trim()) { quoted = true; cell = ''; }
    else if (c === ',') { cells.push(cell.trim()); cell = ''; }
    else if (c === '\n') { endRow(); start = line; }
    else cell += c;
  }
  if (quoted) throw new Error(`The row starting on line ${start} has a quote that is never closed.`);
  endRow();
  return rows;
}

/** Returns { problems, errors }. Nothing should be saved unless errors is empty. */
export function readSheet(text) {
  let rows;
  try { rows = parseCsv(text); } catch (err) { return { problems: [], errors: [err.message] }; }
  const header = (rows.shift()?.cells ?? []).map((c) => c.toLowerCase());
  const missing = COLUMNS.filter((c) => !header.includes(c) && !OPTIONAL.includes(c));
  if (missing.length) return { problems: [], errors: [`The first row must name the columns. Missing: ${missing.join(', ')}.`] };

  const problems = [], errors = [], ids = new Map(), texts = new Map(), types = new Map();
  for (const { line, cells } of rows) {
    const row = Object.fromEntries(header.map((name, i) => [name, cells[i] ?? '']));
    const bad = (message) => errors.push(`Line ${line}${row.id ? ` (${row.id})` : ''}: ${message}`);
    const before = errors.length;
    if (cells.length > header.length) bad('has more cells than the first row. Put quotes around text that contains commas.');
    for (const c of ['id', 'problem', 'solution']) if (!row[c]) bad(`the ${c} is empty.`);
    if (cells.some((c) => c.includes('\uFFFD'))) bad('has damaged symbols. Save the file as "CSV UTF-8".');
    const topic = TOPICS.find((t) => t.toLowerCase() === row.topic.toLowerCase());
    if (!topic) bad(`"${row.topic}" is not a topic. Use one of: ${TOPICS.join(', ')}.`);
    const rating = Number(row.rating);
    if (!Number.isInteger(rating) || rating < 100 || rating > 3000) bad(`the rating "${row.rating}" must be a whole number from 100 to 3000.`);
    if (!parseAnswer(row.answer)) bad(`the answer "${row.answer}" must be a number like 12, 0.5, 3/4 or 2√5. If a fraction turned into a date, format the answer column as plain text.`);
    if (ids.has(row.id)) bad(`the id is already used on line ${ids.get(row.id)}.`);
    if (row.problem && texts.has(row.problem)) bad(`is the same problem as line ${texts.get(row.problem)}.`);
    const type = row.type || row.id;
    if (topic && types.has(type) && types.get(type) !== topic) bad(`the type "${type}" is used in two topics.`);
    ids.set(row.id, line);
    texts.set(row.problem, line);
    if (topic) types.set(type, topic);
    if (errors.length === before) problems.push({ code: row.id, topic, type, rating, text: row.problem, answer: row.answer, solution: row.solution });
  }
  if (!rows.length) errors.push('The file has no problems in it.');
  return { problems, errors };
}

/**
 * Groups stored problems by type. Each type acts like one template whose
 * variations are its problems, so a big set of similar problems does not crowd
 * out everything else and two of a kind never meet in one match.
 */
export function toSources(rows) {
  const groups = new Map();
  for (const row of rows) {
    const id = `set:${row.set_name}:${row.type}`;
    if (!groups.has(id)) groups.set(id, []);
    groups.get(id).push(row);
  }
  return [...groups].map(([id, list]) => ({
    id,
    kind: list[0].type, // a type named after a template never meets that template in a match
    topic: list[0].topic,
    rating: Math.round(list.reduce((sum, p) => sum + p.rating, 0) / list.length),
    make() {
      const p = list[Math.floor(Math.random() * list.length)];
      return { problemId: p.id, rating: p.rating, text: p.text, answer: parseAnswer(p.answer), solution: p.solution };
    },
  }));
}
