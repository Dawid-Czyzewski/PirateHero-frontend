import { GameMenuEntry } from "@/components/game/nav/GameMenuEntry";
import type { NavLayout } from "@/components/game/nav/navStyles";
import { isCurrentPage, type GameMenuBadges, type GameMenuItem } from "@/modules/game/gameMenu";

type MenuListProps = {
  items: readonly GameMenuItem[];
  pathname: string;
  layout: NavLayout;
  className: string;
  badges: GameMenuBadges;
};

export function MenuList({ items, pathname, layout, className, badges }: MenuListProps) {
  return (
    <ul className={`m-0 list-none p-0 ${className}`}>
      {items.map((item) => (
        <li key={item.id} className="min-w-0">
          <GameMenuEntry item={item} active={isCurrentPage(item, pathname)} layout={layout} badge={badges[item.id] ?? null} />
        </li>
      ))}
    </ul>
  );
}
