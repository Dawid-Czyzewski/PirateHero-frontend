import { render, screen, within } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { OctagonView } from "@/components/combat/OctagonView";
import type { CharacterSheet } from "@/modules/character/characterSheet";
import { CharacterSheetProvider } from "@/modules/character/hooks/CharacterSheetContext";
import { fetchMyCharacter } from "@/modules/character/myCharacter";
import { DUEL_WITH_KOSA, KOSA, MLODY_WILK, REKIN } from "@/modules/combat/__fixtures__/combat";
import { startDuel } from "@/modules/combat/duel";
import { fetchOpponents } from "@/modules/combat/opponents";
import { backpackOf } from "@/test/backpack";

const replace = vi.fn();
const router = { replace };

vi.mock("next/navigation", () => ({ useRouter: () => router }));
vi.mock("@/modules/character/myCharacter", () => ({ fetchMyCharacter: vi.fn() }));
vi.mock("@/modules/combat/opponents", () => ({ fetchOpponents: vi.fn() }));
vi.mock("@/modules/combat/duel", async (importOriginal) => ({
  ...(await importOriginal<typeof import("@/modules/combat/duel")>()),
  startDuel: vi.fn(),
}));

const characterMock = vi.mocked(fetchMyCharacter);
const opponentsMock = vi.mocked(fetchOpponents);
const duelMock = vi.mocked(startDuel);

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

const FIGHT = "Walcz (-1 pkt walki)";

function renderOctagon(character: CharacterSheet = PLAYER) {
  characterMock.mockResolvedValue({ kind: "loaded", character });
  return render(
    <CharacterSheetProvider>
      <OctagonView />
    </CharacterSheetProvider>,
  );
}

