import Link from "next/link";
import { PackageCheck, ShieldCheck } from "lucide-react";
import { redirect } from "next/navigation";
import { signUp } from "@/app/actions";
import { getCurrentUser } from "@/lib/auth";

const messages: Record<string, string> = {
  exists: "An account with that email already exists.",
  invalid: "Add your name, email, and a password with at least 8 characters.",
};

export default async function SignupPage({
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
          <h1 className="mt-8 text-3xl font-semibold tracking-normal">Create your workspace</h1>
          <p className="mt-3 text-zinc-600">Choose a role now so permissions work from the first login.</p>
        </div>
        {params.error ? <p className="notice mt-5">{messages[params.error] ?? messages.invalid}</p> : null}
        <form action={signUp} className="mt-8 grid gap-4">
          <label className="field">
            Name
            <input name="name" autoComplete="name" required />
          </label>
          <label className="field">
            Email
            <input name="email" type="email" autoComplete="email" required />
          </label>
          <label className="field">
            Role
            <select name="role" defaultValue="ADMIN" required>
              <option value="ADMIN">Admin</option>
              <option value="MANAGER">Manager</option>
              <option value="STAFF">Cashier / Staff</option>
              <option value="STOREKEEPER">Storekeeper</option>
            </select>
          </label>
          <label className="field">
            Password
            <input name="password" type="password" autoComplete="new-password" minLength={8} required />
          </label>
          <button className="btn btn-dark h-12 gap-2" type="submit">
            <ShieldCheck size={18} />
            Create account
          </button>
        </form>
        <p className="mt-6 text-sm text-zinc-600">
          Already have an account?{" "}
          <Link href="/login" className="font-semibold text-zinc-950">
            Sign in
          </Link>
        </p>
      </section>
    </main>
  );
}
