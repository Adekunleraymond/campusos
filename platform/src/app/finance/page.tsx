import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";
import StudentSectionNav from "../StudentSectionNav";
import StudentFinance from "../dashboard/StudentFinance";

export default async function FinancePage(){const supabase=await createClient();const {data:{user}}=await supabase.auth.getUser();if(!user)redirect("/auth");return <main className="dashboard-shell"><StudentSectionNav active="/finance"/><section className="dash-hero"><div className="eyebrow">CAMPUS FINANCE</div><h1>Your student finances.</h1><p>Track your personal income and expenses. This is a private record, not a bank account.</p></section><StudentFinance userId={user.id}/></main>}
