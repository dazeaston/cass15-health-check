import { ruleUrl } from '../data/questions';
import {
  RATING_LABEL,
  type AssessmentResult,
  type ScoredItem,
} from '../lib/scoring';
import type { OverallLevel, Rating } from '../types';
import { primaryButtonClass, secondaryButtonClass } from './styles';

const LEVEL_DETAIL: Record<OverallLevel, string> = {
  Ready: 'On these answers, every area is met.',
  'Nearly ready': 'The weakest area is partly met. No area is a gap or critical.',
  'Gaps to close': 'The weakest area is a gap. No area is critical.',
  'Urgent attention': 'At least one area is critical.',
};

const LEVEL_CLASS: Record<OverallLevel, string> = {
  Ready: 'border-emerald-800 bg-emerald-50 text-emerald-950',
  'Nearly ready': 'border-amber-800 bg-amber-50 text-amber-950',
  'Gaps to close': 'border-orange-800 bg-orange-50 text-orange-950',
  'Urgent attention': 'border-red-800 bg-red-50 text-red-950',
};

const RATING_CLASS: Record<Rating, string> = {
  met: 'border-emerald-800 bg-emerald-50 text-emerald-950',
  partial: 'border-amber-800 bg-amber-50 text-amber-950',
  gap: 'border-orange-800 bg-orange-50 text-orange-950',
  critical: 'border-red-800 bg-red-50 text-red-950',
};

type ReportScreenProps = {
  result: AssessmentResult;
  onBack: () => void;
  onRestart: () => void;
};

function formatPercent(value: number): string {
  return `${Math.round(value)}%`;
}

function RatingBadge({ rating }: { rating: Rating }) {
  return (
    <span
      className={`inline-flex items-center rounded-md border px-2 py-0.5 text-sm font-semibold ${RATING_CLASS[rating]}`}
    >
      {RATING_LABEL[rating]}
    </span>
  );
}

function RuleLinks({ ruleRefs }: { ruleRefs: string[] }) {
  return (
    <ul className="mt-2 flex flex-col gap-1">
      {ruleRefs.map((ruleRef) => (
        <li key={ruleRef}>
          <a
            href={ruleUrl(ruleRef)}
            className="font-medium text-navy underline underline-offset-2"
            target="_blank"
            rel="noopener noreferrer"
          >
            {ruleRef}
            <span className="sr-only"> (opens in a new tab)</span>
          </a>
        </li>
      ))}
    </ul>
  );
}

function ItemCard({ item }: { item: ScoredItem }) {
  return (
    <article className="rounded-lg border border-line bg-card p-4">
      <h3 className="flex flex-wrap items-center gap-2 text-lg font-semibold">
        <span>{item.id}</span>
        <RatingBadge rating={item.rating} />
      </h3>
      <p className="mt-1 text-sm text-muted">
        {item.letter}. {item.areaTitle}
      </p>
      <p className="mt-3">{item.text}</p>
      <dl className="mt-3 flex flex-col gap-3">
        <div>
          <dt className="font-semibold">Your answer</dt>
          <dd>{item.answer}</dd>
        </div>
        <div>
          <dt className="font-semibold">Finding</dt>
          <dd>{item.findingText}</dd>
        </div>
        <div>
          <dt className="font-semibold">Next step</dt>
          <dd>{item.nextStep}</dd>
        </div>
      </dl>
      <h4 className="mt-3 font-semibold">Rules</h4>
      <RuleLinks ruleRefs={item.ruleRefs} />
    </article>
  );
}

