"use client";

import { useActionState } from "react";
import { signUp } from "@/lib/auth-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

type FormState = { error: string | null; username: string };

async function submit(
  _previous: FormState,
  formData: FormData,
): Promise<FormState> {
  const username = String(formData.get("username"));
  const password = String(formData.get("password"));

  if (password.length < 15) {
    return { error: "The password needs at least 15 characters.", username };
  }

  const result = await signUp({ username, password });
  return { error: result.error, username };
}

export function RegisterForm() {
  const [state, formAction, isPending] = useActionState(submit, {
    error: null,
    username: "",
  });

  return (
    <form action={formAction} className="mt-6 flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="username">Username</Label>
        <Input
          id="username"
          name="username"
          autoComplete="username"
          defaultValue={state.username}
          maxLength={40}
          required
        />
      </div>
      <div className="flex flex-col gap-2">
        <Label htmlFor="password">Password</Label>
        <Input
          id="password"
          name="password"
          type="password"
          autoComplete="new-password"
          maxLength={128}
          required
        />
        <p className="text-sm text-muted-foreground">At least 15 characters.</p>
      </div>
      {state.error && <p role="alert" className="text-sm text-destructive">{state.error}</p>}
      <Button type="submit" disabled={isPending}>
        {isPending ? "Signing up…" : "Sign up"}
      </Button>
    </form>
  );
}
