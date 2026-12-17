"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const [password,setPassword]=useState("");
  const [confirm,setConfirm]=useState("");
  const [message,setMessage]=useState("");
  const [busy,setBusy]=useState(false);

  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if(password!==confirm){setMessage("The passwords do not match.");return;}
    setBusy(true);setMessage("");
    const supabase=createClient();
    const {error}=await supabase.auth.updateUser({password});
    if(error) setMessage(error.message);
    else setMessage("Your password has been updated. You can now sign in with your new password.");
    setBusy(false);
  }

  return <main className="auth-shell">
    <Link className="brand" href="/"><span className="brand-mark">C</span> Campus<span>OS</span></Link>
    <section className="auth-card">
      <div className="eyebrow"><span/> ACCOUNT SECURITY</div>
      <h1>Choose a new password</h1>
      <p className="auth-intro">Use at least 8 characters and keep it private.</p>
      <form onSubmit={submit}>
        <label>New password<input required minLength={8} type="password" autoComplete="new-password" value={password} onChange={e=>setPassword(e.target.value)}/></label>
        <label>Confirm new password<input required minLength={8} type="password" autoComplete="new-password" value={confirm} onChange={e=>setConfirm(e.target.value)}/></label>
        <button className="submit" disabled={busy}>{busy?"Updating…":"Update password"} →</button>
      </form>
      {message&&<p className="feedback" role="status">{message}</p>}
      <Link className="auth-back" href="/auth">Return to sign in</Link>
    </section>
  </main>;
}
