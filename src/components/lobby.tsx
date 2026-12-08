import { useEffect, useState, useSyncExternalStore } from "react";
import {
  Bot,
  Coins,
  Cpu,
  Crosshair,
  Flame,
  Gem,
  Ghost,
  Lock,
  Orbit,
  Rocket,
  Sword,
  Target,
  Trophy,
  Vibrate,
  Volume2,
  VolumeX,
  Zap,
} from "lucide-react";
import {
  GUNS,
  MAPS,
  MODES,
  OPERATORS,
  gunById,
  operatorById,
  operatorSheet,
  operatorUnlockAt,
  rewardBlurb,
  roadTrack,
  skinById,
  skinKey,
  skinsFor,
} from "@/game/content";
import { getAudio } from "@/game/audio";
import type { ClubCard, GunId, MapId, ModeId, OperatorId, SkinId } from "@/game/types";
import type { ClubMember } from "@/game/store";
import { getSession, hostRoom, joinRoom, setMeetHandler, subscribeSession } from "@/game/net";
import { usePit } from "@/game/store";
import { Portrait } from "@/components/portrait";
import { PreviewStage } from "@/components/preview-stage";

type Tab = "fight" | "brawlers" | "club" | "shop" | "path";

const ICONS = {
  alpha: Crosshair,
  dread: Bot,
  vesper: Zap,
  havoc: Orbit,
  kestrel: Target,
  wraith: Ghost,
  pyre: Flame,
  barrage: Rocket,
  cipher: Cpu,
  outlaw: Sword,
} as const;

const BORDER: Record<OperatorId, string> = {
  alpha: "border-op-alpha",
  dread: "border-op-dread",
  vesper: "border-op-vesper",
  havoc: "border-op-havoc",
  kestrel: "border-op-kestrel",
  wraith: "border-op-wraith",
  pyre: "border-op-pyre",
  barrage: "border-op-barrage",
  cipher: "border-op-cipher",
  outlaw: "border-op-outlaw",
};

const MULTIPLAYER_AVAILABLE = import.meta.env.VITE_STATIC_EXPORT !== "true";

