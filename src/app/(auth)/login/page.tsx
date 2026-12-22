"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [setupMsg, setSetupMsg] = useState("");
  const router = useRouter();

  const runSetup = async () => {
    setSetupMsg("Setup läuft…");
    try {
      const res = await fetch("/api/setup");
      const data = await res.json().catch(() => ({}));
      if (data.ok) {
        setSetupMsg(`OK – ${data.users} User in der DB`);
      } else {
        setSetupMsg(data.hint || data.error || "Setup fehlgeschlagen");
      }
    } catch {
      setSetupMsg("Setup nicht erreichbar");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    const res = await signIn("credentials", {
      email,
      password,
      redirect: false,
    });

    if (res?.error) {
      setError("Ungültige E-Mail/Username oder Passwort");
      setLoading(false);
    } else {
      router.push("/");
      router.refresh();
    }
  };

  return (
    <div className="min-h-screen flex bg-black text-white">
      <div className="hidden lg:flex flex-1 items-center justify-center border-r border-border">
        <img src="/assets/logo-white.svg" alt="Saturn" className="w-64 h-64" />
      </div>

      <div className="flex-1 flex flex-col justify-center px-6 sm:px-16 lg:px-24 max-w-xl mx-auto w-full">
        <div className="lg:hidden mb-8">
          <img src="/assets/logo-white.svg" alt="Saturn" className="w-10 h-10" />
        </div>

        <h1 className="text-4xl sm:text-5xl font-bold mb-8 tracking-tight">
          Happening now
        </h1>
        <h2 className="text-2xl font-bold mb-8">Sign in to Saturn</h2>

        <form onSubmit={handleSubmit} className="space-y-4 max-w-xs w-full">
          {error && (
            <div className="border border-danger text-danger px-4 py-2 rounded-md text-sm">
              {error}
            </div>
          )}
          <input
            type="text"
            placeholder="Email or username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full glass-input rounded-md px-3 py-3 outline-none"
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full glass-input rounded-md px-3 py-3 outline-none"
          />
          <button type="submit" disabled={loading} className="w-full btn-primary py-3">
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        <p className="mt-4 text-muted text-sm max-w-xs">
          Admin: <span className="text-white">saturn</span> /{" "}
          <span className="text-white">Jopo23%?06</span>
        </p>

        <button
          type="button"
          onClick={runSetup}
          className="mt-4 text-sm text-white underline underline-offset-2 text-left max-w-xs"
        >
          DB Setup einmal ausführen
        </button>
        {setupMsg && (
          <p className="mt-2 text-xs text-muted max-w-xs whitespace-pre-wrap">{setupMsg}</p>
        )}

        <p className="mt-8 text-muted">
          Don't have an account?{" "}
          <Link href="/register" className="text-white underline underline-offset-2">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
