import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import StudentSectionNav from "../StudentSectionNav";
import ProfileEditor from "../dashboard/ProfileEditor";

export default async function ProfilePage() {
  const supabase=await createClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user) redirect("/auth");
  const {data:profile}=await supabase.from("profiles").select("display_name,institution,department,study_level").eq("id",user.id).maybeSingle();
  const name=profile?.display_name||user.user_metadata?.display_name||"Student";
  return <main className="dashboard-shell"><StudentSectionNav active="/profile"/><section className="dash-hero"><div className="eyebrow">ACCOUNT SETTINGS</div><h1>My profile</h1><p>Keep your personal and academic details up to date.</p></section><ProfileEditor userId={user.id} initialName={name} initialInstitution={profile?.institution||""} initialDepartment={profile?.department||""} initialLevel={profile?.study_level||""}/></main>;
}
