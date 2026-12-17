import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import StudentSectionNav from "../StudentSectionNav";
import FeatureDirectory from "../dashboard/FeatureDirectory";

export default async function DepartmentsPage(){const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/auth");return <main className="dashboard-shell"><StudentSectionNav active="/departments"/><section className="dash-hero"><div className="eyebrow">CAMPUSOS DIRECTORY</div><h1>Explore departments.</h1><p>Browse all 30 CampusOS departments and see what is available, in development or planned.</p></section><FeatureDirectory userId={user.id}/></main>}
