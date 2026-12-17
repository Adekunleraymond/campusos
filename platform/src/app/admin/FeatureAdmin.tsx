"use client";

import { useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Status = "available" | "in_development" | "coming_soon" | "pilot";
type Department = { id:string; name:string; category:string; description:string; status:Status };
type WaitlistEntry = { department_id:string };

const labels:Record<Status,string>={available:"Available",in_development:"In Development",coming_soon:"Coming Soon",pilot:"Pilot"};

export default function FeatureAdmin({initialDepartments,waitlistEntries}:{initialDepartments:Department[];waitlistEntries:WaitlistEntry[]}) {
  const [departments,setDepartments]=useState(initialDepartments);
  const [busy,setBusy]=useState("");
  const [message,setMessage]=useState("");
  const supabase=useMemo(()=>createClient(),[]);
  const counts=useMemo(()=>waitlistEntries.reduce<Record<string,number>>((acc,item)=>{acc[item.department_id]=(acc[item.department_id]||0)+1;return acc;},{}),[waitlistEntries]);
  const totals=useMemo(()=>departments.reduce<Record<Status,number>>((acc,item)=>{acc[item.status]+=1;return acc;},{available:0,in_development:0,coming_soon:0,pilot:0}),[departments]);

  async function changeStatus(id:string,status:Status) {
    const previous=departments.find(item=>item.id===id)?.status;
    if(!previous||previous===status)return;
    setBusy(id);setMessage("");
    const {error}=await supabase.from("departments").update({status,updated_at:new Date().toISOString()}).eq("id",id);
    if(error)setMessage(error.message);
    else {setDepartments(items=>items.map(item=>item.id===id?{...item,status}:item));setMessage("Department status updated.");}
    setBusy("");
  }

  return <main className="dashboard-shell">
    <section className="dash-hero"><div className="eyebrow"><span/> CAMPUSOS ADMINISTRATION</div><h1>Platform control.</h1><p>Manage feature availability transparently. Only approved CampusOS admins can change department statuses or view the complete feature-interest list.</p></section>
    <div className="admin-stats">
      {(["available","in_development","coming_soon","pilot"] as Status[]).map(status=><article key={status}><small>{labels[status]}</small><strong>{totals[status]}</strong></article>)}
      <article><small>WAITLIST SIGNUPS</small><strong>{waitlistEntries.length}</strong></article>
    </div>
    {message&&<p className="planner-notice" role="status">{message}</p>}
    <section className="admin-departments"><div className="section-heading"><div><div className="eyebrow">FEATURE GOVERNANCE</div><h2>30 departments</h2></div><p>Set a status that accurately reflects the feature’s actual readiness.</p></div>
      <div className="admin-table">
        {departments.map(item=><div className="admin-row" key={item.id}>
          <div><strong>{item.name}</strong><small>{item.category} · {counts[item.id]||0} interested</small></div>
          <select aria-label={`Status for ${item.name}`} value={item.status} disabled={busy===item.id} onChange={e=>void changeStatus(item.id,e.target.value as Status)}>
            {Object.entries(labels).map(([value,label])=><option value={value} key={value}>{label}</option>)}
          </select>
        </div>)}
      </div>
    </section>
  </main>;
}
