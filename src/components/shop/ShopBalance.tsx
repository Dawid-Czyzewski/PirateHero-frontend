import { formatAmount } from "@/components/character/sheet/formatAmount";
import { GameIcon } from "@/components/game/GameIcon";
import { currencyLabel } from "@/modules/character/characterSheet";
import { CURRENCY_ICON_SRC } from "@/modules/character/layerAssets";

export function ShopBalance({ onions }: { onions: number }) {
  return (
    <dl className="fl-card m-0 flex items-center justify-between gap-3 px-4 py-2">
      <dt className="flex items-center gap-2 font-cond text-base font-bold tracking-[.06em] text-white/80 uppercase">
        <GameIcon src={CURRENCY_ICON_SRC.onions} size={32} />
        {currencyLabel("onions")}
      </dt>
      <dd className="m-0 font-cond text-2xl font-bold text-gold-light tabular-nums">{formatAmount(onions)}</dd>
    </dl>
  );
}
