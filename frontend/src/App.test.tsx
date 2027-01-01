import { cleanup, render, screen, waitFor } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { afterEach, describe, expect, it, vi } from "vitest";
import { MemoryRouter } from "react-router-dom";
import App from "./App";
import { AuthProvider } from "./auth/AuthContext";

function renderAt(path: string) {
  return render(
    <MemoryRouter initialEntries={[path]}>
      <AuthProvider>
        <App />
      </AuthProvider>
    </MemoryRouter>,
  );
}

describe("auth screens and route protection", () => {
  afterEach(() => {
    cleanup();
    vi.unstubAllGlobals();
  });

  const profile = {
    id: "user-1",
    full_name: "Jamie Rivera",
    email: "jamie@example.com",
    is_active: true,
    email_verified_at: "2026-01-01T00:00:00Z",
    created_at: "2026-01-01T00:00:00Z",
    updated_at: "2026-01-01T00:00:00Z",
  };

  it("redirects a signed-out visitor away from the protected profile", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ detail: "Unauthorized" }), { status: 401 }),
      ),
    );

    renderAt("/profile");

    expect(await screen.findByRole("heading", { name: "Good to see you." })).toBeInTheDocument();
    expect(screen.getByLabelText("Work email")).toBeInTheDocument();
  });

  it("shows inline validation before submitting signup", async () => {
    vi.stubGlobal(
      "fetch",
      vi.fn().mockResolvedValue(
        new Response(JSON.stringify({ detail: "Unauthorized" }), { status: 401 }),
      ),
    );
    const user = userEvent.setup();
    renderAt("/signup");

    await waitFor(() =>
      expect(screen.getByRole("heading", { name: "Start in good flow." })).toBeInTheDocument(),
    );
    await user.click(screen.getByRole("button", { name: /create account/i }));

    expect(await screen.findByText("Enter your full name.")).toBeInTheDocument();
    expect(screen.getByText("Enter your email address.")).toBeInTheDocument();
    expect(screen.getByText("Use at least 8 characters.")).toBeInTheDocument();
  });

  it("signs in, loads the profile, and updates the current user", async () => {
    let currentProfile = profile;
    let loggedIn = false;
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      if (url.endsWith("/auth/refresh")) {
        return loggedIn
          ? Response.json({ access_token: "access-token" })
          : Response.json({ detail: "Unauthorized" }, { status: 401 });
      }
      if (url.endsWith("/auth/login")) {
        loggedIn = true;
        return Response.json({ access_token: "access-token" });
      }
      if (url.endsWith("/users/me") && init?.method === "PATCH") {
        currentProfile = { ...currentProfile, full_name: "Jamie R." };
        return Response.json(currentProfile);
      }
      if (url.endsWith("/users/me")) return Response.json(currentProfile);
      return Response.json({ detail: "Not found" }, { status: 404 });
    });
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();

    renderAt("/login");
    await user.type(await screen.findByLabelText("Work email"), "jamie@example.com");
    await user.type(screen.getByLabelText("Password"), "password-123");
    await user.click(screen.getByRole("button", { name: /sign in/i }));

    expect(await screen.findByRole("heading", { name: "Your profile" })).toBeInTheDocument();
    await user.clear(screen.getByLabelText("Full name"));
    await user.type(screen.getByLabelText("Full name"), "Jamie R.");
    await user.click(screen.getByRole("button", { name: /save changes/i }));

    expect(await screen.findByText("Your profile has been updated.")).toBeInTheDocument();
    expect(fetchMock).toHaveBeenCalledWith(
      "/api/v1/users/me",
      expect.objectContaining({
        method: "PATCH",
        body: JSON.stringify({ full_name: "Jamie R." }),
      }),
    );
  });

  it("shows recovery confirmation without disclosing whether an account exists", async () => {
    const fetchMock = vi.fn(async (input: RequestInfo | URL) => {
      return String(input).endsWith("/auth/refresh")
        ? Response.json({ detail: "Unauthorized" }, { status: 401 })
        : Response.json({ message: "Accepted" });
    });
    vi.stubGlobal("fetch", fetchMock);
    const user = userEvent.setup();

    renderAt("/forgot-password");
    await user.type(await screen.findByLabelText("Work email"), "jamie@example.com");
    await user.click(screen.getByRole("button", { name: /send reset link/i }));

    expect(await screen.findByRole("heading", { name: "Check your inbox." })).toBeInTheDocument();
    expect(screen.getByText(/If an account exists/)).toBeInTheDocument();
  });
});
