import {
  FileText,
  Wallet,
  Landmark,
  GraduationCap,
  Files,
  ScrollText,
  Repeat2,
  Check,
  ArrowRight,
  ChevronsDown,
  ArrowDown,
} from 'lucide-react';
import type { Rule } from './engine';
import type { Translate } from './cases';

function symbolFor(label: string) {
  if (/fee|फ़ीस/i.test(label)) return Wallet;
  if (/loan|aid|लोन|सहायता/i.test(label)) return Landmark;
  if (/enrollment|नामांकन|scholarship|स्कॉलरशिप/i.test(label)) return GraduationCap;
  if (/receipt|रसीद/i.test(label)) return ScrollText;
  if (/letter|लेटर|NOC/i.test(label)) return FileText;
  return Files;
}
export function MapPanel({
  t,
  rules,
  loop,
  order,
  sim,
  partial,
}: {
  t: Translate;
  rules: Rule[];
  loop: number[];
  order: string[];
  sim: boolean;
  partial: boolean;
}) {
  const labels = loop.map((i) => rules[i][0]);
  const large = labels.some((x) => x.length > 19);
  const n = loop.length;
  const triangle = n === 3 && !large;
  const pair = n === 2 && !large;
  return (
    <section className="panel map">
      <div className="mapTop">
        <h2>
          {n > 0 && partial
            ? t('One detected loop', 'मिला हुआ एक चक्कर')
            : t('Dependency map', 'निर्भरता का नक्शा')}
        </h2>
        <span className={'badge ' + (n ? 'bad' : 'good')} role="status">
          <i />
          {n ? t('Loop detected', 'चक्कर मिला') : t('No loop', 'चक्कर नहीं है')}
        </span>
      </div>
      {triangle || pair ? (
        <div className={'diagram ' + (pair ? 'pair' : '')}>
          <svg className="lines" viewBox="0 0 600 312" aria-hidden="true">
            <defs>
              <marker
                id="arr"
                viewBox="0 0 10 10"
                markerWidth="7"
                markerHeight="7"
                refX="8"
                refY="5"
                orient="auto-start-reverse"
              >
                <path
                  d="M1 1 8 5 1 9"
                  stroke="#ce593c"
                  fill="none"
                  strokeWidth="1.7"
                  strokeLinejoin="round"
                  strokeLinecap="round"
                />
              </marker>
            </defs>
            <g
              fill="none"
              stroke="#ce593c"
              strokeLinecap="round"
              strokeWidth="2.5"
              markerEnd="url(#arr)"
            >
              {triangle ? (
                <>
                  <path d="M381 56 Q480 56 480 193" />
                  <path d="M401 247 H219" />
                  <path d="M120 210 Q120 56 201 56" />
                </>
              ) : (
                <>
                  <path d="M120 119 C120 12 480 12 480 97" />
                  <path d="M480 193 C480 300 120 300 120 215" />
                </>
              )}
            </g>
          </svg>
          {labels.map((label, i) => {
            const Icon = symbolFor(label);
            return (
              <div className={'node n' + i} key={i}>
                <span>
                  <Icon size={23} />
                </span>
                {label}
              </div>
            );
          })}
          <div className="cycle">
            <Repeat2 strokeWidth={2.1} />
          </div>
        </div>
      ) : (
        <div className="path">
          <strong>
            {n
              ? t('One circular chain', 'एक चक्र')
              : sim
                ? t('Possible order if approved', 'मंज़ूरी मिले तो क्रम')
                : t('One possible order', 'एक संभावित क्रम')}
          </strong>
          {(n ? [...labels, labels[0]] : order).map((x, i) => (
            <div key={i}>
              {i > 0 && (
                <small>
                  <ArrowDown size={14} />
                  {n ? t('needs', 'के लिए चाहिए') : t('then', 'फिर')}
                </small>
              )}
              <div className="pathItem">
                {!n && <b>{i + 1}</b>}
                {x}
                {!n && i === 0 && <Check size={16} />}
              </div>
            </div>
          ))}
        </div>
      )}
      <div className="legend">
        {n ? (
          <>
            <ArrowRight size={18} />
            {t('Arrow points to what’s needed first', 'तीर उस काम की ओर है जो पहले करना होगा')}
          </>
        ) : (
          <>
            <ChevronsDown size={16} />
            {t('Start at the top and work down', 'ऊपर से शुरू करो')}
          </>
        )}
      </div>
    </section>
  );
}