const TEXT: Record<OperatorId, string> = {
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

export function Lobby() {
  const [tab, setTab] = useState<Tab>("fight");
  const [inspect, setInspect] = useState<OperatorId | null>(null);
  const [picker, setPicker] = useState(false);
  const [online, setOnline] = useState(false);
  const [joinCode, setJoinCode] = useState("");
  const net = useSyncExternalStore(subscribeSession, getSession, getSession);
  const operatorId = usePit((s) => s.operatorId);
  const gunId = usePit((s) => s.gunId);
  const mapId = usePit((s) => s.mapId);
  const modeId = usePit((s) => s.modeId);
  const skinId = usePit((s) => s.skinId);
  const bestKills = usePit((s) => s.bestKills);
  const wins = usePit((s) => s.wins);
  const trophies = usePit((s) => s.trophies);
  const username = usePit((s) => s.username);
  const club = usePit((s) => s.club);
  const clubRole = usePit((s) => s.clubRole);
  const clubMembers = usePit((s) => s.clubMembers);
  const setUsername = usePit((s) => s.setUsername);
  const createClub = usePit((s) => s.createClub);
  const joinClub = usePit((s) => s.joinClub);
  const leaveClub = usePit((s) => s.leaveClub);
  const rememberMate = usePit((s) => s.rememberMate);
  const coins = usePit((s) => s.coins);
  const gems = usePit((s) => s.gems);
  const spentCents = usePit((s) => s.spentCents);
  const unlocked = usePit((s) => s.unlocked);
  const owned = usePit((s) => s.owned);
  const claimed = usePit((s) => s.claimed);
  const purchased = usePit((s) => s.purchased);
  const muted = usePit((s) => s.muted);
  const shake = usePit((s) => s.shake);
  const setOperator = usePit((s) => s.setOperator);
  const setGun = usePit((s) => s.setGun);
  const setMap = usePit((s) => s.setMap);
  const setMode = usePit((s) => s.setMode);
  const equipSkin = usePit((s) => s.equipSkin);
  const buySkin = usePit((s) => s.buySkin);
  const buyOffer = usePit((s) => s.buyOffer);
  const toggleMuted = usePit((s) => s.toggleMuted);
  const toggleShake = usePit((s) => s.toggleShake);
  const deploy = usePit((s) => s.deploy);
  const op = operatorById(operatorId);
  const viewed = inspect ?? operatorId;
  const callsign = club ? `${club.tag} ${username}` : username;

  useEffect(() => {
    setMeetHandler((peer) => {
      if (!peer.club || !club || peer.club.code !== club.code) return;
      const mate = peer.name.replace(/^[A-Z0-9]{2,4}\s+/, "");
      rememberMate(mate, peer.trophies ?? 0);
    });
    return () => setMeetHandler(null);
  }, [club, rememberMate]);

  const click = (fn: () => void) => {
    getAudio().unlock();
    getAudio().ui();
    fn();
  };

  return (
    <div className={`pit-app flex h-dvh flex-col ${tab === "fight" ? "pit-home" : ""}`}>
      <header className="flex items-center justify-between gap-2 px-3 py-2">
        <button type="button" className="flex min-w-0 items-center gap-2 text-left" onClick={() => click(() => setTab("club"))}>
          <Portrait id={operatorId} className="size-11 rounded-2xl" />
          <span className="min-w-0">
            <span className="block truncate font-display text-lg leading-none text-white">{username}</span>
            <span className="block truncate text-[11px] text-white/60">
              {club ? `${club.tag} · ${club.name}` : "No club"} · {trophies}
            </span>
          </span>
        </button>
        <div className="flex items-center gap-2">
          <button
            type="button"
            className="flex min-h-11 items-center gap-1 rounded-full bg-black/40 px-3 text-sm text-white"
            onClick={() => click(() => setTab("shop"))}
          >
            <Coins className="size-4 text-amber" />
            {coins}
          </button>
          <button
            type="button"
            className="flex min-h-11 items-center gap-1 rounded-full bg-black/40 px-3 text-sm text-accent"
            onClick={() => click(() => setTab("shop"))}
          >
            <Gem className="size-4" />
            {gems}
          </button>
          <button
            type="button"
            aria-label={muted ? "Unmute" : "Mute"}
            className="grid size-11 place-items-center rounded-full bg-black/40 text-white"
            onClick={() => click(toggleMuted)}
          >
            {muted ? <VolumeX className="size-5" /> : <Volume2 className="size-5" />}
          </button>
          <button
            type="button"
            aria-pressed={shake}
            aria-label="Toggle screen shake"
            className={`hidden size-11 place-items-center rounded-full bg-black/40 sm:grid ${shake ? "text-accent" : "text-white/60"}`}
            onClick={() => click(toggleShake)}
          >
            <Vibrate className="size-5" />
          </button>
        </div>
      </header>

      {tab === "shop" ? (
        <Shop
          gems={gems}
          coins={coins}
          spentCents={spentCents}
          purchased={purchased}
          unlocked={unlocked}
          owned={owned}
          onBuy={(id) => {
            getAudio().unlock();
            getAudio().ui();
            return buyOffer(id);
          }}
          onBuySkin={(id) => {
            getAudio().unlock();
            getAudio().ui();
            return buySkin(id);
          }}
          operatorId={operatorId}
        />
      ) : tab === "path" ? (
        <Road trophies={trophies} claimed={claimed} />
      ) : tab === "club" ? (
        <ClubPanel
          username={username}
          trophies={trophies}
          club={club}
          role={clubRole}
          members={clubMembers}
          portrait={operatorId}
          onName={(name) => setUsername(name)}
          onCreate={(name) => createClub(name)}
          onJoin={(card) => joinClub(card)}
          onLeave={() => leaveClub()}
          onPath={() => setTab("path")}
        />
      ) : (
        <div className="flex min-h-0 flex-1 flex-col gap-3 overflow-y-auto p-3 md:flex-row md:overflow-hidden md:p-4">
          {tab === "brawlers" ? (
            <section className="order-2 min-w-0 md:order-1 md:flex md:w-56 md:flex-col">
              <p className="mb-2 font-display text-xs tracking-wide text-white/70">Brawlers</p>
              <div className="flex gap-2 overflow-x-auto pb-1 md:flex-1 md:flex-col md:overflow-y-auto">
                {OPERATORS.map((item) => {
                  const Icon = ICONS[item.id];
                  const on = item.id === viewed;
                  const open = unlocked.includes(item.id);
                  const need = operatorUnlockAt(item.id);
                  return (
                    <button
                      key={item.id}
                      type="button"
                      onClick={() =>
                        click(() => {
                          setInspect(item.id);
                          if (open) setOperator(item.id);
                        })
                      }
                      className={`flex min-h-[5.5rem] w-40 shrink-0 items-center gap-2 rounded-2xl border bg-[#121826] p-2 text-left md:w-auto ${on ? "border-amber" : "border-white/10"} ${open ? "" : "opacity-70"}`}
                    >
                      <span className="relative h-[4.4rem] w-14 shrink-0 overflow-hidden rounded-xl">
                        <Portrait id={item.id} className="h-full w-full" framing="bust" />
                        {open ? null : (
                          <span className="absolute inset-0 grid place-items-center bg-black/55 text-white">
                            <Lock className="size-4" />
                          </span>
                        )}
                      </span>
                      <span className="min-w-0">
                        <span className="block truncate font-display text-sm tracking-wide">{item.name}</span>
                        <span className="block text-xs text-muted">{open ? item.role : `${need ?? "—"} trophies`}</span>
                      </span>
                      <Icon className="sr-only" />
                    </button>
                  );
                })}
              </div>
            </section>
          ) : null}

          <section className="relative order-1 flex min-h-0 flex-1 flex-col md:order-2">
            <div className="relative min-h-56 flex-1 overflow-hidden rounded-[1.6rem] border border-white/10 bg-gradient-to-b from-[#1c283d] to-[#101722]">
              <PreviewStage
                operator={viewed}
                gun={operatorById(viewed).gun}
                skin={viewed === operatorId ? skinId : "stock"}
              />
              <div className="pointer-events-none absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/70 to-transparent p-4">
                <p className="font-display text-xs tracking-wide text-white/70">{operatorById(viewed).role}</p>
                <h2 className="font-display text-4xl leading-none text-white">{operatorById(viewed).name}</h2>
              </div>
              {tab === "brawlers" ? (
                <Portrait
                  id={viewed}
                  className="pointer-events-none absolute top-3 left-3 z-10 h-28 w-[5.4rem] rounded-2xl border border-white/25 shadow-[0_12px_30px_rgba(0,0,0,0.45)]"
                />
              ) : null}
            </div>
          </section>

          {tab === "brawlers" ? (
            <aside className="order-3 flex w-full shrink-0 flex-col gap-3 md:w-[22rem] md:overflow-y-auto">
              <SpecialistSheet id={viewed} locked={!unlocked.includes(viewed)} />
              <SkinList
                operatorId={operatorId}
                skinId={skinId}
                owned={owned}
                onEquip={(id) => click(() => equipSkin(id))}
                onBuy={(id) => click(() => buySkin(id))}
              />
            </aside>
          ) : null}
        </div>
      )}

      {tab === "fight" ? (
        <button
          type="button"
          className="fixed right-3 z-30 min-h-14 rounded-full bg-amber px-7 font-display text-2xl tracking-wide text-amber-fg shadow-[0_10px_24px_rgba(0,0,0,0.35)] bottom-[calc(4.25rem+env(safe-area-inset-bottom))]"
          onClick={() => click(() => setPicker(true))}
        >
          Play
        </button>
      ) : null}

      {picker ? (
        <ModeSheet
          modeId={modeId}
          mapId={mapId}
          multiplayerAvailable={MULTIPLAYER_AVAILABLE}
          online={online}
          joinCode={joinCode}
          note={net?.note ?? ""}
          roomCode={net?.code ?? ""}
          onMode={(id) => setMode(id)}
          onMap={(id) => setMap(id)}
          onSolo={() => {
            setPicker(false);
            deploy();
          }}
          onOnline={() => setOnline(true)}
          onBack={() => setOnline(false)}
          onClose={() => {
            setPicker(false);
            setOnline(false);
          }}
          onHost={() =>
            hostRoom({ operator: operatorId, gun: op.gun, name: callsign, trophies, club }, mapId, modeId, () => {
              setPicker(false);
              deploy();
            })
          }
          onJoin={() =>
            joinRoom(joinCode, { operator: operatorId, gun: op.gun, name: callsign, trophies, club }, () => {
              const live = getSession();
              if (live?.map) setMap(live.map);
              if (live?.mode) setMode(live.mode);
              setPicker(false);
              deploy();
            })
          }
          onCode={setJoinCode}
        />
      ) : null}

      <nav className="grid grid-cols-4 gap-1 border-t border-white/10 bg-[#0c1c36]/95 px-2 pt-2 pb-[max(0.5rem,env(safe-area-inset-bottom))]">
        {(
          [
            ["fight", "Home"],
            ["brawlers", "Crew"],
            ["club", "Club"],
            ["shop", "Shop"],
          ] as const
        ).map(([id, label]) => (
          <button
            key={id}
            type="button"
            onClick={() => click(() => setTab(id))}
            className={`min-h-12 rounded-xl font-display text-sm tracking-wide ${tab === id ? "bg-white text-[#12151e]" : "text-white/60"}`}
          >
            {label}
          </button>
        ))}
      </nav>
    </div>
  );
}

function ClubPanel({
  username,
  trophies,
  club,
  role,
  members,
  portrait,
  onName,
  onCreate,
  onJoin,
  onLeave,
  onPath,
}: {
  username: string;
  trophies: number;
  club: ClubCard | null;
  role: "chief" | "member";
  members: ClubMember[];
  portrait: OperatorId;
  onName: (name: string) => void;
  onCreate: (name: string) => void;
  onJoin: (card: string) => boolean;
  onLeave: () => void;
  onPath: () => void;
}) {
  const [draft, setDraft] = useState(username);
  const [clubName, setClubName] = useState("");
  const [card, setCard] = useState("");
  const [note, setNote] = useState("");
  const share = club ? `${club.code}|${club.tag}|${club.name}` : "";
  return (
    <div className="min-h-0 flex-1 overflow-y-auto p-4">
      <div className="mb-4 flex items-center gap-3">
        <Portrait id={portrait} className="h-16 w-14 rounded-2xl" />
        <div>
          <p className="font-display text-2xl leading-none">{username}</p>
          <button type="button" className="mt-1 text-sm text-amber" onClick={onPath}>
            {trophies} trophies
          </button>
        </div>
      </div>
      <label className="block text-xs text-white/60">
        Username
        <input
          value={draft}
          maxLength={14}
          onChange={(e) => setDraft(e.target.value)}
          className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-3 text-base text-white"
        />
      </label>
      <button
        type="button"
        className="mt-2 min-h-11 rounded-full bg-white px-4 font-display text-sm text-[#12151e]"
        onClick={() => onName(draft)}
      >
        Save name
      </button>

      {club ? (
        <section className="mt-6 rounded-2xl border border-white/10 bg-white/5 p-4">
          <p className="font-display text-xs tracking-wide text-amber">{club.tag}</p>
          <h2 className="font-display text-3xl leading-none">{club.name}</h2>
          <p className="mt-1 text-sm text-white/60">
            {role === "chief" ? "Chief" : "Member"} · code {club.code}
          </p>
          <p className="mt-3 break-all rounded-xl bg-black/30 px-3 py-2 font-mono text-sm">{share}</p>
          <p className="mt-2 text-xs text-white/50">Friends paste that card to join this club.</p>
          <ul className="mt-4 space-y-2">
            {members.map((member) => (
              <li key={member.name} className="flex items-center justify-between text-sm">
                <span>
                  {member.name}
                  <span className="ml-2 text-xs text-white/40">{member.role}</span>
                </span>
                <span className="text-amber">{member.trophies}</span>
              </li>
            ))}
          </ul>
          <button type="button" className="mt-4 text-sm text-white/60" onClick={onLeave}>
            Leave club
          </button>
        </section>
      ) : (
        <section className="mt-6 space-y-3">
          <label className="block text-xs text-white/60">
            New club
            <input
              value={clubName}
              maxLength={18}
              onChange={(e) => setClubName(e.target.value)}
              placeholder="Club name"
              className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-3 text-white"
            />
          </label>
          <button
            type="button"
            className="min-h-11 rounded-full bg-amber px-4 font-display text-[#2a1800]"
            onClick={() => onCreate(clubName)}
          >
            Create club
          </button>
          <label className="block text-xs text-white/60">
            Join with a club card
            <input
              value={card}
              onChange={(e) => setCard(e.target.value)}
              placeholder="CODE|TAG|Name"
              className="mt-1 w-full rounded-xl border border-white/10 bg-white/5 px-3 py-3 text-white"
            />
          </label>
          <button
            type="button"
            className="min-h-11 rounded-full border border-white/20 px-4 font-display"
            onClick={() => setNote(onJoin(card) ? "Joined" : "Card looks wrong")}
          >
            Join club
          </button>
          {note ? <p className="text-sm text-white/60">{note}</p> : null}
        </section>
      )}
    </div>
  );
}

function ModeSheet({
  modeId,
  mapId,
  multiplayerAvailable,
  online,
  joinCode,
  note,
  roomCode,
  onMode,
  onMap,
  onSolo,
  onOnline,
  onBack,
  onClose,
  onHost,
  onJoin,
  onCode,
}: {
  modeId: ModeId;
  mapId: MapId;
  multiplayerAvailable: boolean;
  online: boolean;
  joinCode: string;
  note: string;
  roomCode: string;
  onMode: (id: ModeId) => void;
  onMap: (id: MapId) => void;
  onSolo: () => void;
  onOnline: () => void;
  onBack: () => void;
  onClose: () => void;
  onHost: () => void;
  onJoin: () => void;
  onCode: (code: string) => void;
}) {
  return (
    <div className="fixed inset-0 z-40 flex flex-col bg-[#0c121c]">
      <header className="flex items-center justify-between px-4 py-3">
        <button type="button" className="font-display text-sm text-white/70" onClick={online ? onBack : onClose}>
          {online ? "Back" : "Close"}
        </button>
        <p className="font-display text-lg">{online ? "Online" : "Choose a mode"}</p>
        <span className="w-12" />
      </header>
      {online ? (
        <div className="flex flex-1 flex-col gap-3 p-4">
          <button type="button" className="min-h-14 rounded-2xl bg-amber font-display text-xl text-amber-fg" onClick={onHost}>
            Host a room
          </button>
          {roomCode ? <p className="text-center font-display text-4xl tracking-[0.3em] text-white">{roomCode}</p> : null}
          <p className="text-center text-sm text-white/60">{note || "Share the code with a friend on another phone."}</p>
          <label className="mt-4 text-xs text-white/60">
            Join with a code
            <input
              value={joinCode}
              onChange={(e) => onCode(e.target.value.toUpperCase())}
              maxLength={4}
              className="mt-1 w-full rounded-xl border border-white/15 bg-white/5 px-3 py-3 font-display text-2xl tracking-[0.3em] text-white"
              placeholder="CODE"
            />
          </label>
          <button type="button" className="min-h-12 rounded-full border border-white/20 font-display text-white" onClick={onJoin}>
            Join
          </button>
        </div>
      ) : (
        <>
          <div className="min-h-0 flex-1 space-y-2 overflow-y-auto px-3 pb-3">
            {MODES.map((mode) => {
              const on = mode.id === modeId;
              return (
                <button
                  key={mode.id}
                  type="button"
                  onClick={() => onMode(mode.id)}
                  className={`w-full rounded-2xl border p-4 text-left ${on ? "border-amber bg-white text-[#1a1204]" : "border-white/10 bg-white/5 text-white"}`}
                >
                  <span className="block font-display text-2xl leading-none">{mode.name}</span>
                  <span className={`mt-1 block text-sm ${on ? "text-[#1a1204]/70" : "text-white/60"}`}>{mode.blurb}</span>
                </button>
              );
            })}
          </div>
          <div className="border-t border-white/10 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))]">
            <div className="mb-3 flex gap-2 overflow-x-auto">
              {MAPS.map((map) => (
                <button
                  key={map.id}
                  type="button"
                  onClick={() => onMap(map.id)}
                  className={`shrink-0 rounded-full px-3 py-2 text-sm ${map.id === mapId ? "bg-white text-[#12151e]" : "bg-white/10 text-white"}`}
                >
                  {map.name}
                </button>
              ))}
            </div>
            <div className={`grid ${multiplayerAvailable ? "grid-cols-2" : "grid-cols-1"} gap-2`}>
              {multiplayerAvailable ? (
                <button type="button" className="min-h-12 rounded-full border border-white/20 font-display text-white" onClick={onOnline}>
                  Online
                </button>
              ) : null}
              <button type="button" className="min-h-12 rounded-full bg-amber font-display text-lg text-amber-fg" onClick={onSolo}>
                Solo
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

function Shop({
  gems,
  coins,
  spentCents,
  purchased,
  unlocked,
  owned,
  operatorId,
  onBuy,
  onBuySkin,
}: {
  gems: number;
  coins: number;
  spentCents: number;
  purchased: string[];
  unlocked: string[];
  owned: string[];
  operatorId: OperatorId;
  onBuy: (id: string) => "ok" | "poor" | "owned";
  onBuySkin: (id: SkinId) => boolean;
}) {
  const [ask, setAsk] = useState<{ id: string; title: string; price: string; skin?: SkinId; usd?: number } | null>(null);
  const [note, setNote] = useState("");
  const packs = [
    { id: "welcome", title: "Welcome pack", blurb: "80 gems. Once per pit.", price: purchased.includes("welcome") ? "OWNED" : "FREE" },
    { id: "gems-20", title: "Gem chip", blurb: "20 gems", price: "180 COINS" },
    { id: "gems-60", title: "Gem stack", blurb: "60 gems", price: "480 COINS" },
    { id: "coins-150", title: "Coin pouch", blurb: "150 coins", price: "6 GEMS" },
    { id: "coins-400", title: "Coin crate", blurb: "400 coins", price: "14 GEMS" },
  ];
  const cash = [
    { id: "cash-099", title: "Spark", blurb: "40 gems", price: "$0.99", usd: 0.99 },
    { id: "cash-499", title: "Pit pass", blurb: "220 gems · 400 coins", price: "$4.99", usd: 4.99 },
    { id: "cash-999", title: "Vault", blurb: "500 gems · 1,200 coins", price: "$9.99", usd: 9.99 },
    { id: "cash-1999", title: "Founder", blurb: "1,200 gems · 3,000 coins", price: "$19.99", usd: 19.99 },
  ];

  const confirm = () => {
    if (!ask) return;
    const result = ask.skin ? (onBuySkin(ask.skin) ? "ok" : "poor") : onBuy(ask.id);
    setNote(result === "ok" ? `Bought ${ask.title}` : result === "owned" ? "Already owned" : "Not enough currency");
    setAsk(null);
  };

  return (
    <div className="min-h-0 flex-1 overflow-y-auto p-3 md:p-5">
      <div className="mb-3 flex items-end justify-between gap-3">
        <div>
          <p className="font-display text-xs tracking-[0.28em] text-amber">SHOP</p>
          <h2 className="font-display text-4xl text-white">Offers</h2>
        </div>
        <p className="text-right text-xs text-white/70">
          {gems} gems · {coins} coins
          <br />
          {note || `Spent $${(spentCents / 100).toFixed(2)}`}
        </p>
      </div>
      <p className="mb-2 font-display text-xs tracking-[0.22em] text-amber">REAL MONEY</p>
      <div className="mb-4 grid grid-cols-2 gap-2 md:grid-cols-4">
        {cash.map((pack) => (
          <button
            key={pack.id}
            type="button"
            onClick={() => setAsk(pack)}
            className="rounded-2xl border border-amber/40 bg-amber/10 p-3 text-left text-white"
          >
            <p className="font-display text-lg leading-none">{pack.title}</p>
            <p className="mt-1 text-xs text-white/70">{pack.blurb}</p>
            <span className="mt-3 inline-block rounded-full bg-amber px-3 py-1 font-display text-xs text-amber-fg">{pack.price}</span>
          </button>
        ))}
      </div>
      <div className="grid grid-cols-2 gap-2 md:grid-cols-3">
        {packs.map((pack) => (
          <button
            key={pack.id}
            type="button"
            onClick={() => pack.price !== "OWNED" && setAsk(pack)}
            className="rounded-2xl border border-white/10 bg-white/5 p-3 text-left text-white"
          >
            <Gem className="size-6 text-accent" />
            <p className="mt-2 font-display text-lg leading-none">{pack.title}</p>
            <p className="mt-1 text-xs text-white/70">{pack.blurb}</p>
            <span className="mt-3 inline-block rounded-full bg-amber px-3 py-1 font-display text-xs text-amber-fg">{pack.price}</span>
          </button>
        ))}
        {OPERATORS.filter((op) => !unlocked.includes(op.id)).map((op) => (
          <button
            key={op.id}
            type="button"
            onClick={() => setAsk({ id: `op:${op.id}`, title: op.name, price: "20 GEMS" })}
            className="rounded-2xl border border-primary/40 bg-white/5 p-3 text-left text-white"
          >
            <Lock className="size-6 text-amber" />
            <p className="mt-2 font-display text-lg leading-none">{op.name}</p>
            <p className="mt-1 text-xs text-white/70">Unlock this brawler now.</p>
            <span className="mt-3 inline-block rounded-full bg-amber px-3 py-1 font-display text-xs text-amber-fg">20 GEMS</span>
          </button>
        ))}
        {skinsFor(operatorId)
          .filter((skin) => skin.source.kind === "coins" || skin.source.kind === "gems")
          .map((skin) => {
            const has = owned.includes(skinKey(operatorId, skin.id));
            const price = skin.source.kind === "coins" ? `${skin.source.cost} COINS` : skin.source.kind === "gems" ? `${skin.source.cost} GEMS` : "";
            return (
              <button
                key={skin.id}
                type="button"
                onClick={() => !has && setAsk({ id: skin.id, title: skin.name, price, skin: skin.id })}
                className="rounded-2xl border border-white/10 bg-white/5 p-3 text-left text-white"
              >
                <p className="font-display text-[10px] tracking-widest text-amber">SKIN</p>
                <p className="mt-1 font-display text-lg leading-none">{skin.name}</p>
                <p className="mt-1 text-xs text-white/70">{skin.blurb}</p>
                <span className="mt-3 inline-block rounded-full bg-amber px-3 py-1 font-display text-xs text-amber-fg">{has ? "OWNED" : price}</span>
              </button>
            );
          })}
      </div>
      {ask ? (
        <div className="fixed inset-0 z-40 grid place-items-center bg-black/65 p-4">
          <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-[#141b2a] p-5 text-white">
            <p className="font-display text-xs tracking-[0.22em] text-amber">PURCHASE</p>
            <h3 className="font-display text-3xl">{ask.title}</h3>
            <p className="mt-1 text-sm text-white/75">
              {ask.usd
                ? `Pay ${ask.price}. This build records the purchase and adds the pack. It cannot charge a card.`
                : `Spend ${ask.price}. In-game currency only.`}
            </p>
            <div className="mt-4 grid grid-cols-2 gap-2">
              <button type="button" className="min-h-12 rounded-full bg-white/15 font-display" onClick={() => setAsk(null)}>
                CANCEL
              </button>
              <button type="button" className="min-h-12 rounded-full bg-amber font-display text-amber-fg" onClick={confirm}>
                BUY
              </button>
            </div>
          </div>
        </div>
      ) : null}
    </div>
  );
}

function SpecialistSheet({ id, locked }: { id: OperatorId; locked: boolean }) {
  const op = operatorById(id);
  const sheet = operatorSheet(id);
  const need = operatorUnlockAt(id);
  return (
    <div className="border border-border bg-[#0b0d12]">
      <div className="flex items-center justify-between bg-surface-2 px-3 py-1.5">
        <span className="font-display text-xs tracking-[0.22em] text-fg">SPECIALIST</span>
        <span className={`font-display text-[10px] tracking-widest ${TEXT[id]}`}>{op.role.toUpperCase()}</span>
      </div>
      <div className="space-y-1.5 p-3">
        <Stat label="HEALTH" value={sheet.health} />
        <Stat label="SPEED" value={sheet.speed} />
        <Stat label="DAMAGE" value={sheet.damage} />
        <Stat label="RANGE" value={sheet.range} />
        <Stat label="SUPER" value={sheet.utility} />
        <p className="pt-1 font-display text-[10px] tracking-[0.18em] text-fg">
          {op.superName.toUpperCase()}
        </p>
        <ul className="space-y-1">
          {sheet.lines.map((line) => (
            <li key={line} className="text-xs leading-snug text-muted">
              {line}
            </li>
          ))}
        </ul>
        {locked ? (
          <p className="font-display text-[10px] tracking-widest text-amber">LOCKED · {need} TROPHIES</p>
        ) : null}
      </div>
    </div>
  );
}

function ClassMenu({
  gunId,
  signature,
  onPick,
}: {
  gunId: GunId;
  signature: GunId;
  onPick: (id: GunId) => void;
}) {
  const gun = gunById(gunId);
  return (
    <div className="border border-amber/60 bg-[#0b0d12]">
      <div className="flex items-center justify-between bg-amber px-3 py-1.5">
        <span className="font-display text-xs tracking-[0.22em] text-amber-fg">CREATE A CLASS</span>
        <span className="font-display text-[10px] tracking-widest text-amber-fg">PRIMARY</span>
      </div>
      <div className="grid grid-cols-1 sm:grid-cols-[10.5rem_1fr]">
        <div className="flex max-h-40 overflow-x-auto border-b border-border sm:max-h-72 sm:flex-col sm:overflow-y-auto sm:border-r sm:border-b-0">
          {GUNS.map((item, index) => {
            const on = item.id === gunId;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => onPick(item.id)}
                className={`flex min-h-12 min-w-36 items-center gap-2 px-2 text-left sm:min-w-0 ${on ? "bg-amber/20" : "bg-transparent"}`}
              >
                <span className="font-display text-xs text-amber">{String(index + 1).padStart(2, "0")}</span>
                <span className="min-w-0">
                  <span className="block truncate font-display text-xs tracking-wide">{item.name}</span>
                  <span className="block text-[10px] tracking-widest text-muted">{item.family}</span>
                </span>
              </button>
            );
          })}
        </div>
        <div className="p-3">
          <p className="font-display text-[10px] tracking-[0.28em] text-amber">{gun.family}</p>
          <h3 className="font-display text-2xl leading-none tracking-wide">{gun.name}</h3>
          <p className="mt-1 text-xs text-muted">{gun.blurb}</p>
          <div className="mt-3 space-y-1.5">
            <Stat label="DAMAGE" value={gun.dmg} />
            <Stat label="FIRE RATE" value={gun.rate} />
            <Stat label="RANGE" value={gun.range} />
            <Stat label="HANDLING" value={gun.handling} />
          </div>
          {gun.id === signature ? (
            <p className="mt-2 font-display text-[10px] tracking-[0.22em] text-amber">SIGNATURE WEAPON</p>
          ) : null}
          <div className="mt-3 grid grid-cols-3 gap-1">
            <Slot name="OPTIC" value="Iron" />
            <Slot name="BARREL" value="Issue" />
            <Slot name="MAG" value="Std" />
          </div>
        </div>
      </div>
    </div>
  );
}

function Stat({ label, value }: { label: string; value: number }) {
  return (
    <div className="grid grid-cols-[4.6rem_1fr] items-center gap-2">
      <span className="font-display text-[10px] tracking-widest text-muted">{label}</span>
      <span className="flex h-2 gap-0.5">
        {Array.from({ length: 5 }, (_, i) => (
          <span key={i} className={`h-full flex-1 ${i < value ? "bg-amber" : "bg-border"}`} />
        ))}
      </span>
    </div>
  );
}

function Slot({ name, value }: { name: string; value: string }) {
  return (
    <span className="border border-border bg-surface px-1 py-1">
      <span className="block font-display text-[9px] tracking-widest text-muted">{name}</span>
      <span className="block text-[11px] text-fg">{value}</span>
    </span>
  );
}

function SkinList({
  operatorId,
  skinId,
  owned,
  onEquip,
  onBuy,
}: {
  operatorId: OperatorId;
  skinId: SkinId;
  owned: string[];
  onEquip: (id: SkinId) => void;
  onBuy: (id: SkinId) => void;
}) {
  return (
    <div className="flex flex-col gap-2">
      <p className="font-display text-xs tracking-widest text-muted">SKINS</p>
      {skinsFor(operatorId).map((skin) => {
        const key = skinKey(operatorId, skin.id);
        const has = owned.includes(key);
        const on = skin.id === skinId;
        const price =
          skin.source.kind === "coins"
            ? `${skin.source.cost} COINS`
            : skin.source.kind === "gems"
              ? `${skin.source.cost} GEMS`
              : skin.source.kind === "road"
                ? "PATH"
                : "ISSUE";
        return (
          <button
            key={skin.id}
            type="button"
            onClick={() => (has ? onEquip(skin.id) : onBuy(skin.id))}
            className={`border px-3 py-2 text-left ${on ? "border-amber bg-surface-2" : "border-border bg-surface"}`}
          >
            <span className="flex items-baseline justify-between gap-2">
              <span className="font-display text-sm tracking-wide">{skin.name}</span>
              <span className="font-display text-[10px] tracking-widest text-amber">{has ? (on ? "ON" : "EQUIP") : price}</span>
            </span>
            <span className="mt-1 block text-xs text-muted">{skin.blurb}</span>
          </button>
        );
      })}
    </div>
  );
}

function Road({ trophies, claimed }: { trophies: number; claimed: number[] }) {
  const track = roadTrack();
  const cap = track[track.length - 1]?.trophies ?? 1;
  const width = Math.min(100, (trophies / cap) * 100);
  return (
    <div className="min-h-0 flex-1 overflow-y-auto p-3 md:p-5">
      <div className="mb-4 flex items-end justify-between gap-3">
        <div>
          <p className="font-display text-xs tracking-[0.28em] text-amber">TROPHY PATH</p>
          <h2 className="font-display text-4xl">{trophies}</h2>
        </div>
        <p className="max-w-xs text-right text-xs text-muted">Wins bank trophies. The path hands you operators, skins, coins, and gems.</p>
      </div>
      <div className="mb-4 h-2 bg-border">
        <div className="h-full bg-amber" style={{ width: `${width}%` }} />
      </div>
      <ol className="flex gap-2 overflow-x-auto pb-3">
        {track.map((node) => {
          const got = claimed.includes(node.trophies);
          return (
            <li
              key={node.trophies}
              className={`w-36 shrink-0 border px-3 py-3 ${got ? "border-amber bg-surface-2" : "border-border bg-surface"}`}
            >
              <p className="font-display text-xs text-amber">{node.trophies}</p>
              <p className="mt-2 font-display text-sm leading-tight">{node.title}</p>
              <p className="mt-1 text-xs text-muted">{rewardBlurb(node.reward)}</p>
              <p className="mt-2 font-display text-[10px] tracking-widest text-muted">{got ? "CLAIMED" : "LOCKED"}</p>
            </li>
          );
        })}
      </ol>
    </div>
  );
}

function MapThumb({ id }: { id: MapId }) {
  if (id === "frost") {
    return (
      <span className="relative block h-6">
        <span className="absolute inset-x-1 top-1/2 h-px -translate-y-1/2 bg-accent/70" />
        <span className="absolute inset-y-1 left-1/2 w-px -translate-x-1/2 bg-accent/70" />
        <span className="absolute top-1/2 left-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border border-accent" />
      </span>
    );
  }
  if (id === "foundry") {
    return (
      <span className="relative block h-6">
        <span className="absolute top-1/2 left-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border border-amber" />
        <span className="absolute top-1/2 left-1/2 size-1 -translate-x-1/2 -translate-y-1/2 rounded-full bg-amber" />
        <span className="absolute inset-x-1 top-1/2 h-px -translate-y-1/2 bg-amber/50" />
      </span>
    );
  }
  if (id === "reactor") {
    return (
      <span className="relative block h-6">
        <span className="absolute top-1/2 left-1/2 size-3 -translate-x-1/2 -translate-y-1/2 rounded-full border border-primary" />
        <span className="absolute top-0 left-1/2 size-1 -translate-x-1/2 bg-primary" />
        <span className="absolute bottom-0 left-1/2 size-1 -translate-x-1/2 bg-primary" />
      </span>
    );
  }
  if (id === "cargo") {
    return (
      <span className="flex h-6 items-center justify-center gap-1">
        <span className="h-5 w-1 bg-amber" />
        <span className="h-5 w-1 bg-amber" />
      </span>
    );
  }
  return (
    <span className="grid h-6 grid-cols-2 gap-1">
      <span className="bg-accent/80" />
      <span className="bg-accent/80" />
      <span className="bg-accent/40" />
      <span className="bg-accent/40" />
    </span>
  );
}
