import { getServerSession } from "next-auth";
import { redirect } from "next/navigation";
import { authOptions } from "@/lib/auth";
import SignInButton from "./SignInButton";

export default async function Home() {
  const session = await getServerSession(authOptions);
  if (session) {
    redirect("/dashboard");
  }

  return (
    <main className="min-h-screen flex items-center justify-center px-6">
      <div className="max-w-md w-full text-center">
        <div className="mx-auto mb-6 h-12 w-12 rounded-xl bg-accent flex items-center justify-center text-white text-xl font-semibold">
          ₹
        </div>
        <h1 className="text-3xl font-semibold tracking-tight mb-3">Ledger</h1>
        <p className="text-ink/60 mb-10">
          Track every rupee in and out. Sign in with Google to get started — no
          separate password to remember.
        </p>
        <SignInButton />
        <p className="text-xs text-ink/40 mt-8">
          Your transactions are private to your account.
        </p>
      </div>
    </main>
  );
}
