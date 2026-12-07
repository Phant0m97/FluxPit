import { useEffect } from "react";
import { getAudio } from "@/game/audio";
import { usePit } from "@/game/store";
import { Lobby } from "@/components/lobby";
import { MatchView } from "@/components/match-view";
import { Results } from "@/components/results";

export function GameApp() {
  const screen = usePit((s) => s.screen);
  const hydrate = usePit((s) => s.hydrate);

  useEffect(() => {
    hydrate();
    const unlock = () => getAudio().unlock();
    window.addEventListener("pointerdown", unlock);
    return () => window.removeEventListener("pointerdown", unlock);
  }, [hydrate]);

  return (
    <main className="h-dvh overflow-hidden bg-bg text-fg">
      {screen === "lobby" && <Lobby />}
      {screen === "match" && <MatchView />}
      {screen === "results" && <Results />}
    </main>
  );
}
