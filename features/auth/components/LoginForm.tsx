"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, type FormEvent, type KeyboardEvent } from "react";
import { startSession } from "@/features/auth/lib/session";
import { setLocale, tr, useLocale } from "@/shared/lib/i18n";
import { toggleTheme, useTheme } from "@/shared/lib/theme";

function SunIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <circle cx="12" cy="12" r="4" />
      <path strokeLinecap="round" d="M12 2.5v2.2M12 19.3v2.2M4.9 4.9l1.55 1.55M17.55 17.55l1.55 1.55M2.5 12h2.2M19.3 12h2.2M4.9 19.1l1.55-1.55M17.55 6.45l1.55-1.55" />
    </svg>
  );
}

function MoonIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M21 12.8A9 9 0 1111.2 3a7 7 0 109.8 9.8z" />
    </svg>
  );
}

function EyeIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6z" />
      <circle cx="12" cy="12" r="2.7" />
    </svg>
  );
}

function EyeOffIcon({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" aria-hidden="true">
      <path strokeLinecap="round" strokeLinejoin="round" d="M3 3l18 18M10.7 6.3A11.5 11.5 0 0112 6c6.5 0 10 6 10 6a16.2 16.2 0 01-3.8 4.4M9.5 9.6A2.7 2.7 0 0012 14.7c.7 0 1.3-.3 1.8-.7M6.2 6.3C2.8 8.2 2 12 2 12s3.5 6 10 6c1.6 0 3-.3 4.2-.8" />
    </svg>
  );
}

