import { primaryButtonClass } from './styles';

type StartScreenProps = {
  onStart: () => void;
};

export function StartScreen({ onStart }: StartScreenProps) {
  return (
    <div>
      <h1
        id="step-heading"
        tabIndex={-1}
        className="text-3xl font-semibold tracking-tight text-ink"
      >
        CASS 15 Safeguarding Health Check
      </h1>
      <div className="mt-6 rounded-lg border border-line bg-card p-5 sm:p-6">
        <p className="text-lg leading-relaxed">
          This self-assessment is for payments and e-money firms already subject
          to CASS 15, in force since 7 May 2026.
        </p>
        <p className="mt-3 text-lg leading-relaxed">
          It checks whether your current safeguarding practice meets the rules.
        </p>
        <p className="mt-5 rounded-md border border-line bg-paper px-3 py-2 font-medium">
          Demonstration only. Not legal or regulatory advice.
        </p>
        <p className="mt-4 leading-relaxed">
          Your answers never leave this browser. They are held in this page
          only, and they are lost if you refresh.
        </p>
        <button type="button" className={`${primaryButtonClass} mt-6`} onClick={onStart}>
          Start
        </button>
      </div>
    </div>
  );
}
