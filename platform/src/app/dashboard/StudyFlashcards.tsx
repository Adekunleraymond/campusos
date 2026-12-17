"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Flashcard = { id: string; course_code: string | null; question: string; answer: string; updated_at: string };

export default function StudyFlashcards({ userId }: { userId: string }) {
  const supabase = useMemo(() => createClient(), []);
  const [cards, setCards] = useState<Flashcard[]>([]);
  const [question, setQuestion] = useState("");
  const [answer, setAnswer] = useState("");
  const [courseCode, setCourseCode] = useState("");
  const [activeIndex, setActiveIndex] = useState(0);
  const [flipped, setFlipped] = useState(false);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function loadCards() {
    const { data, error } = await supabase.from("study_flashcards")
      .select("id,course_code,question,answer,updated_at")
      .eq("user_id", userId)
      .order("updated_at", { ascending: false });
    if (error) setMessage(error.message);
    else {
      setCards((data || []) as Flashcard[]);
      setActiveIndex(0);
      setFlipped(false);
    }
  }

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const { data, error } = await supabase.from("study_flashcards")
        .select("id,course_code,question,answer,updated_at")
        .eq("user_id", userId)
        .order("updated_at", { ascending: false });
      if (cancelled) return;
      if (error) setMessage(error.message);
      else setCards((data || []) as Flashcard[]);
    }
    void load();
    return () => { cancelled = true; };
  }, [supabase, userId]);

  async function addCard(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (question.trim().length < 2 || !answer.trim()) return;
    setBusy(true);
    setMessage("");
    const { error } = await supabase.from("study_flashcards").insert({
      user_id: userId,
      course_code: courseCode.trim() || null,
      question: question.trim(),
      answer: answer.trim()
    });
    if (error) setMessage(error.message);
    else {
      setQuestion("");
      setAnswer("");
      setCourseCode("");
      setMessage("Flashcard added.");
      await loadCards();
    }
    setBusy(false);
  }

  async function deleteCard() {
    const card = cards[activeIndex];
    if (!card) return;
    setBusy(true);
    const { error } = await supabase.from("study_flashcards").delete().eq("id", card.id).eq("user_id", userId);
    if (error) setMessage(error.message);
    else {
      setMessage("Flashcard deleted.");
      await loadCards();
    }
    setBusy(false);
  }

  const activeCard = cards[activeIndex];
  function move(step: number) {
    if (!cards.length) return;
    setActiveIndex(index => (index + step + cards.length) % cards.length);
    setFlipped(false);
  }

  return <section className="flashcards-section">
    <div className="section-heading">
      <div><div className="eyebrow">CAMPUS LEARN · ACTIVE RECALL</div><h2>Practice what you know.</h2></div>
      <p>Create your own revision cards, then flip through questions and answers to test your memory.</p>
    </div>
    <div className="flashcards-grid">
      <article className="flashcard-practice">
        <div className="flashcard-top"><span>{activeCard?.course_code || "Study deck"}</span><small>{cards.length ? activeIndex + 1 + " / " + cards.length : "No cards yet"}</small></div>
        {activeCard ? <>
          <button type="button" className={flipped ? "flashcard flipped" : "flashcard"} onClick={() => setFlipped(value => !value)} aria-label="Flip flashcard">
            <small>{flipped ? "ANSWER" : "QUESTION"} · TAP TO FLIP</small>
            <strong>{flipped ? activeCard.answer : activeCard.question}</strong>
          </button>
          <div className="flashcard-controls">
            <button type="button" onClick={() => move(-1)}>← Previous</button>
            <button type="button" onClick={() => setFlipped(value => !value)}>{flipped ? "Show question" : "Reveal answer"}</button>
            <button type="button" onClick={() => move(1)}>Next →</button>
          </div>
          <button type="button" className="flashcard-delete" onClick={() => void deleteCard()} disabled={busy}>Delete this card</button>
        </> : <p className="planner-empty">Your deck is empty. Add a question and answer to begin revising.</p>}
      </article>
      <form className="flashcard-form" onSubmit={addCard}>
        <h3>Create a flashcard</h3>
        <label>Course code (optional)<input maxLength={24} value={courseCode} onChange={event => setCourseCode(event.target.value)} placeholder="e.g. AGE 307"/></label>
        <label>Question or prompt<input required minLength={2} maxLength={500} value={question} onChange={event => setQuestion(event.target.value)} placeholder="What is farm management?"/></label>
        <label>Answer<textarea required maxLength={2000} rows={5} value={answer} onChange={event => setAnswer(event.target.value)} placeholder="Write the answer here…"/></label>
        <button className="submit" disabled={busy || question.trim().length < 2 || !answer.trim()}>{busy ? "Saving…" : "Add flashcard"} →</button>
      </form>
    </div>
    {message && <p className="planner-notice" role="status">{message}</p>}
  </section>;
}
