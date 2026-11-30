import { OpponentCard } from "@/components/combat/OpponentCard";
import { OpponentRosterSkeleton } from "@/components/combat/OpponentRosterSkeleton";
import { ROSTER_GRID } from "@/components/combat/rosterLayout";
import { GameIcon } from "@/components/game/GameIcon";
import { ScreenAlert } from "@/components/game/ScreenAlert";
import { CURRENCY_ICON_SRC } from "@/modules/character/layerAssets";
import type { OpponentsState } from "@/modules/combat/hooks/useOpponents";
import { isHardFor, type Opponent } from "@/modules/combat/opponent";

type OpponentRosterProps = {
  state: OpponentsState;
  playerLevel: number;
  playerMedals: number;
  blockedHint: string | null;
  onReload: () => void;
  onFight: (opponent: Opponent) => void;
};

const RELOAD_BUTTON =
  "min-h-11 border border-gold/50 bg-black/60 px-4 font-cond text-base font-bold tracking-[.08em] text-gold uppercase hover:bg-black/80";

function RosterBody({ state, playerLevel, blockedHint, onReload, onFight }: Omit<OpponentRosterProps, "playerMedals">) {
  if (state.kind === "loading") return <OpponentRosterSkeleton />;

  if (state.kind === "unavailable") {
    return (
      <ScreenAlert>
        <p className="m-0">Nie udało się wczytać rywali.</p>
        <button type="button" className="mt-2 min-h-11 bg-blood px-4 font-display text-lg tracking-wider text-white hover:brightness-110" onClick={onReload}>
          Spróbuj ponownie
        </button>
      </ScreenAlert>
    );
  }

  if (state.opponents.length === 0) {
    return <p className="fl-card m-0 px-4 py-6 text-center font-cond text-lg font-semibold text-white/80">Na razie nie ma rywali. Zajrzyj później.</p>;
  }

  return (
    <ul className={ROSTER_GRID}>
      {state.opponents.map((opponent) => (
        <li key={opponent.id} className="min-w-0">
          <OpponentCard opponent={opponent} hard={isHardFor(opponent, playerLevel)} blockedHint={blockedHint} onFight={onFight} />
        </li>
      ))}
    </ul>
  );
}

export function OpponentRoster(props: OpponentRosterProps) {
  return (
    <section className="flex flex-col gap-3" aria-labelledby="octagon-rivals">
      <div className="flex items-center justify-between gap-3">
        <div className="flex min-w-0 flex-wrap items-center gap-x-4 gap-y-1">
          <h2 id="octagon-rivals" className="m-0 font-cond text-sm font-bold tracking-[.14em] text-gold uppercase">
            Rywale
          </h2>
          <p className="m-0 flex items-center gap-1.5 font-cond text-sm font-bold tracking-[.06em] text-white/80 uppercase">
            <GameIcon src={CURRENCY_ICON_SRC.medals} size={24} />
            Twoje medale: <span className="text-base text-gold-light tabular-nums">{props.playerMedals}</span>
          </p>
        </div>
        <button type="button" className={RELOAD_BUTTON} onClick={props.onReload} disabled={props.state.kind === "loading"}>
          Nowi rywale
        </button>
      </div>
      <RosterBody {...props} />
    </section>
  );
}
