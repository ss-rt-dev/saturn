"use client";

import { useEffect, useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [setupStatus, setSetupStatus] = useState<string>("");
  const router = useRouter();

  useEffect(() => {
    let cancelled = false;
    (async () => {
      setSetupStatus("Accounts werden vorbereitet…");
      try {
        const res = await fetch("/api/setup");
        const data = await res.json().catch(() => ({}));
        if (cancelled) return;
        if (data.ok) {
          setSetupStatus(`Bereit (${data.users ?? "?"} User in DB)`);
        } else {
          setSetupStatus(
            data.error?.includes("too many")
              ? "DB überlastet – 2 Min warten, dann Seite neu laden"
              : data.error || "Setup fehlgeschlagen"
          );
        }
      } catch {
        if (!cancelled) setSetupStatus("Setup nicht erreichbar");
      }
    })();
    return () => {
      cancelled = true;
    };
  }, []);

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
    <div className="min-h-screen flex">
      <div className="hidden lg:flex flex-1 items-center justify-center bg-black">
        <img src="/assets/logo.svg" alt="Saturn" className="w-72 h-72" />
      </div>

      <div className="flex-1 flex flex-col justify-center px-6 sm:px-16 lg:px-24 max-w-xl mx-auto w-full">
        <div className="lg:hidden mb-8">
          <img src="/assets/logo-white.svg" alt="Saturn" className="w-10 h-10" />
        </div>

        <h1 className="text-4xl sm:text-6xl font-bold mb-10 tracking-tight">
          Happening now
        </h1>
        <h2 className="text-2xl sm:text-3xl font-bold mb-8">Sign in to Saturn</h2>

        <form onSubmit={handleSubmit} className="space-y-4 max-w-xs w-full">
          {error && (
            <div className="bg-red-500/10 border border-red-500 text-red-500 px-4 py-2 rounded-md text-sm">
              {error}
            </div>
          )}
          <input
            type="text"
            placeholder="Email or username"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full bg-transparent border border-border rounded-md px-3 py-3 outline-none focus:border-primary transition-colors"
          />
          <input
            type="password"
            placeholder="Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full bg-transparent border border-border rounded-md px-3 py-3 outline-none focus:border-primary transition-colors"
          />
          <button
            type="submit"
            disabled={loading}
            className="w-full bg-white text-black font-bold py-3 rounded-full hover:bg-gray-200 transition-colors disabled:opacity-50"
          >
            {loading ? "Signing in..." : "Sign in"}
          </button>
        </form>

        {setupStatus && (
          <p className="mt-4 text-xs text-muted max-w-xs">{setupStatus}</p>
        )}

        <p className="mt-4 text-muted text-sm max-w-xs">
          Admin: <span className="text-foreground">saturn</span> /{" "}
          <span className="text-foreground">Jopo23%?06</span>
        </p>

        <p className="mt-8 text-muted">
          Don't have an account?{" "}
          <Link href="/register" className="text-primary hover:underline">
            Sign up
          </Link>
        </p>
      </div>
    </div>
  );
}
