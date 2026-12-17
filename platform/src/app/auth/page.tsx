"use client";
import { FormEvent, useState } from "react";
import Link from "next/link";
import { createClient } from "@/lib/supabase/client";

const editions = [{value:"junior",label:"Junior"},{value:"polytechnic",label:"Polytechnic"},{value:"university",label:"University"},{value:"college",label:"College"},{value:"graduate",label:"Graduate"}];

export default function AuthPage() {
  const [mode,setMode]=useState<"signup"|"login">("signup");
  const [name,setName]=useState("");
  const [email,setEmail]=useState("");
  const [password,setPassword]=useState("");
  const [edition,setEdition]=useState("university");
  const [message,setMessage]=useState("");
  const [busy,setBusy]=useState(false);

  async function submit(event:FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy(true); setMessage("");
    try {
      const supabase=createClient();
      if(mode==="signup") {
        const {data,error}=await supabase.auth.signUp({email,password,options:{emailRedirectTo:window.location.origin+"/auth/callback",data:{display_name:name,education_edition:edition}}});
        if(error) throw error;
        if(data.session) window.location.href="/dashboard";
        else setMessage("Account request received. Check your email to confirm your address before signing in.");
      } else {
        const {error}=await supabase.auth.signInWithPassword({email,password});
        if(error) throw error;
        window.location.href="/dashboard";
      }
    } catch(error) { setMessage(error instanceof Error?error.message:"Something went wrong. Please try again."); }
    finally { setBusy(false); }
  }

  return <main className="auth-shell"><Link className="brand" href="/"><span className="brand-mark">C</span> Campus<span>OS</span></Link><section className="auth-card"><div className="eyebrow"><span/> SECURE STUDENT ACCESS</div><h1>{mode==="signup"?"Create your space":"Welcome back"}</h1><p className="auth-intro">Your student journey, connected in one place.</p><div className="switch"><button className={mode==="signup"?"active":""} onClick={()=>{setMode("signup");setMessage("");}}>Create account</button><button className={mode==="login"?"active":""} onClick={()=>{setMode("login");setMessage("");}}>Sign in</button></div><form onSubmit={submit}>{mode==="signup"&&<><label>Full name<input required minLength={2} maxLength={80} value={name} onChange={e=>setName(e.target.value)} placeholder="Your name"/></label><label>Education edition<select value={edition} onChange={e=>setEdition(e.target.value)}>{editions.map(item=><option key={item.value} value={item.value} disabled={item.value==="junior"}>{item.value==="junior"?"Junior (opens after safeguarding review)":item.label}</option>)}</select></label></>}<label>Email address<input required type="email" autoComplete="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="you@example.com"/></label><label>Password<input required type="password" minLength={8} autoComplete={mode==="signup"?"new-password":"current-password"} value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 8 characters"/></label><button className="submit" disabled={busy}>{busy?"Please wait…":mode==="signup"?"Create account":"Sign in"} →</button></form>{message&&<p className="feedback" role="status">{message}</p>}<p className="fine-print">CampusOS Junior registration is temporarily closed until guardian-consent and age-appropriate safety controls are ready. Do not submit sensitive documents here.</p></section></main>;
}
