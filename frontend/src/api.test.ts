import { afterEach, describe, expect, it, vi } from "vitest";
import { authApi, setAccessToken, usersApi } from "./api";

describe("StockFlow API client", () => {
  afterEach(() => {
    setAccessToken(null);
    vi.unstubAllGlobals();
  });

  it("sends reset requests to the versioned auth API with cookies and bearer auth", async () => {
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify({ ok: true }), { status: 200 }),
    );
    vi.stubGlobal("fetch", fetchMock);
    setAccessToken("short-lived-access-token");

    await authApi.resetPassword({ token: "reset-token", new_password: "safe-pass-123" });

    const [url, options] = fetchMock.mock.calls[0] as [string, RequestInit];
    expect(url).toBe("/api/v1/auth/reset-password");
    expect(options).toEqual(expect.objectContaining({
      method: "POST",
      credentials: "include",
      body: JSON.stringify({ token: "reset-token", new_password: "safe-pass-123" }),
    }));
    expect(new Headers(options.headers).get("Authorization")).toBe(
      "Bearer short-lived-access-token",
    );
    expect(new Headers(options.headers).get("Content-Type")).toBe("application/json");
  });

  it("loads and updates the current profile using the protected user API", async () => {
    const profile = {
      id: "user-1",
      full_name: "Jamie Rivera",
      email: "jamie@example.com",
      is_active: true,
      email_verified_at: null,
      created_at: "2026-01-01T00:00:00Z",
      updated_at: "2026-01-01T00:00:00Z",
    };
    const fetchMock = vi.fn().mockResolvedValue(
      new Response(JSON.stringify(profile), { status: 200 }),
    );
    vi.stubGlobal("fetch", fetchMock);
    setAccessToken("access-token");

    await expect(usersApi.me()).resolves.toEqual(profile);
    await usersApi.updateMe({ full_name: "Jamie R." });

    expect(fetchMock).toHaveBeenNthCalledWith(
      1,
      "/api/v1/users/me",
      expect.objectContaining({ credentials: "include" }),
    );
    expect(fetchMock).toHaveBeenNthCalledWith(
      2,
      "/api/v1/users/me",
      expect.objectContaining({
        method: "PATCH",
        body: JSON.stringify({ full_name: "Jamie R." }),
      }),
    );
  });
});
