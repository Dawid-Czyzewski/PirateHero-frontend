import { CHARACTER_ROUTES } from "@/modules/character/characterRoutes";
import { COMBAT_ROUTES } from "@/modules/combat/combatRoutes";
import { QUEST_LABELS, QUESTS_MENU_ICON_SRC } from "@/modules/quests/quest";
import { QUEST_ROUTES } from "@/modules/quests/questRoutes";
import { SHOP_ROUTES } from "@/modules/shop/shopRoutes";

export type GameMenuId = "character" | "training" | "quests" | "octagon" | "ranking" | "shop";

type MenuEntry = {
  id: GameMenuId;
  label: string;
  icon: string;
  primary: boolean;
};

export type AvailableMenuItem = MenuEntry & { available: true; href: string };

export type ComingSoonMenuItem = MenuEntry & { available: false };

export type GameMenuItem = AvailableMenuItem | ComingSoonMenuItem;

export const GAME_MENU: readonly GameMenuItem[] = [
  { id: "character", label: "Postać", icon: "/icons/menu-character.png", primary: true, available: true, href: CHARACTER_ROUTES.profile },
  { id: "training", label: "Trening", icon: "/icons/menu-training.png", primary: true, available: true, href: CHARACTER_ROUTES.training },
  { id: "quests", label: QUEST_LABELS.screen, icon: QUESTS_MENU_ICON_SRC, primary: true, available: true, href: QUEST_ROUTES.quests },
  { id: "octagon", label: "Oktagon", icon: "/icons/menu-octagon.png", primary: true, available: true, href: COMBAT_ROUTES.octagon },
  { id: "ranking", label: "Ranking", icon: "/icons/menu-ranking.png", primary: false, available: false },
  { id: "shop", label: "Sklep", icon: "/icons/menu-shop.png", primary: false, available: true, href: SHOP_ROUTES.shop },
];

export type GameMenuBadges = Partial<Record<GameMenuId, string>>;

export const QUEST_READY_BADGE = "Odbierz";

export function menuBadges(questReady: boolean): GameMenuBadges {
  return questReady ? { quests: QUEST_READY_BADGE } : {};
}

export const PRIMARY_MENU = GAME_MENU.filter((item) => item.primary);

export const SECONDARY_MENU = GAME_MENU.filter((item) => !item.primary);

export function isCurrentPage(item: GameMenuItem, pathname: string): boolean {
  return item.available && (pathname === item.href || pathname.startsWith(`${item.href}/`));
}
