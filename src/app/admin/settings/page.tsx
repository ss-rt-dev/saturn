"use client";

export default function AdminSettingsPage() {
  return (
    <div className="space-y-6 max-w-lg">
      <div>
        <h1 className="text-2xl font-bold">Einstellungen</h1>
        <p className="text-muted text-sm mt-1">Admin-Bereich</p>
      </div>
      <div className="sa-card p-5 space-y-3 text-sm text-muted">
        <p>
          Hier laufen globale Admin-Optionen. Nutzerrechte vergibst du unter{" "}
          <span className="text-foreground">Nutzer</span>, Account-Links unter{" "}
          <span className="text-foreground">Zugehörigkeit</span>.
        </p>
        <p>
          App-URL:{" "}
          <a
            href="https://saturn-social.vercel.app"
            className="text-primary hover:underline"
          >
            saturn-social.vercel.app
          </a>
        </p>
      </div>
    </div>
  );
}
