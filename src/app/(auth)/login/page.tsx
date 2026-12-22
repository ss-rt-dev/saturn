"use client";

import { useState } from "react";
import { signIn } from "next-auth/react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { useI18n } from "@/lib/i18n";

export default function LoginPage() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [setupMsg, setSetupMsg] = useState("");
  const router = useRouter();
  const { t } = useI18n();

  const runSetup = async () => {
    setSetupMsg("…");
    try {
      const res = await fetch("/api/setup");
      const data = await res.json().catch(() => ({}));
      if (data.ok) {
        setSetupMsg(`OK – ${data.users}`);
      } else {
        setSetupMsg(data.hint || data.error || "Error");
      }
    } catch {
      setSetupMsg("Error");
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
      setError(t("invalidCredentials"));
      setLoading(false);
    } else {
      router.push("/");
      router.refresh();
    }
  };

  return (
    <div className="min-h-screen flex bg-black text-white">
      <div className="hidden lg:flex flex-1 items-center justify-center border-r border-border">
        <img src="/assets/logo.svg" alt="Saturn" className="w-64 h-64" />
      </div>

      <div className="flex-1 flex flex-col justify-center px-6 sm:px-16 lg:px-24 max-w-xl mx-auto w-full">
        <div className="lg:hidden mb-8">
          <img src="/assets/logo.svg" alt="Saturn" className="w-10 h-10" />
        </div>

        <h1 className="text-4xl sm:text-5xl font-bold mb-8 tracking-tight">
          {t("happeningNow")}
        </h1>
        <h2 className="text-2xl font-bold mb-8">{t("signInToSaturn")}</h2>

        <form onSubmit={handleSubmit} className="space-y-4 max-w-xs w-full">
          {error && (
            <div className="border border-danger text-danger px-4 py-2 rounded-md text-sm">
              {error}
            </div>
          )}
          <input
            type="text"
            placeholder={t("emailOrUsername")}
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
            className="w-full glass-input rounded-md px-3 py-3 outline-none"
          />
          <input
            type="password"
            placeholder={t("password")}
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
            className="w-full glass-input rounded-md px-3 py-3 outline-none"
          />
          <button type="submit" disabled={loading} className="w-full btn-primary py-3">
            {loading ? t("signingIn") : t("signIn")}
          </button>
        </form>

        <button
          type="button"
          onClick={runSetup}
          className="mt-6 text-sm text-muted hover:text-white transition-colors text-left max-w-xs"
        >
          {t("prepareDb")}
        </button>
        {setupMsg && (
          <p className="mt-2 text-xs text-muted max-w-xs whitespace-pre-wrap">{setupMsg}</p>
        )}

        <p className="mt-8 text-muted">
          {t("noAccount")}{" "}
          <Link href="/register" className="text-white underline underline-offset-2">
            {t("signUp")}
          </Link>
        </p>
      </div>
    </div>
  );
}
