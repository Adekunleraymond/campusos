import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import FeatureAdmin from "./FeatureAdmin";

export default async function AdminPage() {
  const supabase=await createClient();
  const {data:{user}}=await supabase.auth.getUser();
  if(!user)redirect("/auth");
  const {data:membership}=await supabase.from("campusos_admins").select("user_id").eq("user_id",user.id).maybeSingle();
  if(!membership)redirect("/dashboard");
  const [departmentResult,waitlistResult]=await Promise.all([
    supabase.from("departments").select("id,name,category,description,status").order("name"),
    supabase.from("feature_waitlist").select("department_id")
  ]);
  return <><nav className="nav dashboard-shell"><Link className="brand" href="/"><span className="brand-mark">C</span> Campus<span>OS</span></Link><Link className="nav-link" href="/dashboard">Student dashboard ↗</Link></nav><FeatureAdmin initialDepartments={departmentResult.data||[]} waitlistEntries={waitlistResult.data||[]}/></>;
}
