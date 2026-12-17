"use client";

import { useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Opportunity = {
  id: string; title: string; organization: string; opportunity_type: string;
  summary: string; description: string; eligibility: string; location: string;
  deadline: string | null; source_url: string; application_url: string | null;
  status: string;
};
type Tracking = { id: string; opportunity_id: string; tracking_status: string; notes: string };
const kinds = ["all","scholarship","grant","internship","competition","fellowship","job","volunteer","other"];
const stages = ["saved","preparing","applied","shortlisted","rejected","awarded"];

export default function OpportunitiesBoard({ userId, initialOpportunities, initialTracking, isAdmin }: {
  userId: string; initialOpportunities: Opportunity[]; initialTracking: Tracking[]; isAdmin: boolean;
}) {
  const supabase = createClient();
  const [items, setItems] = useState(initialOpportunities);
  const [tracking, setTracking] = useState(initialTracking);
  const [query, setQuery] = useState("");
  const [kind, setKind] = useState("all");
  const [savedOnly, setSavedOnly] = useState(false);
  const [busy, setBusy] = useState<string | null>(null);
  const [message, setMessage] = useState("");
  const [showForm, setShowForm] = useState(false);
  const filtered = useMemo(() => items.filter(item => {
    const text = [item.title,item.organization,item.summary,item.location].join(" ").toLowerCase();
    return text.includes(query.toLowerCase()) && (kind === "all" || item.opportunity_type === kind) && (!savedOnly || tracking.some(t => t.opportunity_id === item.id));
  }), [items, query, kind, savedOnly, tracking]);

  async function save(item: Opportunity) {
    setBusy(item.id); setMessage("");
    const { data, error } = await supabase.from("opportunity_tracking").upsert(
      { user_id: userId, opportunity_id: item.id, tracking_status: "saved" },
      { onConflict: "user_id,opportunity_id", ignoreDuplicates: true }
    ).select("*").maybeSingle();
    if (error) setMessage(error.message);
    else if (data) setTracking(old => [...old.filter(t => t.opportunity_id !== item.id), data]);
    else setMessage("This opportunity is already in your tracker.");
    setBusy(null);
  }
  async function updateStage(item: Opportunity, stage: string) {
    const existing = tracking.find(t => t.opportunity_id === item.id);
    if (!existing) return;
    setBusy(item.id); setMessage("");
    const { data, error } = await supabase.from("opportunity_tracking").update({ tracking_status: stage, updated_at: new Date().toISOString() }).eq("id", existing.id).select("*").single();
    if (error) setMessage(error.message); else setTracking(old => old.map(t => t.id === existing.id ? data : t));
    setBusy(null);
  }
  async function remove(item: Opportunity) {
    const existing = tracking.find(t => t.opportunity_id === item.id);
    if (!existing) return;
    setBusy(item.id);
    const { error } = await supabase.from("opportunity_tracking").delete().eq("id", existing.id);
    if (error) setMessage(error.message); else setTracking(old => old.filter(t => t.id !== existing.id));
    setBusy(null);
  }
  async function createOpportunity(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault(); setBusy("create"); setMessage("");
    const formElement = event.currentTarget;\n    const form = new FormData(formElement);
    const payload = {
      title: String(form.get("title") || "").trim(), organization: String(form.get("organization") || "").trim(),
      opportunity_type: String(form.get("opportunity_type") || "scholarship"), summary: String(form.get("summary") || "").trim(),
      description: String(form.get("description") || "").trim(), eligibility: String(form.get("eligibility") || "").trim(),
      location: String(form.get("location") || "Remote").trim(), deadline: String(form.get("deadline") || "") || null,
      source_url: String(form.get("source_url") || "").trim(), application_url: String(form.get("application_url") || "").trim() || null,
      status: String(form.get("status") || "draft"), created_by: userId,
    };
    const { data, error } = await supabase.from("opportunities").insert(payload).select("*").single();
    if (error) setMessage(error.message);
    else { if (data.status === "published") setItems(old => [data, ...old]); setMessage(data.status === "published" ? "Opportunity published." : "Draft saved. It is not visible to students yet."); formElement.reset(); }
    setBusy(null);
  }

  return <section className="opportunities-section">
    <div className="opportunity-toolbar">
      <input aria-label="Search opportunities" placeholder="Search scholarships, organisations, keywords…" value={query} onChange={e => setQuery(e.target.value)}/>
      <select aria-label="Filter by type" value={kind} onChange={e => setKind(e.target.value)}>{kinds.map(k => <option key={k} value={k}>{k === "all" ? "All categories" : k[0].toUpperCase()+k.slice(1)}</option>)}</select>
      <button className={savedOnly ? "filter-toggle active" : "filter-toggle"} onClick={() => setSavedOnly(v => !v)}>{savedOnly ? "✓ Saved only" : "☆ My saved"}</button>
      {isAdmin && <button className="submit opportunity-add" onClick={() => setShowForm(v => !v)}>{showForm ? "Close form" : "+ Add listing"}</button>}
    </div>
    {message && <p className="planner-notice" role="status">{message}</p>}
    {isAdmin && showForm && <form className="opportunity-admin-form" onSubmit={createOpportunity}>
      <h3>Add an opportunity listing</h3>
      <p>Only publish listings after checking the official provider source and deadline.</p>
      <div className="opportunity-form-grid">
        <label>Title<input name="title" required minLength={5} maxLength={140}/></label>
        <label>Provider / organisation<input name="organization" required minLength={2}/></label>
        <label>Category<select name="opportunity_type">{kinds.slice(1).map(k => <option key={k} value={k}>{k}</option>)}</select></label>
        <label>Location<input name="location" defaultValue="Remote"/></label>
        <label>Deadline<input name="deadline" type="date"/></label>
        <label>Status<select name="status"><option value="draft">Draft</option><option value="published">Publish</option></select></label>
        <label>Official source URL<input name="source_url" type="url" required placeholder="https://…"/></label>
        <label>Application URL (optional)<input name="application_url" type="url" placeholder="https://…"/></label>
      </div>
      <label>Short summary<textarea name="summary" required minLength={20} maxLength={280} rows={2}/></label>
      <label>Full details<textarea name="description" rows={3}/></label>
      <label>Eligibility<textarea name="eligibility" rows={2}/></label>
      <button className="submit" disabled={busy === "create"}>{busy === "create" ? "Saving…" : "Save listing"}</button>
    </form>}
    <div className="opportunities-count">{filtered.length} {filtered.length === 1 ? "opportunity" : "opportunities"} {savedOnly ? "saved by you" : "listed"}{!items.length ? " · New verified listings will appear here as they are added." : ""}</div>
    {filtered.length === 0 ? <div className="opportunity-empty"><span>✦</span><h3>{items.length ? "No matching opportunities" : "Your opportunity board is ready"}</h3><p>{items.length ? "Try another keyword or category, or turn off the saved filter." : "There are no published listings yet. We will only show opportunities after an official source has been checked—no invented scholarships or deadlines."}</p></div> :
      <div className="opportunity-grid">{filtered.map(item => {
        const saved = tracking.find(t => t.opportunity_id === item.id);
        const deadline = item.deadline ? new Date(item.deadline + "T00:00:00").toLocaleDateString(undefined,{day:"numeric",month:"short",year:"numeric"}) : "Not specified";
        return <article className="opportunity-card" key={item.id}>
          <div className="opportunity-card-meta"><span className="tag">{item.opportunity_type}</span><small>{item.location || "Location not specified"}</small></div>
          <h3>{item.title}</h3><strong className="opportunity-org">{item.organization}</strong>
          <p>{item.summary}</p>
          {item.eligibility && <p className="opportunity-eligibility"><b>Eligibility:</b> {item.eligibility}</p>}
          <div className="opportunity-deadline"><small>DEADLINE</small><strong>{deadline}</strong></div>
          <div className="opportunity-actions">
            {saved ? <><select aria-label={`Application status for ${item.title}`} value={saved.tracking_status} disabled={busy === item.id} onChange={e => updateStage(item,e.target.value)}>{stages.map(s=><option key={s} value={s}>{s[0].toUpperCase()+s.slice(1)}</option>)}</select><button className="remove-save" disabled={busy === item.id} onClick={() => remove(item)}>Remove</button></> :
              <button className="save-opportunity" disabled={busy === item.id} onClick={() => save(item)}>{busy === item.id ? "Saving…" : "☆ Save opportunity"}</button>}
          </div>
          <div className="opportunity-links"><a href={item.source_url} target="_blank" rel="noreferrer">Official source ↗</a>{item.application_url && <a href={item.application_url} target="_blank" rel="noreferrer">Apply ↗</a>}</div>
        </article>;
      })}</div>}
  </section>;
}
