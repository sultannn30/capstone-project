"use client";

import Image from "next/image";
import { useRouter } from "next/navigation";
import { useState, type FormEvent, type KeyboardEvent } from "react";
import { startSession } from "@/features/auth/lib/session";
import { DEMO_ACCOUNT } from "@/features/auth/lib/constants";

export function LoginForm() {
  const router = useRouter();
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

  function handleFillDemo() {
    setIdentifier(DEMO_ACCOUNT.email);
    setPassword(DEMO_ACCOUNT.password);
    setFeedback(null);
  }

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
        message: "Email/username dan password wajib diisi.",
      });
      return;
    }

    setIsLoading(true);
    await new Promise((resolve) => setTimeout(resolve, 350));
    setIsLoading(false);

    const isValidAccount =
      (normalizedId === DEMO_ACCOUNT.email.toLowerCase() ||
        normalizedId === DEMO_ACCOUNT.username.toLowerCase()) &&
      password === DEMO_ACCOUNT.password;

    if (!isValidAccount) {
      setFeedback({
        type: "error",
        message: "Email/username atau password salah.",
      });
      return;
    }

    setFeedback({
      type: "success",
      message: `Berhasil masuk sebagai ${DEMO_ACCOUNT.email}.`,
    });
    startSession(rememberMe);
    window.setTimeout(() => router.replace("/dashboard"), 450);
  }

  return (
    <section className="flex flex-col items-center justify-center px-6 py-12 sm:px-12">
      <div className="w-full max-w-[360px]">
        <div className="mb-6 flex flex-col items-center text-center">
          <div className="relative mb-4 h-20 w-28 overflow-hidden rounded-2xl bg-[#F4F0E8]">
            <Image
              src="/chiessewby-logo.jpg"
              alt="chiessewby by cutie manurung"
              fill
              priority
              className="object-contain p-1"
            />
          </div>
          <h1 className="text-2xl font-bold tracking-tight text-zinc-900">
            Masuk
          </h1>
          <p className="mt-1.5 text-xs text-zinc-500">
            Silakan masukkan detail login Anda di bawah ini.
          </p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4" noValidate>
          <div>
            <label
              htmlFor="identifier"
              className="mb-1.5 block text-xs font-medium text-zinc-700"
            >
              Username atau Email
            </label>
            <input
              id="identifier"
              name="identifier"
              type="text"
              autoComplete="username"
              placeholder="cutie@chiessewby.com"
              value={identifier}
              onChange={(e) => setIdentifier(e.target.value)}
              className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-900 placeholder:text-zinc-400 transition focus:border-[#263A50] focus:outline-none focus:ring-2 focus:ring-[#263A50]/15"
            />
          </div>

          <div>
            <div className="mb-1.5 flex items-center justify-between">
              <label
                htmlFor="password"
                className="block text-xs font-medium text-zinc-700"
              >
                Password
              </label>
              <div className="flex items-center gap-2">
                {capsLockOn && (
                  <span className="text-[10px] font-medium text-amber-600">
                    Caps Lock aktif
                  </span>
                )}
                <button
                  type="button"
                  onClick={() => setShowPassword((prev) => !prev)}
                  className="text-xs font-medium text-zinc-500 hover:text-zinc-800"
                >
                  {showPassword ? "Sembunyikan" : "Lihat"}
                </button>
              </div>
            </div>
            <input
              id="password"
              name="password"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onKeyUp={handlePasswordKey}
              className="h-10 w-full rounded-lg border border-zinc-200 bg-white px-3 text-sm text-zinc-900 placeholder:text-zinc-400 transition focus:border-[#263A50] focus:outline-none focus:ring-2 focus:ring-[#263A50]/15"
            />
          </div>

          <div className="flex items-center justify-between text-xs">
            <label className="inline-flex cursor-pointer items-center gap-2 text-zinc-600 select-none">
              <input
                type="checkbox"
                checked={rememberMe}
                onChange={(e) => setRememberMe(e.target.checked)}
                className="h-3.5 w-3.5 rounded border-zinc-300 accent-[#263A50]"
              />
              Ingat saya
            </label>

            <button
              type="button"
              onClick={handleFillDemo}
              className="font-medium text-[#526B78] hover:text-[#263A50] hover:underline"
            >
              Isi akun demo
            </button>
          </div>

          {feedback && (
            <div
              role="status"
              className={`rounded-lg border px-3 py-2 text-xs ${
                feedback.type === "error"
                  ? "border-red-200 bg-red-50 text-red-700"
                  : "border-emerald-200 bg-emerald-50 text-emerald-800"
              }`}
            >
              {feedback.message}
            </div>
          )}

          <button
            type="submit"
            disabled={isLoading}
            className="group mt-1 flex h-10 w-full items-center justify-center gap-2 rounded-lg bg-[#263A50] px-4 text-sm font-medium text-white transition hover:bg-[#1E2E40] focus:outline-none focus:ring-2 focus:ring-[#263A50]/30 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isLoading ? (
              "Memproses..."
            ) : (
              <>
                Masuk
                <svg
                  className="h-4 w-4 transition-transform duration-150 group-hover:translate-x-0.5"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="2"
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
