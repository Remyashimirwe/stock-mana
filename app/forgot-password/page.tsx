import Link from "next/link";
import { KeyRound, PackageCheck } from "lucide-react";
import { requestPasswordReset } from "@/app/actions";

export default async function ForgotPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ sent?: string }>;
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
        <h1 className="mt-8 text-3xl font-semibold tracking-normal">Reset password</h1>
        <p className="mt-3 text-zinc-600">
          Enter your account email. In production this token should be sent by email or SMS.
        </p>
        {params.sent ? <p className="mt-5 rounded-lg border border-zinc-200 bg-zinc-50 p-3 text-sm text-zinc-600">If the email exists, a reset link was created.</p> : null}
        <form action={requestPasswordReset} className="mt-8 grid gap-4">
          <label className="field">
            Email
            <input name="email" type="email" autoComplete="email" required />
          </label>
          <button className="btn btn-dark h-12 gap-2" type="submit">
            <KeyRound size={18} />
            Create reset link
          </button>
        </form>
      </section>
    </main>
  );
}