describe("OctagonView", () => {
  afterEach(() => {
    vi.clearAllMocks();
  });

  it("lists rival players with level, medals, stats and a fight button", async () => {
    opponentsMock.mockResolvedValue({ kind: "loaded", opponents: [KOSA, MLODY_WILK, REKIN] });
    renderOctagon();

    expect(await screen.findByRole("heading", { level: 1, name: "Oktagon" })).toBeInTheDocument();
    const cards = await screen.findAllByRole("article");
    expect(cards.map((card) => within(card).getByRole("heading", { level: 3 }).textContent)).toEqual(["Kosa", "Młody Wilk", "Rekin"]);

    const wilk = within(cards[1]);
    expect(wilk.getByText("Poziom 2")).toBeInTheDocument();
    expect(wilk.getByText("Medale:").nextElementSibling).toHaveTextContent("20");
    expect(wilk.getByText("Siła").nextElementSibling).toHaveTextContent("2");
    expect(wilk.getByRole("button", { name: `${FIGHT}: Młody Wilk` })).toBeEnabled();
    expect(screen.getByText(/Twoje medale:/)).toHaveTextContent("Twoje medale: 0");
  });

  it("marks only rivals above the player's level as hard", async () => {
    opponentsMock.mockResolvedValue({ kind: "loaded", opponents: [KOSA, MLODY_WILK, REKIN] });
    renderOctagon();

    const cards = await screen.findAllByRole("article");

    expect(within(cards[0]).queryByText("Trudny")).not.toBeInTheDocument();
    expect(within(cards[1]).queryByText("Trudny")).not.toBeInTheDocument();
    expect(within(cards[2]).getByText("Trudny")).toBeInTheDocument();
  });

  it("draws new rivals on demand", async () => {
    opponentsMock.mockResolvedValueOnce({ kind: "loaded", opponents: [KOSA] }).mockResolvedValueOnce({ kind: "loaded", opponents: [REKIN] });
    renderOctagon();
    await screen.findByRole("button", { name: `${FIGHT}: Kosa` });

    await userEvent.click(screen.getByRole("button", { name: "Nowi rywale" }));

    expect(await screen.findByRole("button", { name: `${FIGHT}: Rekin` })).toBeInTheDocument();
    expect(opponentsMock).toHaveBeenCalledTimes(2);
  });

  it("duels the chosen rival, shows medals in the result and refreshes the character", async () => {
    opponentsMock.mockResolvedValue({ kind: "loaded", opponents: [KOSA, REKIN] });
    duelMock.mockResolvedValue({ kind: "fought", fight: DUEL_WITH_KOSA });
    renderOctagon();

    await userEvent.click(await screen.findByRole("button", { name: `${FIGHT}: Kosa` }));

    expect(duelMock).toHaveBeenCalledWith(KOSA.id);
    expect(await screen.findByRole("region", { name: "Walka: Cebulak kontra Kosa" })).toBeInTheDocument();
    await userEvent.click(screen.getByRole("button", { name: "Pomiń" }));

    expect(screen.getByRole("heading", { name: "Wygrana" })).toBeInTheDocument();
    expect(screen.getByText("+10")).toBeInTheDocument();
    await vi.waitFor(() => expect(characterMock).toHaveBeenCalledTimes(2));
  });

  it("celebrates a level-up after the fight with the refreshed character", async () => {
    opponentsMock.mockResolvedValue({ kind: "loaded", opponents: [KOSA] });
    duelMock.mockResolvedValue({ kind: "fought", fight: { ...DUEL_WITH_KOSA, level: { before: 2, after: 3 } } });
    characterMock
      .mockResolvedValueOnce({ kind: "loaded", character: PLAYER })
      .mockResolvedValue({ kind: "loaded", character: { ...PLAYER, level: 3, maxHp: 25, experience: { current: 0, required: 300 } } });
    render(
      <CharacterSheetProvider>
        <OctagonView />
      </CharacterSheetProvider>,
    );

    await userEvent.click(await screen.findByRole("button", { name: `${FIGHT}: Kosa` }));
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    await userEvent.click(await screen.findByRole("button", { name: "Pomiń" }));

    const dialog = await screen.findByRole("dialog", { name: "Nowy poziom!" });
    expect(within(dialog).getByText("Maks. HP").nextElementSibling).toHaveTextContent("25");
    expect(within(dialog).getByText("Następny próg").nextElementSibling).toHaveTextContent("300 XP");

    await userEvent.click(within(dialog).getByRole("button", { name: "Dalej" }));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Szukaj nowych rywali" })).toHaveFocus();
  });

  it("shows no level-up dialog after an ordinary fight", async () => {
    opponentsMock.mockResolvedValue({ kind: "loaded", opponents: [KOSA] });
    duelMock.mockResolvedValue({ kind: "fought", fight: DUEL_WITH_KOSA });
    renderOctagon();

    await userEvent.click(await screen.findByRole("button", { name: `${FIGHT}: Kosa` }));
    await userEvent.click(await screen.findByRole("button", { name: "Pomiń" }));
    await vi.waitFor(() => expect(characterMock).toHaveBeenCalledTimes(2));

    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
  });

  it("looks for new rivals after the fight", async () => {
    opponentsMock.mockResolvedValue({ kind: "loaded", opponents: [KOSA] });
    duelMock.mockResolvedValue({ kind: "fought", fight: DUEL_WITH_KOSA });
    renderOctagon();
    await userEvent.click(await screen.findByRole("button", { name: `${FIGHT}: Kosa` }));
    await userEvent.click(await screen.findByRole("button", { name: "Pomiń" }));

    await userEvent.click(screen.getByRole("button", { name: "Szukaj nowych rywali" }));

    expect(await screen.findAllByRole("article")).toHaveLength(1);
    expect(opponentsMock).toHaveBeenCalledTimes(2);
  });

  it("shows the server's Polish reason when fight points run out and refreshes them", async () => {
    opponentsMock.mockResolvedValue({ kind: "loaded", opponents: [KOSA] });
    duelMock.mockResolvedValue({ kind: "failure", reason: "no-fight-points", message: "Za mało punktów walki: potrzeba 1, masz 0." });
    renderOctagon();

    await userEvent.click(await screen.findByRole("button", { name: `${FIGHT}: Kosa` }));

    expect(await screen.findByRole("alert")).toHaveTextContent("Za mało punktów walki: potrzeba 1, masz 0.");
    await vi.waitFor(() => expect(characterMock).toHaveBeenCalledTimes(2));
  });

  it("locks duels without fight points and says when the next one is possible", async () => {
    opponentsMock.mockResolvedValue({ kind: "loaded", opponents: [KOSA] });
    renderOctagon({ ...PLAYER, fightPoints: { current: 0, max: 10, nextPointInSeconds: 840 } });

    const button = await screen.findByRole("button", { name: `${FIGHT}: Kosa` });
    expect(button).toBeDisabled();
    expect(button).toHaveAccessibleDescription("Następna walka za 14:00");
    expect(within(screen.getByRole("region", { name: "Punkty walki" })).getByRole("timer")).toHaveTextContent("Następny punkt za 14:00");
  });

  it("shows a skeleton while rivals load", async () => {
    opponentsMock.mockReturnValue(new Promise(() => undefined));
    renderOctagon();

    expect(await screen.findByText("Szukamy rywali…")).toBeInTheDocument();
  });

  it("lets the player retry after a failed load", async () => {
    opponentsMock.mockResolvedValueOnce({ kind: "unavailable" }).mockResolvedValueOnce({ kind: "loaded", opponents: [KOSA] });
    renderOctagon();

    expect(await screen.findByRole("alert")).toHaveTextContent("Nie udało się wczytać rywali.");
    await userEvent.click(screen.getByRole("button", { name: "Spróbuj ponownie" }));

    expect(await screen.findByRole("button", { name: `${FIGHT}: Kosa` })).toBeInTheDocument();
  });

  it("explains that nobody else is around yet", async () => {
    opponentsMock.mockResolvedValue({ kind: "loaded", opponents: [] });
    renderOctagon();

    expect(await screen.findByText("Na razie nie ma rywali. Zajrzyj później.")).toBeInTheDocument();
  });

  it.each([
    [{ kind: "unauthenticated" } as const, "/login"],
    [{ kind: "missing" } as const, "/create-character"],
  ])("redirects when rivals answer %o", async (outcome, path) => {
    opponentsMock.mockResolvedValue(outcome);
    renderOctagon();

    await vi.waitFor(() => expect(replace).toHaveBeenCalledWith(path));
  });
});
