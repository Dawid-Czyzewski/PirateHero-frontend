import { fireEvent, render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CharacterSheetView } from "@/components/character/sheet/CharacterSheetView";
import type { CharacterSheet } from "@/modules/character/characterSheet";
import { equipItem, moveBackpackItem, sellItem, unequipItem } from "@/modules/character/equipmentApi";
import { CharacterSheetProvider } from "@/modules/character/hooks/CharacterSheetContext";
import type { Item } from "@/modules/character/item";
import { fetchMyCharacter } from "@/modules/character/myCharacter";
import { dragItem, startDrag } from "@/test/dragItem";
import { backpackOf } from "@/test/backpack";

const replace = vi.fn();
const router = { replace };

vi.mock("next/navigation", () => ({ useRouter: () => router }));
vi.mock("@/modules/character/myCharacter", () => ({ fetchMyCharacter: vi.fn() }));
vi.mock("@/modules/character/equipmentApi", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/modules/character/equipmentApi")>()),
  equipItem: vi.fn(),
  unequipItem: vi.fn(),
  moveBackpackItem: vi.fn(),
  sellItem: vi.fn(),
}));

const characterMock = vi.mocked(fetchMyCharacter);
const equipMock = vi.mocked(equipItem);
const unequipMock = vi.mocked(unequipItem);
const sellMock = vi.mocked(sellItem);
const moveMock = vi.mocked(moveBackpackItem);

const WRAPS: Item = {
  id: "1-1",
  slot: "gloves",
  tier: 1,
  level: 3,
  name: "Bandaże bokserskie",
  bonus: { stat: "strength", value: 2 },
  price: 45,
  sellPrice: 11,
};
const RED_GLOVES: Item = {
  id: "1-2",
  slot: "gloves",
  tier: 2,
  level: 3,
  name: "Czerwone rękawice treningowe",
  bonus: { stat: "strength", value: 3 },
  price: 120,
  sellPrice: 30,
};

const PLAYER: CharacterSheet = {
  id: "c1",
  nick: "Cebulak",
  level: 3,
  maxHp: 35,
  experience: { current: 0, required: 300 },
  stats: { strength: 5, endurance: 2, technique: 1, charisma: 1 },
  bonuses: { strength: 0, endurance: 0, technique: 0, charisma: 0 },
  stamina: { current: 100, max: 100, nextPointInSeconds: null },
  fightPoints: { current: 10, max: 10, nextPointInSeconds: null },
  wallet: { onions: 100, goldTeeth: 10, reach: 0, medals: 0 },
  appearance: { face: 0, hair: 0, beard: 0, skin: 0, tattoo: 0 },
  equipment: { gloves: null, shorts: null, shoes: null, accessory: null },
  backpack: backpackOf(WRAPS, RED_GLOVES),
};

const WEARING_WRAPS: CharacterSheet = {
  ...PLAYER,
  bonuses: { ...PLAYER.bonuses, strength: 2 },
  equipment: { ...PLAYER.equipment, gloves: WRAPS },
  backpack: backpackOf(RED_GLOVES),
};

function renderSheet(character: CharacterSheet) {
  characterMock.mockResolvedValue({ kind: "loaded", character });
  return render(
    <CharacterSheetProvider>
      <CharacterSheetView />
    </CharacterSheetProvider>,
  );
}

async function backpackSlot(name: string) {
  return within(await screen.findByRole("region", { name: "Plecak" })).getByRole("button", { name: new RegExp(name) });
}

function strength() {
  return within(screen.getByRole("region", { name: "Statystyki" })).getByText("Siła").nextElementSibling?.textContent;
}