export function ReportScreen({ result, onBack, onRestart }: ReportScreenProps) {
  return (
    <div>
      <div className={`rounded-lg border p-5 sm:p-6 ${LEVEL_CLASS[result.overall]}`}>
        <p className="text-sm font-semibold">Your results</p>
        <h1
          id="step-heading"
          tabIndex={-1}
          className="mt-1 text-3xl font-semibold tracking-tight"
        >
          {result.overall}
        </h1>
        <p className="mt-3 text-lg font-medium">
          Health score {formatPercent(result.percent)}
        </p>
        <p className="mt-2">{LEVEL_DETAIL[result.overall]}</p>
      </div>
      <p className="mt-4 leading-relaxed">
        The health score is 100% when every question that applies to your firm
        is met. It falls as answers move from met, to partial, to gap, to
        critical. Questions that do not apply are left out.
      </p>
      <p className="mt-2 leading-relaxed">
        Rule links open the FCA Handbook in a new tab. They do not include your
        answers. Refreshing this page clears what you entered.
      </p>

      <section className="mt-8" aria-labelledby="area-summary">
        <h2 id="area-summary" className="text-xl font-semibold">
          Area summary
        </h2>
        <div className="mt-3 overflow-x-auto rounded-lg border border-line bg-card">
          <table className="w-full border-collapse text-left">
            <thead>
              <tr className="border-b border-line">
                <th scope="col" className="px-4 py-3 font-semibold">
                  Area
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Questions
                </th>
                <th scope="col" className="px-4 py-3 font-semibold">
                  Rating
                </th>
              </tr>
            </thead>
            <tbody>
              {result.areas.map((area) => (
                <tr key={area.letter} className="border-b border-line last:border-b-0">
                  <th scope="row" className="px-4 py-3 font-medium">
                    {area.letter}. {area.title}
                  </th>
                  <td className="px-4 py-3">{area.questionCount}</td>
                  <td className="px-4 py-3">
                    {area.rating ? (
                      <RatingBadge rating={area.rating} />
                    ) : (
                      <span className="font-semibold">Not answered</span>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="mt-8" aria-labelledby="priority-actions">
        <h2 id="priority-actions" className="text-xl font-semibold">
          Priority actions
        </h2>
        <p className="mt-2 text-muted">Critical items first, then gaps.</p>
        {result.priority.length === 0 ? (
          <p className="mt-3">No critical or gap items.</p>
        ) : (
          <div className="mt-3 flex flex-col gap-3">
            {result.priority.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </section>

      <section className="mt-8" aria-labelledby="partial-items">
        <h2 id="partial-items" className="text-xl font-semibold">
          Partial items
        </h2>
        {result.partials.length === 0 ? (
          <p className="mt-3">No partial items.</p>
        ) : (
          <div className="mt-3 flex flex-col gap-3">
            {result.partials.map((item) => (
              <ItemCard key={item.id} item={item} />
            ))}
          </div>
        )}
      </section>

      <section className="mt-8" aria-labelledby="met-areas">
        <h2 id="met-areas" className="text-xl font-semibold">
          Met areas
        </h2>
        {result.metAreas.length === 0 ? (
          <p className="mt-3">No area is fully met.</p>
        ) : (
          <ul className="mt-3 list-disc pl-5">
            {result.metAreas.map((area) => (
              <li key={area.letter}>
                {area.letter}. {area.title}
              </li>
            ))}
          </ul>
        )}
      </section>

      <section className="mt-8 rounded-lg border border-line bg-card p-5" aria-labelledby="disclaimer">
        <h2 id="disclaimer" className="text-xl font-semibold">
          Disclaimer
        </h2>
        <p className="mt-3 leading-relaxed">
          Demonstration only. Not legal or regulatory advice. This health check
          is a portfolio demonstration for Easton Operations. It does not review
          your firm, and it is not a substitute for the FCA Handbook or for
          advice from a qualified person. Findings are a plain-language reading
          of the questions in this demonstration. Check the Handbook for the
          current rule text.
        </p>
      </section>

      <nav aria-label="Report actions" className="mt-8 flex flex-wrap gap-3">
        <button type="button" className={secondaryButtonClass} onClick={onBack}>
          Back
        </button>
        <button type="button" className={primaryButtonClass} onClick={onRestart}>
          Start again
        </button>
      </nav>
    </div>
  );
}
