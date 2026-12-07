import { operatorById } from "@/game/content";
import { getAudio } from "@/game/audio";
import { usePit } from "@/game/store";

const TEXT: Record<string, string> = {
  alpha: "text-op-alpha",
  dread: "text-op-dread",
  vesper: "text-op-vesper",
  havoc: "text-op-havoc",
  kestrel: "text-op-kestrel",
  wraith: "text-op-wraith",
  pyre: "text-op-pyre",
  barrage: "text-op-barrage",
  cipher: "text-op-cipher",
  outlaw: "text-op-outlaw",
};

export function Results() {
  const result = usePit((s) => s.result);
  const rematch = usePit((s) => s.rematch);
  const lobby = usePit((s) => s.lobby);
  const best = usePit((s) => s.bestKills);
  const payout = usePit((s) => s.payout);
  if (!result) return null;
  const click = (fn: () => void) => {
    getAudio().ui();
    fn();
  };
  const title = result.won ? "PIT CHAMPION" : `PLACE ${result.place}`;

  return (
    <div className="flex h-dvh flex-col items-center overflow-y-auto bg-bg px-4 py-8">
      <p className="font-display text-xs tracking-widest text-accent">MATCH OVER</p>
      <h1 className="mt-2 text-center font-display text-5xl text-fg">{title}</h1>
      <p className="mt-2 text-muted">
        {result.kills} drops · {result.deaths} downs · {result.dealt.toLocaleString()} damage · best {best}
      </p>
      {payout ? (
        <p className="mt-1 font-display text-sm tracking-wide text-amber">
          +{payout.trophies} trophies · +{payout.coins} coins
          {payout.gems ? ` · +${payout.gems} gems` : ""}
        </p>
      ) : null}
      <ol className="mt-6 w-full max-w-md space-y-2">
        {result.rows.map((row, index) => (
          <li
            key={row.name}
            className={`flex items-center justify-between border px-3 py-3 ${row.isPlayer ? "border-primary bg-surface-2" : "border-border bg-surface"}`}
          >
            <span className="flex items-center gap-3">
              <span className="font-display text-xl text-muted">{index + 1}</span>
              <span>
                <span className={`block font-display ${TEXT[row.operator]}`}>{row.name}</span>
                <span className="text-xs text-muted">{operatorById(row.operator).role}</span>
              </span>
            </span>
            <span className="text-right text-sm">
              <span className="block font-display">{row.kills} K</span>
              <span className="text-xs text-muted">{row.deaths} D</span>
            </span>
          </li>
        ))}
      </ol>
      <div className="mt-6 grid w-full max-w-md gap-2">
        <button type="button" className="min-h-14 rounded-full bg-primary font-display text-lg tracking-wide text-primary-fg" onClick={() => click(rematch)}>
          REMATCH
        </button>
        <button type="button" className="min-h-12 rounded-full border border-white/15 font-display tracking-wide" onClick={() => click(lobby)}>
          LOBBY
        </button>
      </div>
    </div>
  );
}
