"use client";

import { FormEvent, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";

const editions = [
  { value: "junior", label: "Junior" },
  { value: "polytechnic", label: "Polytechnic" },
  { value: "university", label: "University" },
  { value: "college", label: "College" },
  { value: "graduate", label: "Graduate" }
];

type Mode = "signup" | "login" | "forgot";

export default function AuthForm({ initialError }: { initialError?: string }) {
  const router = useRouter();
  const [mode, setMode] = useState<Mode>(initialError === "confirmation" ? "login" : "signup");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [edition, setEdition] = useState("university");
  const [message, setMessage] = useState(initialError === "confirmation" ? "We could not confirm that sign-in link. Request a fresh link and try again." : "");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setBusy(true);
    setMessage("");
    try {
      const supabase = createClient();
      const appUrl = process.env.NEXT_PUBLIC_APP_URL || window.location.origin;
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: appUrl + "/auth/callback?next=/auth/reset-password"
        });
        if (error) throw error;
        setMessage("If an account exists for that email, a password-reset link has been sent.");
      } else if (mode === "signup") {
        const { data, error } = await supabase.auth.signUp({
          email, password,
          options: {
            emailRedirectTo: appUrl + "/auth/callback",
            data: { display_name: name, education_edition: edition }
          }
        });
        if (error) throw error;
        if (data.session) router.push("/dashboard");
        else setMessage("Account request received. Check your email to confirm your address before signing in.");
      } else {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.push("/dashboard");
      }
    } catch (error) {
      setMessage(error instanceof Error ? error.message : "Something went wrong. Please try again.");
    } finally {
      setBusy(false);
    }
  }

  const heading = mode === "signup" ? "Create your space" : mode === "login" ? "Welcome back" : "Reset your password";
  const buttonLabel = mode === "signup" ? "Create account" : mode === "login" ? "Sign in" : "Send reset link";

  return <main className="auth-shell">
    <Link className="brand" href="/"><span className="brand-mark">C</span> Campus<span>OS</span></Link>
    <section className="auth-card">
      <div className="eyebrow"><span/> SECURE STUDENT ACCESS</div>
      <h1>{heading}</h1>
      <p className="auth-intro">Your student journey, connected in one place.</p>
      {mode !== "forgot" ? <div className="switch">
        <button type="button" className={mode === "signup" ? "active" : ""} onClick={() => { setMode("signup"); setMessage(""); }}>Create account</button>
        <button type="button" className={mode === "login" ? "active" : ""} onClick={() => { setMode("login"); setMessage(""); }}>Sign in</button>
      </div> : <button type="button" className="auth-back" onClick={() => { setMode("login"); setMessage(""); }}>← Back to sign in</button>}
      <form onSubmit={submit}>
        {mode === "signup" && <>
          <label>Full name<input required minLength={2} maxLength={80} value={name} onChange={event => setName(event.target.value)} placeholder="Your name"/></label>
          <label>Education edition<select value={edition} onChange={event => setEdition(event.target.value)}>{editions.map(item => <option key={item.value} value={item.value} disabled={item.value === "junior"}>{item.value === "junior" ? "Junior (opens after safeguarding review)" : item.label}</option>)}</select></label>
        </>}
        <label>Email address<input required type="email" autoComplete="email" value={email} onChange={event => setEmail(event.target.value)} placeholder="you@example.com"/></label>
        {mode !== "forgot" && <label>Password<input required type="password" minLength={8} autoComplete={mode === "signup" ? "new-password" : "current-password"} value={password} onChange={event => setPassword(event.target.value)} placeholder="At least 8 characters"/></label>}
        <button className="submit" disabled={busy}>{busy ? "Please wait…" : buttonLabel} →</button>
      </form>
      {mode === "login" && <button type="button" className="auth-back" onClick={() => { setMode("forgot"); setMessage(""); }}>Forgot password?</button>}
      {message && <p className="feedback" role="status">{message}</p>}
      <p className="fine-print">CampusOS Junior registration is temporarily closed until guardian-consent and age-appropriate safety controls are ready. Do not submit sensitive documents here.</p>
    </section>
  </main>;
}