export function LoginForm() {
  const router = useRouter();
  const locale = useLocale();
  const theme = useTheme();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [capsLockOn, setCapsLockOn] = useState(false);
  const [rememberMe, setRememberMe] = useState(true);
  const [isLoading, setIsLoading] = useState(false);
  const [feedback, setFeedback] = useState<{
    type: "error" | "success";
    message: string;
  } | null>(null);

  function handlePasswordKey(e: KeyboardEvent<HTMLInputElement>) {
    setCapsLockOn(e.getModifierState("CapsLock"));
  }

  async function handleSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setFeedback(null);

    const normalizedId = identifier.trim().toLowerCase();
    if (!normalizedId || !password) {
      setFeedback({
        type: "error",
        message: tr(locale, "Email/username dan password wajib diisi.", "Email/username and password are required."),
      });
      return;
    }

    setIsLoading(true);
    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier: normalizedId, password }),
      });
      const data = (await res.json().catch(() => null)) as
        | { ok: true; identity: string }
        | { ok: false; message?: string }
        | null;

      if (!res.ok || !data || !data.ok) {
        setFeedback({
          type: "error",
          message:
            (data && !data.ok && data.message) ||
            tr(locale, "Email/username atau password salah.", "Incorrect email/username or password."),
        });
        return;
      }

      setFeedback({
        type: "success",
        message: tr(locale, `Berhasil masuk sebagai ${data.identity}.`, `Signed in as ${data.identity}.`),
      });
      startSession(rememberMe, data.identity);
      window.setTimeout(() => router.replace("/dashboard"), 450);
    } catch {
      setFeedback({
        type: "error",
        message: tr(locale, "Tidak dapat terhubung ke server login.", "Unable to connect to login server."),
      });
    } finally {
      setIsLoading(false);
    }
  }

  return (
    <section className="flex flex-col justify-center bg-white px-6 py-10 transition-colors dark:bg-[#111922] sm:px-12">
      <div className="mx-auto w-full max-w-[360px]">
        <div className="mb-8 flex items-center justify-between gap-3">
          <p className="text-[11px] font-medium tracking-wide text-zinc-400 dark:text-zinc-500">
            chiessewby
          </p>
          <div className="flex items-center gap-2">
            <div className="inline-flex items-center rounded-lg border border-zinc-200 bg-zinc-50 p-0.5 dark:border-zinc-700 dark:bg-[#18212b]" aria-label={tr(locale, "Pilih bahasa", "Language")}>
              <button
                type="button"
                onClick={() => setLocale("id")}
                aria-pressed={locale === "id"}
                className={`rounded-md px-2 py-1 text-[10px] font-semibold transition ${locale === "id" ? "bg-white text-zinc-900 shadow-sm dark:bg-[#263A50] dark:text-white" : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"}`}
              >
                ID
              </button>
              <button
                type="button"
                onClick={() => setLocale("en")}
                aria-pressed={locale === "en"}
                className={`rounded-md px-2 py-1 text-[10px] font-semibold transition ${locale === "en" ? "bg-white text-zinc-900 shadow-sm dark:bg-[#263A50] dark:text-white" : "text-zinc-500 hover:text-zinc-800 dark:text-zinc-400 dark:hover:text-zinc-200"}`}
              >
                EN
              </button>
            </div>
            <button
              type="button"
              onClick={toggleTheme}
              aria-label={theme === "dark" ? tr(locale, "Ganti ke mode terang", "Switch to light mode") : tr(locale, "Ganti ke mode gelap", "Switch to dark mode")}
              title={theme === "dark" ? tr(locale, "Mode terang", "Light mode") : tr(locale, "Mode gelap", "Dark mode")}
              className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-zinc-200 bg-zinc-50 text-zinc-600 transition hover:bg-white hover:text-zinc-900 dark:border-zinc-700 dark:bg-[#18212b] dark:text-zinc-300 dark:hover:bg-[#1f2b37] dark:hover:text-white"
            >
              {theme === "dark" ? <SunIcon className="h-4 w-4" /> : <MoonIcon className="h-4 w-4" />}
            </button>
          </div>
        </div>

        <div className="mb-6 flex flex-col items-center text-center">
          <div className="relative mb-4 h-20 w-28 overflow-hidden rounded-2xl bg-[#F4F0E8] ring-1 ring-zinc-200/70 dark:bg-[#1d2833] dark:ring-zinc-700">
            <Image
              src="/chiessewby-logo.jpg"
              alt="chiessewby by cutie manurung"
              fill
              priority
              className="object-contain p-1"
            />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900 dark:text-zinc-100">
            {tr(locale, "Masuk", "Sign in")}
          </h1>
          <p className="mt-1.5 text-xs text-zinc-500 dark:text-zinc-400">
            {tr(locale, "Silakan masukkan detail login Anda di bawah ini.", "Enter your login details below.")}
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label
              htmlFor="identifier"
              className="mb-1.5 block text-xs font-medium text-zinc-700 dark:text-zinc-300"
            >
              {tr(locale, "Username atau Email", "Username or Email")}
            </label>
            <input
              id="identifier"
              name="identifier"
              type="text"
              autoComplete="username"
              placeholder={tr(locale, "nama@contoh.com", "name@example.com")}
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-900 placeholder:text-zinc-400 transition focus:border-[#263A50] focus:outline-none focus:ring-2 focus:ring-[#263A50]/15 dark:border-zinc-700 dark:bg-[#18212b] dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-[#8aa7bf] dark:focus:ring-[#8aa7bf]/20"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between gap-3">
              <label
                htmlFor="password"
                className="block text-xs font-medium text-zinc-700 dark:text-zinc-300"
              >
                {tr(locale, "Password", "Password")}
              </label>
              {capsLockOn && (
                <span className="text-[10px] font-medium text-amber-600 dark:text-amber-400">
                  {tr(locale, "Caps Lock aktif", "Caps Lock is on")}
                </span>
              )}
            </div>
            <div className="relative">
              <input
                id="password"
                name="password"
                type={showPassword ? "text" : "password"}
                autoComplete="current-password"
                placeholder={tr(locale, "Masukkan password", "Enter password")}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                onKeyUp={handlePasswordKey}
                className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 pr-10 text-sm text-zinc-900 placeholder:text-zinc-400 transition focus:border-[#263A50] focus:outline-none focus:ring-2 focus:ring-[#263A50]/15 dark:border-zinc-700 dark:bg-[#18212b] dark:text-zinc-100 dark:placeholder:text-zinc-500 dark:focus:border-[#8aa7bf] dark:focus:ring-[#8aa7bf]/20"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                aria-label={showPassword ? tr(locale, "Sembunyikan password", "Hide password") : tr(locale, "Tampilkan password", "Show password")}
                aria-pressed={showPassword}
                className="absolute inset-y-0 right-0 inline-flex w-10 items-center justify-center rounded-r-lg text-zinc-400 transition hover:text-zinc-700 focus:outline-none focus-visible:ring-2 focus-visible:ring-[#263A50]/30 dark:text-zinc-500 dark:hover:text-zinc-200"
              >
                {showPassword ? <EyeOffIcon className="h-4 w-4" /> : <EyeIcon className="h-4 w-4" />}
              </button>
            </div>
          </div>

          <div className="flex items-center justify-between gap-3 text-xs">
            <label className="inline-flex cursor-pointer items-center gap-2 text-zinc-600 select-none dark:text-zinc-400">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-zinc-300 accent-[#263A50] dark:border-zinc-600 dark:bg-[#18212b]"
              />
              {tr(locale, "Ingat saya", "Remember me")}
            </label>
          </div>

          {feedback && (
            <div
              role="status"
              aria-live="polite"
              className={`rounded-lg border px-3 py-2 text-xs ${
                feedback.type === "error"
                  ? "border-red-200 bg-red-50 text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300"
                  : "border-emerald-200 bg-emerald-50 text-emerald-800 dark:border-emerald-900/60 dark:bg-emerald-950/40 dark:text-emerald-300"
              }`}
            >
              {feedback.message}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="group mt-1 flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#263A50] px-4 text-sm font-medium text-white transition hover:bg-[#1E2E40] focus:outline-none focus:ring-2 focus:ring-[#263A50]/30 disabled:cursor-not-allowed disabled:opacity-60 dark:bg-[#3f6385] dark:hover:bg-[#4a7398] dark:focus:ring-[#8aa7bf]/30"
          >
            {isLoading ? (
              tr(locale, "Memproses...", "Signing in...")
            ) : (
              <>
                {tr(locale, "Masuk", "Sign in")}
                <svg
                  className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
                  aria-hidden="true"
                >
                  <path
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    d="M13.5 4.5L21 12m0 0l-7.5 7.5M21 12H3"
                  />
                </svg>
              </>
            )}
          </button>
        </form>
      </div>
    </section>
  );
}
