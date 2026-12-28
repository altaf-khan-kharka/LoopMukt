import { useEffect, useRef, useState, type ReactNode } from 'react';
import { createRoot } from 'react-dom/client';
import {
  ArrowRight,
  Check,
  ChevronDown,
  CircleHelp,
  Download,
  FilePenLine,
  FolderOpen,
  Languages,
  Lightbulb,
  LockKeyhole,
  PencilLine,
  Plus,
  RotateCcw,
  Trash2,
  Waypoints,
  X,
  FlaskConical,
  CornerDownRight,
} from 'lucide-react';
import { analyze, singleChanges, key, same, type Rule } from './engine';
import { sample, cases, type Translate } from './cases';
import { MapPanel } from './map';
import { Sorter, download } from './sorter';
import './style.css';
import { Describe, DescribeButton } from './Describe';

function Modal({
  title,
  close,
  children,
  t,
}: {
  title: string;
  close: () => void;
  children: ReactNode;
  t: Translate;
}) {
  const box = useRef<HTMLDialogElement>(null);
  useEffect(() => {
    const el = box.current!;
    el.showModal();
    return () => el.close();
  }, []);
  return (
    <dialog aria-label={title} ref={box} onCancel={close}>
      <div className="modalHead">
        <h2>{title}</h2>
        <button aria-label={t('Close', 'बंद करो')} className="icon" onClick={close}>
          <X />
        </button>
      </div>
      {children}
    </dialog>
  );
}

