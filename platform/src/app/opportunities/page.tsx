import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import OpportunitiesBoard from "./OpportunitiesBoard";

export default async function OpportunitiesPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth");
  const [{ data: opportunities }, { data: tracking }, { data: admin }] = await Promise.all([
    supabase.from("opportunities").select("*").eq("status", "published").order("deadline", { ascending: true, nullsFirst: false }),
    supabase.from("opportunity_tracking").select("*").eq("user_id", user.id),
    supabase.from("campusos_admins").select("user_id").eq("user_id", user.id).maybeSingle(),
  ]);
  return <main className="dashboard-shell">
    <nav className="nav"><Link className="brand" href="/dashboard"><span className="brand-mark">C</span> Campus<span>OS</span></Link><div className="nav-actions"><Link className="nav-link" href="/dashboard">← Dashboard</Link><form action="/auth/signout" method="post"><button className="signout">Sign out</button></form></div></nav>
    <section className="dash-hero opportunities-hero">
      <div className="eyebrow"><span/> CAMPUSOS OPPORTUNITIES</div>
      <h1>Find your next <em>opportunity.</em></h1>
      <p>Explore scholarships, grants, internships, fellowships and more. Save opportunities and keep your application progress organised in one place.</p>
      <div className="opportunity-trust">Listings should always include an official source. Verify eligibility and deadlines on the provider’s website before applying.</div>
    </section>
    <OpportunitiesBoard userId={user.id} initialOpportunities={opportunities || []} initialTracking={tracking || []} isAdmin={!!admin}/>
  </main>;
}
