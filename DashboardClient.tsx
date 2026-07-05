"use client";

import { useEffect, useMemo, useState } from "react";
import { signOut } from "next-auth/react";
import Link from "next/link";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";

type Transaction = {
  id: string;
  type: "INCOME" | "EXPENSE";
  amount: number;
  category: string;
  description: string | null;
  date: string;
};

const CATEGORY_COLORS = [
  "#2f6f4f",
  "#a8455a",
  "#c99a3b",
  "#3b6ea5",
  "#7a4fa8",
  "#4fa89e",
  "#a86f4f",
];

export default function DashboardClient({
  userName,
  userImage,
  isAdmin,
}: {
  userName: string;
  userImage?: string;
  isAdmin: boolean;
}) {
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  const [type, setType] = useState<"INCOME" | "EXPENSE">("EXPENSE");
  const [amount, setAmount] = useState("");
  const [category, setCategory] = useState("");
  const [description, setDescription] = useState("");
  const [date, setDate] = useState(() => new Date().toISOString().slice(0, 10));
  const [submitting, setSubmitting] = useState(false);

  async function load() {
    setLoading(true);
    try {
      const res = await fetch("/api/transactions");
      if (!res.ok) throw new Error("Failed to load transactions");
      const data = await res.json();
      setTransactions(data);
    } catch (e: any) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  }

  useEffect(() => {
    load();
  }, []);

  const { totalIncome, totalExpense, balance } = useMemo(() => {
    let income = 0;
    let expense = 0;
    for (const t of transactions) {
      if (t.type === "INCOME") income += t.amount;
      else expense += t.amount;
    }
    return { totalIncome: income, totalExpense: expense, balance: income - expense };
  }, [transactions]);

  const expenseByCategory = useMemo(() => {
    const map: Record<string, number> = {};
    for (const t of transactions) {
      if (t.type === "EXPENSE") {
        map[t.category] = (map[t.category] || 0) + t.amount;
      }
    }
    return Object.entries(map).map(([name, value]) => ({ name, value }));
  }, [transactions]);

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    const amt = parseFloat(amount);
    if (!amt || amt <= 0 || !category.trim()) {
      setError("Enter a valid amount and category.");
      return;
    }
    setSubmitting(true);
    try {
      const res = await fetch("/api/transactions", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ type, amount: amt, category, description, date }),
      });
      if (!res.ok) throw new Error("Could not save transaction");
      setAmount("");
      setCategory("");
      setDescription("");
      await load();
    } catch (e: any) {
      setError(e.message);
    } finally {
      setSubmitting(false);
    }
  }

  async function handleDelete(id: string) {
    setTransactions((prev) => prev.filter((t) => t.id !== id));
    try {
      const res = await fetch(`/api/transactions/${id}`, { method: "DELETE" });
      if (!res.ok) throw new Error("Delete failed");
    } catch {
      load();
    }
  }

  const money = (n: number) =>
    n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <div className="min-h-screen">
      <header className="border-b border-ink/10 bg-white">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="h-8 w-8 rounded-lg bg-accent flex items-center justify-center text-white font-semibold">
              ₹
            </div>
            <span className="font-semibold">Ledger</span>
          </div>
          <div className="flex items-center gap-4">
            {isAdmin && (
              <Link href="/admin" className="text-sm font-medium text-accent hover:underline">
                Admin panel
              </Link>
            )}
            {userImage && (
              <img src={userImage} alt="" className="h-8 w-8 rounded-full" referrerPolicy="no-referrer" />
            )}
            <button
              onClick={() => signOut({ callbackUrl: "/" })}
              className="text-sm text-ink/60 hover:text-ink"
            >
              Sign out
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8">
        <h1 className="text-2xl font-semibold mb-6">Welcome back, {userName.split(" ")[0]}</h1>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-8">
          <div className="card p-5">
            <p className="text-sm text-ink/50 mb-1">Total income</p>
            <p className="text-2xl font-semibold text-accent">₹{money(totalIncome)}</p>
          </div>
          <div className="card p-5">
            <p className="text-sm text-ink/50 mb-1">Total expense</p>
            <p className="text-2xl font-semibold text-rose">₹{money(totalExpense)}</p>
          </div>
          <div className="card p-5">
            <p className="text-sm text-ink/50 mb-1">Balance</p>
            <p className={`text-2xl font-semibold ${balance >= 0 ? "text-accent" : "text-rose"}`}>
              ₹{money(balance)}
            </p>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          <div className="lg:col-span-2 card p-5 h-fit">
            <h2 className="font-semibold mb-4">Add a transaction</h2>
            <form onSubmit={handleSubmit} className="space-y-3">
              <div className="flex rounded-lg overflow-hidden border border-ink/10">
                <button
                  type="button"
                  onClick={() => setType("EXPENSE")}
                  className={`flex-1 py-2 text-sm font-medium ${
                    type === "EXPENSE" ? "bg-roseSoft text-rose" : "bg-white text-ink/50"
                  }`}
                >
                  Expense
                </button>
                <button
                  type="button"
                  onClick={() => setType("INCOME")}
                  className={`flex-1 py-2 text-sm font-medium ${
                    type === "INCOME" ? "bg-accentSoft text-accent" : "bg-white text-ink/50"
                  }`}
                >
                  Income
                </button>
              </div>
              <input
                type="number"
                step="0.01"
                placeholder="Amount"
                value={amount}
                onChange={(e) => setAmount(e.target.value)}
                className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Category (e.g. Food, Rent, Salary)"
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
              />
              <input
                type="text"
                placeholder="Description (optional)"
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
              />
              <input
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
                className="w-full rounded-lg border border-ink/10 px-3 py-2 text-sm"
              />
              {error && <p className="text-sm text-rose">{error}</p>}
              <button
                type="submit"
                disabled={submitting}
                className="w-full rounded-lg bg-ink text-white py-2.5 text-sm font-medium disabled:opacity-50"
              >
                {submitting ? "Saving…" : "Add transaction"}
              </button>
            </form>

            {expenseByCategory.length > 0 && (
              <div className="mt-6">
                <h3 className="text-sm font-medium text-ink/60 mb-2">Expense breakdown</h3>
                <ResponsiveContainer width="100%" height={220}>
                  <PieChart>
                    <Pie
                      data={expenseByCategory}
                      dataKey="value"
                      nameKey="name"
                      innerRadius={45}
                      outerRadius={75}
                    >
                      {expenseByCategory.map((_, i) => (
                        <Cell key={i} fill={CATEGORY_COLORS[i % CATEGORY_COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip formatter={(v: number) => `₹${money(v)}`} />
                    <Legend />
                  </PieChart>
                </ResponsiveContainer>
              </div>
            )}
          </div>

          <div className="lg:col-span-3 card p-5">
            <h2 className="font-semibold mb-4">Recent transactions</h2>
            {loading ? (
              <p className="text-sm text-ink/50">Loading…</p>
            ) : transactions.length === 0 ? (
              <p className="text-sm text-ink/50">No transactions yet — add your first one.</p>
            ) : (
              <ul className="divide-y divide-ink/5">
                {transactions.map((t) => (
                  <li key={t.id} className="py-3 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="font-medium truncate">{t.category}</p>
                      {t.description && (
                        <p className="text-xs text-ink/50 truncate">{t.description}</p>
                      )}
                      <p className="text-xs text-ink/40">
                        {new Date(t.date).toLocaleDateString()}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 shrink-0">
                      <span
                        className={`font-medium ${
                          t.type === "INCOME" ? "text-accent" : "text-rose"
                        }`}
                      >
                        {t.type === "INCOME" ? "+" : "-"}₹{money(t.amount)}
                      </span>
                      <button
                        onClick={() => handleDelete(t.id)}
                        className="text-xs text-ink/30 hover:text-rose"
                        aria-label="Delete"
                      >
                        Delete
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
