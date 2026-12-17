import Link from "next/link";
import { redirect, notFound } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import EarnBoard from "./EarnBoard";
const sections=["overview","tasks","submissions","wallet","withdrawals","admin"];
export default async function EarnPageContent({section}:{section:string}) {
 if(!sections.includes(section)) notFound();
 const db=await createClient(); const {data:{user}}=await db.auth.getUser(); if(!user) redirect("/auth");
 const [t,s,l,w,a]=await Promise.all([
  db.from("earn_tasks").select("*").eq("status","published").order("created_at",{ascending:false}),
  db.from("earn_submissions").select("*").eq("user_id",user.id).order("created_at",{ascending:false}),
  db.from("earn_wallet_ledger").select("*").eq("user_id",user.id).order("created_at",{ascending:false}),
  db.from("earn_withdrawals").select("*").eq("user_id",user.id).order("created_at",{ascending:false}),
  db.from("campusos_admins").select("user_id").eq("user_id",user.id).maybeSingle()
 ]);
 if(section==="admin"&&!a.data) notFound();
 const adminData=a.data?await Promise.all([
  db.from("earn_tasks").select("*").order("created_at",{ascending:false}),
  db.from("earn_submissions").select("*, earn_tasks(title)").order("created_at",{ascending:false}),
  db.from("earn_withdrawals").select("*").order("created_at",{ascending:false})
 ]):null;
 return <main className="dashboard-shell">
  <nav className="nav"><Link className="brand" href="/dashboard"><span className="brand-mark">C</span> Campus<span>OS</span></Link><div className="nav-actions"><Link className="nav-link" href="/dashboard">← Dashboard</Link><form action="/auth/signout" method="post"><button className="signout">Sign out</button></form></div></nav>
  <section className="dash-hero earn-hero"><div className="eyebrow"><span/> CAMPUSOS EARN</div><h1>Turn your skills into <em>earnings.</em></h1><p>Find genuine student tasks, submit your work, track approved rewards and request withdrawals to your Nigerian bank account.</p><div className="opportunity-trust">No fee to unlock tasks or request a withdrawal. Rewards are credited only after review. Bank payouts are manually processed and confirmed in this first release.</div></section>
  <EarnBoard section={section} userId={user.id} initialTasks={t.data||[]} initialSubmissions={s.data||[]} initialLedger={l.data||[]} initialWithdrawals={w.data||[]} isAdmin={!!a.data} adminTasks={adminData?.[0].data||[]} adminSubmissions={adminData?.[1].data||[]} adminWithdrawals={adminData?.[2].data||[]}/>
 </main>;
}
