import { describe, expect, it } from "vitest";
import { GAME_MENU, isCurrentPage, PRIMARY_MENU, SECONDARY_MENU } from "@/modules/game/gameMenu";
import { QUEST_LABELS } from "@/modules/quests/quest";
import { QUEST_ROUTES } from "@/modules/quests/questRoutes";

const character = GAME_MENU.find((item) => item.id === "character")!;
const training = GAME_MENU.find((item) => item.id === "training")!;
const quests = GAME_MENU.find((item) => item.id === "quests")!;
const ranking = GAME_MENU.find((item) => item.id === "ranking")!;

describe("game menu", () => {
  it("lists the screens in Hero Zero order with the profile, training, quests, octagon and shop available", () => {
    expect(GAME_MENU.map((item) => [item.label, item.available])).toEqual([
      ["Postać", true],
      ["Trening", true],
      [QUEST_LABELS.screen, true],
      ["Oktagon", true],
      ["Ranking", false],
      ["Sklep", true],
    ]);
  });

  it("splits items into the mobile bar and the more panel", () => {
    expect(PRIMARY_MENU.map((item) => item.id)).toEqual(["character", "training", "quests", "octagon"]);
    expect(SECONDARY_MENU.map((item) => item.id)).toEqual(["ranking", "shop"]);
  });

  it("marks the current page and its sub pages", () => {
    expect(isCurrentPage(character, "/postac")).toBe(true);
    expect(isCurrentPage(character, "/postac/ekwipunek")).toBe(true);
    expect(isCurrentPage(character, "/postacie")).toBe(false);
    expect(isCurrentPage(training, "/trening")).toBe(true);
    expect(isCurrentPage(quests, QUEST_ROUTES.quests)).toBe(true);
  });

  it("never marks a screen that is not available yet", () => {
    expect(isCurrentPage(ranking, "/ranking")).toBe(false);
  });
});
