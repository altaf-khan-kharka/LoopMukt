import { useState, useRef } from 'react';
import {
  ArrowRight,
  ArrowRightLeft,
  FilePenLine,
  ShieldCheck,
  Trash2,
  Plus,
  ScanText,
  Undo2,
} from 'lucide-react';
import { key, same, type Rule } from './engine';
import type { Translate } from './cases';
import { suggest } from './language';
import './describe.css';

const examples = [
  [
    'Hinglish',
    'Admission letter ke liye fees chahiye. Fees bharne ke liye loan chahiye. Loan ke liye admission letter chahiye.',
  ],
  ['हिन्दी', 'एडमिशन लेटर के लिए फ़ीस चाहिए। फ़ीस भरने के लिए लोन चाहिए। लोन के लिए एडमिशन लेटर चाहिए।'],
  [
    'English',
    'I need a fee payment for my admission letter. I need a loan to pay my fees. The bank needs my admission letter for an education loan.',
  ],
];
interface Item {
  pair: Rule;
  source: string;
}
export function Describe({
  t,
  hi,
  onAccept,
  existing,
}: {
  t: Translate;
  hi: boolean;
  onAccept: (rules: Rule[]) => void;
  existing: boolean;
}) {
  const [story, setStory] = useState('');
  const [rows, setRows] = useState<Item[] | null>(null);
  const [skipped, setSkipped] = useState<string[]>([]);
  const [error, setError] = useState('');
  const box = useRef<HTMLTextAreaElement>(null);
  const heading = useRef<HTMLHeadingElement>(null);
  function parse() {
    const { pairs, sources, skipped } = suggest(story, hi);
    setRows(pairs.map((pair, i) => ({ pair, source: sources[i] })));
    setSkipped(skipped);
    setError('');
    requestAnimationFrame(() => heading.current?.focus());
  }
  function edit(i: number, pair: Rule) {
    if (rows) setRows(rows.map((r, j) => (i === j ? { ...r, pair } : r)));
    setError('');
  }
  function apply() {
    if (!rows) return;
    const pairs: Rule[] = rows.map(({ pair }) => [pair[0].trim(), pair[1].trim()]);
    if (!pairs.length || pairs.some(([a, b]) => !a || !b))
      return setError(t('Enter both items in each rule.', 'हर शर्त में दोनों जगह भरो।'));
    if (pairs.some(([a, b]) => key(a) === key(b)))
      return setError(t('Use different items for each side.', 'दोनों तरफ़ अलग काम लिखो।'));
    if (pairs.some((p, i) => pairs.slice(0, i).some((q) => same(q, p))))
      return setError(t('Remove repeated rules first.', 'दोहराई गई शर्त हटाओ।'));
    onAccept(pairs);
  }
  if (rows === null)
    return (
      <div className="describe">
        <p>
          {t(
            'Write one requirement per sentence in English, Hindi or Hinglish. You’ll review each suggestion before it goes on the map.',
            'हर वाक्य में एक शर्त लिखो। हिंदी, इंग्लिश या हिंग्लिश इस्तेमाल कर सकते हो। नक्शा बनाने से पहले हर शर्त जाँच सकोगे।',
          )}
        </p>
        <div className="samples">
          <b>{t('Try an example', 'उदाहरण')}</b>
          {examples.map(([lang, text]) => (
            <button
              key={lang}
              onClick={() => {
                setStory(text);
                box.current?.focus();
              }}
            >
              {lang}
            </button>
          ))}
        </div>
        <label htmlFor="story">{t('What are you waiting for?', 'किस काम का इंतज़ार है?')}</label>
        <textarea
          ref={box}
          id="story"
          maxLength={1200}
          rows={5}
          value={story}
          onChange={(e) => setStory(e.target.value)}
          placeholder={
            hi ? 'जैसे, लोन के लिए एडमिशन लेटर चाहिए।' : 'e.g. Loan ke liye admission letter chahiye.'
          }
        />
        <div className="private">
          <ShieldCheck size={16} />
          <span>
            {t(
              'Processed on this device. Leave out personal details.',
              'जाँच इसी डिवाइस पर होती है। निजी जानकारी मत लिखो।',
            )}
          </span>
          <span>{story.length}/1200</span>
        </div>
        <div className="modalEnd">
          <button className="solid" disabled={!story.trim()} onClick={parse}>
            <ScanText />
            {t('Find requirements', 'शर्तें पहचानो')}
          </button>
        </div>
      </div>
    );
  return (
    <div className="describe">
      <h3 ref={heading} tabIndex={-1}>
        {rows.length
          ? t('Check the direction of each rule', 'हर शर्त की दिशा जाँचो')
          : t('No rules selected', 'कोई शर्त नहीं चुनी गई')}
      </h3>
      <p>
        {t(
          'Check which item you need first. Edit the names or swap the direction. Only include rules that still apply.',
          'हर काम के लिए पहले क्या चाहिए, जाँचो। नाम बदलो या दिशा पलटो। केवल लागू शर्तें रखो।',
        )}
      </p>
      <button
        className="quiet back"
        onClick={() => {
          setRows(null);
          requestAnimationFrame(() => box.current?.focus());
        }}
      >
        <Undo2 />
        {t('Edit my text', 'अपना विवरण बदलो')}
      </button>
      {skipped.length > 0 && (
        <div className="unclear" role="status">
          <b>
            {t('Not mapped', 'ये बातें समझ नहीं आईं')} ({skipped.length})
          </b>
          <p>
            {t(
              'Rewrite these as “A needs B” or add the missing rules below. The map will only check confirmed rows.',
              'हर वाक्य में एक शर्त लिखो या नीचे शर्त जोड़ो। नक्शे में सिर्फ़ तय की गई शर्तें आएँगी।',
            )}
          </p>
          <ul>
            {skipped.map((s, i) => (
              <li key={i}>{s}</li>
            ))}
          </ul>
        </div>
      )}
      {rows.map(({ pair, source }, i) => (
        <div key={i} className="suggested">
          <div className="quote">
            <span>
              <b>{i + 1}</b> {source || t('Manual rule', 'खुद जोड़ी गई शर्त')}
            </span>
            <button
              className="icon"
              aria-label={t('Discard rule ', 'शर्त हटाओ ') + (i + 1)}
              onClick={() => {
                setRows(rows.filter((_, j) => j !== i));
                setError('');
              }}
            >
              <Trash2 />
            </button>
          </div>
          <div className="compare">
            <label>
              {t('To get', 'काम')}
              <input
                aria-label={t('To get ', 'काम ') + (i + 1)}
                maxLength={48}
                value={pair[0]}
                onChange={(e) => edit(i, [e.target.value, pair[1]])}
              />
            </label>
            <button
              className="icon"
              title={t('Swap direction', 'दिशा पलटो')}
              aria-label={t('Swap rule ', 'दिशा पलटो ') + (i + 1)}
              onClick={() => edit(i, [pair[1], pair[0]])}
            >
              <ArrowRightLeft />
            </button>
            <label>
              {t('Needs first', 'पहले चाहिए')}
              <input
                aria-label={t('Needs first ', 'पहले चाहिए ') + (i + 1)}
                maxLength={48}
                value={pair[1]}
                onChange={(e) => edit(i, [pair[0], e.target.value])}
              />
            </label>
          </div>
        </div>
      ))}
      <button
        className="quiet"
        disabled={rows.length >= 12}
        onClick={() => {
          setRows([...rows, { pair: ['', ''], source: '' }]);
          setError('');
        }}
      >
        <Plus />
        {t('Add rule', 'शर्त जोड़ो')} ({rows.length}/12)
      </button>
      {existing && (
        <p>
          {t(
            'Confirming will replace your current custom case.',
            'पुष्टि करने पर नया मामला पिछले निजी मामले की जगह लेगा।',
          )}
        </p>
      )}
      {error && <p role="alert">{error}</p>}
      <div className="modalEnd">
        <button disabled={!rows.length} className="solid" onClick={apply}>
          {t('Confirm & check', 'पुष्टि करके जाँचो')}
          <ArrowRight />
        </button>
      </div>
    </div>
  );
}
export function DescribeButton({ t, open }: { t: Translate; open: () => void }) {
  return (
    <button className="solid" onClick={open}>
      <FilePenLine />
      {t('Describe a problem', 'अपनी समस्या लिखो')}
    </button>
  );
}
