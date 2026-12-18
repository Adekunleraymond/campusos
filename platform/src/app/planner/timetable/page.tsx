import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import StudentSectionNav from "../../StudentSectionNav";
import DashboardPlanner from "../../dashboard/DashboardPlanner";
export default async function PlannerTimetablePage(){const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/auth");return <main className="dashboard-shell"><StudentSectionNav active="/planner"/><section className="dash-hero"><div className="eyebrow">CAMPUS PLANNER</div><h1>My timetable</h1><p>Organise classes and activities by date, time and venue.</p></section><DashboardPlanner mode="timetable"/></main>}
