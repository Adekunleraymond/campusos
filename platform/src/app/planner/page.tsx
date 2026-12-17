import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import StudentSectionNav from "../StudentSectionNav";
import Link from "next/link";
export default async function PlannerPage(){const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/auth");return <main className="dashboard-shell"><StudentSectionNav active="/planner"/><section className="dash-hero"><div className="eyebrow">CAMPUS PLANNER</div><h1>Plan your semester.</h1><p>Choose the part of your planner you want to work on.</p></section><div className="earn-overview-links"><Link href="/planner/tasks"><strong>Tasks & reminders</strong><span>Create tasks, set due dates and track what you complete.</span></Link><Link href="/planner/timetable"><strong>Timetable</strong><span>Keep your classes, activities and venues organised.</span></Link></div></main>}
