import { key, patterns, type Entry } from './engine.ts';

export function studentKey(input: string) {
  const normalized = key(input);
  // Keep arbitrary user-entered IDs intact, except for case and whitespace.
  return /^stu[-_ ]?\d{2,8}$/.test(normalized) ? normalized.replace(/[-_ ]/, '') : normalized;
}

export function rosterIds(text: string) {
  return [
    ...new Set(
      text
        .split(/[,;\n\t]+/u)
        .map(studentKey)
        .filter(Boolean),
    ),
  ];
}

type Student = {
  id: string;
  files: number[];
  found: number[];
  missing: number[];
  repeated: number[];
  unknown: number[];
};

export function checklist(files: Entry[], required: number[], roster: string[] = []) {
  const byId = new Map<string, Student>();
  const unassigned: number[] = [];
  const needsReview = new Set<number>();
  const repeatedFiles = new Set<number>();
  function get(id: string) {
    let student = byId.get(id);
    if (!student) {
      student = { id, files: [], found: [], missing: [], repeated: [], unknown: [] };
      byId.set(id, student);
    }
    return student;
  }
  roster.map(studentKey).filter(Boolean).forEach(get);
  files.forEach((file, i) => {
    const id = studentKey(file.student);
    if (id) get(id).files.push(i);
    else {
      unassigned.push(i);
      needsReview.add(i);
    }
  });
  for (const student of byId.values()) {
    const matches = new Map<number, number[]>();
    for (const index of student.files) {
      const type = files[index].category;
      if (!Number.isInteger(type) || type < 0 || type >= patterns.length) {
        student.unknown.push(index);
        needsReview.add(index);
        continue;
      }
      if (!matches.has(type)) matches.set(type, []);
      matches.get(type)!.push(index);
    }
    student.found = [...matches.keys()].sort((a, b) => a - b);
    student.missing = required.filter((type) => !matches.has(type));
    student.repeated = student.found.filter((type) => matches.get(type)!.length > 1);
    for (const type of student.repeated) {
      for (const i of matches.get(type)!) {
        needsReview.add(i);
        repeatedFiles.add(i);
      }
    }
  }
  const students = [...byId.values()].sort((a, b) => a.id.localeCompare(b.id, 'en', { numeric: true }));
  return { students, unassigned, needsReview, repeatedFiles };
}

export type Batch = ReturnType<typeof checklist>;
export const needsCheck = (s: Student) => s.unknown.length > 0 || s.repeated.length > 0;

// Quote every cell and protect spreadsheet imports, including arbitrary pasted student IDs.
function csvCell(value: string | number) {
  const s = String(value).replace(/[\r\n\t]/g, ' ');
  const safe = /^[\s\u200B-\u200F]*[=+@\-＝＋＠－]/u.test(s) ? "'" + s : s;
  return '"' + safe.replace(/"/g, '""') + '"';
}

export function checklistCsv(batch: Batch, required: number[], categories: string[], hi: boolean) {
  const labels = (ids: number[]) => ids.map((id) => categories[id]).join(' | ');
  const rows: (string | number)[][] = [
    hi
      ? ['पंक्ति', 'छात्र ID', 'फ़ाइलें', 'ज़रूरी', 'नाम से मिले', 'नहीं मिले', 'दोहराए प्रकार', 'अज्ञात प्रकार']
      : [
          'Row',
          'Student ID',
          'Files',
          'Required',
          'Found by name',
          'Missing',
          'Repeated types',
          'Unknown type count',
        ],
  ];
  for (const s of batch.students) {
    rows.push([
      hi ? 'छात्र' : 'Student',
      s.id.toUpperCase(),
      s.files.length,
      labels(required),
      labels(s.found),
      labels(s.missing),
      labels(s.repeated),
      s.unknown.length,
    ]);
  }
  if (batch.unassigned.length)
    rows.push([hi ? 'बिना ID' : 'Unassigned', '', batch.unassigned.length, '', '', '', '', '']);
  return '\uFEFF' + rows.map((r) => r.map(csvCell).join(',')).join('\r\n') + '\r\n';
}
