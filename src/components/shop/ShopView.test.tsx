import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ShopView } from "@/components/shop/ShopView";
import type { CharacterSheet } from "@/modules/character/characterSheet";
import { CharacterSheetProvider } from "@/modules/character/hooks/CharacterSheetContext";
import { fetchMyCharacter } from "@/modules/character/myCharacter";
import { GOLD_CHAIN, HAND_WRAPS, OFFER, RED_GLOVES } from "@/modules/shop/__fixtures__/shop";
import { fetchShopOffer, purchaseItem, rerollShop } from "@/modules/shop/shopApi";
import { dragItem, startDrag } from "@/test/dragItem";
import { backpackOf } from "@/test/backpack";

const replace = vi.fn();
const router = { replace };

vi.mock("next/navigation", () => ({ useRouter: () => router }));
vi.mock("@/modules/character/myCharacter", () => ({ fetchMyCharacter: vi.fn() }));
vi.mock("@/modules/shop/shopApi", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/modules/shop/shopApi")>()),
  fetchShopOffer: vi.fn(),
  purchaseItem: vi.fn(),
  rerollShop: vi.fn(),
}));

const characterMock = vi.mocked(fetchMyCharacter);
const offerMock = vi.mocked(fetchShopOffer);
const purchaseMock = vi.mocked(purchaseItem);
const rerollMock = vi.mocked(rerollShop);

const PLAYER: CharacterSheet = {
  id: "c1",
  nick: "Cebulak",
  level: 2,
  maxHp: 20,
  experience: { current: 10, required: 200 },
  stats: { strength: 1, endurance: 1, technique: 1, charisma: 1 },
  bonuses: { strength: 0, endurance: 0, technique: 0, charisma: 0 },
  stamina: { current: 100, max: 100, nextPointInSeconds: null },
  fightPoints: { current: 10, max: 10, nextPointInSeconds: null },
  wallet: { onions: 100, goldTeeth: 10, reach: 0, medals: 0 },
  appearance: { face: 0, hair: 0, beard: 0, skin: 0, tattoo: 0 },
  equipment: { gloves: null, shorts: null, shoes: null, accessory: null },
  backpack: backpackOf(),
};

function renderShop(character: CharacterSheet = PLAYER) {
  characterMock.mockResolvedValue({ kind: "loaded", character });
  if (!offerMock.getMockImplementation()) offerMock.mockResolvedValue({ kind: "loaded", offer: OFFER });
  return render(
    <CharacterSheetProvider>
      <ShopView />
    </CharacterSheetProvider>,
  );
}

async function tiles() {
  return within(await screen.findByRole("list", { name: "Oferta sklepu" }));
}

function dropZone(key: string): Element {
  const zone = document.querySelector(`[data-drop-target="${key}"]`);
  if (!zone) throw new Error(`Missing drop zone ${key}`);
  return zone;
}

async function tile(name: RegExp) {
  return (await tiles()).getByRole("img", { name });
}

