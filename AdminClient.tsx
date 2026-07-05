"use client";

import { useEffect, useState } from "react";
import Link from "next/link";

type Stats = {
  userCount: number;
  transactionCount: number;
  totalIncome: number;
  totalExpense: number;
  recentTransactions: {
    id: string;
    type: "INCOME" | "EXPENSE";
    amount: number;
    category: string;
    date: string;
    user: { name: string | null; email: string | null; image: string | null };
  }[];
};

type UserRow = {
  id: string;
  name: string | null;
  email: string | null;
  image: string | null;
  role: string;
  createdAt: string;
  _count: { transactions: number };
};

export default function AdminClient() {
  const [stats, setStats] = useState<Stats | null>(null);
  const [users, setUsers] = useState<UserRow[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    Promise.all([
      fetch("/api/admin/stats").then((r) => r.json()),
      fetch("/api/admin/users").then((r) => r.json()),
    ]).then(([s, u]) => {
      setStats(s);
      setUsers(u);
      setLoading(false);
    });
  }, []);

  const money = (n: number) =>
    n.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 });

  return (
    <div className="min-h-screen">
      <header className="border-b border-ink/10 bg-white">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <span className="font-semibold">Admin panel</span>
          <Link href="/dashboard" className="text-sm text-accent hover:underline">
            Back to dashboard
          </Link>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-6 py-8">
        {loading || !stats ? (
          <p className="text-sm text-ink/50">Loading…</p>
        ) : (
          <>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 mb-8">
              <div className="card p-5">
                <p className="text-sm text-ink/50 mb-1">Users</p>
                <p className="text-2xl font-semibold">{stats.userCount}</p>
              </div>
              <div className="card p-5">
                <p className="text-sm text-ink/50 mb-1">Transactions</p>
                <p className="text-2xl font-semibold">{stats.transactionCount}</p>
              </div>
              <div className="card p-5">
                <p className="text-sm text-ink/50 mb-1">Total income</p>
                <p className="text-2xl font-semibold text-accent">₹{money(stats.totalIncome)}</p>
              </div>
              <div className="card p-5">
                <p className="text-sm text-ink/50 mb-1">Total expense</p>
                <p className="text-2xl font-semibold text-rose">₹{money(stats.totalExpense)}</p>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="card p-5">
                <h2 className="font-semibold mb-4">All users</h2>
                <ul className="divide-y divide-ink/5 max-h-[420px] overflow-auto">
                  {users.map((u) => (
                    <li key={u.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="flex items-center gap-3 min-w-0">
                        {u.image && (
                          <img src={u.image} className="h-8 w-8 rounded-full" referrerPolicy="no-referrer" />
                        )}
                        <div className="min-w-0">
                          <p className="font-medium truncate">{u.name || "Unnamed"}</p>
                          <p className="text-xs text-ink/50 truncate">{u.email}</p>
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <p className="text-xs text-ink/40">{u._count.transactions} txns</p>
                        {u.role === "ADMIN" && (
                          <span className="text-xs text-accent font-medium">Admin</span>
                        )}
                      </div>
                    </li>
                  ))}
                </ul>
              </div>

              <div className="card p-5">
                <h2 className="font-semibold mb-4">Recent activity (all users)</h2>
                <ul className="divide-y divide-ink/5 max-h-[420px] overflow-auto">
                  {stats.recentTransactions.map((t) => (
                    <li key={t.id} className="py-3 flex items-center justify-between gap-3">
                      <div className="min-w-0">
                        <p className="font-medium truncate">{t.category}</p>
                        <p className="text-xs text-ink/50 truncate">
                          {t.user.name || t.user.email} ·{" "}
                          {new Date(t.date).toLocaleDateString()}
                        </p>
                      </div>
                      <span
                        className={`font-medium shrink-0 ${
                          t.type === "INCOME" ? "text-accent" : "text-rose"
                        }`}
                      >
                        {t.type === "INCOME" ? "+" : "-"}₹{money(t.amount)}
                      </span>
                    </li>
                  ))}
                </ul>
              </div>
            </div>
          </>
        )}
      </main>
    </div>
  );
}
