type StepHeadingProps = {
  kicker?: string;
  title: string;
  progress?: {
    current: number;
    total: number;
    label: string;
    valueText: string;
  };
};

export function StepHeading({ kicker, title, progress }: StepHeadingProps) {
  return (
    <div>
      {kicker ? (
        <p className="text-sm font-semibold text-navy">{kicker}</p>
      ) : null}
      <h1
        id="step-heading"
        tabIndex={-1}
        className="text-2xl font-semibold tracking-tight text-ink"
      >
        {title}
      </h1>
      {progress ? (
        <>
          <p
            className="mt-3 text-sm font-medium text-muted"
            role="progressbar"
            aria-valuemin={1}
            aria-valuemax={progress.total}
            aria-valuenow={progress.current}
            aria-valuetext={progress.valueText}
          >
            {progress.label}
          </p>
          <div className="mt-2 flex gap-1" aria-hidden="true">
            {Array.from({ length: progress.total }, (_, segment) => (
              <div
                key={segment}
                className={`h-2 flex-1 rounded-full ${
                  segment < progress.current ? 'bg-navy' : 'bg-line'
                }`}
              />
            ))}
          </div>
        </>
      ) : null}
    </div>
  );
}
