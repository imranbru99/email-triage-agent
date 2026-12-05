import { titleCase } from "@/lib/constants";

export function Badge({ value, kind }: { value: string; kind?: string }) {
  const tone = (kind ?? value).toLowerCase();
  return <span className={`badge badge-${tone}`}>{titleCase(value)}</span>;
}
