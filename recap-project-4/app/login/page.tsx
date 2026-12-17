import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getToken } from "@/lib/session";
import { LoginForm } from "@/components/login-form";

export const metadata: Metadata = { title: "Sign in" };

export default async function LoginPage() {
  if (await getToken()) {
    redirect("/");
  }

  return (
    <main className="mx-auto w-full max-w-sm p-8">
      <h1 className="text-2xl font-bold">Sign in</h1>
      <LoginForm />
      <p className="mt-6 text-sm text-muted-foreground">
        No account yet?{" "}
        <Link href="/register" className="underline">
          Sign up
        </Link>
      </p>
    </main>
  );
}
