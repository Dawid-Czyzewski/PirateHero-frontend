import { isCount, isObject, type JsonObject } from "@/lib/api/json";
import type { LevelChange } from "@/modules/character/levelUp";

export const QUEST_CATEGORIES = ["promotion", "security", "training", "media"] as const;

export type QuestCategory = (typeof QUEST_CATEGORIES)[number];

export const QUEST_LENGTHS = ["short", "medium", "long"] as const;

export type QuestLength = (typeof QUEST_LENGTHS)[number];

export type QuestReward = { experience: number; onions: number };

export type QuestOffer = { id: string; category: QuestCategory; length: QuestLength; title: string; durationSeconds: number; reward: QuestReward };

export type ActiveQuest = QuestOffer & { startedAt: string; endsAt: string; remainingSeconds: number; claimable: boolean };

export type QuestBoard = { offers: readonly QuestOffer[]; active: ActiveQuest | null; rerollCost: number; canReroll: boolean };

export type QuestClaim = { reward: QuestReward; level: LevelChange; board: QuestBoard };

export const QUEST_CATEGORY_LABEL: Record<QuestCategory, string> = { promotion: "Promocja", security: "Ochrona", training: "Trening", media: "Media" };

export const QUEST_ICON_SRC: Record<QuestCategory, string> = {
  promotion: "/icons/quests/quest-promotion.png",
  security: "/icons/quests/quest-security.png",
  training: "/icons/quests/quest-training.png",
  media: "/icons/quests/quest-media.png",
};

export const QUESTS_MENU_ICON_SRC = "/icons/menu-quests.png";

export const QUEST_LABELS = {
  send: "Wyślij",
  sending: "Wysyłam…",
  claim: "Odbierz",
  claiming: "Odbieram…",
  reroll: "Nowe zlecenia",
  rerolling: "Losuję…",
  progress: "Postęp zlecenia",
  rewardTitle: "Zlecenie wykonane!",
  rewardConfirm: "Zgarniam",
  rerollTitle: "Nowe zlecenia?",
  rerollCancel: "Anuluj",
  empty: "Na tablicy nie ma teraz zleceń. Wylosuj nowe albo wróć za chwilę.",
} as const;

export function rerollConfirmLabel(cost: number): string {
  return `Losuj za ${cost}`;
}

export function sendLabel(title: string): string {
  return `${QUEST_LABELS.send}: ${title}`;
}

function isOneOf<T extends string>(values: readonly T[], value: unknown): value is T {
  return typeof value === "string" && (values as readonly string[]).includes(value);
}

function parseReward(value: unknown): QuestReward | null {
  if (!isObject(value) || !isCount(value.experience) || !isCount(value.onions)) return null;
  return { experience: value.experience, onions: value.onions };
}

function parseOffer(value: unknown): QuestOffer | null {
  if (!isObject(value)) return null;
  const { id, category, length, title, durationSeconds } = value;
  const reward = parseReward(value.reward);
  if (typeof id !== "string" || typeof title !== "string" || !isCount(durationSeconds) || !reward) return null;
  if (!isOneOf(QUEST_CATEGORIES, category) || !isOneOf(QUEST_LENGTHS, length)) return null;
  return { id, category, length, title, durationSeconds, reward };
}

function parseActive(value: JsonObject): ActiveQuest | null {
  const offer = parseOffer(value);
  const { startedAt, endsAt, remainingSeconds, claimable } = value;
  if (!offer || typeof startedAt !== "string" || typeof endsAt !== "string" || !isCount(remainingSeconds) || typeof claimable !== "boolean") return null;
  return { ...offer, startedAt, endsAt, remainingSeconds, claimable };
}

function parseActiveField(value: unknown): ActiveQuest | null | undefined {
  if (value === null) return null;
  return isObject(value) ? (parseActive(value) ?? undefined) : undefined;
}

export function parseQuestBoard(value: unknown): QuestBoard | null {
  if (!isObject(value) || !Array.isArray(value.offers) || !isCount(value.rerollCost) || typeof value.canReroll !== "boolean") return null;
  const offers = value.offers.map(parseOffer);
  const active = parseActiveField(value.active);
  if (active === undefined || !offers.every((offer): offer is QuestOffer => offer !== null)) return null;
  return { offers, active, rerollCost: value.rerollCost, canReroll: value.canReroll };
}

export function parseQuestClaim(value: unknown): QuestClaim | null {
  if (!isObject(value) || !isObject(value.level)) return null;
  const reward = parseReward(value.reward);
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
