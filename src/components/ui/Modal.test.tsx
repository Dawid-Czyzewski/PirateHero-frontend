import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { useState } from "react";
import { describe, expect, it, vi } from "vitest";
import { Modal } from "@/components/ui/Modal";

function Harness({ onClose = vi.fn() }: { onClose?: () => void }) {
  const [open, setOpen] = useState(false);
  const close = () => {
    onClose();
    setOpen(false);
  };
  return (
    <>
      <button type="button" onClick={() => setOpen(true)}>
        Otwórz
      </button>
      {open ? (
        <Modal labelledBy="modal-title" onClose={close}>
          <h2 id="modal-title">Tytuł</h2>
          <button type="button">Pierwszy</button>
          <button type="button" onClick={close}>
            Zamknij
          </button>
        </Modal>
      ) : null}
    </>
  );
}

async function openModal(onClose = vi.fn()) {
  render(<Harness onClose={onClose} />);
  await userEvent.click(screen.getByRole("button", { name: "Otwórz" }));
  return onClose;
}

describe("Modal", () => {
  it("is a labelled modal dialog that focuses its first control", async () => {
    await openModal();

    const dialog = screen.getByRole("dialog", { name: "Tytuł" });
    expect(dialog).toHaveAttribute("aria-modal", "true");
    expect(screen.getByRole("button", { name: "Pierwszy" })).toHaveFocus();
  });

  it("closes on Escape and gives focus back to the opener", async () => {
    const onClose = await openModal();

    await userEvent.keyboard("{Escape}");

    expect(onClose).toHaveBeenCalledTimes(1);
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Otwórz" })).toHaveFocus();
  });

  it("closes on a backdrop click but not on a click inside", async () => {
    const onClose = await openModal();

    await userEvent.click(screen.getByText("Tytuł"));
    expect(onClose).not.toHaveBeenCalled();

    await userEvent.click(screen.getByTestId("modal-backdrop"));
    expect(onClose).toHaveBeenCalledTimes(1);
  });

  it("keeps Tab inside the dialog", async () => {
    await openModal();

    await userEvent.tab();
    expect(screen.getByRole("button", { name: "Zamknij" })).toHaveFocus();
    await userEvent.tab();
    expect(screen.getByRole("button", { name: "Pierwszy" })).toHaveFocus();
    await userEvent.tab({ shift: true });
    expect(screen.getByRole("button", { name: "Zamknij" })).toHaveFocus();
  });

  it("makes the page behind it inert until it closes", async () => {
    await openModal();
    const page = screen.getByRole("button", { name: "Otwórz", hidden: true }).parentElement as HTMLElement;

    expect(page.inert).toBe(true);
    expect(document.documentElement).toHaveClass("overflow-hidden");

    await userEvent.keyboard("{Escape}");

    expect(page.inert).toBe(false);
    expect(document.documentElement).not.toHaveClass("overflow-hidden");
  });
});
