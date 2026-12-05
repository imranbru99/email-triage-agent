export function QueryBanner({ error, message, notice }: { error?: string; message?: string; notice?: string }) {
  const text = error || (notice === "forbidden" ? "That action is reserved for a role you do not hold." : message);
  if (!text) return null;
  const bad = Boolean(error) || notice === "forbidden";
  return (
    <p className={bad ? "banner bad" : "banner good"} role={bad ? "alert" : "status"}>
      {text}
    </p>
  );
}
