"use client";

import { FormEvent, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Props = {
  userId: string;
  initialName: string;
  initialInstitution: string;
  initialDepartment: string;
  initialLevel: string;
};

export default function ProfileEditor({ userId, initialName, initialInstitution, initialDepartment, initialLevel }: Props) {
  const [name,setName]=useState(initialName);
  const [institution,setInstitution]=useState(initialInstitution);
  const [department,setDepartment]=useState(initialDepartment);
  const [level,setLevel]=useState(initialLevel);
  const [busy,setBusy]=useState(false);
  const [message,setMessage]=useState("");
  async function save(e:FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setBusy(true); setMessage("");
    const supabase=createClient();
    const {error}=await supabase.from("profiles").update({
      display_name:name.trim(),
      institution:institution.trim()||null,
      department:department.trim()||null,
      study_level:level.trim()||null,
      updated_at:new Date().toISOString()
    }).eq("id",userId);
    setMessage(error ? error.message : "Your profile has been updated.");
    setBusy(false);
  }
  return <details className="profile-editor">
    <summary>Complete or update your student profile</summary>
    <form onSubmit={save}>
      <label>Display name<input required minLength={2} maxLength={80} value={name} onChange={e=>setName(e.target.value)} /></label>
      <label>Institution<input maxLength={160} placeholder="Your school or institution" value={institution} onChange={e=>setInstitution(e.target.value)} /></label>
      <label>Department or course<input maxLength={160} placeholder="e.g. Agricultural Economics" value={department} onChange={e=>setDepartment(e.target.value)} /></label>
      <label>Current level<input maxLength={60} placeholder="e.g. 300 Level, Year 2, Graduate" value={level} onChange={e=>setLevel(e.target.value)} /></label>
      <button disabled={busy}>{busy?"Saving…":"Save profile"}</button>
      {message&&<p role="status">{message}</p>}
    </form>
  </details>;
}
