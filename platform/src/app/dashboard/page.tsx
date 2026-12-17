import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import DashboardPlanner from "./DashboardPlanner";
import ProfileEditor from "./ProfileEditor";

const tiles = [["Campus Learn","Learning resources and revision","In Development"],["Campus Planner","Timetables, tasks and reminders","In Development"],["Campus Opportunities","Scholarships and internships","Coming Soon"],["Campus Earn","Verified student tasks and gigs","Coming Soon"],["Campus Portfolio","Projects and skills","Coming Soon"],["Campus Connect","Events and campus community","Coming Soon"]];

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth");
  const { data: profile } = await supabase.from("profiles").select("display_name,education_edition,institution,department,study_level").eq("id", user.id).maybeSingle();
  const name = profile?.display_name || user.user_metadata?.display_name || "Student";
  return <main className="dashboard-shell">
    <nav className="nav"><Link className="brand" href="/"><span className="brand-mark">C</span> Campus<span>OS</span></Link><form action="/auth/signout" method="post"><button className="signout">Sign out</button></form></nav>
    <section className="dash-hero">
      <div className="eyebrow"><span/> YOUR PERSONAL CAMPUS SPACE</div>
      <h1>Welcome, {name.split(" ")[0]}.</h1>
      <p>Your CampusOS dashboard is being prepared. Your account is connected; services will appear here as they are built and verified.</p>
      <div className="profile-strip"><div><small>EDUCATION EDITION</small><strong>{(profile?.education_edition || "university").replaceAll("_"," ")}</strong></div><div><small>ACCOUNT EMAIL</small><strong>{user.email}</strong></div><div><small>INSTITUTION</small><strong>{profile?.institution || "Not added yet"}</strong></div></div>
    </section>
    <ProfileEditor userId={user.id} initialName={name} initialInstitution={profile?.institution || ""} initialDepartment={profile?.department || ""} initialLevel={profile?.study_level || ""} />
    <DashboardPlanner />
    <section className="dash-section"><div className="eyebrow">YOUR SERVICES</div><h2>One space. Many possibilities.</h2><div className="dash-grid">{tiles.map(([title,desc,status])=><article key={title}><span className={status==="In Development"?"tag dev":"tag"}>{status}</span><h3>{title}</h3><p>{desc}</p></article>)}</div></section>
  </main>;
}
