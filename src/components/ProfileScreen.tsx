import type { ProfileQuestion } from '../types';
import { ChoiceGroup } from './ChoiceGroup';
import { StepHeading } from './StepHeading';
import { primaryButtonClass, secondaryButtonClass } from './styles';

type ProfileScreenProps = {
  question: ProfileQuestion;
  index: number;
  total: number;
  value: string | undefined;
  onChange: (value: string) => void;
  onBack: () => void;
  onNext: () => void;
};

export function ProfileScreen({
  question,
  index,
  total,
  value,
  onChange,
  onBack,
  onNext,
}: ProfileScreenProps) {
  const complete = Boolean(value);
  const current = index + 1;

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
        title="About your firm"
        progress={{
          current,
          total,
          label: `Question ${current} of ${total}`,
          valueText: `Question ${current} of ${total}`,
        }}
      />
      <div className="mt-6 rounded-lg border border-line bg-card p-5 sm:p-6">
        <ChoiceGroup
          name={question.id}
          legend={`${question.id}. ${question.text}`}
          options={question.options.map((option) => ({
            value: option,
            label: option,
          }))}
          value={value}
          onChange={onChange}
        />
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
            Choose an answer to continue.
          </p>
        )}
      </div>
    </form>
  );
}
