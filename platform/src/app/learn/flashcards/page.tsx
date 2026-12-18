import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import StudentSectionNav from "../../StudentSectionNav";
import StudyFlashcards from "../../dashboard/StudyFlashcards";

export default async function FlashcardsPage(){const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/auth");return <main className="dashboard-shell"><StudentSectionNav active="/learn/flashcards"/><section className="dash-hero"><div className="eyebrow">CAMPUS LEARN</div><h1>Study flashcards</h1><p>Build revision decks and practise active recall at your own pace.</p></section><StudyFlashcards userId={user.id}/></main>}
