"use client";

export function ConfirmSubmit({
  action,
  fields,
  label,
  confirm,
  className = "btn btn-danger",
}: {
  action: (formData: FormData) => Promise<void>;
  fields: Record<string, string>;
  label: string;
  confirm: string;
  className?: string;
}) {
  return (
    <form
      action={action}
      onSubmit={(event) => {
        if (!window.confirm(confirm)) event.preventDefault();
      }}
    >
      {Object.entries(fields).map(([key, value]) => (
        <input key={key} type="hidden" name={key} value={value} />
      ))}
      <button className={className} type="submit">
        {label}
      </button>
    </form>
  );
}
