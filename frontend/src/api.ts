export type User = {
  id: string;
  full_name: string;
  email: string;
  is_active: boolean;
  email_verified_at: string | null;
  created_at: string;
  updated_at: string;
};

type TokenResponse = {
  access_token: string;
  token_type?: string;
};

type Credentials = {
  email: string;
  password: string;
};

const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL ?? "").replace(/\/$/, "");
let accessToken: string | null = null;

export function setAccessToken(token: string | null): void {
  accessToken = token;
}

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly status: number,
  ) {
    super(message);
    this.name = "ApiError";
  }
}

async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<T> {
  const headers = new Headers(options.headers);
  if (options.body && !headers.has("Content-Type")) {
    headers.set("Content-Type", "application/json");
  }
  if (accessToken) {
    headers.set("Authorization", `Bearer ${accessToken}`);
  }

  const response = await fetch(`${apiBaseUrl}${path}`, {
    ...options,
    headers,
    credentials: "include",
  });
  const payload: unknown = await response.json().catch(() => null);

  if (!response.ok) {
    const detail =
      typeof payload === "object" && payload !== null && "detail" in payload
        ? (payload as { detail: unknown }).detail
        : null;
    const message =
      typeof detail === "string"
        ? detail
        : Array.isArray(detail)
          ? detail.map((item) =>
              typeof item === "object" && item !== null && "msg" in item
                ? String(item.msg)
                : "Please check the information and try again.",
            ).join(" ")
          : "Something went wrong. Please try again.";
    throw new ApiError(message, response.status);
  }

  return payload as T;
}

function authenticate(path: string, credentials: Credentials): Promise<User> {
  return request<TokenResponse>(path, {
    method: "POST",
    body: JSON.stringify(credentials),
  }).then(async ({ access_token }) => {
    setAccessToken(access_token);
    return usersApi.me();
  });
}

export const authApi = {
  register(input: {
    full_name: string;
    email: string;
    password: string;
  }): Promise<User> {
    return request<TokenResponse>("/api/v1/auth/register", {
      method: "POST",
      body: JSON.stringify(input),
    }).then(async ({ access_token }) => {
      setAccessToken(access_token);
      return usersApi.me();
    });
  },
  login(credentials: Credentials): Promise<User> {
    return authenticate("/api/v1/auth/login", credentials);
  },
  refresh(): Promise<void> {
    return request<TokenResponse>("/api/v1/auth/refresh", {
      method: "POST",
    }).then(({ access_token }) => setAccessToken(access_token));
  },
  async logout(): Promise<void> {
    try {
      await request<void>("/api/v1/auth/logout", { method: "POST" });
    } finally {
      setAccessToken(null);
    }
  },
  forgotPassword(email: string): Promise<void> {
    return request<void>("/api/v1/auth/forgot-password", {
      method: "POST",
      body: JSON.stringify({ email }),
    });
  },
  resetPassword(input: {
    token: string;
    new_password: string;
  }): Promise<void> {
    return request<void>("/api/v1/auth/reset-password", {
      method: "POST",
      body: JSON.stringify(input),
    });
  },
};

export const usersApi = {
  me(): Promise<User> {
    return request<User>("/api/v1/users/me");
  },
  updateMe(input: { full_name: string }): Promise<User> {
    return request<User>("/api/v1/users/me", {
      method: "PATCH",
      body: JSON.stringify(input),
    });
  },
};
