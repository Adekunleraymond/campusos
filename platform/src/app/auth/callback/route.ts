import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(request: Request) {
  const { searchParams, origin } = new URL(request.url);
  const code = searchParams.get("code");
  if (code) {
    const supabase = await createClient();
    const { data, error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error && data.user) {
      const metadata = data.user.user_metadata ?? {};
      const { error: profileError } = await supabase.from("profiles").upsert({
        id: data.user.id,
        display_name: metadata.display_name || data.user.email?.split("@")[0] || "Student",
        education_edition: metadata.education_edition || "university"
      });
      if (!profileError) return NextResponse.redirect(new URL("/dashboard", origin));
    }
  }
  return NextResponse.redirect(new URL("/auth?error=confirmation", origin));
}