function App() {
  const [hi, setHi] = useState(false);
  const t: Translate = (en, hn) => (hi ? hn : en);
  const [docs, setDocs] = useState(false);
  const [preset, setPreset] = useState(0);
  const [custom, setCustom] = useState<Rule[]>([]);
  const [paused, setPaused] = useState<number[]>([]);
  const [dialog, setDialog] = useState('');
  const [draft, setDraft] = useState<Rule[]>([]);
  const [error, setError] = useState('');
  const [choice, setChoice] = useState(-1);
  const rules = preset < 0 ? custom : sample(preset, t);
  const { loop, order } = analyze(rules, paused);
  const sim = paused.length > 0;
  const fixes = singleChanges(rules, paused);
  const edge = loop.includes(choice) ? choice : (fixes[0] ?? loop[0]);
  const [what, need] = rules[edge] ?? ['', ''];
  const specific = preset >= 0 && edge === 0;
  const tip = specific
    ? t(...cases[preset].tip)
    : t(
        'Ask the issuing office if “' +
          what +
          '” can be approved before “' +
          need +
          '”. Request an accepted substitute or a written exception.',
        'संबंधित ऑफिस से पूछो कि क्या “' +
          need +
          '” के बिना “' +
          what +
          '” मिल सकता है। मान्य विकल्प या लिखित छूट के बारे में पूछो।',
      );
  const letter =
    t('Dear Sir or Madam,', 'महोदय/महोदया,') +
    '\n\n' +
    (specific
      ? t(...cases[preset].draft)
      : t(
          'I am unable to proceed because each step below needs the next one.\n\n' +
            loop.map((i) => rules[i].join(' needs ')).join('\n') +
            '\n\nCould you confirm whether “' +
            what +
            '” can proceed before “' +
            need +
            '”, or whether an alternative is accepted? Please share the correct process or contact.',
          'मैं नीचे दिए गए कामों में फँसा/फँसी हूँ। हर काम के लिए अगला काम पूरा करना ज़रूरी है।\n\n' +
            loop.map((i) => rules[i].join(' के लिए चाहिए ')).join('\n') +
            '\n\nक्या “' +
            need +
            '” के बिना “' +
            what +
            '” मिल सकता है? अगर कोई विकल्प है तो कृपया सही प्रक्रिया या संपर्क बताएं।',
        )) +
    '\n\n' +
    t('Thank you,\n[Your name]', 'धन्यवाद,\n[आपका नाम]');
  function reset() {
    setPaused([]);
    setChoice(-1);
  }
  function edit(fresh: boolean) {
    setError('');
    setDraft(fresh ? [['', '']] : rules.map((r) => [...r]));
    setDialog(fresh ? 'new' : 'edit');
  }
  function save(input: Rule[] = draft) {
    const clean: Rule[] = input.map(([a, b]) => [a.trim(), b.trim()]);
    if (clean.some((r) => !key(r[0]) || !key(r[1])))
      return setError(t('Fill in both fields on each row.', 'हर लाइन में दोनों जगह भरो।'));
    if (clean.some((r, i) => clean.slice(0, i).some((x) => same(x, r))))
      return setError(t('Remove the repeated rule.', 'दोहराई गई शर्त हटाओ।'));
    const match = cases.findIndex((_, i) => {
      const r = sample(i, t);
      return r.length === clean.length && r.every((x, j) => same(x, clean[j]));
    });
    if (match === -1) setCustom(clean);
    setPreset(match);
    reset();
    setDialog('');
  }
  useEffect(() => {
    document.documentElement.lang = hi ? 'hi' : 'en';
  }, [hi]);
  return (
    <>
      <header>
        <div className="wrap bar">
          <div className="brand">
            <svg
              viewBox="0 0 48 36"
              fill="none"
              aria-hidden="true"
              strokeWidth="5.7"
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path
                stroke="#0a7256"
                d="M19 24 27 12C34 1 45 9 45 18S34 34 27 24L20 13C14 3 3 9 3 18c0 6 4 10 9 10"
              />
              <path stroke="#3fba86" d="m15 30 12-18c2-3 5-5 8-5M27 7h8v8" />
            </svg>
            Loop<span>Mukt</span>
          </div>
          <nav>
            {[t('Loop checker', 'लूप जाँचो'), t('Document sorter', 'दस्तावेज़ छाँटो')].map((label, i) => (
              <button key={i} aria-pressed={docs === !!i} onClick={() => setDocs(!!i)}>
                {i ? <FolderOpen /> : <Waypoints />}
                {label}
              </button>
            ))}
          </nav>
          <div className="tools">
            <button className="quiet" onClick={() => setHi(!hi)}>
              <Languages />
              {t('हिन्दी', 'English')}
            </button>
            <button
              className="icon"
              aria-label={t('Help', 'मदद')}
              title={t('Help', 'मदद')}
              onClick={() => setDialog('help')}
            >
              <CircleHelp />
            </button>
          </div>
        </div>
      </header>
      <main className="wrap">
        <div hidden={docs}>
          <div className="heading">
            <div>
              <h1>{t('What’s blocking you?', 'कहाँ अटका है काम?')}</h1>
              <p>
                {t(
                  'Map your requirements and test a way out of the loop.',
                  'शर्तें जोड़ो और देखो कि किस बदलाव से काम आगे बढ़ सकता है।',
                )}
              </p>
            </div>
            <div className="caseActions">
              <DescribeButton t={t} open={() => setDialog('describe')} />
              <button className="outline" onClick={() => edit(true)}>
                <Plus />
                {t('New case', 'नया मामला')}
              </button>
            </div>
          </div>
          <div className="workspace">
            <section className="panel details">
              <label className="cap" htmlFor="case">
                {t('Your case', 'तुम्हारा मामला')}
              </label>
              <div className="select">
                <select
                  id="case"
                  value={preset}
                  onChange={(e) => {
                    setPreset(+e.target.value);
                    reset();
                  }}
                >
                  {cases.map((c, i) => (
                    <option value={i} key={i}>
                      {t(...c.name)}
                    </option>
                  ))}
                  {custom.length > 0 && <option value={-1}>{t('My custom case', 'मेरी शर्तें')}</option>}
                </select>
                <ChevronDown />
              </div>
              <div className="sub">
                <h2>{t('Requirements', 'ज़रूरी शर्तें')}</h2>
                <button className="quiet" onClick={() => edit(false)}>
                  <PencilLine />
                  {t('Edit', 'बदलो')}
                </button>
              </div>
              <ol className="rules">
                {rules.map(([a, b], i) => (
                  <li key={i} className={paused.includes(i) ? 'paused' : ''}>
                    <span className="num">{String(i + 1).padStart(2, '0')}</span>
                    <div>
                      <strong>{a}</strong>
                      <span>
                        <CornerDownRight size={15} />
                        {t('needs ', 'के लिए चाहिए ')}
                        {b}
                      </span>
                      {paused.includes(i) && <em>{t('Paused for this test', 'जाँच के लिए रोका')}</em>}
                    </div>
                  </li>
                ))}
              </ol>
            </section>
            <MapPanel
              {...{ t, rules, loop, order, sim, partial: loop.length < rules.length - paused.length }}
            />
          </div>
          <section className="solution" aria-live="polite">
            <div className="bulb">{loop.length ? <Lightbulb /> : <Check />}</div>
            <div className="solutionText">
              <h2>
                {loop.length
                  ? sim
                    ? t('Another loop remains', 'एक और चक्कर बचा है')
                    : t('A possible way out', 'एक संभावित रास्ता')
                  : sim
                    ? t('The test breaks the loop', 'इस बदलाव से चक्कर टूटता है')
                    : t('No circular requirements found', 'आपसी चक्कर नहीं मिला')}
              </h2>
              {loop.length ? (
                <>
                  {!fixes.length && (
                    <p>
                      <strong>{t('More than one change is needed.', 'एक से ज़्यादा बदलाव ज़रूरी हैं।')}</strong>
                    </p>
                  )}
                  <p>{tip}</p>
                  <button className="quiet textBtn" onClick={() => setDialog('letter')}>
                    <FilePenLine />
                    {t('View request draft', 'अनुरोध का ड्राफ़्ट देखो')}
                    <ArrowRight />
                  </button>
                </>
              ) : (
                <p>
                  {sim
                    ? t(
                        'This is only a simulation. Confirm the paused requirement with the relevant office before following the order above.',
                        'यह सिर्फ़ एक अनुमान है। ऊपर दिया क्रम अपनाने से पहले संबंधित ऑफिस से छूट की पुष्टि करो।',
                      )
                    : t(
                        'Start with “' + order[0] + '”. This order only uses the rules you entered.',
                        '“' + order[0] + '” से शुरू करो। यह क्रम सिर्फ़ तुम्हारी दी हुई शर्तों पर आधारित है।',
                      )}
                </p>
              )}
            </div>
            <div className="solutionButtons">
              {loop.length > 0 && (
                <button className="outline" onClick={() => setDialog('sim')}>
                  <FlaskConical />
                  {t('Test a change', 'बदलाव जाँचो')}
                </button>
              )}
              {sim && (
                <button className="quiet" onClick={reset}>
                  <RotateCcw />
                  {t('Reset test', 'जाँच रीसेट करो')}
                </button>
              )}
              {!sim && !loop.length && (
                <button className="outline" onClick={() => edit(false)}>
                  <PencilLine />
                  {t('Edit rules', 'शर्तें बदलो')}
                </button>
              )}
            </div>
          </section>
        </div>
        <div hidden={!docs}>
          <Sorter t={t} />
        </div>
        <footer>
          <LockKeyhole />
          {t(
            'Private by design. Nothing is uploaded. Refreshing clears your work.',
            'सब कुछ इसी ब्राउज़र में रहता है। रिफ़्रेश करने पर बदलाव हट जाएँगे।',
          )}
        </footer>
      </main>
      {dialog && (
        <Modal
          close={() => setDialog('')}
          t={t}
          title={
            dialog === 'describe' ? t('Describe a problem', 'अपनी समस्या लिखो') :
            dialog === 'new'
              ? t('New case', 'नया मामला')
              : dialog === 'edit'
                ? t('Edit requirements', 'शर्तें बदलो')
                : dialog === 'sim'
                  ? t('Test a change', 'बदलाव जाँचो')
                  : dialog === 'letter'
                    ? t('Request draft', 'अनुरोध का ड्राफ़्ट')
                    : t('How LoopMukt works', 'LoopMukt कैसे काम करता है')
          }
        >
          {dialog === 'describe' && <Describe t={t} hi={hi} onAccept={save} existing={custom.length > 0} />}
          {['edit', 'new'].includes(dialog) && (
            <form
              onSubmit={(e) => {
                e.preventDefault();
                save();
              }}
            >
              <p>
                {t(
                  'Use the same wording for the same item. For example, A needs B and B needs A. Use one line per requirement.',
                  'एक ही काम के लिए वही नाम दोहराओ। जैसे A के लिए B और B के लिए A। हर शर्त अलग लाइन में लिखो।',
                )}
              </p>
              {dialog === 'new' && custom.length > 0 && (
                <p>
                  {t(
                    'Checking a new case replaces your previous custom case.',
                    'नया मामला जाँचने पर पिछली निजी शर्तें हट जाएँगी।',
                  )}
                </p>
              )}
              <div className="editor">
                {draft.map((r, i) => (
                  <div className="editorRow" key={i}>
                    {r.map((val, j) => (
                      <label key={j}>
                        {j ? t('Needs first', 'पहले चाहिए') : t('To get', 'काम या दस्तावेज़')}
                        <input
                          list={'suggestions-' + i + '-' + j}
                          required
                          maxLength={48}
                          value={val}
                          placeholder={
                            j ? t('Fee payment', 'फ़ीस का भुगतान') : t('Admission letter', 'एडमिशन लेटर')
                          }
                          onChange={(e) => {
                            const copy = draft.slice();
                            copy[i] = [...r];
                            copy[i][j] = e.target.value;
                            setDraft(copy);
                            setError('');
                          }}
                        />
                        <datalist id={'suggestions-' + i + '-' + j}>
                          {[...new Set(draft.flat())]
                            .filter((x) => x && x !== val)
                            .map((x) => (
                              <option key={x} value={x} />
                            ))}
                        </datalist>
                      </label>
                    ))}
                    <button
                      type="button"
                      disabled={draft.length === 1}
                      className="icon"
                      aria-label={t('Remove', 'हटाओ') + ' ' + (i + 1)}
                      onClick={() => {
                        setDraft(draft.filter((_, j) => i !== j));
                        setError('');
                      }}
                    >
                      <Trash2 />
                    </button>
                  </div>
                ))}
              </div>
              <button
                type="button"
                className="quiet"
                disabled={draft.length >= 12}
                onClick={() => setDraft([...draft, [draft.at(-1)![1], '']])}
              >
                <Plus />
                {t('Add rule', 'शर्त जोड़ो')} ({draft.length}/12)
              </button>
              {error && <p role="alert">{error}</p>}
              <div className="modalEnd">
                <button className="solid">
                  {t('Check for loops', 'चक्कर जाँचो')}
                  <ArrowRight />
                </button>
              </div>
            </form>
          )}
          {dialog === 'sim' && (
            <>
              <p>
                {t(
                  'What if one requirement could wait? Select a rule to pause. This test does not change any official policy.',
                  'अगर एक शर्त बाद में पूरी की जा सके तो क्या होगा? जाँच के लिए एक शर्त रोको। असली नियम नहीं बदलेंगे।',
                )}
              </p>
              <p className="resultNote">
                {fixes.length
                  ? t(
                      'Choose a rule marked ‘Clears all loops’ to see a possible order.',
                      'संभावित क्रम देखने के लिए ‘सभी चक्कर टूटेंगे’ वाली शर्त चुनो।',
                    )
                  : t(
                      'No single change clears every loop. Try one, then check the next loop.',
                      'एक बदलाव काफ़ी नहीं है। पहले एक बदलाव करके अगला चक्कर देखो।',
                    )}
              </p>
              {loop.map((i) => (
                <label className="radio" key={i}>
                  <input type="radio" name="rule" checked={edge === i} onChange={() => setChoice(i)} />
                  <span>
                    {rules[i][0]} <small>{t('needs', 'के लिए चाहिए')}</small> {rules[i][1]}
                    <strong className={fixes.includes(i) ? 'clears' : 'remains'}>
                      {fixes.includes(i)
                        ? t('Clears all loops', 'सभी चक्कर टूटेंगे')
                        : t('Another loop remains', 'एक और चक्कर बचेगा')}
                    </strong>
                  </span>
                </label>
              ))}
              <div className="modalEnd">
                <button
                  className="solid"
                  onClick={() => {
                    setPaused([...paused, edge]);
                    setChoice(-1);
                    setDialog('');
                  }}
                >
                  {t('Run test', 'नतीजा देखो')}
                  <ArrowRight />
                </button>
              </div>
            </>
          )}
          {dialog === 'letter' && (
            <>
              <p>
                {t(
                  'Review and adapt this before sharing. Nothing is sent automatically.',
                  'भेजने से पहले पढ़कर बदलाव करो। यहाँ से कोई संदेश नहीं भेजा जाएगा।',
                )}
              </p>
              <div className="letter">{letter}</div>
              <div className="modalEnd">
                <button className="solid" onClick={() => download('LoopMukt-request.txt', letter)}>
                  <Download />
                  {t('Download draft', 'ड्राफ़्ट डाउनलोड करो')}
                </button>
              </div>
            </>
          )}
          {dialog === 'help' && (
            <div className="help">
              <h3>{t('1. Check the rules', '1. शर्तें जाँचो')}</h3>
              <p>
                {t(
                  'All education cases are fictional. Choose a case or enter your own rules. A → B means A requires B. Only enter mandatory rules still blocking you.',
                  'सभी उदाहरण काल्पनिक हैं। कोई उदाहरण चुनो या अपनी शर्तें डालो। A → B का अर्थ है कि A के लिए पहले B चाहिए। केवल वे अनिवार्य शर्तें लिखो जो अभी बाकी हैं।',
                )}
              </p>
              <h3>{t('2. Try a change', '2. बदलाव जाँचो')}</h3>
              <p>
                {t(
                  'A graph algorithm finds one loop at a time. Pause a rule to simulate an exception. Suggestions are examples, not verified policies. Confirm them with the responsible office.',
                  'एल्गोरिदम एक बार में एक चक्कर दिखाता है। एक शर्त रोककर असर देखो। सुझाव उदाहरण हैं। संबंधित ऑफिस से पुष्टि करो।',
                )}
              </p>
              <h3>{t('3. Sort documents', '3. दस्तावेज़ छाँटो')}</h3>
              <p>
                {t(
                  'Try the built-in samples. Sorting uses filenames only. LoopMukt does not scan your documents.',
                  'उदाहरण आज़माओ। छँटाई सिर्फ़ फ़ाइल के नाम पर होती है। LoopMukt दस्तावेज़ स्कैन नहीं करता।',
                )}
              </p>
            </div>
          )}
        </Modal>
      )}
    </>
  );
}
createRoot(document.getElementById('root')!).render(<App />);
