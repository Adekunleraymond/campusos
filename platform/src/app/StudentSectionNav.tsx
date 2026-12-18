import Link from "next/link";

const links = [
  { href: "/dashboard", label: "Dashboard" },
  { href: "/profile", label: "Profile" },
  { href: "/learn/notes", label: "Study notes" },
  { href: "/learn/flashcards", label: "Flashcards" },
  { href: "/finance", label: "Finance" },
  { href: "/planner", label: "Planner" },
  { href: "/opportunities", label: "Opportunities" },
  { href: "/earn", label: "Earn" },
  { href: "/departments", label: "Departments" }
];

export default function StudentSectionNav({ active }: { active: string }) {
  return <nav className="nav" aria-label="CampusOS section navigation">
    <Link className="brand" href="/dashboard"><span className="brand-mark">C</span> Campus<span>OS</span></Link>
    <div className="nav-actions">{links.map(item=><Link key={item.href} className="nav-link" aria-current={active===item.href?"page":undefined} href={item.href}>{item.label}</Link>)}
      <form action="/auth/signout" method="post"><button className="signout">Sign out</button></form>
    </div>
  </nav>;
}
