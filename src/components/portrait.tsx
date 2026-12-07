import type { OperatorId } from "@/game/types";

export function Portrait({ id, className }: { id: OperatorId; className?: string }) {
  const base = import.meta.env.BASE_URL || "/";
  return (
    <img
      src={`${base}portraits/${id}.jpg`}
      alt=""
      draggable={false}
      className={`bg-[#141820] object-cover ${className ?? ""}`}
    />
  );
}
