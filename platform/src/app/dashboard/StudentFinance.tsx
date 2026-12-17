"use client";

import { FormEvent, useEffect, useMemo, useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Transaction = {
  id: string;
  transaction_type: "income" | "expense";
  category: string;
  description: string | null;
  amount: number;
  transaction_date: string;
};

const categories = ["Allowance", "Work", "Business", "Scholarship", "Food", "Transport", "Data", "Books", "Rent", "Personal", "Other"];

export default function StudentFinance({ userId }: { userId: string }) {
  const supabase = useMemo(() => createClient(), []);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [kind, setKind] = useState<"income" | "expense">("expense");
  const [category, setCategory] = useState("Food");
  const [description, setDescription] = useState("");
  const [amount, setAmount] = useState("");
  const [date, setDate] = useState(new Date().toISOString().slice(0, 10));
  const [filter, setFilter] = useState<"all" | "income" | "expense">("all");
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function loadTransactions() {
    const { data, error } = await supabase.from("student_transactions")
      .select("id,transaction_type,category,description,amount,transaction_date")
      .eq("user_id", userId)
      .order("transaction_date", { ascending: false })
      .order("created_at", { ascending: false })
      .limit(100);
    if (error) setMessage(error.message);
    else setTransactions((data || []) as Transaction[]);
  }

  useEffect(() => {
    let cancelled = false;
    async function load() {
      const { data, error } = await supabase.from("student_transactions")
        .select("id,transaction_type,category,description,amount,transaction_date")
        .eq("user_id", userId)
        .order("transaction_date", { ascending: false })
        .order("created_at", { ascending: false })
        .limit(100);
      if (cancelled) return;
      if (error) setMessage(error.message);
      else setTransactions((data || []) as Transaction[]);
    }
    void load();
    return () => { cancelled = true; };
  }, [supabase, userId]);

  const income = transactions.filter(item => item.transaction_type === "income").reduce((sum, item) => sum + Number(item.amount), 0);
  const expenses = transactions.filter(item => item.transaction_type === "expense").reduce((sum, item) => sum + Number(item.amount), 0);
  const visible = transactions.filter(item => filter === "all" || item.transaction_type === filter);
  const money = (value: number) => new Intl.NumberFormat("en-NG", { style: "currency", currency: "NGN", maximumFractionDigits: 2 }).format(value);

  async function addTransaction(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const parsed = Number(amount);
    if (!Number.isFinite(parsed) || parsed <= 0) {
      setMessage("Enter an amount greater than zero.");
      return;
    }
    setBusy(true);
    setMessage("");
    const { error } = await supabase.from("student_transactions").insert({
      user_id: userId,
      transaction_type: kind,
      category,
      description: description.trim() || null,
      amount: parsed,
      currency: "NGN",
      transaction_date: date
    });
    if (error) setMessage(error.message);
    else {
      setAmount("");
      setDescription("");
      setMessage("Transaction saved.");
      await loadTransactions();
    }
    setBusy(false);
  }

  async function removeTransaction(id: string) {
    setBusy(true);
    const { error } = await supabase.from("student_transactions").delete().eq("id", id).eq("user_id", userId);
    if (error) setMessage(error.message);
    else {
      setMessage("Transaction deleted.");
      await loadTransactions();
    }
    setBusy(false);
  }

  return <section className="finance-section">
    <div className="section-heading">
      <div><div className="eyebrow">CAMPUS FINANCE · PRIVATE TRACKER</div><h2>Know where your money goes.</h2></div>
      <p>Record your income and spending in one private place. This tracker does not connect to your bank or move money.</p>
    </div>
    <div className="finance-summary">
      <article><small>TOTAL INCOME</small><strong>{money(income)}</strong></article>
      <article><small>TOTAL EXPENSES</small><strong>{money(expenses)}</strong></article>
      <article><small>NET BALANCE</small><strong>{money(income - expenses)}</strong></article>
    </div>
    <div className="finance-grid">
      <form className="finance-form" onSubmit={addTransaction}>
        <h3>Add a transaction</h3>
        <div className="switch finance-switch">
          <button type="button" className={kind === "expense" ? "active" : ""} onClick={() => { setKind("expense"); setCategory("Food"); }}>Expense</button>
          <button type="button" className={kind === "income" ? "active" : ""} onClick={() => { setKind("income"); setCategory("Allowance"); }}>Income</button>
        </div>
        <label>Amount (₦)<input required type="number" min="0.01" step="0.01" value={amount} onChange={event => setAmount(event.target.value)} placeholder="0.00"/></label>
        <label>Category<select value={category} onChange={event => setCategory(event.target.value)}>{categories.map(item => <option key={item}>{item}</option>)}</select></label>
        <label>Description (optional)<input maxLength={180} value={description} onChange={event => setDescription(event.target.value)} placeholder="What was this for?"/></label>
        <label>Date<input required type="date" value={date} onChange={event => setDate(event.target.value)}/></label>
        <button className="submit" disabled={busy || !amount || Number(amount) <= 0}>{busy ? "Saving…" : "Save transaction"} →</button>
      </form>
      <article className="finance-history">
        <div className="finance-history-heading"><h3>Recent transactions</h3><select aria-label="Filter transactions" value={filter} onChange={event => setFilter(event.target.value as "all" | "income" | "expense")}><option value="all">All</option><option value="income">Income</option><option value="expense">Expenses</option></select></div>
        <div className="finance-list">
          {visible.length === 0 && <p className="planner-empty">No transactions yet. Add your first one.</p>}
          {visible.map(item => <div className="finance-row" key={item.id}>
            <span className={item.transaction_type === "income" ? "finance-kind income" : "finance-kind expense"}>{item.transaction_type === "income" ? "+" : "−"}</span>
            <div><strong>{item.category}</strong><small>{item.description || "No description"} · {new Date(item.transaction_date + "T00:00:00").toLocaleDateString()}</small></div>
            <strong className={item.transaction_type === "income" ? "finance-amount income" : "finance-amount expense"}>{item.transaction_type === "income" ? "+" : "−"}{money(Number(item.amount))}</strong>
            <button type="button" className="task-delete" aria-label="Delete transaction" onClick={() => void removeTransaction(item.id)} disabled={busy}>×</button>
          </div>)}
        </div>
      </article>
    </div>
    {message && <p className="planner-notice" role="status">{message}</p>}
  </section>;
}
