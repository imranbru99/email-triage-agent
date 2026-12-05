export function Field({
  label,
  name,
  id,
  type = "text",
  defaultValue,
  required,
  hint,
  as = "input",
  children,
  rows = 6,
  autoComplete,
  placeholder,
}: {
  label: string;
  name: string;
  id?: string;
  type?: string;
  defaultValue?: string;
  required?: boolean;
  hint?: string;
  as?: "input" | "textarea" | "select";
  children?: React.ReactNode;
  rows?: number;
  autoComplete?: string;
  placeholder?: string;
}) {
  const fieldId = id ?? name;
  return (
    <label className="field" htmlFor={fieldId}>
      <span>{label}</span>
      {as === "textarea" ? (
        <textarea id={fieldId} name={name} defaultValue={defaultValue} required={required} rows={rows} placeholder={placeholder} />
      ) : as === "select" ? (
        <select id={fieldId} name={name} defaultValue={defaultValue} required={required}>
          {children}
        </select>
      ) : (
        <input
          id={fieldId}
          name={name}
          type={type}
          defaultValue={defaultValue}
          required={required}
          autoComplete={autoComplete}
          placeholder={placeholder}
        />
      )}
      {hint ? <small>{hint}</small> : null}
    </label>
  );
}