describe("character equipment", () => {
  afterEach(() => {
    vi.resetAllMocks();
  });

  it("opens the details of a backpack item with the equip button focused", async () => {
    renderSheet(PLAYER);

    await userEvent.click(await backpackSlot("Bandaże bokserskie"));

    const panel = within(screen.getByRole("dialog", { name: "Bandaże bokserskie" }));
    expect(panel.getByText("Rękawice · Zwykły")).toBeInTheDocument();
    expect(panel.getByText("+2 Siła")).toBeInTheDocument();
    expect(panel.getByRole("button", { name: "Załóż" })).toHaveFocus();
  });

  it("equips an item, shows the bonus on the stats and closes the panel", async () => {
    equipMock.mockResolvedValue({ kind: "updated", character: WEARING_WRAPS });
    renderSheet(PLAYER);

    await userEvent.click(await backpackSlot("Bandaże bokserskie"));
    await userEvent.click(screen.getByRole("button", { name: "Załóż" }));

    expect(equipMock).toHaveBeenCalledWith(0);
    expect(await screen.findByRole("status")).toHaveTextContent("Założono: Bandaże bokserskie");
    expect(screen.getByRole("status")).toHaveClass("sr-only");
    expect(strength()).toBe("7");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /Rękawice: Bandaże bokserskie/ }).length).toBeGreaterThan(0);
  });

  it("swaps the worn item for another one from the backpack", async () => {
    const swapped: CharacterSheet = {
      ...WEARING_WRAPS,
      bonuses: { ...PLAYER.bonuses, strength: 3 },
      equipment: { ...PLAYER.equipment, gloves: RED_GLOVES },
      backpack: backpackOf(WRAPS),
    };
    equipMock.mockResolvedValue({ kind: "updated", character: swapped });
    renderSheet(WEARING_WRAPS);

    await userEvent.click(await backpackSlot("Czerwone rękawice"));
    await userEvent.click(screen.getByRole("button", { name: "Załóż" }));

    expect(await screen.findByRole("status")).toHaveTextContent("Założono: Czerwone rękawice treningowe");
    expect(strength()).toBe("8");
    expect(await backpackSlot("Bandaże bokserskie")).toBeInTheDocument();
  });

  it("takes off a worn item", async () => {
    unequipMock.mockResolvedValue({ kind: "updated", character: { ...PLAYER, backpack: backpackOf(RED_GLOVES, WRAPS) } });
    renderSheet(WEARING_WRAPS);

    const [wornGloves] = await screen.findAllByRole("button", { name: /Rękawice: Bandaże bokserskie/ });
    await userEvent.click(wornGloves);
    await userEvent.click(screen.getByRole("button", { name: "Zdejmij" }));

    expect(unequipMock).toHaveBeenCalledWith("gloves", undefined);
    expect(await screen.findByRole("status")).toHaveTextContent("Zdjęto: Bandaże bokserskie");
    expect(strength()).toBe("5");
  });

  it("closes the panel with Escape and gives focus back to the slot", async () => {
    renderSheet(PLAYER);
    const slot = await backpackSlot("Bandaże bokserskie");

    await userEvent.click(slot);
    await userEvent.keyboard("{Escape}");

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(slot).toHaveFocus();
  });

  it("explains a failed change in Polish without losing the sheet", async () => {
    equipMock.mockResolvedValue({ kind: "failure", reason: "not-found", message: "Tego przedmiotu nie ma już w plecaku. Odśwież stronę." });
    renderSheet(PLAYER);

    await userEvent.click(await backpackSlot("Bandaże bokserskie"));
    await userEvent.click(screen.getByRole("button", { name: "Załóż" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Tego przedmiotu nie ma już w plecaku. Odśwież stronę.");
    expect(strength()).toBe("5");
  });

  it("sends an expired session to the login page", async () => {
    unequipMock.mockResolvedValue({ kind: "unauthenticated" });
    renderSheet(WEARING_WRAPS);

    const [wornGloves] = await screen.findAllByRole("button", { name: /Rękawice: Bandaże bokserskie/ });
    await userEvent.click(wornGloves);
    await userEvent.click(screen.getByRole("button", { name: "Zdejmij" }));

    await vi.waitFor(() => expect(replace).toHaveBeenCalledWith("/login"));
  });

  it("explains a stat and max HP with the base and the items", async () => {
    renderSheet(WEARING_WRAPS);

    await userEvent.hover(await screen.findByText("7"));
    expect(screen.getByRole("tooltip")).toHaveTextContent("Siła: 7 = 5 baza + 2 przedmioty");
    expect(screen.getByRole("tooltip")).toHaveTextContent("Baza z treningu: 5");
    expect(screen.getByRole("tooltip")).toHaveTextContent("Przedmioty: +2");

    await userEvent.unhover(screen.getByText("7"));
    await userEvent.hover(screen.getByText("35"));
    expect(screen.getByRole("tooltip")).toHaveTextContent("Maks. HP: 35 = 20 + 15");
    expect(screen.getByRole("tooltip")).toHaveTextContent("Kondycja 2 × 10 = 20");
    expect(screen.getByRole("tooltip")).toHaveTextContent("Poziom 3 × 5 = 15");
  });

  it("shows the item tooltip with the sell price and the worn item to compare", async () => {
    renderSheet(WEARING_WRAPS);

    await userEvent.hover(await backpackSlot("Czerwone rękawice"));

    const tooltip = screen.getByRole("tooltip");
    expect(tooltip).toHaveTextContent("Czerwone rękawice treningowe");
    expect(tooltip).toHaveTextContent(`Sprzedaż: ${RED_GLOVES.sellPrice}`);
    expect(tooltip).toHaveTextContent("Założone: Bandaże bokserskie (+2 Siła)");
    expect(tooltip).toHaveTextContent("Zmiana: +1 Siła");
  });

  it("sells a backpack item from the panel", async () => {
    sellMock.mockResolvedValue({
      kind: "sold",
      character: { ...PLAYER, wallet: { ...PLAYER.wallet, onions: 111 }, backpack: backpackOf(RED_GLOVES) },
      earned: 11,
    });
    renderSheet(PLAYER);

    await userEvent.click(await backpackSlot("Bandaże bokserskie"));
    await userEvent.click(screen.getByRole("button", { name: "Sprzedaj za 11" }));

    expect(sellMock).toHaveBeenCalledWith({ type: "backpack", index: 0 });
    expect(await screen.findByRole("status")).toHaveTextContent("Sprzedano: Bandaże bokserskie za 11 Cebulionów");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("sells a worn item from its slot", async () => {
    sellMock.mockResolvedValue({ kind: "sold", character: { ...PLAYER, backpack: backpackOf(RED_GLOVES) }, earned: 11 });
    renderSheet(WEARING_WRAPS);

    const [wornGloves] = await screen.findAllByRole("button", { name: /Rękawice: Bandaże bokserskie/ });
    await userEvent.click(wornGloves);
    await userEvent.click(screen.getByRole("button", { name: "Sprzedaj za 11" }));

    expect(sellMock).toHaveBeenCalledWith({ type: "slot", slot: "gloves" });
  });

  it("explains a failed sale in Polish", async () => {
    sellMock.mockResolvedValue({ kind: "failure", reason: "not-found", message: "Tego przedmiotu nie ma już w plecaku. Odśwież stronę." });
    renderSheet(PLAYER);

    await userEvent.click(await backpackSlot("Bandaże bokserskie"));
    await userEvent.click(screen.getByRole("button", { name: "Sprzedaj za 11" }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Tego przedmiotu nie ma już w plecaku. Odśwież stronę.");
  });

  it("has six backpack places", async () => {
    renderSheet(PLAYER);

    const backpack = within(await screen.findByRole("region", { name: "Plecak" }));
    expect(backpack.getAllByRole("listitem")).toHaveLength(6);
  });

  describe("drag and drop", () => {
    function dropZone(key: string): Element {
      const zone = document.querySelector(`[data-drop-target="${key}"]`);
      if (!zone) throw new Error(`Missing drop zone ${key}`);
      return zone;
    }

    async function wornGloves() {
      const [slot] = await screen.findAllByRole("button", { name: /Rękawice: Bandaże bokserskie/ });
      return slot;
    }

    it("equips a backpack item dropped on its slot", async () => {
      equipMock.mockResolvedValue({ kind: "updated", character: WEARING_WRAPS });
      renderSheet(PLAYER);

      await dragItem(await backpackSlot("Bandaże bokserskie"), dropZone("slot:gloves"));

      expect(equipMock).toHaveBeenCalledWith(0);
      expect(await screen.findByRole("status")).toHaveTextContent("Założono: Bandaże bokserskie");
    });

    it("rejects a backpack item dropped on another slot", async () => {
      renderSheet(PLAYER);

      const gesture = await startDrag(await backpackSlot("Bandaże bokserskie"));
      gesture.hover(dropZone("slot:shoes"));
      expect(dropZone("slot:shoes")).toHaveAttribute("data-drop", "invalid");
      expect(dropZone("slot:gloves")).toHaveAttribute("data-drop", "valid");
      gesture.drop(dropZone("slot:shoes"));

      expect(equipMock).not.toHaveBeenCalled();
    });

    it("takes off a worn item into the exact backpack place it was dropped on", async () => {
      unequipMock.mockResolvedValue({ kind: "updated", character: { ...PLAYER, backpack: backpackOf(RED_GLOVES, null, null, WRAPS) } });
      renderSheet(WEARING_WRAPS);

      await dragItem(await wornGloves(), dropZone("backpack:3"));

      expect(unequipMock).toHaveBeenCalledWith("gloves", 3);
      expect(await backpackSlot("Plecak, miejsce 4: Bandaże bokserskie")).toBeInTheDocument();
    });

    it("swaps a worn item with the item of the same slot it was dropped on", async () => {
      unequipMock.mockResolvedValue({
        kind: "updated",
        character: { ...WEARING_WRAPS, equipment: { ...PLAYER.equipment, gloves: RED_GLOVES }, backpack: backpackOf(WRAPS) },
      });
      renderSheet(WEARING_WRAPS);

      const gesture = await startDrag(await wornGloves());
      gesture.hover(dropZone("backpack:0"));
      expect(dropZone("backpack:0")).toHaveAttribute("data-drop", "valid");
      gesture.drop(dropZone("backpack:0"));

      await vi.waitFor(() => expect(unequipMock).toHaveBeenCalledWith("gloves", 0));
      expect(await screen.findByRole("status")).toHaveTextContent("Zdjęto: Bandaże bokserskie");
    });

    it("refuses to take off a worn item onto an item of another slot", async () => {
      const shoes: Item = { ...RED_GLOVES, id: "1-3", slot: "shoes", name: "Buty bokserskie" };
      renderSheet({ ...WEARING_WRAPS, backpack: backpackOf(shoes) });

      const gesture = await startDrag(await wornGloves());
      gesture.hover(dropZone("backpack:0"));
      expect(dropZone("backpack:0")).toHaveAttribute("data-drop", "invalid");
      gesture.drop(dropZone("backpack:0"));

      expect(unequipMock).not.toHaveBeenCalled();
    });

    it("moves a backpack item to another place and swaps with a taken one", async () => {
      moveMock.mockResolvedValue({ kind: "updated", character: { ...PLAYER, backpack: backpackOf(null, RED_GLOVES, null, null, null, WRAPS) } });
      renderSheet(PLAYER);

      const gesture = await startDrag(await backpackSlot("Bandaże bokserskie"));
      gesture.hover(dropZone("backpack:0"));
      expect(dropZone("backpack:0")).toHaveAttribute("data-drop", "idle");
      expect(dropZone("backpack:1")).toHaveAttribute("data-drop", "valid");
      gesture.drop(dropZone("backpack:5"));

      await vi.waitFor(() => expect(moveMock).toHaveBeenCalledWith(0, 5));
      expect(await backpackSlot("Plecak, miejsce 6: Bandaże bokserskie")).toBeInTheDocument();
      expect(screen.getByRole("status")).toHaveTextContent("Przeniesiono: Bandaże bokserskie");

      await dragItem(await backpackSlot("Plecak, miejsce 6"), dropZone("backpack:1"));
      expect(moveMock).toHaveBeenLastCalledWith(5, 1);
    });

    it("wears a dropped item at once without waiting for the server", async () => {
      equipMock.mockReturnValue(new Promise(() => undefined));
      renderSheet(PLAYER);

      await dragItem(await backpackSlot("Bandaże bokserskie"), dropZone("slot:gloves"));

      expect(screen.getAllByRole("button", { name: /Rękawice: Bandaże bokserskie/ }).length).toBeGreaterThan(0);
      expect(screen.getByText("Plecak, miejsce 1: puste")).toBeInTheDocument();
      expect(strength()).toBe("7");
    });

    it("puts everything back and explains when the server refuses", async () => {
      equipMock.mockResolvedValue({ kind: "failure", reason: "refused", message: "W tym miejscu plecaka nic nie ma." });
      renderSheet(PLAYER);

      await dragItem(await backpackSlot("Bandaże bokserskie"), dropZone("slot:gloves"));

      expect(await screen.findByRole("alert")).toHaveTextContent("W tym miejscu plecaka nic nie ma.");
      expect(await backpackSlot("Plecak, miejsce 1: Bandaże bokserskie")).toBeInTheDocument();
      expect(strength()).toBe("5");
    });

    it("lets the player keep moving items and sends the moves in order", async () => {
      let answerFirst: (value: Awaited<ReturnType<typeof moveBackpackItem>>) => void = () => undefined;
      moveMock.mockReturnValueOnce(new Promise((resolve) => (answerFirst = resolve)));
      moveMock.mockResolvedValueOnce({ kind: "updated", character: { ...PLAYER, backpack: backpackOf(null, null, RED_GLOVES, null, null, WRAPS) } });
      renderSheet(PLAYER);

      await dragItem(await backpackSlot("Bandaże bokserskie"), dropZone("backpack:5"));
      await dragItem(await backpackSlot("Czerwone rękawice"), dropZone("backpack:2"));

      expect(await backpackSlot("Plecak, miejsce 3: Czerwone rękawice")).toBeInTheDocument();
      expect(moveMock).toHaveBeenCalledTimes(1);

      answerFirst({ kind: "updated", character: { ...PLAYER, backpack: backpackOf(null, RED_GLOVES, null, null, null, WRAPS) } });

      await vi.waitFor(() => expect(moveMock).toHaveBeenLastCalledWith(1, 2));
      expect(moveMock.mock.calls).toEqual([
        [0, 5],
        [1, 2],
      ]);
      expect(await backpackSlot("Plecak, miejsce 6: Bandaże bokserskie")).toBeInTheDocument();
    });

    it("does nothing when an item is dropped back on its own place", async () => {
      renderSheet(PLAYER);

      await dragItem(await backpackSlot("Bandaże bokserskie"), dropZone("backpack:0"));

      expect(moveMock).not.toHaveBeenCalled();
    });

    it("shows the sell zone with the price and sells the dropped item", async () => {
      sellMock.mockResolvedValue({ kind: "sold", character: { ...PLAYER, backpack: backpackOf(RED_GLOVES) }, earned: WRAPS.sellPrice });
      renderSheet(WEARING_WRAPS);

      const gesture = await startDrag(await wornGloves());
      gesture.hover(null);
      const zone = dropZone("sell");
      expect(zone).toHaveTextContent(`Sprzedaj za${WRAPS.sellPrice}`);
      gesture.drop(zone);

      await vi.waitFor(() => expect(sellMock).toHaveBeenCalledWith({ type: "slot", slot: "gloves" }));
      expect(await screen.findByRole("status")).toHaveTextContent(`Sprzedano: Bandaże bokserskie za ${WRAPS.sellPrice} Cebulionów`);
      expect(document.querySelector('[data-drop-target="sell"]')).toBeNull();
    });

    it("scrolls the page while an item is held at the bottom edge", async () => {
      const scrollBy = vi.spyOn(window, "scrollBy").mockImplementation(() => undefined);
      renderSheet(PLAYER);

      const gesture = await startDrag(await backpackSlot("Bandaże bokserskie"));
      gesture.hover(null);
      fireEvent.pointerMove(window, { pointerId: 1, pointerType: "mouse", clientX: 200, clientY: window.innerHeight - 10 });

      await vi.waitFor(() => expect(scrollBy).toHaveBeenCalledWith(0, expect.any(Number)));
      expect(scrollBy.mock.calls[0]?.[1]).toBeGreaterThan(0);
      gesture.drop(null);
      scrollBy.mockRestore();
    });

    it("cancels a drag with Escape", async () => {
      renderSheet(PLAYER);

      const gesture = await startDrag(await backpackSlot("Bandaże bokserskie"));
      gesture.hover(dropZone("slot:gloves"));
      await userEvent.keyboard("{Escape}");
      gesture.drop(dropZone("slot:gloves"));

      expect(equipMock).not.toHaveBeenCalled();
      expect(dropZone("slot:gloves")).toHaveAttribute("data-drop", "idle");
    });

    it("still opens the item panel with a click after a drag", async () => {
      renderSheet(PLAYER);

      const slot = await backpackSlot("Bandaże bokserskie");
      await dragItem(slot, null);
      await userEvent.click(slot);
      expect(screen.getByRole("dialog", { name: "Bandaże bokserskie" })).toBeInTheDocument();
    });
  });
});
