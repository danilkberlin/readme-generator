import { Icon } from '../icons/Icon';

/** Field label with optional help moved into a hover tooltip (keeps panels free of static text). */
export function FieldLabel({ htmlFor, label, help, id }: { htmlFor?: string; label: string; help?: string; id?: string }) {
  return (
    <span className="field-label-row">
      {htmlFor ? (
        <label htmlFor={htmlFor} id={id}>
          {label}
        </label>
      ) : (
        <span className="field-label" id={id}>
          {label}
        </span>
      )}
      {help && (
        <span className="tip-dot" data-tip={help} data-tip-pos="left" tabIndex={0} aria-label={help}>
          <Icon name="info" size={12} />
        </span>
      )}
    </span>
  );
}
