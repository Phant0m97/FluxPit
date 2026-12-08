import type { OperatorId } from "@/game/types";

const BUST_FRAMING: Record<OperatorId, number> = {
  alpha: 20,
  barrage: 35,
  cipher: 75,
  dread: 42,
  havoc: 22,
  kestrel: 42,
  outlaw: 35,
  pyre: 37,
  vesper: 22,
  wraith: 75,
};

export function Portrait({
  id,
  className,
  framing,
}: {
  id: OperatorId;
  className?: string;
  framing?: "bust";
}) {
  const base = import.meta.env.BASE_URL || "/";
  return (
    <img
      src={`${base}portraits/${id}.jpg`}
      alt=""
      draggable={false}
      className={`bg-[#141820] object-cover ${className ?? ""}`}
      style={framing === "bust" ? { transform: "scale(1.5)", transformOrigin: `50% ${BUST_FRAMING[id]}%` } : undefined}
    />
  );
}
