import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { ShopView } from "@/components/shop/ShopView";
import type { CharacterSheet } from "@/modules/character/characterSheet";
import { CharacterSheetProvider } from "@/modules/character/hooks/CharacterSheetContext";
import { fetchMyCharacter } from "@/modules/character/myCharacter";
import { GOLD_CHAIN, HAND_WRAPS, OFFER, RED_GLOVES } from "@/modules/shop/__fixtures__/shop";
import { fetchShopOffer, purchaseItem, rerollShop } from "@/modules/shop/shopApi";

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
  backpack: [],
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

async function choose(name: RegExp) {
  await userEvent.click((await tiles()).getByRole("button", { name }));
}

describe("ShopView", () => {
  afterEach(() => {
    vi.resetAllMocks();
  });

  it("shows the character stage, the balance, six tiles and the backpack", async () => {
    renderShop();

    expect(await screen.findByRole("region", { name: "Scena zawodnika" })).toBeInTheDocument();
    expect(screen.getByText("Cebuliony").nextElementSibling).toHaveTextContent("100");
    const offer = await tiles();
    expect(offer.getAllByRole("listitem")).toHaveLength(6);
    expect(offer.getAllByRole("button")).toHaveLength(4);
    expect(offer.getAllByText("Sprzedane")).toHaveLength(2);
    expect(screen.getByText("Nowa dostawa za 3 h 20 min")).toBeInTheDocument();
    expect(screen.getByText("Zajęte miejsca: 0 z 16")).toBeInTheDocument();
  });

  it("shows the details of the chosen tile", async () => {
    renderShop();

    await choose(/Czerwone rękawice treningowe/);

    const details = within(screen.getByRole("region", { name: RED_GLOVES.name }));
    expect(details.getByText("Rzadki · poziom 2")).toBeInTheDocument();
    expect(details.getByText("+2 siła")).toBeInTheDocument();
    expect(details.getByText("80")).toBeInTheDocument();
    expect((await tiles()).getByRole("button", { name: /Czerwone rękawice/ })).toHaveAttribute("aria-pressed", "true");
  });

  it("buys the chosen item, confirms it, empties the tile and fills the backpack", async () => {
    purchaseMock.mockResolvedValue({ kind: "updated", character: { ...PLAYER, wallet: { ...PLAYER.wallet, onions: 70 }, backpack: [HAND_WRAPS] } });
    renderShop();

    await choose(/Bandaże bokserskie/);
    await userEvent.click(screen.getByRole("button", { name: `Kup: ${HAND_WRAPS.name}` }));

    expect(purchaseMock).toHaveBeenCalledWith(HAND_WRAPS.id);
    expect(await screen.findByRole("status")).toHaveTextContent("Kupiono: Bandaże bokserskie");
    expect(screen.getByText("Cebuliony").nextElementSibling).toHaveTextContent("70");
    expect((await tiles()).getAllByText("Sprzedane")).toHaveLength(3);
    expect(screen.getByText("Zajęte miejsca: 1 z 16")).toBeInTheDocument();
    expect(screen.getByText(/Plecak, miejsce 1: Bandaże bokserskie/)).toBeInTheDocument();
  });

  it("locks the buy button with a hint when onions are short", async () => {
    renderShop();

    await choose(/Gruby łańcuch/);

    const button = screen.getByRole("button", { name: `Kup: ${GOLD_CHAIN.name}` });
    expect(button).toBeDisabled();
    expect(button).toHaveAccessibleDescription("Brakuje 100 Cebulionów");
  });

  it("tells the player when the backpack is full and locks buying", async () => {
    renderShop({ ...PLAYER, backpack: Array.from({ length: 16 }, (_, index) => ({ ...HAND_WRAPS, id: `0-${index}` })) });

    expect(await screen.findByText("Plecak jest pełny. Zrób miejsce w ekwipunku, zanim coś kupisz.")).toBeInTheDocument();
    await choose(/Bandaże bokserskie/);
    expect(screen.getByRole("button", { name: `Kup: ${HAND_WRAPS.name}` })).toHaveAccessibleDescription("Plecak pełny");
  });

  it("shows the Polish reason of a refused purchase and refreshes the character", async () => {
    purchaseMock.mockResolvedValue({ kind: "failure", reason: "refused", message: "Za mało Cebulionów: potrzeba 30, masz 10." });
    renderShop();

    await choose(/Bandaże bokserskie/);
    await userEvent.click(screen.getByRole("button", { name: `Kup: ${HAND_WRAPS.name}` }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Za mało Cebulionów: potrzeba 30, masz 10.");
    await vi.waitFor(() => expect(characterMock).toHaveBeenCalledTimes(2));
  });

  it("keeps working after a server error", async () => {
    purchaseMock.mockResolvedValue({ kind: "failure", reason: "unexpected", message: "Serwer ma chwilowy problem. Spróbuj ponownie za moment." });
    renderShop();

    await choose(/Bandaże bokserskie/);
    await userEvent.click(screen.getByRole("button", { name: `Kup: ${HAND_WRAPS.name}` }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Serwer ma chwilowy problem.");
    expect(screen.getByRole("button", { name: `Kup: ${HAND_WRAPS.name}` })).toBeEnabled();
  });

  it("brings new stock for a gold tooth", async () => {
    rerollMock.mockResolvedValue({ kind: "rerolled", offer: { ...OFFER, tiles: [GOLD_CHAIN, null, null, null, null, null], secondsToRestock: 4 * 3600 } });
    renderShop();

    await userEvent.click(await screen.findByRole("button", { name: /Nowy towar/ }));

    expect(await screen.findByRole("status")).toHaveTextContent("Nowy towar w sklepie");
    expect((await tiles()).getAllByRole("button")).toHaveLength(1);
    expect(screen.getByText("Nowa dostawa za 4 h")).toBeInTheDocument();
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

    expect((await tiles()).getAllByRole("button")).toHaveLength(4);
  });

  it("sends an expired session to the login page", async () => {
    offerMock.mockResolvedValue({ kind: "unauthenticated" });
    renderShop();

    await vi.waitFor(() => expect(replace).toHaveBeenCalledWith("/login"));
  });
});
