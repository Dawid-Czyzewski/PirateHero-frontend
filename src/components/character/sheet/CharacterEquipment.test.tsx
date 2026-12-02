import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { CharacterSheetView } from "@/components/character/sheet/CharacterSheetView";
import type { CharacterSheet } from "@/modules/character/characterSheet";
import { equipItem, unequipItem } from "@/modules/character/equipmentApi";
import { CharacterSheetProvider } from "@/modules/character/hooks/CharacterSheetContext";
import type { Item } from "@/modules/character/item";
import { fetchMyCharacter } from "@/modules/character/myCharacter";

const replace = vi.fn();
const router = { replace };

vi.mock("next/navigation", () => ({ useRouter: () => router }));
vi.mock("@/modules/character/myCharacter", () => ({ fetchMyCharacter: vi.fn() }));
vi.mock("@/modules/character/equipmentApi", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/modules/character/equipmentApi")>()),
  equipItem: vi.fn(),
  unequipItem: vi.fn(),
}));

const characterMock = vi.mocked(fetchMyCharacter);
const equipMock = vi.mocked(equipItem);
const unequipMock = vi.mocked(unequipItem);

const WRAPS: Item = { id: "1-1", slot: "gloves", tier: 1, level: 3, name: "Bandaże bokserskie", bonus: { stat: "strength", value: 2 }, price: 45 };
const RED_GLOVES: Item = { id: "1-2", slot: "gloves", tier: 2, level: 3, name: "Czerwone rękawice treningowe", bonus: { stat: "strength", value: 3 }, price: 120 };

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
  backpack: [WRAPS, RED_GLOVES],
};

const WEARING_WRAPS: CharacterSheet = {
  ...PLAYER,
  bonuses: { ...PLAYER.bonuses, strength: 2 },
  equipment: { ...PLAYER.equipment, gloves: WRAPS },
  backpack: [RED_GLOVES],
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
    expect(panel.getByText("Zwykły · poziom 3")).toBeInTheDocument();
    expect(panel.getByText("+2 siła")).toBeInTheDocument();
    expect(panel.getByRole("button", { name: "Załóż" })).toHaveFocus();
  });

  it("equips an item, shows the bonus on the stats and closes the panel", async () => {
    equipMock.mockResolvedValue({ kind: "updated", character: WEARING_WRAPS });
    renderSheet(PLAYER);

    await userEvent.click(await backpackSlot("Bandaże bokserskie"));
    await userEvent.click(screen.getByRole("button", { name: "Załóż" }));

    expect(equipMock).toHaveBeenCalledWith(WRAPS.id);
    expect(await screen.findByRole("status")).toHaveTextContent("Założono: Bandaże bokserskie");
    expect(strength()).toBe("7 (+2)");
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getAllByRole("button", { name: /Rękawice: Bandaże bokserskie/ }).length).toBeGreaterThan(0);
  });

  it("swaps the worn item for another one from the backpack", async () => {
    const swapped: CharacterSheet = { ...WEARING_WRAPS, bonuses: { ...PLAYER.bonuses, strength: 3 }, equipment: { ...PLAYER.equipment, gloves: RED_GLOVES }, backpack: [WRAPS] };
    equipMock.mockResolvedValue({ kind: "updated", character: swapped });
    renderSheet(WEARING_WRAPS);

    await userEvent.click(await backpackSlot("Czerwone rękawice"));
    await userEvent.click(screen.getByRole("button", { name: "Załóż" }));

    expect(await screen.findByRole("status")).toHaveTextContent("Założono: Czerwone rękawice treningowe");
    expect(strength()).toBe("8 (+3)");
    expect(await backpackSlot("Bandaże bokserskie")).toBeInTheDocument();
  });

  it("takes off a worn item", async () => {
    unequipMock.mockResolvedValue({ kind: "updated", character: { ...PLAYER, backpack: [RED_GLOVES, WRAPS] } });
    renderSheet(WEARING_WRAPS);

    const [wornGloves] = await screen.findAllByRole("button", { name: /Rękawice: Bandaże bokserskie/ });
    await userEvent.click(wornGloves);
    await userEvent.click(screen.getByRole("button", { name: "Zdejmij" }));

    expect(unequipMock).toHaveBeenCalledWith("gloves");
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

  it("invites the player to the shop when the backpack is empty", async () => {
    renderSheet({ ...PLAYER, backpack: [] });

    const backpack = within(await screen.findByRole("region", { name: "Plecak" }));
    expect(backpack.getByText("Plecak jest pusty. Kup sprzęt, żeby wzmocnić zawodnika.")).toBeInTheDocument();
    expect(backpack.getByRole("link", { name: "Do sklepu" })).toHaveAttribute("href", "/sklep");
  });

  it("sends an expired session to the login page", async () => {
    unequipMock.mockResolvedValue({ kind: "unauthenticated" });
    renderSheet(WEARING_WRAPS);

    const [wornGloves] = await screen.findAllByRole("button", { name: /Rękawice: Bandaże bokserskie/ });
    await userEvent.click(wornGloves);
    await userEvent.click(screen.getByRole("button", { name: "Zdejmij" }));

    await vi.waitFor(() => expect(replace).toHaveBeenCalledWith("/login"));
  });
});
