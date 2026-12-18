"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Task = { id: string; title: string; due_at: string | null; completed_at: string | null; priority: string };
type EventItem = { id: string; title: string; course_code: string | null; location: string | null; starts_at: string; ends_at: string };

export default function DashboardPlanner({ mode = "all" }: { mode?: "all" | "tasks" | "timetable" }) {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [events, setEvents] = useState<EventItem[]>([]);
  const [userId, setUserId] = useState("");
  const [taskTitle, setTaskTitle] = useState("");
  const [taskDue, setTaskDue] = useState("");
  const [taskPriority, setTaskPriority] = useState<"low" | "normal" | "high">("normal");
  const [eventTitle, setEventTitle] = useState("");
  const [courseCode, setCourseCode] = useState("");
  const [eventLocation, setEventLocation] = useState("");
  const [eventStart, setEventStart] = useState("");
  const [eventEnd, setEventEnd] = useState("");
  const [busy, setBusy] = useState(false);
  const [notice, setNotice] = useState("");

  const supabase = useMemo(() => createClient(), []);
  const load = useCallback(async () => {
    const { data: auth } = await supabase.auth.getUser();
    if (!auth.user) return;
    setUserId(auth.user.id);
    const [taskResult, eventResult] = await Promise.all([
      supabase.from("student_tasks").select("id,title,due_at,completed_at,priority").order("completed_at", { ascending: true, nullsFirst: true }).order("due_at", { ascending: true, nullsFirst: false }).limit(8),
      supabase.from("timetable_events").select("id,title,course_code,location,starts_at,ends_at").gte("ends_at", new Date().toISOString()).order("starts_at", { ascending: true }).limit(8)
    ]);
    if (taskResult.error || eventResult.error) {
      setNotice(taskResult.error?.message || eventResult.error?.message || "Could not load your planner.");
      return;
    }
    setTasks((taskResult.data || []) as Task[]);
    setEvents((eventResult.data || []) as EventItem[]);
  }, [supabase]);

  useEffect(() => {
    let cancelled = false;
    async function initialise() {
      const { data: auth } = await supabase.auth.getUser();
      if (!auth.user || cancelled) return;
      setUserId(auth.user.id);
      const [taskResult, eventResult] = await Promise.all([
        supabase.from("student_tasks").select("id,title,due_at,completed_at,priority").order("completed_at", { ascending: true, nullsFirst: true }).order("due_at", { ascending: true, nullsFirst: false }).limit(8),
        supabase.from("timetable_events").select("id,title,course_code,location,starts_at,ends_at").gte("ends_at", new Date().toISOString()).order("starts_at", { ascending: true }).limit(8)
      ]);
      if (cancelled) return;
      if (taskResult.error || eventResult.error) {
        setNotice(taskResult.error?.message || eventResult.error?.message || "Could not load your planner.");
        return;
      }
      setTasks((taskResult.data || []) as Task[]);
      setEvents((eventResult.data || []) as EventItem[]);
    }
    void initialise();
    return () => { cancelled = true; };
  }, [supabase]);

  async function addTask(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!userId || taskTitle.trim().length < 2) return;
    setBusy(true); setNotice("");
    const { error } = await supabase.from("student_tasks").insert({
      user_id: userId, title: taskTitle.trim(), due_at: taskDue ? new Date(taskDue).toISOString() : null, priority: taskPriority
    });
    if (error) setNotice(error.message);
    else { setTaskTitle(""); setTaskDue(""); setTaskPriority("normal"); await load(); setNotice("Task saved."); }
    setBusy(false);
  }

  async function addEvent(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    if (!userId || !eventTitle.trim() || !eventStart || !eventEnd) return;
    if (new Date(eventEnd) <= new Date(eventStart)) { setNotice("The end time must be after the start time."); return; }
    setBusy(true); setNotice("");
    const { error } = await supabase.from("timetable_events").insert({
      user_id: userId, title: eventTitle.trim(), course_code: courseCode.trim() || null,
      location: eventLocation.trim() || null, starts_at: new Date(eventStart).toISOString(),
      ends_at: new Date(eventEnd).toISOString()
    });
    if (error) setNotice(error.message);
    else { setEventTitle(""); setCourseCode(""); setEventLocation(""); setEventStart(""); setEventEnd(""); await load(); setNotice("Timetable entry saved."); }
    setBusy(false);
  }

  async function toggleTask(task: Task) {
    const { error } = await supabase.from("student_tasks").update({
      completed_at: task.completed_at ? null : new Date().toISOString()
    }).eq("id", task.id).eq("user_id", userId);
    if (error) setNotice(error.message); else await load();
  }

  async function deleteTask(id: string) {
    const { error } = await supabase.from("student_tasks").delete().eq("id", id).eq("user_id", userId);
    if (error) setNotice(error.message); else await load();
  }

  async function deleteEvent(id: string) {
    const { error } = await supabase.from("timetable_events").delete().eq("id", id).eq("user_id", userId);
    if (error) setNotice(error.message); else await load();
  }

  const dateLabel = (value: string) => new Date(value).toLocaleString([], { weekday: "short", day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" });

  return <section className="planner-section">
    <div className="section-heading"><div><div className="eyebrow">CAMPUS PLANNER · EARLY ACCESS</div><h2>Your day, organised.</h2></div><p>Private tasks and timetable entries saved to your student account.</p></div>
    {notice && <p className="planner-notice" role="status">{notice}</p>}
    <div className="planner-grid">
      {mode !== "timetable" && <article className="planner-card">
        <h3>Tasks & reminders</h3>
        <form className="planner-form" onSubmit={addTask}>
          <input aria-label="Task title" placeholder="What do you need to do?" minLength={2} maxLength={140} required value={taskTitle} onChange={e=>setTaskTitle(e.target.value)} />
          <input aria-label="Task due date" type="datetime-local" value={taskDue} onChange={e=>setTaskDue(e.target.value)} />
          <select aria-label="Task priority" value={taskPriority} onChange={e=>setTaskPriority(e.target.value as "low" | "normal" | "high")}><option value="low">Low priority</option><option value="normal">Normal priority</option><option value="high">High priority</option></select>
          <button disabled={busy || !userId}>Add task</button>
        </form>
        <div className="planner-list">
          {tasks.length === 0 && <p className="planner-empty">Your task list is empty. Add your first task above.</p>}
          {tasks.map(task=><div className={task.completed_at ? "planner-item done" : "planner-item"} key={task.id}>
            <button className="task-check" type="button" aria-label={task.completed_at ? "Mark task incomplete" : "Mark task complete"} onClick={()=>void toggleTask(task)}>{task.completed_at ? "✓" : ""}</button>
            <div><strong>{task.title}</strong><small>{task.priority} priority{task.due_at ? " · Due "+dateLabel(task.due_at) : ""}</small></div>
            <button className="task-delete" type="button" aria-label="Delete task" onClick={()=>void deleteTask(task.id)}>×</button>
          </div>)}
        </div>
      </article>}
      {mode !== "tasks" && <article className="planner-card">
        <h3>Upcoming timetable</h3>
        <form className="planner-form" onSubmit={addEvent}>
          <input aria-label="Class or event title" placeholder="Course or activity" minLength={2} maxLength={120} required value={eventTitle} onChange={e=>setEventTitle(e.target.value)} />
          <div className="planner-form-row"><input aria-label="Course code" placeholder="Course code" maxLength={24} value={courseCode} onChange={e=>setCourseCode(e.target.value)} /><input aria-label="Location" placeholder="Venue" maxLength={120} value={eventLocation} onChange={e=>setEventLocation(e.target.value)} /></div>
          <div className="planner-form-row"><label>Starts<input aria-label="Start date and time" type="datetime-local" required value={eventStart} onChange={e=>setEventStart(e.target.value)} /></label><label>Ends<input aria-label="End date and time" type="datetime-local" required value={eventEnd} onChange={e=>setEventEnd(e.target.value)} /></label></div>
          <button disabled={busy || !userId}>Add to timetable</button>
        </form>
        <div className="planner-list">
          {events.length === 0 && <p className="planner-empty">No upcoming classes yet. Add one above.</p>}
          {events.map(item=><div className="event-item" key={item.id}><span className="event-dot"/><div><strong>{item.title}{item.course_code ? " · "+item.course_code : ""}</strong><small>{dateLabel(item.starts_at)} – {new Date(item.ends_at).toLocaleTimeString([], {hour:"2-digit",minute:"2-digit"})}{item.location ? " · "+item.location : ""}</small></div><button className="task-delete" type="button" aria-label="Delete timetable entry" onClick={()=>void deleteEvent(item.id)}>×</button></div>)}
        </div>
      </article>}
    </div>
  </section>;
}
