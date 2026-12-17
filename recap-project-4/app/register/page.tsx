import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { getToken } from "@/lib/session";
import { RegisterForm } from "@/components/register-form";

export const metadata: Metadata = { title: "Sign up" };

export default async function RegisterPage() {
  if (await getToken()) {
    redirect("/");
  }

  return (
    <main className="mx-auto w-full max-w-sm p-8">
      <h1 className="text-2xl font-bold">Sign up</h1>
      <RegisterForm />
      <p className="mt-6 text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/login" className="underline">
          Sign in
        </Link>
      </p>
    </main>
  );
}
