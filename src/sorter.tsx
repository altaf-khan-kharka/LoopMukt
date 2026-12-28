import { useRef, useState } from 'react';
import { FolderOpen, FileText, Download, Files, Trash2, Users, Upload } from 'lucide-react';
import { classify, type Entry } from './engine';
import type { Translate } from './cases';
import { checklist, checklistCsv, rosterIds } from './checklist';
import { Review } from './Review';
export function download(filename: string, contents: string, mime = 'text/plain') {
  const href = URL.createObjectURL(new Blob([contents], { type: mime + ';charset=utf-8' }));
  const a = document.createElement('a');
  a.href = href;
  a.download = filename;
  a.click();
  setTimeout(() => URL.revokeObjectURL(href), 3000);
}
const examples = [
  'STU101_admission.pdf',
  'STU101_fee.pdf',
  'STU102_marksheet.jpg',
  'STU102_fee.png',
  'STU102_payment.pdf',
  'STU103_scholarship.pdf',
  'scan_final.jpg',
];
export function Sorter({ t }: { t: Translate }) {
  const [files, setFiles] = useState<Entry[]>([]);
  const [msg, setMsg] = useState('');
  const input = useRef<HTMLInputElement>(null);
  const categories = [
    t('Admission', 'एडमिशन'),
    t('Fee receipt', 'फ़ीस रसीद'),
    t('Scholarship', 'स्कॉलरशिप'),
    t('Marksheet', 'मार्कशीट'),
    t('Bonafide', 'बोनाफ़ाइड'),
    t('Loan', 'लोन'),
  ];
  const [required, setRequired] = useState([0, 1]);
  const [roster, setRoster] = useState('');
  const [showRoster, setShowRoster] = useState(false);
  const ids = rosterIds(roster);
  const rosterError = ids.some((id) => id.length > 26) || ids.length > 100;
  const batch = checklist(files, required, rosterError ? [] : ids);
  const listHasData = files.length > 0 || ids.length > 0;
  const focusFile = (i: number) => {
    const target = document.getElementById('file-id-' + i);
    target?.scrollIntoView({ block: 'center' });
    target?.focus({ preventScroll: true });
  };
  function load(names: string[]) {
    const good = names.filter((n) => /\.(png|jpeg|jpg|pdf|webp)$/i.test(n));
    setFiles((old) => old.concat(good.map(classify)).slice(0, 100));
    setMsg(
      good.length + files.length > 100 || good.length < names.length
        ? t(
            'Some files were skipped. Use up to 100 supported names.',
            'कुछ फ़ाइलें छूट गईं। अधिकतम 100 मान्य नाम चुनें।',
          )
        : '',
    );
  }
  function change(i: number, edit: Partial<Entry>) {
    setFiles(files.map((f, j) => (i === j ? { ...f, ...edit } : f)));
  }
  return (
    <>
      <div className="heading">
        <div>
          <h1>{t('Document sorter', 'दस्तावेज़ छाँटो')}</h1>
          <p>
            {t(
              'Find missing documents and repeated types for each student.',
              'हर छात्र के अधूरे और दोहराए गए दस्तावेज़ पहचानो।',
            )}
          </p>
        </div>
        {files.length > 0 && (
          <button
            className="outline"
            onClick={() =>
              download(
                'loopmukt-index.json',
                JSON.stringify(
                  files.map((f, i) => ({
                    filename: f.name,
                    student: f.student.trim(),
                    category: categories[f.category] ?? null,
                    review: batch.needsReview.has(i),
                  })),
                  null,
                  2,
                ),
              )
            }
          >
            <Download />
            {t('Export index', 'सूची डाउनलोड करो')}
          </button>
        )}
      </div>
      <section className="panel sort">
        <div className="sortTop">
          <div>
            <h2>
              <FolderOpen />
              {t('Student files', 'छात्रों की फ़ाइलें')}
            </h2>
            <p>
              {t(
                'Use fictional names like STU101_fee.pdf. Only filenames are read. Files stay on this device.',
                'STU101_fee.pdf जैसे काल्पनिक नाम चुनो। सिर्फ़ नाम पढ़े जाते हैं। फ़ाइलें इसी डिवाइस पर रहती हैं।',
              )}
            </p>
          </div>
          <div className="actions">
            {!files.length && (
              <button className="outline" onClick={() => load(examples)}>
                <Files />
                {t('Try example', 'उदाहरण देखो')}
              </button>
            )}
            <button
              className="outline"
              aria-expanded={showRoster}
              aria-controls="class-list"
              onClick={() => setShowRoster(!showRoster)}
            >
              <Users />
              {t('Class list', 'छात्र सूची')}
              {ids.length > 0 ? ' (' + ids.length + ')' : ''}
            </button>
            <input
              ref={input}
              type="file"
              hidden
              multiple
              accept=".png,.jpg,.jpeg,.webp,.pdf"
              onChange={(e) => {
                load(Array.from(e.target.files ?? []).map((f) => f.name));
                e.target.value = '';
              }}
            />
            <button className="solid" onClick={() => input.current?.click()}>
              <Upload />
              {t('Choose files', 'फ़ाइलें चुनो')}
            </button>
          </div>
        </div>
        <div hidden={!showRoster} id="class-list" className="rosterBox">
          <label htmlFor="roster-ids">{t('Optional student IDs', 'छात्र ID जोड़ो (वैकल्पिक)')}</label>
          <p>
            {t(
              'Include students who have no files. Paste up to 100 fictional IDs, one per line or separated by commas.',
              'बिना फ़ाइल वाले छात्रों को भी शामिल करो। 100 तक काल्पनिक ID अलग लाइनों में या कॉमा से अलग करके लिखो।',
            )}
          </p>
          <textarea
            id="roster-ids"
            rows={2}
            placeholder="STU101, STU102, STU103, STU104"
            value={roster}
            onChange={(e) => setRoster(e.target.value)}
          />
          {roster && (
            <button className="quiet" onClick={() => setRoster('')}>
              {t('Clear IDs', 'ID हटाओ')}
            </button>
          )}
        </div>
        {rosterError && (
          <p role="alert">
            {t(
              'Class list excluded. Use up to 100 IDs with up to 26 characters each.',
              'छात्र सूची शामिल नहीं हुई। अधिकतम 100 ID लिखो, हर ID में 26 अक्षर तक।',
            )}
          </p>
        )}
        {msg && <p role="alert">{msg}</p>}
        {!listHasData ? (
          <div className="empty">
            <div className="sheet">
              <FileText />
            </div>
            <h3>{t('No filenames added yet', 'अभी कोई फ़ाइल नहीं चुनी')}</h3>
            <p>
              {t(
                'Choose Try example to check seven filenames, or add IDs from a class list.',
                'सात फ़ाइलों की जाँच के लिए उदाहरण देखो या छात्र सूची में ID लिखो।',
              )}
            </p>
          </div>
        ) : (
          <>
            <div className="counts">
              <strong>
                {files.length} {t('files', 'फ़ाइलें')} · {batch.students.length}{' '}
                {t('student groups', 'छात्र समूह')} · {batch.needsReview.size} {t('to review', 'जाँचने हैं')}
              </strong>
              <button
                className="quiet"
                onClick={() => {
                  setFiles([]);
                  setRoster('');
                  setShowRoster(false);
                  setRequired([0, 1]);
                  setMsg('');
                }}
              >
                {t('Clear list', 'सूची साफ़ करो')}
              </button>
            </div>
            {!rosterError && (
              <Review
                t={t}
                batch={batch}
                files={files}
                labels={categories}
                required={required}
                setRequired={setRequired}
                focusFile={focusFile}
                exportCsv={() =>
                  download(
                    'loopmukt-checklist.csv',
                    checklistCsv(batch, required, categories, t('en', 'hi') === 'hi'),
                    'text/csv',
                  )
                }
              />
            )}
            {files.length > 0 && (
              <h2 className="groupTitle">
                <FileText />
                {t('Review filenames', 'फ़ाइलों के नाम जाँचो')}
              </h2>
            )}
            {files.map((f, i) => (
              <div className="fileRow" key={i}>
                <span>
                  <FileText size={17} />
                  {f.name}
                </span>
                <input
                  id={'file-id-' + i}
                  aria-label={t('Student ID', 'छात्र ID') + ' ' + (i + 1)}
                  placeholder={t('Student ID', 'छात्र ID')}
                  maxLength={26}
                  value={f.student}
                  onChange={(e) => change(i, { student: e.target.value })}
                />
                <select
                  aria-label={t('Type', 'प्रकार') + ' ' + (i + 1)}
                  value={f.category}
                  onChange={(e) => change(i, { category: Number(e.target.value) })}
                >
                  <option value={-1}>{t('Select type', 'प्रकार चुनो')}</option>
                  {categories.map((c, j) => (
                    <option key={j} value={j}>
                      {c}
                    </option>
                  ))}
                </select>
                <span className={'flag ' + (batch.needsReview.has(i) ? 'warn' : '')}>
                  {!f.student.trim() || f.category < 0
                    ? t('Missing info', 'जानकारी अधूरी')
                    : batch.repeatedFiles.has(i)
                      ? t('Repeated type', 'दोहराया प्रकार')
                      : t('Grouped', 'समूह मिला')}
                </span>
                <button
                  className="icon"
                  aria-label={t('Remove from list', 'सूची से हटाओ') + ' ' + (i + 1)}
                  onClick={() => setFiles(files.filter((_, j) => i !== j))}
                >
                  <Trash2 />
                </button>
              </div>
            ))}
          </>
        )}
      </section>
    </>
  );
}
