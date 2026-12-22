"use client";

import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
} from "react";

export type Locale = "de" | "en";

const dict = {
  de: {
    home: "Startseite",
    explore: "Entdecken",
    notifications: "Mitteilungen",
    messages: "Nachrichten",
    bookmarks: "Lesezeichen",
    communities: "Communities",
    profile: "Profil",
    settings: "Einstellungen",
    post: "Posten",
    search: "Suchen",
    signIn: "Anmelden",
    signUp: "Registrieren",
    signOut: "Abmelden",
    emailOrUsername: "E-Mail oder Benutzername",
    password: "Passwort",
    noAccount: "Noch kein Konto?",
    hasAccount: "Bereits ein Konto?",
    happeningNow: "Gerade passiert",
    signInToSaturn: "Bei Saturn anmelden",
    prepareDb: "Datenbank vorbereiten",
    invalidCredentials: "Ungültige E-Mail/Benutzername oder Passwort",
    signingIn: "Anmeldung…",
    trendsForYou: "Trends für dich",
    whoToFollow: "Wem folgen",
    showMore: "Mehr anzeigen",
    follow: "Folgen",
    following: "Folge ich",
    followers: "Follower",
    likes: "Likes",
    reposts: "Reposts",
    posts: "Posts",
    editProfile: "Profil bearbeiten",
    save: "Speichern",
    saving: "Speichern…",
    name: "Name",
    bio: "Bio",
    language: "Sprache",
    account: "Konto",
    accountSettings: "Kontoeinstellungen",
    yourAccount: "Dein Konto",
    accountInfo: "Informationen zu deinem Konto, Passwort und mehr.",
    username: "Benutzername",
    email: "E-Mail",
    changeLanguage: "Anzeigesprache",
    changeLanguageDesc: "Wähle deine bevorzugte Sprache für Saturn.",
    german: "Deutsch",
    english: "English",
    privacy: "Privatsphäre und Sicherheit",
    display: "Anzeige und Barrierefreiheit",
    about: "Über Saturn",
    settingsHome: "Einstellungen",
    settingsDesc: "Verwalte dein Konto, die Sprache und mehr.",
    back: "Zurück",
    noPosts: "Noch keine Posts",
    joined: "Beigetreten",
    partOf: "Teil von",
    noSuggestions: "Noch keine Vorschläge",
    premium: "Premium",
    verifiedColor: "Farbe des Verifiziert-Icons",
    affiliation: "Zugehörigkeit",
    affiliationHint: "Wird als „Teil von @username“ angezeigt",
    cancel: "Abbrechen",
    deleteAccount: "Konto löschen",
    passwordChange: "Passwort ändern",
    comingSoon: "Demnächst",
    done: "Fertig",
    searchSaturn: "Saturn durchsuchen",
  },
  en: {
    home: "Home",
    explore: "Explore",
    notifications: "Notifications",
    messages: "Messages",
    bookmarks: "Bookmarks",
    communities: "Communities",
    profile: "Profile",
    settings: "Settings",
    post: "Post",
    search: "Search",
    signIn: "Sign in",
    signUp: "Sign up",
    signOut: "Sign out",
    emailOrUsername: "Email or username",
    password: "Password",
    noAccount: "Don't have an account?",
    hasAccount: "Already have an account?",
    happeningNow: "Happening now",
    signInToSaturn: "Sign in to Saturn",
    prepareDb: "Prepare database",
    invalidCredentials: "Invalid email/username or password",
    signingIn: "Signing in…",
    trendsForYou: "Trends for you",
    whoToFollow: "Who to follow",
    showMore: "Show more",
    follow: "Follow",
    following: "Following",
    followers: "Followers",
    likes: "Likes",
    reposts: "Reposts",
    posts: "Posts",
    editProfile: "Edit profile",
    save: "Save",
    saving: "Saving…",
    name: "Name",
    bio: "Bio",
    language: "Language",
    account: "Account",
    accountSettings: "Account settings",
    yourAccount: "Your account",
    accountInfo: "See information about your account, password and more.",
    username: "Username",
    email: "Email",
    changeLanguage: "Display language",
    changeLanguageDesc: "Select your preferred language for Saturn.",
    german: "Deutsch",
    english: "English",
    privacy: "Privacy and safety",
    display: "Accessibility, display, and languages",
    about: "About Saturn",
    settingsHome: "Settings",
    settingsDesc: "Manage your account, language, and more.",
    back: "Back",
    noPosts: "No posts yet",
    joined: "Joined",
    partOf: "Part of",
    noSuggestions: "No suggestions yet",
    premium: "Premium",
    verifiedColor: "Verified badge color",
    affiliation: "Affiliation",
    affiliationHint: "Shown as “Part of @username”",
    cancel: "Cancel",
    deleteAccount: "Delete account",
    passwordChange: "Change password",
    comingSoon: "Coming soon",
    done: "Done",
    searchSaturn: "Search Saturn",
  },
} as const;

export type TranslationKey = keyof typeof dict.de;

type I18nContextValue = {
  locale: Locale;
  setLocale: (l: Locale) => void;
  t: (key: TranslationKey) => string;
};

const I18nContext = createContext<I18nContextValue | null>(null);

const STORAGE_KEY = "saturn_locale";

export function I18nProvider({ children }: { children: React.ReactNode }) {
  const [locale, setLocaleState] = useState<Locale>("de");

  useEffect(() => {
    try {
      const saved = localStorage.getItem(STORAGE_KEY) as Locale | null;
      if (saved === "de" || saved === "en") setLocaleState(saved);
    } catch {
      // ignore
    }
  }, []);

  const setLocale = useCallback((l: Locale) => {
    setLocaleState(l);
    try {
      localStorage.setItem(STORAGE_KEY, l);
    } catch {
      // ignore
    }
    if (typeof document !== "undefined") {
      document.documentElement.lang = l;
    }
  }, []);

  const t = useCallback(
    (key: TranslationKey) => dict[locale][key] ?? dict.en[key] ?? key,
    [locale]
  );

  const value = useMemo(() => ({ locale, setLocale, t }), [locale, setLocale, t]);

  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n() {
  const ctx = useContext(I18nContext);
  if (!ctx) {
    return {
      locale: "de" as Locale,
      setLocale: () => {},
      t: (key: TranslationKey) => dict.de[key] ?? key,
    };
  }
  return ctx;
}
