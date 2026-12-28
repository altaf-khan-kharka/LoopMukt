import test from 'node:test';
import assert from 'node:assert/strict';
import { suggest } from '../src/language.ts';
import { analyze } from '../src/engine.ts';
import { sample } from '../src/cases.ts';

const loan = sample(0, (en) => en);
const examples = [
  'Admission letter ke liye fees chahiye. Fees bharne ke liye loan chahiye. Loan ke liye admission letter chahiye.',
  'एडमिशन लेटर के लिए फ़ीस चाहिए। फ़ीस भरने के लिए लोन चाहिए। लोन के लिए एडमिशन लेटर चाहिए।',
  'I need a fee payment for my admission letter. I need a loan to pay my fees. The bank needs my admission letter for an education loan.',
];
test('Every sample yields three reviewable rules and the education loan cycle in either interface', () => {
  for (const s of examples) {
    const { pairs, sources, skipped } = suggest(s);
    assert.deepEqual(pairs, loan);
    assert.equal(sources.length, 3);
    assert.deepEqual(skipped, []);
    assert.deepEqual(
      suggest(s, true).pairs,
      sample(0, (_, hn) => hn),
    );
    assert.equal(analyze(pairs).loop.length, 3);
    assert.deepEqual(analyze(pairs, [0]).order, ['Admission letter', 'Education loan', 'Fee payment']);
  }
});
test('Mixed Hindi and English, including a negative prerequisite', () => {
  const s =
    'मुझे एजुकेशन लोन के लिए Admission Letter चाहिए, लेकिन कॉलेज फीस जमा किए बिना Admission Letter नहीं दे रहा है। और फीस जमा करने के लिए मुझे लोन चाहिए।';
  assert.deepEqual(suggest(s).pairs, [loan[2], loan[0], loan[1]]);
});
test('Separate complete clauses in Hinglish, preserve the direction of each requirement', () => {
  const s =
    'Loan ke liye admission letter chahiye. admission letter ke liye fees bharni hogi aur fees bharne ke liye loan chahiye.';
  assert.deepEqual(suggest(s).pairs, [loan[2], loan[0], loan[1]]);
  assert.deepEqual(suggest('Fees ke bina admission letter nahi milega.').pairs, [loan[0]]);
  assert.deepEqual(suggest('Admission letter ke liye fees deni hogi.').pairs, [loan[0]]);
});
test('A prerequisite before or after the target gives the same rule', () => {
  for (const s of [
    'Fees require a loan.',
    'I need a loan to pay my fees.',
    'Fees depend on a loan.',
    'Loan is required for fees.',
  ]) {
    assert.deepEqual(suggest(s).pairs, [loan[1]], s);
  }
});
test('Scholarship application and its receipt are different items', () => {
  const s =
    'Scholarship form needs admission letter. Admission letter needs scholarship application receipt. Application receipt needs scholarship form.';
  assert.deepEqual(
    suggest(s).pairs,
    sample(1, (en) => en),
  );
  const original =
    'Scholarship form ke liye admission letter chahiye lekin admission letter ke liye scholarship form chahiye';
  assert.equal(analyze(suggest(original).pairs).loop.length, 2);
});
test('Match the specific hostel or receipt label before the general word fee', () => {
  assert.deepEqual(
    suggest(
      'हॉस्टल आवंटन के लिए हॉस्टल फीस चाहिए। I need a hostel allotment letter to pay my hostel fee. Loan needs a fee receipt.',
    ).pairs,
    [
      ['Hostel allotment', 'Hostel fee'],
      ['Hostel fee', 'Hostel allotment'],
      ['Education loan', 'Fee receipt'],
    ],
  );
});
test('Ask for clarification on unknown text, questions, alternatives, negatives and multiple targets', () => {
  for (const phrase of [
    'Fees and loan.',
    'I am stuck.',
    'Loan needs admission letter?',
    'Loan ke liye fee receipt nahi chahiye.',
    'Loan does not require admission letter.',
    'Fees are optional for admission letter.',
    'Loan needs fee receipt or marksheet.',
    'Scholarship form needs admission letter and fee receipt.',
    'Loan needs loan.',
    'क्या लोन के लिए मार्कशीट चाहिए',
    'लोन के लिए मार्कशीट नहीं चाहिए।',
    '<img> needs x',
    'Loan ke liye shayad fees chahiye.',
  ]) {
    const result = suggest(phrase);
    assert.equal(result.pairs.length, 0, phrase);
    assert.equal(result.skipped.length, 1, phrase);
  }
});
test('Same requirement is not repeated, original evidence stays aligned with the direction', () => {
  const result = suggest(
    'Fees require a loan. Bad input. Fees ke liye loan chahiye. Loan needs an admission letter.',
  );
  assert.deepEqual(result.pairs, [loan[1], loan[2]]);
  assert.deepEqual(result.sources, ['Fees require a loan', 'Loan needs an admission letter']);
  assert.deepEqual(result.skipped, ['Bad input']);
});
test('Explicit short unfamiliar labels work and overflow stays visible for review', () => {
  const { pairs, skipped } = suggest(
    Array.from({ length: 13 }, (_, i) => 'Step ' + i + ' needs token').join('\n'),
  );
  assert.equal(pairs.length, 12);
  assert.deepEqual(pairs[0], ['Step 0', 'token']);
  assert.deepEqual(skipped, ['Step 12 needs token']);
});
