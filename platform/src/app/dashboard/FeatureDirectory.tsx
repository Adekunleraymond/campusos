"use client";

import { useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Department = { id: string; name: string; description: string; category: string; status: "available" | "in_development" | "coming_soon" | "pilot" };

const statusLabel: Record<Department["status"], string> = {
  available: "Available",
  in_development: "In Development",
  coming_soon: "Coming Soon",
  pilot: "Pilot"
};

export default function FeatureDirectory({ userId }: { userId: string }) {
  const supabase = useMemo(() => createClient(), []);
  const [departments,setDepartments] = useState<Department[]>([]);
  const [joined,setJoined] = useState<string[]>([]);
  const [search,setSearch] = useState("");
  const [category,setCategory] = useState("All");
  const [busy,setBusy] = useState("");
  const [message,setMessage] = useState("");

  useEffect(() => {
    let cancelled = false;
    async function initialise() {
      const [departmentResult,waitlistResult] = await Promise.all([
        supabase.from("departments").select("id,name,description,category,status").order("name"),
        supabase.from("feature_waitlist").select("department_id").eq("user_id",userId)
      ]);
      if (cancelled) return;
      if (departmentResult.error || waitlistResult.error) {
        setMessage(departmentResult.error?.message || waitlistResult.error?.message || "Could not load departments.");
        return;
      }
      setDepartments((departmentResult.data || []) as Department[]);
      setJoined((waitlistResult.data || []).map(item=>item.department_id));
    }
    void initialise();
    return () => { cancelled = true; };
  },[supabase,userId]);

  const categories = useMemo(()=>["All",...Array.from(new Set(departments.map(item=>item.category))).sort()], [departments]);
  const visible = useMemo(()=>departments.filter(item=>{
    const matchesCategory=category==="All"||item.category===category;
    const query=search.trim().toLowerCase();
    return matchesCategory&&(!query||item.name.toLowerCase().includes(query)||item.description.toLowerCase().includes(query));
  }),[departments,category,search]);

  async function join(departmentId:string) {
    if (joined.includes(departmentId)) return;
    setBusy(departmentId); setMessage("");
    const {error}=await supabase.from("feature_waitlist").insert({user_id:userId,department_id:departmentId});
    if (error && error.code!=="23505") setMessage(error.message);
    else setJoined(current=>current.includes(departmentId)?current:[...current,departmentId]);
    setBusy("");
  }

  return <section className="feature-directory">
    <div className="section-heading"><div><div className="eyebrow">30 CAMPUSOS DEPARTMENTS</div><h2>Explore what’s being built.</h2></div><p>See what is available, in development or planned. Register interest in upcoming departments; automatic email notifications will be added later.</p></div>
    <div className="directory-controls">
      <input aria-label="Search departments" placeholder="Search departments…" value={search} onChange={e=>setSearch(e.target.value)} />
      <select aria-label="Filter by category" value={category} onChange={e=>setCategory(e.target.value)}>{categories.map(item=><option key={item}>{item}</option>)}</select>
    </div>
    {message&&<p className="planner-notice" role="status">{message}</p>}
    <div className="department-grid">
      {visible.map(item=><article className="department-card" key={item.id}>
        <div className="department-card-top"><span className={`tag status-${item.status}`}>{statusLabel[item.status]}</span><small>{item.category}</small></div>
        <h3>{item.name}</h3><p>{item.description}</p>
        {item.status!=="available"&&<button disabled={busy===item.id||joined.includes(item.id)} onClick={()=>void join(item.id)}>{joined.includes(item.id)?"✓ You're on the list":busy===item.id?"Saving…":"Register interest"}</button>}
      </article>)}
    </div>
    {visible.length===0&&<p className="planner-empty">No departments match that search.</p>}
  </section>;
}
