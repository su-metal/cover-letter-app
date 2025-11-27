import { fireEvent, render, screen, waitFor } from "@testing-library/react";
import HomePage from "../app/page";

describe("HomePage", () => {
  it("shows validation feedback when required fields are empty", async () => {
    render(<HomePage />);

    fireEvent.click(screen.getByRole("button", { name: /generate/i }));

    expect(
      await screen.findByText(/please fill in the required fields/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/resume is required/i),
    ).toBeInTheDocument();
    expect(
      screen.getByText(/job description is required/i),
    ).toBeInTheDocument();
  });

  it("submits data and renders the returned cover letter", async () => {
    const mockFetch = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({ coverLetter: "Sample generated cover letter." }),
    });
    global.fetch = mockFetch as unknown as typeof fetch;

    render(<HomePage />);

    fireEvent.change(screen.getByLabelText(/resume/i), {
      target: { value: "Experienced engineer with 10 years of work." },
    });
    fireEvent.change(screen.getByLabelText(/job description/i), {
      target: { value: "Looking for a diligent engineer." },
    });

    fireEvent.click(screen.getByRole("button", { name: /generate/i }));

    await waitFor(() =>
      expect(
        screen.getByText(/sample generated cover letter/i),
      ).toBeInTheDocument(),
    );

    expect(mockFetch).toHaveBeenCalledWith(
      "/api/generate",
      expect.objectContaining({ method: "POST" }),
    );
  });
});
