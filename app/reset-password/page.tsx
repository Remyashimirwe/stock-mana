import Link from "next/link";
import { KeyRound, PackageCheck } from "lucide-react";
import { resetPassword } from "@/app/actions";

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string; error?: string }>;
}) {
  const params = await searchParams;

  return (
    <main className="auth-shell">
      <section className="auth-panel">
        <Link href="/" className="flex items-center gap-2 text-lg font-semibold">
          <span className="grid size-9 place-items-center rounded-lg bg-teal-700 text-white">
            <PackageCheck size={20} />
          </span>
          Stockroom
        </Link>
        <h1 className="mt-8 text-3xl font-semibold tracking-normal">Choose a new password</h1>
        <p className="mt-3 text-zinc-600">Reset links expire after 30 minutes.</p>
        {params.error ? <p className="notice mt-5">The reset link is invalid or expired.</p> : null}
        <form action={resetPassword} className="mt-8 grid gap-4">
          <input name="token" type="hidden" value={params.token ?? ""} />
          <label className="field">
            New password
            <input name="password" type="password" autoComplete="new-password" minLength={8} required />
          </label>
          <button className="btn btn-dark h-12 gap-2" type="submit">
            <KeyRound size={18} />
            Update password
          </button>
        </form>
      </section>
    </main>
  );
}
