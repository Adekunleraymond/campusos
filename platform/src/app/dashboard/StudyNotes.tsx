"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type StudyNote = {
  id: string;
  title: string;
  course_code: string | null;
  content: string;
  updated_at: string;
};

export default function StudyNotes({ userId }: { userId: string }) {
  const supabase = useMemo(() => createClient(), []);
  const [notes, setNotes] = useState<StudyNote[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [title, setTitle] = useState("");
  const [courseCode, setCourseCode] = useState("");
  const [content, setContent] = useState("");
  const [search, setSearch] = useState("");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function loadNotes() {
    const { data, error } = await supabase
      .from("study_notes")
      .select("id,title,course_code,content,updated_at")
      .eq("user_id", userId)
      .order("updated_at", { ascending: false });
    if (error) {
      setMessage(error.message);
      return;
    }
    setNotes((data || []) as StudyNote[]);
  }

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const { data, error } = await supabase
        .from("study_notes")
        .select("id,title,course_code,content,updated_at")
        .eq("user_id", userId)
        .order("updated_at", { ascending: false });
      if (cancelled) return;
      if (error) setMessage(error.message);
      else setNotes((data || []) as StudyNote[]);
    }
    void load();
    return () => { cancelled = true; };
  }, [supabase, userId]);

  const visibleNotes = notes.filter(note => {
    const query = search.trim().toLowerCase();
    return !query || note.title.toLowerCase().includes(query) ||
      (note.course_code || "").toLowerCase().includes(query) ||
      note.content.toLowerCase().includes(query);
  });

  function startNew() {
    setSelectedId(null);
    setTitle("");
    setCourseCode("");
    setContent("");
    setMessage("");
  }

  function selectNote(note: StudyNote) {
    setSelectedId(note.id);
    setTitle(note.title);
    setCourseCode(note.course_code || "");
    setContent(note.content);
    setMessage("");
  }

  async function saveNote(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (title.trim().length < 2) return;
    setBusy(true);
    setMessage("");
    const payload = {
      title: title.trim(),
      course_code: courseCode.trim() || null,
      content: content.slice(0, 20000),
      updated_at: new Date().toISOString()
    };
    const result = selectedId
      ? await supabase.from("study_notes").update(payload).eq("id", selectedId).eq("user_id", userId)
      : await supabase.from("study_notes").insert({ ...payload, user_id: userId });
    if (result.error) setMessage(result.error.message);
    else {
      setMessage("Note saved.");
      await loadNotes();
      if (!selectedId) startNew();
    }
    setBusy(false);
  }

  async function deleteNote() {
    if (!selectedId) return;
    setBusy(true);
    const { error } = await supabase.from("study_notes").delete().eq("id", selectedId).eq("user_id", userId);
    if (error) setMessage(error.message);
    else {
      setMessage("Note deleted.");
      startNew();
      await loadNotes();
    }
    setBusy(false);
  }

  return <section className="study-notes-section">
    <div className="section-heading">
      <div><div className="eyebrow">CAMPUS LEARN · PRIVATE NOTES</div><h2>Keep your learning together.</h2></div>
      <p>Write and organise personal course notes. Only your signed-in account can access them.</p>
    </div>
    <div className="notes-workspace">
      <aside className="notes-sidebar">
        <button className="notes-new" type="button" onClick={startNew}>＋ New note</button>
        <input aria-label="Search notes" placeholder="Search your notes…" value={search} onChange={event => setSearch(event.target.value)} />
        <div className="notes-list">
          {visibleNotes.length === 0 && <p className="planner-empty">No notes found. Create your first study note.</p>}
          {visibleNotes.map(note => <button type="button" key={note.id} className={selectedId === note.id ? "note-list-item selected" : "note-list-item"} onClick={() => selectNote(note)}>
            <strong>{note.title}</strong>
            <small>{note.course_code || "General"} · {new Date(note.updated_at).toLocaleDateString()}</small>
            <span>{note.content.slice(0, 90) || "No note content yet."}</span>
          </button>)}
        </div>
      </aside>
      <form className="notes-editor" onSubmit={saveNote}>
        <div className="notes-editor-heading"><strong>{selectedId ? "Edit note" : "New study note"}</strong>{selectedId && <button type="button" className="task-delete" onClick={() => void deleteNote()} disabled={busy}>Delete</button>}</div>
        <label>Note title<input required minLength={2} maxLength={140} value={title} onChange={event => setTitle(event.target.value)} placeholder="e.g. Soil texture and structure" /></label>
        <label>Course code (optional)<input maxLength={24} value={courseCode} onChange={event => setCourseCode(event.target.value)} placeholder="e.g. SOS 303" /></label>
        <label>Notes<textarea maxLength={20000} rows={10} value={content} onChange={event => setContent(event.target.value)} placeholder="Start writing your study notes…" /></label>
        <div className="notes-editor-footer"><small>{content.length.toLocaleString()}/20,000 characters</small><button className="submit" type="submit" disabled={busy || title.trim().length < 2}>{busy ? "Saving…" : "Save note"} →</button></div>
        {message && <p className="planner-notice" role="status">{message}</p>}
      </form>
    </div>
  </section>;
}
