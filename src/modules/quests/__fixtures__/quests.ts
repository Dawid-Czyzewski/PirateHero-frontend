import type { Item } from "@/modules/character/item";
import type { ActiveQuest, QuestBoard, QuestClaim, QuestOffer } from "@/modules/quests/quest";

export const QUEST_GLOVES: Item = {
  id: "quest-1-3",
  slot: "gloves",
  tier: 2,
  level: 3,
  name: "Red gloves",
  bonus: { stat: "strength", value: 3 },
  price: 120,
  sellPrice: 30,
};

export const FLYERS: QuestOffer = {
  id: "1-1",
  profile: "experience",
  category: "promotion",
  length: "short",
  title: "Hand out flyers",
  description: "The whole district has to know about the gala.",
  durationSeconds: 300,
  energyCost: 5,
  reward: { experience: 7, onions: 1, item: null },
};

export const SPARRING: QuestOffer = {
  id: "1-2",
  profile: "onions",
  category: "training",
  length: "medium",
  title: "Spar with a local",
  description: "A wrestler from the gym needs a partner.",
  durationSeconds: 900,
  energyCost: 10,
  reward: { experience: 6, onions: 14, item: null },
};

export const BELT_WATCH: QuestOffer = {
  id: "1-3",
  profile: "item",
  category: "security",
  length: "long",
  title: "Guard the belt overnight",
  description: "Nobody may touch the belt before the morning.",
  durationSeconds: 1800,
  energyCost: 20,
  reward: { experience: 11, onions: 8, item: QUEST_GLOVES },
};

export const OFFERS = [FLYERS, SPARRING, BELT_WATCH] as const;

export const BOARD: QuestBoard = { offers: OFFERS, active: null, energy: { current: 100, max: 100, nextPointInSeconds: null } };

export function boardWithEnergy(current: number, nextPointInSeconds: number): QuestBoard {
  return { ...BOARD, energy: { current, max: 100, nextPointInSeconds } };
}

export function activeQuest(offer: QuestOffer, remainingSeconds: number): ActiveQuest {
  return {
    ...offer,
    startedAt: "2026-12-14T12:00:00+00:00",
    endsAt: "2026-12-14T12:10:00+00:00",
    remainingSeconds,
    claimable: remainingSeconds === 0,
    speedUpCost: Math.ceil(remainingSeconds / 600),
  };
}

export function boardWithActive(offer: QuestOffer, remainingSeconds: number): QuestBoard {
  return { ...boardWithEnergy(100 - offer.energyCost, 300), active: activeQuest(offer, remainingSeconds) };
}

export const NEXT_BOARD: QuestBoard = {
  ...BOARD,
  offers: [
    { ...FLYERS, id: "2-1" },
    { ...SPARRING, id: "2-2" },
    { ...BELT_WATCH, id: "2-3" },
  ],
};

export const ITEM_CLAIM: QuestClaim = {
  reward: { ...BELT_WATCH.reward, backpackIndex: 2 },
  level: { before: 1, after: 2 },
  board: NEXT_BOARD,
};

function offerResponse<T extends QuestOffer>({ reward, ...rest }: T) {
  return { ...rest, xpReward: reward.experience, onionsReward: reward.onions, itemReward: reward.item };
}

export function boardResponse({ offers, active, energy }: QuestBoard) {
  return {
    offers: offers.map(offerResponse),
    active: active ? offerResponse(active) : null,
    energy: { current: energy.current, max: energy.max, secondsToNextPoint: energy.nextPointInSeconds },
    categories: ["promotion", "security", "training", "media"],
  };
}

export function claimResponse({ reward, level, board }: QuestClaim) {
  return { reward, level, quests: boardResponse(board) };
}
