import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import StudentSectionNav from "../StudentSectionNav";
import DashboardPlanner from "../dashboard/DashboardPlanner";

export default async function PlannerPage(){const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/auth");return <main className="dashboard-shell"><StudentSectionNav active="/planner"/><section className="dash-hero"><div className="eyebrow">CAMPUS PLANNER</div><h1>Plan your semester.</h1><p>Manage personal tasks, reminders and timetable entries in one workspace.</p></section><DashboardPlanner/></main>}
