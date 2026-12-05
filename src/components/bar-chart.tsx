export function BarChart({
  title,
  rows,
}: {
  title: string;
  rows: { label: string; count: number; color: string }[];
}) {
  const max = Math.max(1, ...rows.map((row) => row.count));
  return (
    <figure className="chart">
      <figcaption className="serif" style={{ fontSize: "1.5rem" }}>
        {title}
      </figcaption>
      <ul>
        {rows.map((row) => (
          <li key={row.label}>
            <div className="chart-label">
              <span>{row.label}</span>
              <strong>{row.count}</strong>
            </div>
            <div className="chart-track">
              <div
                className="chart-bar"
                style={{
                  width: row.count === 0 ? "0%" : `${(row.count / max) * 100}%`,
                  background: row.color,
                }}
              />
            </div>
          </li>
        ))}
      </ul>
    </figure>
  );
}
