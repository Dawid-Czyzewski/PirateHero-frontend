import { fireEvent, render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import { Tooltip } from "@/components/ui/Tooltip";

function renderTooltip(onOpenChange = vi.fn()) {
  render(
    <>
      <Tooltip content="Siła: 7" onOpenChange={onOpenChange}>
        {(trigger) => (
          <button {...trigger} type="button">
            Siła
          </button>
        )}
      </Tooltip>
      <button type="button">Obok</button>
    </>,
  );
  return { trigger: screen.getByRole("button", { name: "Siła" }), onOpenChange };
}

describe("Tooltip", () => {
  it("is linked to its trigger and hidden until needed", () => {
    const { trigger } = renderTooltip();

    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
    expect(trigger).toHaveAccessibleDescription("Siła: 7");
  });

  it("opens on hover and closes when the pointer leaves", async () => {
    const { trigger, onOpenChange } = renderTooltip();

    await userEvent.hover(trigger);
    expect(screen.getByRole("tooltip")).toHaveTextContent("Siła: 7");
    expect(onOpenChange).toHaveBeenLastCalledWith(true);

    await userEvent.unhover(trigger);
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
    expect(onOpenChange).toHaveBeenLastCalledWith(false);
  });

  it("opens on keyboard focus and closes with Escape", async () => {
    renderTooltip();

    await userEvent.tab();
    expect(screen.getByRole("tooltip")).toBeInTheDocument();

    await userEvent.keyboard("{Escape}");
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });

  it("opens on a tap and closes with a tap elsewhere", () => {
    const { trigger } = renderTooltip();

    fireEvent.pointerUp(trigger, { pointerType: "touch" });
    expect(screen.getByRole("tooltip")).toBeInTheDocument();

    fireEvent.pointerDown(screen.getByRole("button", { name: "Obok" }));
    expect(screen.queryByRole("tooltip")).not.toBeInTheDocument();
  });
});
