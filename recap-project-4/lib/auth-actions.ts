"use server";

import { redirect } from "next/navigation";
import { login, register } from "@/lib/retrobid";
import { endSession, startSession } from "@/lib/session";

type Credentials = { username: string; password: string };
type ActionResult = { ok: false; error: string };

export async function signIn({
  username,
  password,
}: Credentials): Promise<ActionResult> {
  try {
    const token = await login(username, password);
    if (!token) {
      return { ok: false, error: "Invalid username or password." };
    }
    await startSession(token);
  } catch {
    return { ok: false, error: "RetroBid is not answering. Please try again." };
  }
  redirect("/");
}

export async function signUp({
  username,
  password,
}: Credentials): Promise<ActionResult> {
  try {
    const created = await register(username, password);
    if (!created) {
      return { ok: false, error: "This username is already taken." };
    }
  } catch {
    return { ok: false, error: "RetroBid is not answering. Please try again." };
  }
  return signIn({ username, password });
}

export async function signOut(): Promise<void> {
  await endSession();
  redirect("/");
}
