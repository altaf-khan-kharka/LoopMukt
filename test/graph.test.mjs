import test from 'node:test';
import assert from 'node:assert/strict';
import { analyze, classify, same, singleChanges } from '../src/engine.ts';
import { cases, sample } from '../src/cases.ts';
const rules = sample(0, (en) => en);
for (const [lang, name, room, receipt, number] of [
  [0, 'Hostel Allotment', 'Room allotment', 'Hostel fee receipt', 'Room number'],
  [1, 'हॉस्टल आवंटन', 'कमरे का आवंटन', 'हॉस्टल फ़ीस की रसीद', 'कमरा नंबर'],
]) {
  test(`${name} resolves when payment can use an application ID`, () => {
    const index = cases.findIndex((c) => c.name[lang] === name);
    const group = sample(index, (...pair) => pair[lang]);
    assert.deepEqual(group, [[room, receipt], [receipt, number], [number, room]]);
    assert.deepEqual(analyze(group).loop, [0, 1, 2]);
    assert.ok(singleChanges(group).includes(1));
    assert.deepEqual(analyze(group, [1]), { loop: [], order: [receipt, room, number] });
  });
}

test('loan, scholarship and internship examples in both languages', () => {
  for (const lang of [(en) => en, (_, hi) => hi]) {
    for (const [index, n] of [3, 3, 2].entries()) {
      const group = sample(index, lang);
      assert.equal(analyze(group).loop.length, n);
      assert.deepEqual(analyze(group, [0]).loop, []);
    }
  }
});
test('one waived requirement makes a valid order without editing source rules', () => {
  assert.deepEqual(analyze(rules, [0]).order, ['Admission letter', 'Education loan', 'Fee payment']);
  assert.deepEqual(analyze(rules).loop, [0, 1, 2]);
});
test('multiple disconnected loops are identified sequentially', () => {
  const rs = [
    ['a', 'b'],
    ['b', 'a'],
    ['c', 'd'],
    ['d', 'c'],
  ];
  assert.deepEqual(analyze(rs).loop, [0, 1]);
  assert.deepEqual(analyze(rs, [0]).loop, [2, 3]);
  assert.deepEqual(analyze(rs, [0, 3]).loop, []);
});
test('parallel prerequisites and a shared leaf are not a cycle', () => {
  const rs = [
    ['a', 'b'],
    ['a', 'c'],
    ['c', 'd'],
    ['b', 'd'],
  ];
  const r = analyze(rs);
  assert.deepEqual(r.loop, []);
  for (const [a, b] of rs) assert.ok(r.order.indexOf(b) < r.order.indexOf(a));
});
test('exclude edges leading to the loop even with a repeated label', () => {
  assert.deepEqual(
    analyze([
      ['form', 'B'],
      ['b', 'C'],
      [' c ', ' B'],
    ]).loop,
    [1, 2],
  );
  assert.deepEqual(analyze([['Fee', ' fee ']]).loop, [0]);
  assert.ok(same(['  admission   letter', 'fee'], ['Admission letter', 'Fee']));
});
test('normalizes student ID and identifies a fee receipt', () => {
  assert.deepEqual(classify('stu-003_Fee_Receipt.pdf'), {
    name: 'stu-003_Fee_Receipt.pdf',
    category: 1,
    student: 'STU003',
  });
});
test('missing and ambiguous entries are left for review', () => {
  assert.equal(classify('STU102_stu103_loan.pdf').student, '');
  assert.equal(classify('STU102_admission_loan.pdf').category, -1);
  assert.equal(classify('unknown.pdf').category, -1);
  assert.equal(classify('unnamed.png').student, '');
});

test('one common rule breaks both overlapping loops', () => {
  const group = [
    ['A', 'B'],
    ['B', 'C'],
    ['C', 'A'],
    ['C', 'B'],
  ];
  assert.deepEqual(singleChanges(group), [1]);
});
test('no single change can break two independent cycles', () => {
  const group = [
    ['a', 'b'],
    ['b', 'a'],
    ['c', 'd'],
    ['d', 'c'],
  ];
  assert.deepEqual(singleChanges(group), []);
  assert.deepEqual(singleChanges(group, [0]), [2, 3]);
});
test('ranked choices agree with exhaustive removal on every three-node directed graph', () => {
  const ids = ['A', 'B', 'C'];
  const all = ids.flatMap((a) => ids.map((b) => [a, b]));
  for (let mask = 0; mask < 512; mask++) {
    const group = all.filter((_, i) => mask & (1 << i));
    const expected = analyze(group).loop.length
      ? group.map((_, i) => i).filter((i) => !analyze(group, [i]).loop.length)
      : [];
    assert.deepEqual(
      singleChanges(group).sort((a, b) => a - b),
      expected,
    );
  }
});

test('aid demo exposes only one shared dependency, even after a partial change', () => {
  for (const lang of [(en) => en, (_, hi) => hi]) {
    const group = sample(3, lang);
    assert.deepEqual(singleChanges(group), [0]);
    assert.deepEqual(analyze(group, [1]).loop, [0, 3]);
    assert.deepEqual(analyze(group, [0]).loop, []);
  }
});
