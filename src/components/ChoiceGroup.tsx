type Choice = {
  value: string;
  label: string;
};

type ChoiceGroupProps = {
  name: string;
  legend: string;
  options: readonly Choice[];
  value: string | undefined;
  onChange: (value: string) => void;
};

export function ChoiceGroup({
  name,
  legend,
  options,
  value,
  onChange,
}: ChoiceGroupProps) {
  return (
    <fieldset className="mt-6">
      <legend className="text-lg font-semibold text-ink">{legend}</legend>
      <div className="mt-3 flex flex-col gap-2">
        {options.map((option, index) => {
          const inputId = `${name}-option-${index}`;
          const selected = value === option.value;
          return (
            <label
              key={option.value}
              htmlFor={inputId}
              className={`flex cursor-pointer items-start gap-3 rounded-md border p-3 ${
                selected ? 'border-navy bg-paper' : 'border-line bg-card'
              }`}
            >
              <input
                id={inputId}
                type="radio"
                name={name}
                value={option.value}
                checked={selected}
                onChange={() => onChange(option.value)}
                className="mt-1 h-4 w-4 shrink-0"
              />
              <span>{option.label}</span>
            </label>
          );
        })}
      </div>
    </fieldset>
  );
}
