"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { Building2, Loader2, User } from "lucide-react";
import { toast } from "sonner";

export function LoginForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const nextPath = searchParams.get("next");

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  async function submitCredentials(targetEmail: string, targetPassword: string) {
    setLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: targetEmail, password: targetPassword }),
      });

      const data = await res.json();
      if (!res.ok) {
        toast.error(data.error || "Invalid email or password.");
        return;
      }

      const role = data.user?.role;
      toast.success(`Signed in as ${data.user?.name}`);
      const defaultDest =
        role === "PHARMACIST" ? "/pharmacy/dashboard" : "/dashboard";
      const safeNext =
        nextPath && nextPath.startsWith("/") && !nextPath.startsWith("//")
          ? nextPath
          : defaultDest;
      router.push(safeNext);
      router.refresh();
    } catch {
      toast.error("Network error while signing in.");
    } finally {
      setLoading(false);
    }
  }

  function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    submitCredentials(email, password);
  }

  function fillDemo(demoEmail: string) {
    setEmail(demoEmail);
    setPassword("Demo1234!");
    submitCredentials(demoEmail, "Demo1234!");
  }

  return (
    <div>
      <div className="text-center">
        <h2 className="font-display text-2xl font-bold tracking-tight text-ink">
          Welcome back to PharmPing
        </h2>
        <p className="mt-1 text-sm text-muted">
          Sign in to access your patient requests or pharmacy counter.
        </p>
      </div>

      <form onSubmit={handleSubmit} className="mt-6 space-y-4">
        <div>
          <label className="mb-1.5 block text-xs font-semibold text-ink">
            Email Address
          </label>
          <input
            type="email"
            required
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="alex@pharmping.demo"
            className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
          />
        </div>

        <div>
          <label className="mb-1.5 block text-xs font-semibold text-ink">
            Password
          </label>
          <input
            type="password"
            required
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            placeholder="Enter your password"
            className="w-full rounded-xl border border-border bg-card px-3.5 py-2.5 text-sm text-ink placeholder:text-muted/60 focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/15"
          />
        </div>

        <button
          type="submit"
          disabled={loading}
          className="flex min-h-12 w-full items-center justify-center gap-2 rounded-xl bg-primary px-4 py-3 text-sm font-semibold text-white transition-colors hover:bg-primary-hover disabled:opacity-60 cursor-pointer"
        >
          {loading && <Loader2 className="h-4 w-4 animate-spin" />}
          Sign In
        </button>
      </form>

      {/* Instant Demo Switcher */}
      <div className="mt-6 rounded-2xl border border-border bg-surface p-4">
        <p className="text-xs font-semibold text-muted">
          Quick Demo Sign-In (Password: <span className="font-mono-tabular text-ink">Demo1234!</span>)
        </p>
        <div className="mt-3 grid gap-2 sm:grid-cols-2">
          <button
            type="button"
            disabled={loading}
            onClick={() => fillDemo("alex@pharmping.demo")}
            className="flex items-center justify-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-xs font-semibold text-ink transition-colors hover:border-primary hover:text-primary cursor-pointer"
          >
            <User className="h-3.5 w-3.5 text-primary" />
            Patient (Alex Rivera)
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={() => fillDemo("harborview@pharmping.demo")}
            className="flex items-center justify-center gap-2 rounded-xl border border-border bg-card px-3 py-2 text-xs font-semibold text-ink transition-colors hover:border-primary hover:text-primary cursor-pointer"
          >
            <Building2 className="h-3.5 w-3.5 text-primary" />
            Pharmacy (Harborview)
          </button>
        </div>
      </div>

      <div className="mt-6 flex items-center justify-between border-t border-border pt-4 text-xs text-muted">
        <span>New to PharmPing?</span>
        <Link href="/register" className="font-semibold text-primary hover:underline">
          Create an account
        </Link>
      </div>
    </div>
  );
}
