"use client";

import { useState } from "react";
import { signUp } from "@/lib/auth-actions";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function RegisterForm() {
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(formData: FormData) {
    const username = String(formData.get("username"));
    const password = String(formData.get("password"));

    if (password.length < 15) {
      setError("The password needs at least 15 characters.");
      return;
    }

    const result = await signUp({ username, password });
    setError(result.error);
  }

  return (
    <form action={handleSubmit} className="mt-6 flex flex-col gap-4">
      <div className="flex flex-col gap-2">
        <Label htmlFor="username">Username</Label>
        <Input
          id="username"
          name="username"
          autoComplete="username"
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
      {error && <p className="text-sm text-destructive">{error}</p>}
      <Button type="submit">Sign up</Button>
    </form>
  );
}
