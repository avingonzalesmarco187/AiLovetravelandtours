import { cx } from "@/lib/classnames";
import { FIELD_LABEL } from "./FormField";

export interface CheckboxGroupProps<T extends string> {
  legend: string;
  name: string;
  options: readonly T[];
  values: readonly T[];
  onChange: (values: T[]) => void;
  className?: string;
}

export const CHECKBOX_TILE =
  "flex cursor-pointer items-center gap-4 rounded-xl border border-gold/15 bg-ink/40 px-4 py-2 text-sm leading-6 text-text transition-colors duration-300 hover:border-gold/40 has-checked:border-gold/60 has-checked:bg-gold/8";

export const CHECKBOX_INPUT = "size-4 shrink-0 cursor-pointer accent-gold";

/** Pick-any list of checkboxes in two columns. Keeps the chosen values in the options' order. */
export function CheckboxGroup<T extends string>({
  legend,
  name,
  options,
  values,
  onChange,
  className,
}: CheckboxGroupProps<T>) {
  const toggle = (option: T, isChecked: boolean) => {
    onChange(
      options.filter((candidate) =>
        candidate === option ? isChecked : values.includes(candidate),
      ),
    );
  };

  return (
    <fieldset className={cx("flex min-w-0 flex-col gap-2", className)}>
      <legend className={cx(FIELD_LABEL, "mb-2")}>
        {legend} <span className="font-normal text-muted normal-case">(optional)</span>
      </legend>
      <div className="grid gap-2 sm:grid-cols-2">
        {options.map((option) => (
          <label key={option} className={CHECKBOX_TILE}>
            <input
              type="checkbox"
              name={name}
              value={option}
              checked={values.includes(option)}
              onChange={(event) => toggle(option, event.target.checked)}
              className={CHECKBOX_INPUT}
            />
            {option}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
