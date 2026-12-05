import { DRAFT_STATUSES, FOLDERS, LABELS, PRIORITIES, TONES, titleCase } from "@/lib/constants";

function Options({ values }: { values: readonly string[] }) {
  return (
    <>
      {values.map((value) => (
        <option key={value} value={value}>
          {titleCase(value)}
        </option>
      ))}
    </>
  );
}

export function FolderOptions() {
  return <Options values={FOLDERS} />;
}
export function LabelOptions() {
  return <Options values={LABELS} />;
}
export function PriorityOptions() {
  return <Options values={PRIORITIES} />;
}
export function ToneOptions() {
  return <Options values={TONES} />;
}
export function DraftStatusOptions() {
  return <Options values={DRAFT_STATUSES} />;
}
