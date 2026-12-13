import type { AreaGroup } from '../lib/scoring';
import type { Answers } from '../types';
import { ChoiceGroup } from './ChoiceGroup';
import { StepHeading } from './StepHeading';
import { primaryButtonClass, secondaryButtonClass } from './styles';

type QuestionScreenProps = {
  area: AreaGroup;
  index: number;
  total: number;
  answers: Answers;
  onChange: (questionId: string, value: string) => void;
  onBack: () => void;
  onNext: () => void;
};

export function QuestionScreen({
  area,
  index,
  total,
  answers,
  onChange,
  onBack,
  onNext,
}: QuestionScreenProps) {
  const complete = area.questions.every((question) => Boolean(answers[question.id]));
  const current = index + 1;
  const areaLabel = `${area.letter}. ${area.title}`;

  return (
    <form
      autoComplete="off"
      noValidate
      onSubmit={(event) => {
        event.preventDefault();
        if (complete) {
          onNext();
        }
      }}
    >
      <StepHeading
        title={areaLabel}
        progress={{
          current,
          total,
          label: `Area ${current} of ${total}`,
          valueText: `Area ${current} of ${total}: ${areaLabel}`,
        }}
      />
      <div className="mt-6 rounded-lg border border-line bg-card p-5 sm:p-6">
        {area.questions.map((question) => (
          <ChoiceGroup
            key={question.id}
            name={question.id}
            legend={`${question.id}. ${question.text}`}
            options={question.options.map((option) => ({
              value: option.label,
              label: option.label,
            }))}
            value={answers[question.id]}
            onChange={(value) => onChange(question.id, value)}
          />
        ))}
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3">
          <button type="button" className={secondaryButtonClass} onClick={onBack}>
            Back
          </button>
          <button
            type="submit"
            className={primaryButtonClass}
            disabled={!complete}
            aria-describedby={complete ? undefined : 'continue-hint'}
          >
            Next
          </button>
        </div>
        {complete ? null : (
          <p id="continue-hint" className="mt-3 text-sm text-muted">
            Answer every question on this screen to continue.
          </p>
        )}
      </div>
    </form>
  );
}
