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

async function readTokenPayload(): Promise<
  Record<string, unknown> | undefined
> {
  const token = await getToken();
  const payload = token?.split(".")[1];
  if (!payload) {
    return undefined;
  }

  try {
    return JSON.parse(Buffer.from(payload, "base64url").toString());
  } catch {
    return undefined;
  }
}

export async function getUsername(): Promise<string | undefined> {
  const data = await readTokenPayload();
  return typeof data?.username === "string" ? data.username : undefined;
}

export async function getSessionEndsAt(): Promise<number | undefined> {
  const data = await readTokenPayload();
  return typeof data?.exp === "number" ? data.exp * 1000 : undefined;
}
