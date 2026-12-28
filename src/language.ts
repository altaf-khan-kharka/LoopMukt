// A small on-device intent classifier. Names use a fixed bilingual vocabulary.
// The classifier sees only the words around two placeholders. No API or model download.
import { key, same, type Rule } from './engine.ts';

type Concept = [string, string, string];
const concepts: Concept[] = [
  [
    'Admission letter',
    'एडमिशन लेटर',
    'admission (?:offer |confirmation )?(?:letter|proof)|प्रवेश पत्र|दाखिले का पत्र|एडमिशन (?:लेटर|पत्र)',
  ],
  ['Fee receipt', 'फ़ीस की रसीद', 'fees? receipt|payment receipt|फीस (?:की )?रसीद'],
  ['Fee clearance', 'फ़ीस क्लीयरेंस', 'fees? clearance|फीस क्लीयरेंस'],
  ['Fee payment', 'फ़ीस का भुगतान', 'fees?(?: payment)?|फीस(?: का भुगतान)?|फीस जमा|शुल्क(?: का भुगतान)?'],
  [
    'Education loan',
    'एजुकेशन लोन',
    '(?:(?:student|education|educational|study|bank) )?loans?|(?:एजुकेशन |बैंक |शिक्षा )?लोन|शिक्षा ऋण|ऋण',
  ],
  [
    'Scholarship form',
    'स्कॉलरशिप फ़ॉर्म',
    '(?:scholarship|scholership)(?: (?:application form|application|form))?|(?:छात्रवृत्ति|स्कॉलरशिप|स्कालरशिप)(?: (?:का )?(?:फॉर्म|फार्म|आवेदन))?',
  ],
  [
    'Application receipt',
    'आवेदन की रसीद',
    '(?:scholarship )?application receipt|(?:स्कॉलरशिप )?आवेदन की रसीद',
  ],
  ['Aid approval', 'सहायता की मंज़ूरी', '(?:financial )?aid approval|सहायता की मंजूरी'],
  [
    'Enrollment proof',
    'नामांकन का प्रमाण',
    'enroll?ment (?:proof|certificate)|proof of enroll?ment|नामांकन का प्रमाण',
  ],
  ['Hostel fee', 'हॉस्टल फीस', 'hostel (?:fees?|payment)|हॉस्टल (?:की )?फीस'],
  [
    'Hostel allotment',
    'हॉस्टल आवंटन',
    '(?:hostel|room) (?:allocation|allotment)(?: letter)?|hostel room|हॉस्टल (?:आवंटन|अलॉटमेंट|का कमरा)',
  ],
  ['Hostel receipt', 'हॉस्टल रसीद', 'hostel (?:fees? )?receipt|हॉस्टल (?:फीस )?(?:की )?रसीद'],
  ['College NOC', 'कॉलेज की NOC', '(?:college )?noc|no objection certificate|एनओसी'],
  ['Offer letter', 'ऑफ़र लेटर', '(?:internship )?offer(?: letter)?|ऑफर लेटर'],
  [
    'Bonafide certificate',
    'बोनाफाइड प्रमाण पत्र',
    'bona ?fide(?: certificate)?|बोनाफाइड(?: सर्टिफिकेट| प्रमाण पत्र)?',
  ],
  ['Income certificate', 'आय प्रमाण पत्र', 'income certificate|आय प्रमाण ?पत्र'],
  ['Marksheet', 'मार्कशीट', 'mark ?sheet|मार्कशीट'],
  ['Admit card', 'एडमिट कार्ड', 'admit card|एडमिट कार्ड'],
  ['Exam form', 'परीक्षा फ़ॉर्म', 'exam(?:ination)? form|परीक्षा फॉर्म'],
  ['Student ID', 'छात्र आईडी', '(?:college|student) id(?: card)?|आईडी कार्ड'],
];
const vocabulary = concepts.map(
  ([, , pattern]) =>
    new RegExp('(?<![\\p{L}\\p{M}\\p{N}])(?:' + pattern + ')(?![\\p{L}\\p{M}\\p{N}])', 'gu'),
);
function normalize(s: string) {
  return key(s)
    .normalize('NFD')
    .replace(/\u093c/g, '')
    .normalize('NFC')
    .replace(/\b(?:k|ke|kay)\s*(?:liye|liya|lie|liyeh|liy|liay)\b|के\s*लिए|के\s*लिये/gu, ' for ')
    .replace(
      /\b(?:cha+h?i+y?e+|chahiye|chaiye|chahie|chahye|chahiyeh|chaye|chahiyea|jaruri|zaruri)\b|चाहि[एये]+|जरूरी|जरुरत|जरूरत/gu,
      ' required ',
    )
    .replace(/\b(?:bina|bagair)\b|बिना|बगैर/gu, ' without ')
    .replace(/\b(?:nahi|nahin|nhi|nai|ni)\b|नहीं|नही/gu, ' not ')
    .replace(/[’']/g, "'")
    .replace(/\s+/g, ' ')
    .trim();
}
type Intent = 'forward' | 'reverse' | 'unclear';
// An annotated phrase bank for a nearest-neighbor classifier. a and b denote mention order.
const phrases: Record<Intent, string[]> = {
  forward: [
    'a needs b',
    'a cannot be issued without b',
    'a is only possible after b',
    'a is issued only after b',
    'my a needs my b',
    'a needs the b',
    'to get an a i need a b',
    'a requires the b',
    'to apply for a i need an b',
    'a requires b',
    'a requires a b',
    'a requires an b',
    'a require a b',
    'a require b',
    'a needs a b',
    'a needs an b',
    'a requires proof of b',
    'to obtain a i must submit b',
    'to pay a i need b',
    'for a i need b',
    'for a b is required',
    'a depends on b',
    'a depend on a b',
    'a depends on a b',
    'a depend on b',
    'a is blocked by b',
    'a is pending until b',
    'a requires a copy of b',
    'to get a i need b',
    'i cannot get a without b',
    'a is not possible without b',
    'a only after b',
    'a ke liye b chahiye',
    'a ke liye mujhe b chahiye',
    'a ke liye pehle b dena hoga',
    'a ke liye b bharni hai',
    'a ke liye b bharni hogi',
    'a ke liye b deni hogi',
    'a ke liye b dena hoga',
    'a ke liye b bharna hai',
    'a ke liye b jama karni hogi',
    'a ke liye b ki jarurat hai',
    'a bharne ke liye b chahiye',
    'a भरने के लिए b चाहिए',
    'a जमा करने के लिए मुझे b चाहिए',
    'a ke liye b maang rahe hain',
    'a ke liye b ki zarurat hai',
    'mujhe a ke liye b chahiye',
    'a lene ke liye b chahiye',
    'a ke liye b dena padega',
    'a b ke bina nahi milega',
    'a tabhi milega jab b',
    'a ke liye b lagega',
    'a se pehle b chahiye',
    'a चाहिए तो b चाहिए',
    'a के लिए b चाहिए',
    'a के लिए मुझे b चाहिए',
    'a के लिए पहले b जमा करनी होगी',
    'a के लिए b की जरूरत है',
    'a के लिए b मांग रहे हैं',
    'a लेने के लिए b चाहिए',
    'a तभी मिलेगा जब b',
    'a के लिए b जमा करना होगा',
    'a के लिए b देना पड़ेगा',
    'a के लिए b जरूरी है',
    'a b के बिना नहीं मिलेगा',
  ],
  reverse: [
    'i need a for b',
    'i need an a for a b',
    'i need an a for my b',
    'the bank needs an a for b',
    'i need the a to pay my b',
    'i need a a for b',
    'i need an a to apply for a b',
    'i need a a for my b',
    'the bank needs my a for an b',
    'my bank requires an a for my b',
    'my college requires a before issuing an b',
    'the college wants a before issuing b',
    'i need an a to get my b',
    'i need a a to pay my b',
    'a is required to get b',
    'i need an a to apply for an b',
    'a is needed for b',
    'a is required for b',
    'a is a prerequisite for b',
    'a must come before b',
    'i need a to get b',
    'i need a to pay b',
    'i need a to apply for b',
    'without a i cannot get b',
    'without a they will not issue b',
    'a ke bina b nahi milega',
    'a bina b nahi milta',
    'college a jama kiye bina b nahi de raha hai',
    'a chahiye b ke liye',
    'pehle a phir b',
    'a के बिना b नहीं मिलेगा',
    'कॉलेज a जमा किए बिना b नहीं दे रहा है',
    'a चाहिए b के लिए',
    'पहले a फिर b',
  ],
  unclear: [
    'a and b',
    'i have a and b',
    'a or b',
    'a b',
    'a aur b',
    'a और b',
    'a या b',
    'a is unrelated to b',
    'i have a but no b',
    'a for b',
    'a ke liye b',
    'is a needed for b',
    'a mil gaya b bhi hai',
  ],
};
function vector(s: string) {
  const tokens = s.split(' ').filter(Boolean);
  const counts = new Map<string, number>();
  for (const width of [1, 2, 3]) {
    for (let i = 0; i <= tokens.length - width; i++) {
      const f = tokens.slice(i, i + width).join(' ');
      counts.set(f, (counts.get(f) ?? 0) + (width === 2 ? 1.5 : 1));
    }
  }
  const norm = Math.hypot(...counts.values()) || 1;
  for (const [k, v] of counts) counts.set(k, v / norm);
  return counts;
}
const corpus = (Object.keys(phrases) as Intent[]).flatMap((intent) =>
  phrases[intent].map((p) => ({ intent, vec: vector(normalize(p)) })),
);
function direction(sequence: string): Intent {
  const x = vector(sequence);
  const score = { forward: 0, reverse: 0, unclear: 0 };
  for (const { intent, vec } of corpus) {
    let dot = 0;
    for (const [token, value] of x) dot += value * (vec.get(token) ?? 0);
    score[intent] = Math.max(score[intent], dot);
  }
  const [best, next] = (Object.keys(score) as Intent[]).sort((a, b) => score[b] - score[a]);
  return score[best] >= 0.52 && score[best] - score[next] >= 0.075 ? best : 'unclear';
}
function mentions(s: string) {
  const all = vocabulary.flatMap((re, id) =>
    [...s.matchAll(re)].map((m) => ({ start: m.index!, end: m.index! + m[0].length, id })),
  );
  all.sort((a, b) => a.start - b.start || b.end - a.end);
  let end = 0;
  return all.filter((m) => {
    if (m.start < end) return false;
    end = m.end;
    return true;
  });
}
function split(raw: string) {
  const result: string[] = [];
  for (const line of raw.split(/[।.!;?\n,]+/u)) {
    // Split at "and" only when each half already has two named items.
    const clauses = line.trim().split(/\s+(?:but|lekin|magar|और|लेकिन|परंतु|मगर|and|aur)\s+/iu);
    if (clauses.length > 1 && clauses.every((c) => mentions(normalize(c)).length >= 2))
      result.push(...clauses);
    else result.push(line.trim().replace(/^(?:but|lekin|magar|और|लेकिन|परंतु|मगर|and|aur)\s+/iu, ''));
  }
  return result.map((s) => s.trim()).filter(Boolean);
}
export function suggest(text: string, hi = false) {
  const pairs: Rule[] = [],
    sources: string[] = [],
    skipped: string[] = [];
  const lines = split(text.replace(/[^।.!;?\n,]+\?/gu, (s) => s.slice(0, -1) + ' [question].'));
  for (const line of lines) {
    const s = normalize(line);
    const skip = () => skipped.push(line.replace(/ \[question\]$/, '?'));
    if (
      /\[question\]|\b(?:or|either|maybe|might|optional|never|sometimes|suggested|perhaps|should|can|could|would|mustn't|waiver|unless|instead|possibly|already|waived|except|shayad|ya|if|kya|do i)\b|वैकल्पिक|शायद|क्या|पहले ही|मिल चुका|अगर|यदि|(?:^|\s)या(?:\s|$)/u.test(
        s,
      ) ||
      (/\b(?:no|not|never|don't|doesn't|cannot|can't|isn't)\b|मत |न तो/u.test(s) &&
        !s.includes('without')) ||
      (/\bwithout\b/.test(s) && !/\b(?:not|can't|cannot|won't)\b/.test(s))
    ) {
      skip();
      continue;
    }
    const m = mentions(s);
    let pair: Rule | undefined;
    if (m.length === 2) {
      const [a, b] = m;
      const sentence = (s.slice(0, a.start) + ' a ' + s.slice(a.end, b.start) + ' b ' + s.slice(b.end))
        .replace(/\s+/g, ' ')
        .trim();
      const intent = direction(sentence);
      if (intent !== 'unclear' && a.id !== b.id) {
        const names: Rule = [concepts[a.id][hi ? 1 : 0], concepts[b.id][hi ? 1 : 0]];
        pair = intent === 'forward' ? names : [names[1], names[0]];
      }
    } else if (m.length === 0) {
      // Permit unfamiliar labels only in explicit, short user-supplied rules.
      const simple = /^(.{1,48}?)\s+(?:needs|requires|depends on|->|→)\s+(.{1,48})$/iu.exec(line);
      if (
        simple &&
        simple[1].split(/\s+/).length <= 5 &&
        simple[2].split(/\s+/).length <= 5 &&
        !/\b(?:and|needs|requires|depends|without|i|my)\b|[<>@]|\d{5}/i.test(simple[1] + ' ' + simple[2])
      )
        pair = [simple[1], simple[2]];
    }
    if (!pair || key(pair[0]) === key(pair[1])) {
      skip();
      continue;
    }
    if (pairs.some((r) => same(r, pair!))) continue;
    if (pairs.length === 12) {
      skip();
      continue;
    }
    pairs.push(pair);
    sources.push(line);
  }
  return { pairs, sources, skipped };
}
