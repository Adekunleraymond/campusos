"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setMessage("");
    if (password !== confirmPassword) {
      setMessage("The passwords do not match.");
      return;
    }
    setBusy(true);
    try {
      const supabase = createClient();
      const { error } = await supabase.auth.updateUser({ password });
      if (error) throw error;
      setMessage("Your password has been updated. Redirecting to your dashboard…");
      window.setTimeout(() => router.push("/dashboard"), 900);
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "We could not update your password. Request a fresh reset link and try again.");
    } finally {
      setBusy(false);
    }
  }

  return <main className="auth-shell">
    <Link className="brand" href="/"><span className="brand-mark">C</span> Campus<span>OS</span></Link>
    <section className="auth-card">
      <div className="eyebrow"><span/> ACCOUNT SECURITY</div>
      <h1>Choose a new password</h1>
      <p className="auth-intro">Use at least 8 characters. Keep your password private.</p>
      <form onSubmit={submit}>
        <label>New password<input required type="password" minLength={8} autoComplete="new-password" value={password} onChange={event => setPassword(event.target.value)} placeholder="At least 8 characters"/></label>
        <label>Confirm new password<input required type="password" minLength={8} autoComplete="new-password" value={confirmPassword} onChange={event => setConfirmPassword(event.target.value)} placeholder="Enter it again"/></label>
        <button className="submit" disabled={busy}>{busy ? "Updating…" : "Update password"} →</button>
      </form>
      {message && <p className="feedback" role="status">{message}</p>}
      <p className="fine-print">If this page says your reset link is invalid or expired, return to sign in and request another one.</p>
      <Link className="auth-back" href="/auth">← Back to sign in</Link>
    </section>
  </main>;
}
