import type { ActiveQuest, QuestBoard, QuestOffer } from "@/modules/quests/quest";

export const FLYERS: QuestOffer = {
  id: "1-1",
  category: "promotion",
  length: "short",
  title: "Hand out flyers",
  durationSeconds: 120,
  reward: { experience: 1, onions: 1 },
};

export const SPARRING: QuestOffer = {
  id: "1-2",
  category: "training",
  length: "medium",
  title: "Spar with a local",
  durationSeconds: 600,
  reward: { experience: 6, onions: 4 },
};

export const BELT_WATCH: QuestOffer = {
  id: "1-3",
  category: "security",
  length: "long",
  title: "Guard the belt overnight",
  durationSeconds: 1800,
  reward: { experience: 16, onions: 12 },
};

export const OFFERS = [FLYERS, SPARRING, BELT_WATCH] as const;

export const BOARD: QuestBoard = { offers: OFFERS, active: null, rerollCost: 1, canReroll: true };

export function activeQuest(offer: QuestOffer, remainingSeconds: number): ActiveQuest {
  return { ...offer, startedAt: "2026-12-14T12:00:00+00:00", endsAt: "2026-12-14T12:10:00+00:00", remainingSeconds, claimable: remainingSeconds === 0 };
}

export function boardWithActive(offer: QuestOffer, remainingSeconds: number): QuestBoard {
  return { ...BOARD, active: activeQuest(offer, remainingSeconds), canReroll: false };
}

export const NEXT_BOARD: QuestBoard = {
  ...BOARD,
  offers: [
    { ...FLYERS, id: "2-1" },
    { ...SPARRING, id: "2-2" },
    { ...BELT_WATCH, id: "2-3" },
  ],
};
