import Link from "next/link";
import { LockKeyhole, PackageCheck } from "lucide-react";
import { redirect } from "next/navigation";
import { signIn } from "@/app/actions";
import { getCurrentUser } from "@/lib/auth";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const user = await getCurrentUser();
  const params = await searchParams;

  if (user) {
    redirect("/dashboard");
  }

  return (
    <main className="auth-shell">
      <section className="auth-panel">
        <Link href="/" className="flex items-center gap-2 text-lg font-semibold">
          <span className="grid size-9 place-items-center rounded-lg bg-teal-700 text-white">
            <PackageCheck size={20} />
          </span>
          Stockroom
        </Link>
        <div>
          <h1 className="mt-8 text-3xl font-semibold tracking-normal">Welcome back</h1>
          <p className="mt-3 text-zinc-600">Sign in with your role-based account to manage operations.</p>
        </div>
        {params.error ? <p className="notice mt-5">Email or password is incorrect.</p> : null}
        <form action={signIn} className="mt-8 grid gap-4">
          <label className="field">
            Email
            <input name="email" type="email" autoComplete="email" required />
          </label>
          <label className="field">
            Password
            <input name="password" type="password" autoComplete="current-password" required />
          </label>
          <button className="btn btn-dark h-12 gap-2" type="submit">
            <LockKeyhole size={18} />
            Sign in
          </button>
        </form>
        <div className="mt-6 flex flex-wrap items-center justify-between gap-3 text-sm text-zinc-600">
          <Link href="/signup" className="font-semibold text-zinc-950">
            Create an account
          </Link>
          <Link href="/forgot-password" className="font-semibold text-zinc-950">
            Forgot password?
          </Link>
        </div>
      </section>
    </main>
  );
}
