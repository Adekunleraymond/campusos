import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import StudentSectionNav from "../../StudentSectionNav";
import StudyNotes from "../../dashboard/StudyNotes";

export default async function StudyNotesPage(){const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/auth");return <main className="dashboard-shell"><StudentSectionNav active="/learn/notes"/><section className="dash-hero"><div className="eyebrow">CAMPUS LEARN</div><h1>Study notes</h1><p>Your personal library for course notes and revision materials.</p></section><StudyNotes userId={user.id}/></main>}
