import "server-only";
import { cookies } from "next/headers";

const TOKEN_COOKIE = "retrobid_token";

export async function getToken(): Promise<string | undefined> {
  const cookieStore = await cookies();
  return cookieStore.get(TOKEN_COOKIE)?.value;
}

export async function startSession(token: string): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.set(TOKEN_COOKIE, token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60,
  });
}

export async function endSession(): Promise<void> {
  const cookieStore = await cookies();
  cookieStore.delete(TOKEN_COOKIE);
}

export async function getUsername(): Promise<string | undefined> {
  const token = await getToken();
  const payload = token?.split(".")[1];
  if (!payload) {
    return undefined;
  }

  try {
    const data = JSON.parse(Buffer.from(payload, "base64url").toString());
    return typeof data.username === "string" ? data.username : undefined;
  } catch {
    return undefined;
  }
}
