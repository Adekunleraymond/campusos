import Link from "next/link";
import { redirect } from "next/navigation";
import { createClient } from "@/lib/supabase/server";

const sections = [
  { title: "My Profile", description: "Your personal and academic information.", href: "/profile", icon: "◉", status: "Available" },
  { title: "Study Notes", description: "Create, organise and revisit course notes.", href: "/learn/notes", icon: "▤", status: "Available" },
  { title: "Flashcards", description: "Revise with question-and-answer cards.", href: "/learn/flashcards", icon: "▧", status: "Available" },
  { title: "Campus Finance", description: "Track income, expenses and your student budget.", href: "/finance", icon: "₦", status: "Available" },
  { title: "Campus Planner", description: "Manage tasks, reminders and your timetable.", href: "/planner", icon: "▦", status: "Available" },
  { title: "Opportunities", description: "Discover and track scholarships, grants and more.", href: "/opportunities", icon: "↗", status: "Available" },
  { title: "Campus Earn", description: "Find tasks, track submissions and manage earnings.", href: "/earn", icon: "◈", status: "Pilot" },
  { title: "All Departments", description: "Explore all 30 CampusOS departments.", href: "/departments", icon: "⌘", status: "Directory" }
];

export default async function DashboardPage() {
  const supabase = await createClient();
  const { data: { user } } = await supabase.auth.getUser();
  if (!user) redirect("/auth");
  const [{ data: adminMembership }, { data: profile }] = await Promise.all([
    supabase.from("campusos_admins").select("user_id").eq("user_id", user.id).maybeSingle(),
    supabase.from("profiles").select("display_name,education_edition,institution").eq("id", user.id).maybeSingle()
  ]);
  const name = profile?.display_name || user.user_metadata?.display_name || "Student";
  return <main className="dashboard-shell">
    <nav className="nav"><Link className="brand" href="/"><span className="brand-mark">C</span> Campus<span>OS</span></Link><div className="nav-actions"><Link className="nav-link" href="/opportunities">Opportunities</Link><Link className="nav-link" href="/earn">Campus Earn</Link>{adminMembership && <Link className="nav-link" href="/admin">Admin</Link>}<form action="/auth/signout" method="post"><button className="signout">Sign out</button></form></div></nav>
    <section className="dash-hero"><div className="eyebrow"><span/> YOUR PERSONAL CAMPUS SPACE</div><h1>Welcome, {name.split(" ")[0]}.</h1><p>Your student life, organised in one place. Choose a department to get started.</p>
      <div className="profile-strip"><div><small>EDUCATION EDITION</small><strong>{(profile?.education_edition || "university").replaceAll("_"," ")}</strong></div><div><small>ACCOUNT EMAIL</small><strong>{user.email}</strong></div><div><small>INSTITUTION</small><strong>{profile?.institution || "Not added yet"}</strong></div></div>
    </section>
    <section className="feature-directory"><div className="section-heading"><div><div className="eyebrow">YOUR CAMPUSOS WORKSPACE</div><h2>Choose a section.</h2></div><p>Each department has its own dedicated workspace. Your information stays organised as CampusOS grows.</p></div>
      <div className="department-grid">{sections.map(item=><Link className="department-card" href={item.href} key={item.href} style={{textDecoration:"none"}}><div className="department-card-top"><span className="tag status-available">{item.status}</span><span aria-hidden="true">{item.icon}</span></div><h3>{item.title}</h3><p>{item.description}</p><span className="nav-link">Open section →</span></Link>)}</div>
    </section>
  </main>;
}
