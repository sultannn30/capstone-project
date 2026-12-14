"use client";

import { useEffect, useRef, useState } from "react";
import { usePathname } from "next/navigation";
import {
  ChatIcon,
  CloseIcon,
  ExpandIcon,
  MinimizeIcon,
  RefreshIcon,
  SendIcon,
} from "@/shared/components/icons";
import {
  closeAssistant,
  toggleAssistant,
  useAssistantOpen,
} from "@/features/ai/lib/ai-assistant";
import {
  OPENROUTER_MODELS,
  pageLabel,
  quickQuestionsFor,
} from "@/features/ai/lib/ai-chat";
import { useOrders } from "@/features/orders/components/orders-provider";
import { useAiChat } from "@/features/ai/hooks/use-ai-chat";
import { MessageBubble, TypingBubble } from "@/features/ai/components/ai-messages";

export function AiAssistant() {
  const pathname = usePathname();
  const { orders } = useOrders();
  const open = useAssistantOpen();
  const [model, setModel] = useState(OPENROUTER_MODELS[0]);
  const [expanded, setExpanded] = useState(false);
  const { input, setInput, typing, messages, send, reset } = useAiChat();
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ block: "nearest" });
  }, [messages, typing]);

  const questions = quickQuestionsFor(pathname);
  const statusText = `${pageLabel(pathname)} • data seluruh dashboard • ${orders.length} pesanan`;
  const started = messages.length > 0;

  return (
    <>
      {!open && (
        <button
          type="button"
          onClick={toggleAssistant}
          aria-label="Buka Asisten Analitik AI"
          className="fixed bottom-4 right-4 z-[70] flex h-14 w-14 items-center justify-center rounded-full bg-forest-olive text-white shadow-lg transition hover:bg-forest-olive/90 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest-olive/40"
        >
          <ChatIcon className="h-6 w-6" />
        </button>
      )}

      {open && (
        <div
          role="dialog"
          aria-label="Asisten Analitik AI"
          className={`fixed bottom-4 right-4 z-[80] flex flex-col overflow-hidden rounded-2xl border border-zinc-200 bg-white shadow-2xl transition-all duration-300 ease-out ${
            expanded
              ? "h-[min(82vh,calc(100vh-2rem))] w-[min(740px,calc(100vw-2rem))]"
              : "h-[min(540px,calc(100vh-2rem))] w-[min(400px,calc(100vw-2rem))]"
          }`}
        >
          <div className="flex items-start justify-between gap-2 bg-forest px-4 py-3 text-white">
            <div className="min-w-0">
              <p className="text-sm font-bold tracking-tight">
                Asisten Analitik AI
              </p>
              <p className="mt-0.5 truncate text-[10px] text-white/60">
                {statusText}
              </p>
            </div>
            <div className="flex shrink-0 items-center gap-1">
              <button
                type="button"
                onClick={() => setExpanded((value) => !value)}
                aria-label={expanded ? "Kecilkan jendela" : "Perbesar jendela"}
                title={expanded ? "Kecilkan" : "Perbesar"}
                className="hidden h-8 w-8 items-center justify-center rounded-lg text-white/60 transition hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-cream/60 md:flex"
              >
                {expanded ? (
                  <MinimizeIcon className="h-4 w-4" />
                ) : (
                  <ExpandIcon className="h-4 w-4" />
                )}
              </button>
              <button
                type="button"
                onClick={reset}
                aria-label="Reset percakapan"
                title="Reset percakapan"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-white/60 transition hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-cream/60"
              >
                <RefreshIcon className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={closeAssistant}
                aria-label="Tutup"
                title="Tutup"
                className="flex h-8 w-8 items-center justify-center rounded-lg text-white/60 transition hover:bg-white/10 hover:text-white focus:outline-none focus-visible:ring-2 focus-visible:ring-cream/60"
              >
                <CloseIcon className="h-4 w-4" />
              </button>
            </div>
          </div>

          <div className="flex items-center gap-2 border-b border-zinc-100 bg-white px-4 py-2">
            <span className="text-[10px] font-semibold uppercase tracking-[0.12em] text-zinc-400">
              Model OpenRouter
            </span>
            <select
              value={model}
              onChange={(event) => setModel(event.target.value)}
              className="h-8 flex-1 rounded-lg border border-zinc-200 bg-white px-2 text-[11px] font-medium text-zinc-700 focus:border-forest/40 focus:outline-none focus:ring-2 focus:ring-forest/10"
            >
              {OPENROUTER_MODELS.map((option) => (
                <option key={option} value={option}>
                  {option}
                </option>
              ))}
            </select>
          </div>

          <div className="flex-1 overflow-y-auto px-4 py-3">
            {!started && (
              <>
                <div className="rounded-xl border border-forest-olive/20 bg-forest-olive/10 p-3">
                  <p className="text-[11px] font-semibold text-forest">
                    Pengantar
                  </p>
                  <p className="mt-1 text-[11px] leading-relaxed text-zinc-600">
                    Saya dapat menjawab pertanyaan tentang data dashboard:
                    ringkasan AI, prioritas produksi, tagihan jatuh tempo,
                    metode pembayaran, dan tren penjualan. Pertanyaan cepat di
                    bawah sudah disesuaikan dengan halaman yang sedang dibuka.
                  </p>
                </div>

                <div
                  className={
                    expanded
                      ? "mt-2 grid grid-cols-2 gap-2"
                      : "mt-2 space-y-1.5"
                  }
                >
                  {questions.map((question) => (
                    <button
                      key={question}
                      type="button"
                      onClick={() => send(question)}
                      className="block w-full rounded-lg border border-zinc-200 bg-white px-3 py-2 text-left text-[11px] font-medium text-zinc-600 transition hover:border-forest/30 hover:text-forest focus:outline-none focus-visible:ring-2 focus-visible:ring-forest/10"
                    >
                      {question}
                    </button>
                  ))}
                </div>
              </>
            )}

            <div
              ref={bottomRef}
              className={started ? "space-y-2" : "mt-3 space-y-2"}
            >
              {messages.map((message) => (
                <MessageBubble
                  key={message.id}
                  message={message}
                  expanded={expanded}
                />
              ))}
              {typing && <TypingBubble />}
            </div>
          </div>

          <div className="border-t border-zinc-100">
            {started && (
              <div
                className={`flex flex-wrap px-3 pt-2.5 ${
                  expanded ? "gap-2" : "gap-1.5"
                }`}
              >
                {questions.map((question) => (
                  <button
                    key={question}
                    type="button"
                    onClick={() => send(question)}
                    className={`rounded-full border border-forest/20 bg-cream font-semibold text-forest transition hover:bg-cream/70 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest/20 ${
                      expanded
                        ? "px-3 py-1.5 text-[11px]"
                        : "px-2.5 py-1 text-[10px]"
                    }`}
                  >
                    {question}
                  </button>
                ))}
              </div>
            )}
            <div className="flex items-center gap-2 p-3">
              <input
                type="text"
                value={input}
                onChange={(event) => setInput(event.target.value)}
                onKeyDown={(event) => {
                  if (event.key === "Enter") {
                    event.preventDefault();
                    send(input);
                  }
                }}
                placeholder="Tanya tentang data chiessewby..."
                className="h-9 flex-1 rounded-lg border border-zinc-200 bg-white px-3 text-[12px] text-zinc-900 placeholder:text-zinc-400 focus:border-forest/40 focus:outline-none focus:ring-2 focus:ring-forest/10"
              />
              <button
                type="button"
                onClick={() => send(input)}
                disabled={!input.trim() || typing}
                aria-label="Kirim pesan"
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-lg bg-forest text-white transition hover:bg-forest-700 disabled:cursor-not-allowed disabled:opacity-40 focus:outline-none focus-visible:ring-2 focus-visible:ring-forest/40"
              >
                <SendIcon className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
