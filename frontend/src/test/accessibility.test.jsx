import React, { useState } from "react";
import { fireEvent, render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Modal from "../components/common/Modal";
import HealthProfilePage from "../components/health-profile/HealthProfilePage";

function ModalHarness() {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <>
      <button onClick={() => setIsOpen(true)}>Open dialog</button>
      <Modal isOpen={isOpen} onClose={() => setIsOpen(false)} title="Test dialog">
        <label>
          Name
          <input aria-label="Name" />
        </label>
        <button onClick={() => setIsOpen(false)}>Save</button>
      </Modal>
    </>
  );
}

describe("accessibility behavior", () => {
  it("moves focus into the modal, traps keyboard navigation, and restores the opener", () => {
    render(<ModalHarness />);
    const opener = screen.getByRole("button", { name: "Open dialog" });
    opener.focus();
    fireEvent.click(opener);

    const dialog = screen.getByRole("dialog", { name: "Test dialog" });
    const closeButton = screen.getByRole("button", { name: "Close modal" });
    const nameInput = screen.getByRole("textbox", { name: "Name" });
    const saveButton = screen.getByRole("button", { name: "Save" });

    expect(dialog).toHaveAttribute("aria-labelledby");
    expect(closeButton).toHaveFocus();

    nameInput.focus();
    expect(nameInput).toHaveFocus();
    saveButton.focus();
    fireEvent.keyDown(saveButton, { key: "Tab" });
    expect(closeButton).toHaveFocus();
    fireEvent.keyDown(closeButton, { key: "Tab", shiftKey: true });
    expect(saveButton).toHaveFocus();

    fireEvent.keyDown(saveButton, { key: "Escape" });
    expect(screen.queryByRole("dialog")).not.toBeInTheDocument();
    expect(opener).toHaveFocus();
  });

  it("associates invalid form fields with their accessible error messages", () => {
    render(<HealthProfilePage activeUserId={1} onProfileSaved={vi.fn()} onNavigate={vi.fn()} />);
    fireEvent.change(screen.getByLabelText(/Age \(years\)/), { target: { value: "10" } });
    fireEvent.click(screen.getByRole("button", { name: "Evaluate & Save Health Profile" }));

    const ageInput = screen.getByLabelText(/Age \(years\)/);
    const ageError = screen.getByText("Age must be between 13 and 100.");
    expect(ageInput).toHaveAttribute("aria-invalid", "true");
    expect(ageInput).toHaveAttribute("aria-describedby", "age-error");
    expect(ageError).toHaveAttribute("id", "age-error");
    expect(ageError).toHaveAttribute("role", "alert");
  });
});
