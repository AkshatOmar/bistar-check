import { STATUS_META } from "@/lib/status";
import type { PlaceStatus } from "@/lib/types";

export default function StatusBadge({
  status,
  pop = false,
}: {
  status: PlaceStatus;
  pop?: boolean;
}) {
  const meta = STATUS_META[status];
  return (
    <span
      className={`sticker inline-block rounded px-2 py-0.5 font-mono text-[11px] font-semibold tracking-wider ${pop ? "badge-pop" : ""}`}
      style={{ color: meta.color, background: meta.bg, border: `1px dashed ${meta.color}` }}
    >
      {meta.short}
    </span>
  );
}
