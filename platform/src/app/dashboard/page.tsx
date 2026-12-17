import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import DashboardPlanner from "./DashboardPlanner";
import ProfileEditor from "./ProfileEditor";
import FeatureDirectory from "./FeatureDirectory";
import StudyNotes from "./StudyNotes";
import StudyFlashcards from "./StudyFlashcards";
import StudentFinance from "./StudentFinance";

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth");
  const { data: adminMembership } = await supabase.from("campusos_admins").select("user_id").eq("user_id", user.id).maybeSingle();
  const { data: profile } = await supabase.from("profiles").select("display_name,education_edition,institution,department,study_level").eq("id", user.id).maybeSingle();
  const name = profile?.display_name || user.user_metadata?.display_name || "Student";
  return <main className="dashboard-shell">
    <nav className="nav"><Link className="brand" href="/"><span className="brand-mark">C</span> Campus<span>OS</span></Link><div className="nav-actions"><Link className="nav-link" href="/opportunities">Opportunities ↗</Link><Link className="nav-link" href="/earn">Campus Earn ↗</Link>{adminMembership&&<Link className="nav-link" href="/admin">Admin ↗</Link>}<form action="/auth/signout" method="post"><button className="signout">Sign out</button></form></div></nav>
    <section className="dash-hero">
      <div className="eyebrow"><span/> YOUR PERSONAL CAMPUS SPACE</div>
      <h1>Welcome, {name.split(" ")[0]}.</h1>
      <p>Your CampusOS dashboard is being prepared. Your account is connected; services will appear here as they are built and verified.</p>
      <div className="profile-strip"><div><small>EDUCATION EDITION</small><strong>{(profile?.education_edition || "university").replaceAll("_"," ")}</strong></div><div><small>ACCOUNT EMAIL</small><strong>{user.email}</strong></div><div><small>INSTITUTION</small><strong>{profile?.institution || "Not added yet"}</strong></div></div>
    </section>
    <ProfileEditor userId={user.id} initialName={name} initialInstitution={profile?.institution || ""} initialDepartment={profile?.department || ""} initialLevel={profile?.study_level || ""} />
    <StudyNotes userId={user.id} />
    <StudyFlashcards userId={user.id} />
    <StudentFinance userId={user.id} />
    <DashboardPlanner />
    <FeatureDirectory userId={user.id} />
  </main>;
}
