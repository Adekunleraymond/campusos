import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import StudentSectionNav from "../../StudentSectionNav";
import DashboardPlanner from "../../dashboard/DashboardPlanner";
export default async function PlannerTasksPage(){const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/auth");return <main className="dashboard-shell"><StudentSectionNav active="/planner"/><section className="dash-hero"><div className="eyebrow">CAMPUS PLANNER</div><h1>Tasks & reminders</h1><p>Capture what needs doing, set priorities and track completed tasks.</p></section><DashboardPlanner mode="tasks"/></main>}
