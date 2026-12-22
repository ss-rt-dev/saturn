"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { signIn } from "next-auth/react";

export default function RegisterPage() {
  const [name, setName] = useState("");
  const [username, setUsername] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const router = useRouter();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError("");

    try {
      const res = await fetch("/api/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name, username, email, password }),
      });

      const data = await res.json();

      if (!res.ok) {
        setError(data.error || "Registration failed");
        setLoading(false);
        return;
      }

      const signInRes = await signIn("credentials", {
        email,
        password,
        redirect: false,
      });

      if (signInRes?.error) {
        router.push("/login");
      } else {
        // Go to onboarding instead of home
        router.push("/onboarding");
        router.refresh();
      }
    } catch {
      setError("Something went wrong");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex">
      <div className="hidden lg:flex flex-1 items-center justify-center bg-black">
        <svg viewBox="0 0 24 24" className="w-72 h-72 text-white" fill="currentColor">
          <circle cx="12" cy="12" r="5" />
          <ellipse cx="12" cy="12" rx="10" ry="3.5" fill="none" stroke="currentColor" strokeWidth="1.2" transform="rotate(-20 12 12)" />
        </svg>
      </div>

      <div className="flex-1 flex flex-col justify-center px-6 sm:px-16 lg:px-24 max-w-xl mx-auto w-full">
        <div className="lg:hidden mb-8">
          <svg viewBox="0 0 24 24" className="w-10 h-10 text-white" fill="currentColor">
            <circle cx="12" cy="12" r="5" />
            <ellipse cx="12" cy="12" rx="10" ry="3.5" fill="none" stroke="currentColor" strokeWidth="1.5" transform="rotate(-20 12 12)" />
          </svg>
        </div>

        <h1 className="text-3xl sm:text-5xl font-bold mb-8 tracking-tight">Join Saturn today</h1>

        <form onSubmit={handleSubmit} className="space-y-4 max-w-xs w-full">
          {error && (
            <div className="bg-red-500/10 border border-red-500 text-red-500 px-4 py-2 rounded-md text-sm">{error}</div>
          )}
          <input type="text" placeholder="Name" value={name} onChange={(e) => setName(e.target.value)} required className="w-full bg-transparent border border-border rounded-md px-3 py-3 outline-none focus:border-primary transition-colors" />
          <input type="text" placeholder="Username" value={username} onChange={(e) => setUsername(e.target.value)} required className="w-full bg-transparent border border-border rounded-md px-3 py-3 outline-none focus:border-primary transition-colors" />
          <input type="email" placeholder="Email" value={email} onChange={(e) => setEmail(e.target.value)} required className="w-full bg-transparent border border-border rounded-md px-3 py-3 outline-none focus:border-primary transition-colors" />
          <input type="password" placeholder="Password (min 6 characters)" value={password} onChange={(e) => setPassword(e.target.value)} required minLength={6} className="w-full bg-transparent border border-border rounded-md px-3 py-3 outline-none focus:border-primary transition-colors" />
          <button type="submit" disabled={loading} className="w-full bg-primary hover:bg-primary-hover text-white font-bold py-3 rounded-full transition-colors disabled:opacity-50">
            {loading ? "Creating account..." : "Create account"}
          </button>
        </form>

        <p className="mt-6 text-muted text-sm max-w-xs">
          By signing up, you agree to the Terms of Service and Privacy Policy.
        </p>

        <p className="mt-8 text-muted">
          Already have an account?{" "}
          <Link href="/login" className="text-primary hover:underline">Sign in</Link>
        </p>
      </div>
    </div>
  );
}