describe("ShopView", () => {
  afterEach(() => {
    vi.resetAllMocks();
  });

  it("shows the character stage, the balance, the stats, the tiles and the backpack", async () => {
    renderShop();

    expect(await screen.findByRole("region", { name: "Scena zawodnika" })).toBeInTheDocument();
    expect(screen.queryByText("Cebuliony")).not.toBeInTheDocument();
    const offer = await tiles();
    expect(offer.getAllByRole("listitem")).toHaveLength(6);
    expect(offer.getAllByRole("img")).toHaveLength(4);
    expect(offer.getAllByText("Pusty kafelek")).toHaveLength(2);
    expect(screen.getByRole("timer")).toHaveTextContent("Darmowe za 03:20:00");
    expect(screen.getByLabelText("Siła: 1")).toBeInTheDocument();
    expect(screen.getByText("Zajęte miejsca: 0 z 6")).toBeInTheDocument();
  });

  it("has no buy panel, a click on a tile buys nothing", async () => {
    renderShop();

    await userEvent.click(await tile(/Bandaże bokserskie/));

    expect(screen.queryByRole("button", { name: /Kup/ })).not.toBeInTheDocument();
    expect(purchaseMock).not.toHaveBeenCalled();
  });

  it("buys a dragged item, confirms it, empties the tile and fills the backpack", async () => {
    purchaseMock.mockResolvedValue({ kind: "updated", character: { ...PLAYER, wallet: { ...PLAYER.wallet, onions: 70 }, backpack: backpackOf(HAND_WRAPS) } });
    renderShop();

    await dragItem(await tile(/Bandaże bokserskie/), dropZone("backpack:0"));

    expect(purchaseMock).toHaveBeenCalledWith(HAND_WRAPS.id, { type: "backpack", index: 0 });
    expect(await screen.findByText("Kupiono: Bandaże bokserskie")).toBeInTheDocument();
    expect((await tiles()).getAllByText("Pusty kafelek")).toHaveLength(3);
    expect(screen.getByText("Zajęte miejsca: 1 z 6")).toBeInTheDocument();
    expect(screen.getByRole("button", { name: /Plecak, miejsce 1: Bandaże bokserskie/ })).toBeInTheDocument();
  });

  it("tells the player when the backpack is full and only lets them buy into an empty slot", async () => {
    purchaseMock.mockResolvedValue({ kind: "updated", character: PLAYER });
    renderShop({ ...PLAYER, backpack: Array.from({ length: 6 }, (_, index) => ({ ...HAND_WRAPS, id: `0-${index}` })) });

    expect(await screen.findByText("Plecak jest pełny. Sprzedaj coś, zanim kupisz kolejny przedmiot.")).toBeInTheDocument();
    await dragItem(await tile(/Bandaże bokserskie/), dropZone("backpack:0"));
    expect(purchaseMock).not.toHaveBeenCalled();

    await dragItem(await tile(/Bandaże bokserskie/), dropZone("slot:gloves"));
    expect(purchaseMock).toHaveBeenCalledWith(HAND_WRAPS.id, { type: "slot", slot: "gloves" });
  });

  it("shows the Polish reason of a refused purchase and refreshes the character", async () => {
    purchaseMock.mockResolvedValue({ kind: "failure", reason: "refused", message: "Za mało Cebulionów: potrzeba 30, masz 10." });
    renderShop();

    await dragItem(await tile(/Bandaże bokserskie/), dropZone("backpack:0"));

    expect(await screen.findByRole("alert")).toHaveTextContent("Za mało Cebulionów: potrzeba 30, masz 10.");
    await vi.waitFor(() => expect(characterMock).toHaveBeenCalledTimes(2));
  });

  it("keeps working after a server error", async () => {
    purchaseMock.mockResolvedValue({ kind: "failure", reason: "unexpected", message: "Serwer ma chwilowy problem. Spróbuj ponownie za moment." });
    renderShop();

    await dragItem(await tile(/Bandaże bokserskie/), dropZone("backpack:0"));
    expect(await screen.findByRole("alert")).toHaveTextContent("Serwer ma chwilowy problem.");

    await dragItem(await tile(/Bandaże bokserskie/), dropZone("backpack:0"));
    await vi.waitFor(() => expect(purchaseMock).toHaveBeenCalledTimes(2));
  });

  it("brings new stock for a gold tooth", async () => {
    rerollMock.mockResolvedValue({ kind: "rerolled", offer: { ...OFFER, tiles: [GOLD_CHAIN, null, null, null, null, null], freeRerollInSeconds: 24 * 3600 } });
    renderShop();

    await userEvent.click(await screen.findByRole("button", { name: /Nowy towar/ }));

    expect(await screen.findByText("Nowy towar w sklepie")).toHaveClass("sr-only");
    expect((await tiles()).getAllByRole("img")).toHaveLength(1);
    expect(screen.getByRole("timer")).toHaveTextContent("Darmowe za 24:00:00");
    await vi.waitFor(() => expect(characterMock).toHaveBeenCalledTimes(2));
  });

  it("locks new stock without gold teeth", async () => {
    renderShop({ ...PLAYER, wallet: { ...PLAYER.wallet, goldTeeth: 0 } });

    expect(await screen.findByRole("button", { name: /Nowy towar/ })).toBeDisabled();
  });

  it("shows a skeleton while the shop loads", async () => {
    offerMock.mockReturnValue(new Promise(() => undefined));
    renderShop();

    expect(await screen.findByText("Wczytujemy towar…")).toBeInTheDocument();
  });

  it("lets the player retry after a failed load", async () => {
    offerMock.mockResolvedValueOnce({ kind: "unavailable" }).mockResolvedValueOnce({ kind: "loaded", offer: OFFER });
    renderShop();

    expect(await screen.findByRole("alert")).toHaveTextContent("Nie udało się wczytać sklepu.");
    await userEvent.click(screen.getByRole("button", { name: "Spróbuj ponownie" }));

    expect((await tiles()).getAllByRole("img")).toHaveLength(4);
  });

  it("sends an expired session to the login page", async () => {
    offerMock.mockResolvedValue({ kind: "unauthenticated" });
    renderShop();

    await vi.waitFor(() => expect(replace).toHaveBeenCalledWith("/login"));
  });

  describe("drag and drop", () => {
    it("buys an item dragged onto the backpack", async () => {
      purchaseMock.mockResolvedValue({ kind: "updated", character: { ...PLAYER, backpack: backpackOf(HAND_WRAPS) } });
      renderShop();

      await dragItem(await tile(/Bandaże bokserskie/), dropZone("backpack:0"));

      expect(purchaseMock).toHaveBeenCalledWith(HAND_WRAPS.id, { type: "backpack", index: 0 });
      expect(await screen.findByText("Kupiono: Bandaże bokserskie")).toBeInTheDocument();
    });

    it("buys into the exact backpack place and never onto a taken one", async () => {
      purchaseMock.mockResolvedValue({ kind: "updated", character: { ...PLAYER, backpack: backpackOf(RED_GLOVES, null, null, HAND_WRAPS) } });
      renderShop({ ...PLAYER, backpack: backpackOf(RED_GLOVES) });

      await dragItem(await tile(/Bandaże bokserskie/), dropZone("backpack:0"));
      expect(purchaseMock).not.toHaveBeenCalled();

      await dragItem(await tile(/Bandaże bokserskie/), dropZone("backpack:3"));
      expect(purchaseMock).toHaveBeenCalledWith(HAND_WRAPS.id, { type: "backpack", index: 3 });
      expect(await screen.findByRole("button", { name: /Plecak, miejsce 4: Bandaże bokserskie/ })).toBeInTheDocument();
      expect(screen.getByRole("button", { name: /Plecak, miejsce 1: Czerwone rękawice/ })).toBeInTheDocument();
    });

    it("shows the bought item at once without waiting for the server", async () => {
      purchaseMock.mockReturnValue(new Promise(() => undefined));
      renderShop();

      await dragItem(await tile(/Bandaże bokserskie/), dropZone("backpack:2"));

      expect(screen.getByRole("button", { name: /Plecak, miejsce 3: Bandaże bokserskie/ })).toBeInTheDocument();
      expect((await tiles()).getAllByText("Pusty kafelek")).toHaveLength(3);
      expect(screen.getByText("Zajęte miejsca: 1 z 6")).toBeInTheDocument();
    });

    it("takes a failed purchase back and brings the tile back", async () => {
      purchaseMock.mockResolvedValue({ kind: "failure", reason: "refused", message: "To miejsce w plecaku jest zajęte." });
      renderShop();

      await dragItem(await tile(/Bandaże bokserskie/), dropZone("backpack:2"));

      expect(await screen.findByRole("alert")).toHaveTextContent("To miejsce w plecaku jest zajęte.");
      expect(screen.getByText("Plecak, miejsce 3: puste")).toBeInTheDocument();
      await vi.waitFor(() => expect(offerMock).toHaveBeenCalledTimes(2));
      expect(await tile(/Bandaże bokserskie/)).toBeInTheDocument();
    });

    it("buys and wears an item dragged onto its slot", async () => {
      purchaseMock.mockResolvedValue({ kind: "updated", character: { ...PLAYER, equipment: { ...PLAYER.equipment, gloves: RED_GLOVES } } });
      renderShop();

      await dragItem(await tile(/Czerwone rękawice/), dropZone("slot:gloves"));

      expect(purchaseMock).toHaveBeenCalledWith(RED_GLOVES.id, { type: "slot", slot: "gloves" });
      expect(await screen.findByText("Kupiono i założono: Czerwone rękawice treningowe")).toBeInTheDocument();
    });

    it("lights up the matching slot, dims the others and ignores a drop on a wrong slot", async () => {
      renderShop();

      const gesture = await startDrag(await tile(/Czerwone rękawice/));
      gesture.hover(dropZone("slot:shoes"));

      expect(dropZone("slot:gloves")).toHaveAttribute("data-drop", "valid");
      expect(dropZone("slot:shoes")).toHaveAttribute("data-drop", "invalid");
      expect(dropZone("slot:shoes")).toHaveAttribute("data-over");
      expect(dropZone("backpack:0")).toHaveAttribute("data-drop", "valid");
      expect(document.querySelector('[data-drop-target="sell"]')).toBeNull();

      gesture.drop(dropZone("slot:shoes"));

      expect(purchaseMock).not.toHaveBeenCalled();
      expect(dropZone("slot:gloves")).toHaveAttribute("data-drop", "idle");
    });

    it("refuses to drop an item the player cannot afford", async () => {
      renderShop();

      await dragItem(await tile(/Gruby łańcuch/), dropZone("backpack:0"));

      expect(purchaseMock).not.toHaveBeenCalled();
    });

    it("starts dragging on touch after a long press", async () => {
      purchaseMock.mockResolvedValue({ kind: "updated", character: { ...PLAYER, backpack: backpackOf(HAND_WRAPS) } });
      renderShop();

      await dragItem(await tile(/Bandaże bokserskie/), dropZone("backpack:0"), "touch");

      expect(purchaseMock).toHaveBeenCalledWith(HAND_WRAPS.id, { type: "backpack", index: 0 });
    });
  });
});
