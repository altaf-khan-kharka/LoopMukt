import { useState } from 'react';
import { Check, ChevronRight, Download, ListChecks, Search, TriangleAlert } from 'lucide-react';
import type { Translate } from './cases';
import type { Entry } from './engine';
import { needsCheck, studentKey, type Batch } from './checklist';
import './review.css';

type Props = {
  t: Translate;
  batch: Batch;
  files: Entry[];
  labels: string[];
  required: number[];
  setRequired: (value: number[]) => void;
  exportCsv: () => void;
  focusFile: (i: number) => void;
};

export function Review({ t, batch, files, labels, required, setRequired, exportCsv, focusFile }: Props) {
  const [query, setQuery] = useState('');
  const [filter, setFilter] = useState('all');
  const { students, unassigned } = batch;
  const missing = students.filter((s) => s.missing.length > 0).length;
  const review = students.filter(needsCheck).length;
  const shown = students.filter(
    (s) =>
      s.id.includes(studentKey(query)) &&
      (filter === 'missing' ? s.missing.length > 0 : filter === 'review' ? needsCheck(s) : true),
  );
  const labelList = (indices: number[]) => indices.map((i) => labels[i]).join(', ');
  return (
    <section className="reviewBox" aria-labelledby="review-title">
      <div className="reviewHeader">
        <h2 id="review-title">
          <ListChecks />
          {t('Student checklist', 'छात्रों की चेकलिस्ट')}
        </h2>
        <button className="outline" onClick={exportCsv}>
          <Download />
          {t('Export all CSV', 'सभी की CSV')}
        </button>
      </div>
      <p>
        {t(
          'Select the documents your office requires. Results use filenames and your edits.',
          'अपने विभाग के ज़रूरी दस्तावेज़ चुनो। नतीजे फ़ाइल के नाम और तुम्हारे बदलावों पर आधारित हैं।',
        )}
      </p>
      <div role="group" aria-label={t('Required documents', 'ज़रूरी दस्तावेज़')} className="docTypes">
        {labels.map((name, i) => {
          const active = required.includes(i);
          return (
            <button
              key={i}
              aria-pressed={active}
              disabled={active && required.length === 1}
              title={
                active && required.length === 1
                  ? t('Keep at least one requirement', 'कम से कम एक दस्तावेज़ चुनो')
                  : undefined
              }
              onClick={() =>
                setRequired(
                  active ? required.filter((c) => c !== i) : [...required, i].sort((a, b) => a - b),
                )
              }
            >
              {active ? <Check size={15} /> : <span aria-hidden="true" className="choiceDot" />}
              {name}
            </button>
          );
        })}
      </div>
      {unassigned.length > 0 && (
        <div className="unassigned">
          <TriangleAlert size={16} />
          <span>
            {t('Files without an ID', 'बिना ID की फ़ाइलें')} ({unassigned.length}) ·{' '}
            {t(
              'Excluded from student counts. Assign them before following up.',
              'गिनती में शामिल नहीं हैं। संपर्क करने से पहले इनकी ID भरो।',
            )}
          </span>
          <button onClick={() => focusFile(unassigned[0])}>{t('Assign ID', 'ID भरो')}</button>
        </div>
      )}
      {students.length > 0 && (
        <>
          <div className="reviewTools">
            <div role="group" aria-label={t('Filter students', 'छात्र फ़िल्टर')} className="reviewTabs">
              {[
                ['all', t('All', 'सभी'), students.length],
                ['missing', t('Missing', 'अधूरे'), missing],
                ['review', t('Check types', 'प्रकार जाँचें'), review],
              ].map(([id, label, n]) => (
                <button key={id} aria-pressed={filter === id} onClick={() => setFilter(String(id))}>
                  {label} <b>{n}</b>
                </button>
              ))}
            </div>
            <label className="findStudent">
              <Search size={15} />
              <input
                type="search"
                aria-label={t('Search student ID', 'छात्र ID खोजो')}
                placeholder={t('Search student ID', 'छात्र ID खोजो')}
                value={query}
                onChange={(e) => setQuery(e.target.value)}
              />
            </label>
          </div>
          <div className="studentTable">
            <div className="studentColumns" aria-hidden="true">
              <span>{t('Student ID', 'छात्र ID')}</span>
              <span>{t('Required types found', 'ज़रूरी प्रकार मिले')}</span>
              <span>{t('Missing from list', 'सूची में नहीं मिले')}</span>
              <span>{t('Manual review', 'खुद जाँचें')}</span>
            </div>
            {shown.length === 0 && (
              <p className="noRows" role="status">
                {t('No students match these filters.', 'इन फ़िल्टर से कोई छात्र नहीं मिला।')}
              </p>
            )}
            {shown.map((s) => (
              <details key={s.id} className="studentLine">
                <summary>
                  <span className="studentNumber">
                    <ChevronRight size={15} />
                    {s.id.toUpperCase()}
                  </span>
                  <span className="foundCount" aria-label={t('Required types found', 'ज़रूरी प्रकार मिले')}>
                    <span className="countBar" aria-hidden="true">
                      <i style={{ width: (1 - s.missing.length / required.length) * 100 + '%' }} />
                    </span>
                    {required.length - s.missing.length}/{required.length}
                  </span>
                  <span className={s.missing.length ? 'gapText' : 'allFound'}>
                    {s.missing.length ? (
                      <>
                        <span className="mobileTag">{t('Missing · ', 'नहीं मिले · ')}</span>
                        {labelList(s.missing)}
                      </>
                    ) : (
                      <>
                        <Check size={14} />
                        {t('All listed', 'सभी मिले')}
                      </>
                    )}
                  </span>
                  <span className="manualReview">
                    {s.repeated.length > 0 && (
                      <span>
                        {t('Repeated · ', 'दोहराया · ')}
                        {labelList(s.repeated)}
                      </span>
                    )}
                    {s.unknown.length > 0 && (
                      <span>
                        {t('Unknown type', 'अज्ञात प्रकार')} ({s.unknown.length})
                      </span>
                    )}
                    {!needsCheck(s) && <span className="reviewDash">—</span>}
                  </span>
                </summary>
                <div className="studentFiles">
                  {s.files.length === 0 && (
                    <p>{t('No files assigned to this ID.', 'इस ID से कोई फ़ाइल नहीं जुड़ी।')}</p>
                  )}
                  {s.files.map((i) => (
                    <div key={i}>
                      <span>
                        {files[i].name} · {labels[files[i].category] ?? t('Select type', 'प्रकार चुनो')}
                      </span>
                      <button onClick={() => focusFile(i)}>
                        {t('Edit file entry', 'जानकारी बदलो')}
                      </button>
                    </div>
                  ))}
                </div>
              </details>
            ))}
          </div>
          <p className="reviewHint">
            {t(
              'Open a student row to see filenames. A repeated type may refer to two different documents.',
              'फ़ाइलों के नाम देखने के लिए छात्र की पंक्ति खोलो। एक प्रकार की दो फ़ाइलें अलग दस्तावेज़ भी हो सकती हैं।',
            )}
          </p>
        </>
      )}
    </section>
  );
}
