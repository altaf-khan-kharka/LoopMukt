import test from 'node:test';
import assert from 'node:assert/strict';
import { checklist, checklistCsv, needsCheck, rosterIds, studentKey } from '../src/checklist.ts';
import { classify } from '../src/engine.ts';

const docs = [
  'STU101_admission.pdf',
  'STU101_fee.pdf',
  'STU102_marksheet.jpg',
  'STU102_fee.png',
  'STU102_payment.pdf',
  'STU103_scholarship.pdf',
  'scan_final.jpg',
].map(classify);
test('Per-student coverage, repeats and missing IDs remain independent', () => {
  const result = checklist(docs, [0, 1]);
  assert.deepEqual(
    result.students.map((s) => [s.id, s.missing, s.repeated]),
    [
      ['stu101', [], []],
      ['stu102', [0], [1]],
      ['stu103', [0, 1], []],
    ],
  );
  assert.deepEqual(result.unassigned, [6]);
  assert.deepEqual([...result.needsReview].sort(), [3, 4, 6]);
  assert.equal(needsCheck(result.students[1]), true);
});
test('Roster includes a student with zero files and de-duplicates common STU ID formats', () => {
  const ids = rosterIds('STU-101, stu_101\nSTU 104\tSTU104;\nA-102');
  assert.deepEqual(ids, ['stu101', 'stu104', 'a-102']);
  assert.equal(studentKey('a_102'), 'a_102');
  const check = checklist(docs, [1, 2], ids);
  assert.deepEqual(check.students.find((s) => s.id === 'stu104').missing, [1, 2]);
  assert.equal(check.students.find((s) => s.id === 'stu101').files.length, 2);
  assert.equal(check.students.length, 5);
});
test('Unknown types stay attached to their ID and invite manual review', () => {
  const b = checklist(['STU102_other.pdf', 'STU102_loan_admission.jpg'].map(classify), [0, 5]);
  assert.deepEqual(b.students[0].missing, [0, 5]);
  assert.deepEqual(b.students[0].unknown, [0, 1]);
  assert.deepEqual([...b.needsReview], [0, 1]);
  assert.equal(b.unassigned.length, 0);
});
test('No repeated type across students, corrections and changed requirements take effect', () => {
  const changed = docs.map((x) => ({ ...x }));
  changed[4].student = 'STU104';
  const b = checklist(changed, [1]);
  assert.equal(b.repeatedFiles.size, 0);
  assert.deepEqual(
    b.students.filter((s) => s.missing.length).map((s) => s.id),
    ['stu103'],
  );
  assert.deepEqual(
    checklist(changed, [5]).students.map((s) => s.missing),
    [[5], [5], [5], [5]],
  );
  assert.equal(checklist(docs, [1]).repeatedFiles.size, 2);
});
test('Export quotes fields, neutralizes formula-like IDs and omits filenames', () => {
  const b = checklist(
    [...docs, { name: 'secret.pdf', student: '=cmd("demo")', category: 1 }],
    [0, 1],
    ['+44', '@entry', '-note'],
  );
  const csv = checklistCsv(b, [0, 1], ['Admission', 'Receipt', 'Scholarship', 'Grades'], false);
  assert.ok(csv.startsWith('\uFEFF'));
  assert.ok(csv.includes(`"'=CMD(""DEMO"")"`));
  for (const id of ['+44', '@ENTRY', '-NOTE']) assert.ok(csv.includes(`"'${id}"`));
  assert.ok(csv.includes('"Unassigned","","1"'));
  assert.ok(
    csv.includes('"STU102","3","Admission | Receipt","Receipt | Grades","Admission","Receipt","0"'),
  );
  assert.ok(!csv.includes('.pdf'));
  assert.ok(checklistCsv(b, [0, 1], ['एडमिशन', 'फ़ीस', 'छात्रवृत्ति', 'अंक'], true).includes('बिना ID'));
});
test('A class with no names on files never produces a phantom student', () => {
  const b = checklist([classify('fee.png')], [1]);
  assert.deepEqual(b.students, []);
  assert.deepEqual(b.unassigned, [0]);
  const files = Array.from({ length: 100 }, (_, i) => classify('STU' + (100 + i) + '_fee.png'));
  assert.equal(checklist(files, [1]).students.length, 100);
});
