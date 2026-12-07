import { TIER_TEXT } from "@/components/character/equipment/itemTier";
import { GameIcon } from "@/components/game/GameIcon";
import { bonusDifference, bonusLabel, slotLabel, statLabel, TIER_LABEL, type Item } from "@/modules/character/item";
import { CURRENCY_ICON_SRC, STAT_ICON_SRC } from "@/modules/character/layerAssets";

export type ItemPrice = "buy" | "sell";

type ItemTooltipProps = { item: Item; price: ItemPrice; worn?: Item | null };

const DIFFERENCE_TEXT = (difference: number) => (difference > 0 ? "text-ok" : difference < 0 ? "text-[#ff6b78]" : "text-white/70");

function signed(value: number): string {
  return value > 0 ? `+${value}` : String(value);
}

function Comparison({ item, worn }: { item: Item; worn: Item | null }) {
  const difference = bonusDifference(item, worn);
  return (
    <div className="mt-1.5 border-t border-white/15 pt-1.5">
      <p className="m-0 text-white/70">{worn ? `Założone: ${worn.name} (${bonusLabel(worn.bonus)})` : "Slot jest pusty"}</p>
      <p className={`m-0 font-bold ${DIFFERENCE_TEXT(difference)}`}>
        Zmiana: {signed(difference)} {statLabel(item.bonus.stat)}
      </p>
    </div>
  );
}

export function ItemTooltip({ item, price, worn }: ItemTooltipProps) {
  return (
    <div className="grid gap-0.5">
      <p className={`m-0 text-base font-bold tracking-[.04em] uppercase ${TIER_TEXT[item.tier]}`}>{item.name}</p>
      <p className="m-0 text-xs font-bold tracking-[.08em] text-white/70 uppercase">
        {slotLabel(item.slot)} · {TIER_LABEL[item.tier]}
      </p>
      <p className="m-0 mt-1 flex items-center gap-1.5 text-base font-bold">
        <GameIcon src={STAT_ICON_SRC[item.bonus.stat]} size={24} />
        {bonusLabel(item.bonus)}
      </p>
      <p className="m-0 flex items-center gap-1.5 text-gold-light">
        <GameIcon src={CURRENCY_ICON_SRC.onions} size={24} />
        {price === "buy" ? `Cena: ${item.price}` : `Sprzedaż: ${item.sellPrice}`}
      </p>
      {worn !== undefined ? <Comparison item={item} worn={worn} /> : null}
    </div>
  );
}
