import { isCount, isObject, type JsonObject } from "@/lib/api/json";
import { parseItem, type Item } from "@/modules/character/item";
import type { LevelChange } from "@/modules/character/levelUp";
import type { RegenPool } from "@/modules/character/regenPool";

export const QUEST_CATEGORIES = ["promotion", "security", "training", "media"] as const;

export type QuestCategory = (typeof QUEST_CATEGORIES)[number];

export const QUEST_LENGTHS = ["short", "medium", "long"] as const;

export type QuestLength = (typeof QUEST_LENGTHS)[number];

export const QUEST_PROFILES = ["experience", "onions", "item"] as const;

export type QuestProfile = (typeof QUEST_PROFILES)[number];

export type QuestReward = { experience: number; onions: number; item: Item | null };

export type ClaimedReward = QuestReward & { backpackIndex: number | null };

export type QuestOffer = {
  id: string;
  profile: QuestProfile;
  category: QuestCategory;
  length: QuestLength;
  title: string;
  description: string;
  durationSeconds: number;
  energyCost: number;
  reward: QuestReward;
};

export type ActiveQuest = QuestOffer & { startedAt: string; endsAt: string; remainingSeconds: number; claimable: boolean; speedUpCost: number };

export type QuestBoard = { offers: readonly QuestOffer[]; active: ActiveQuest | null; energy: RegenPool };

export type QuestClaim = { reward: ClaimedReward; level: LevelChange; board: QuestBoard };

export const QUEST_CATEGORY_LABEL: Record<QuestCategory, string> = { promotion: "Promocja", security: "Ochrona", training: "Trening", media: "Media" };

export const QUEST_ICON_SRC: Record<QuestCategory, string> = {
  promotion: "/icons/quests/quest-promotion.png",
  security: "/icons/quests/quest-security.png",
  training: "/icons/quests/quest-training.png",
  media: "/icons/quests/quest-media.png",
};

export const QUESTS_MENU_ICON_SRC = "/icons/menu-quests.png";

export const QUEST_ENERGY_ICON_SRC = QUESTS_MENU_ICON_SRC;

export const QUEST_LABELS = {
  screen: "Misje",
  board: "Tablica misji",
  energy: "Energia misji",
  energyFull: "Energia misji pełna",
  reward: "Nagroda",
  start: "Start",
  starting: "Ruszamy…",
  claim: "Odbierz",
  claiming: "Odbieram…",
  speedUp: "Przyspiesz",
  speedingUp: "Przyspieszam…",
  progress: "Postęp misji",
  rewardTitle: "Misja zaliczona!",
  rewardConfirm: "Zgarniam",
  speedUpTitle: "Przyspieszyć misję?",
  cancel: "Anuluj",
  openBackpack: "Otwórz plecak",
  empty: "Na tablicy nie ma teraz misji. Wróć za chwilę.",
} as const;

export function startLabel(title: string): string {
  return `${QUEST_LABELS.start}: ${title}`;
}

export function speedUpConfirmLabel(cost: number): string {
  return `${QUEST_LABELS.speedUp} za ${cost}`;
}

export function backpackPlaceLabel(index: number): string {
  return `Przedmiot czeka w plecaku, miejsce ${index + 1}.`;
}

function isOneOf<T extends string>(values: readonly T[], value: unknown): value is T {
  return typeof value === "string" && (values as readonly string[]).includes(value);
}

function parseItemField(value: unknown): Item | null | undefined {
  return value === null ? null : (parseItem(value) ?? undefined);
}

function rewardOf(experience: unknown, onions: unknown, rawItem: unknown): QuestReward | null {
  const item = parseItemField(rawItem);
  if (!isCount(experience) || !isCount(onions) || item === undefined) return null;
  return { experience, onions, item };
}

function parseOffer(value: unknown): QuestOffer | null {
  if (!isObject(value)) return null;
  const { id, profile, category, length, title, description, durationSeconds, energyCost } = value;
  const reward = rewardOf(value.xpReward, value.onionsReward, value.itemReward);
  if (typeof id !== "string" || typeof title !== "string" || typeof description !== "string") return null;
  if (!isCount(durationSeconds) || !isCount(energyCost) || !reward) return null;
  if (!isOneOf(QUEST_PROFILES, profile) || !isOneOf(QUEST_CATEGORIES, category) || !isOneOf(QUEST_LENGTHS, length)) return null;
  return { id, profile, category, length, title, description, durationSeconds, energyCost, reward };
}

function parseActive(value: JsonObject): ActiveQuest | null {
  const offer = parseOffer(value);
  const { startedAt, endsAt, remainingSeconds, claimable, speedUpCost } = value;
  if (!offer || typeof startedAt !== "string" || typeof endsAt !== "string") return null;
  if (!isCount(remainingSeconds) || typeof claimable !== "boolean" || !isCount(speedUpCost)) return null;
  return { ...offer, startedAt, endsAt, remainingSeconds, claimable, speedUpCost };
}

function parseActiveField(value: unknown): ActiveQuest | null | undefined {
  if (value === null) return null;
  return isObject(value) ? (parseActive(value) ?? undefined) : undefined;
}

function parseEnergy(value: unknown): RegenPool | null {
  if (!isObject(value)) return null;
  const { current, max, secondsToNextPoint } = value;
  if (!isCount(current) || !isCount(max) || max === 0 || current > max) return null;
  if (secondsToNextPoint !== null && !isCount(secondsToNextPoint)) return null;
  return { current, max, nextPointInSeconds: secondsToNextPoint };
}

export function parseQuestBoard(value: unknown): QuestBoard | null {
  if (!isObject(value) || !Array.isArray(value.offers)) return null;
  const offers = value.offers.map(parseOffer);
  const active = parseActiveField(value.active);
  const energy = parseEnergy(value.energy);
  if (active === undefined || !energy || !offers.every((offer): offer is QuestOffer => offer !== null)) return null;
  return { offers, active, energy };
}

function parseClaimedReward(value: unknown): ClaimedReward | null {
  if (!isObject(value)) return null;
  const reward = rewardOf(value.experience, value.onions, value.item);
  const { backpackIndex } = value;
  if (!reward || (backpackIndex !== null && !isCount(backpackIndex))) return null;
  return { ...reward, backpackIndex };
}

export function parseQuestClaim(value: unknown): QuestClaim | null {
  if (!isObject(value) || !isObject(value.level)) return null;
  const reward = parseClaimedReward(value.reward);
  const board = parseQuestBoard(value.quests);
  const { before, after } = value.level;
  if (!reward || !board || !isCount(before) || !isCount(after)) return null;
  return { reward, level: { before, after }, board };
}

export function durationLabel(seconds: number): string {
  if (seconds < 60) return `${seconds} s`;
  const minutes = Math.floor(seconds / 60);
  const rest = seconds % 60;
  if (minutes < 60) return rest === 0 ? `${minutes} min` : `${minutes} min ${rest} s`;
  const hours = Math.floor(minutes / 60);
  const restMinutes = minutes % 60;
  return restMinutes === 0 ? `${hours} h` : `${hours} h ${restMinutes} min`;
}

export function clockLabel(seconds: number): string {
  const safe = Math.max(0, seconds);
  const hours = Math.floor(safe / 3600);
  const minutes = Math.floor((safe % 3600) / 60);
  const rest = safe % 60;
  const pad = (value: number) => String(value).padStart(2, "0");
  return hours > 0 ? `${hours}:${pad(minutes)}:${pad(rest)}` : `${pad(minutes)}:${pad(rest)}`;
}
