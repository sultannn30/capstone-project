"use client";

import { useEffect, useMemo, useRef, useState, useSyncExternalStore } from "react";
import {
  buildChatContext,
  CHAT_STORAGE_KEY,
  generateReply,
  loadMessages,
  newMessageId,
  type AiMessage,
} from "@/features/ai/lib/ai-chat";
import { useOrders } from "@/features/orders/components/orders-provider";

const emptySubscribe = () => () => {};

export type AiChatController = {
  ready: boolean;
  input: string;
  setInput: (value: string) => void;
  typing: boolean;
  messages: AiMessage[];
  send: (text: string) => void;
  reset: () => void;
};

/** Logika chat bersama untuk popup asisten dan halaman Asisten AI. */
export function useAiChat(): AiChatController {
  const { orders } = useOrders();
  const ready = useSyncExternalStore(
    emptySubscribe,
    () => true,
    () => false,
  );
  const [input, setInput] = useState("");
  const [typing, setTyping] = useState(false);
  const [messages, setMessages] = useState<AiMessage[]>(loadMessages);
  const replyTimeout = useRef<number | null>(null);

  const context = useMemo(() => buildChatContext(orders), [orders]);

  useEffect(() => {
    try {
      window.localStorage.setItem(CHAT_STORAGE_KEY, JSON.stringify(messages));
    } catch {
      // Penyimpanan lokal gagal: percakapan tetap berjalan sampai refresh.
    }
  }, [messages]);

  useEffect(() => {
    return () => {
      if (replyTimeout.current !== null) {
        window.clearTimeout(replyTimeout.current);
      }
    };
  }, []);

  function send(text: string) {
    const trimmed = text.trim();
    if (!trimmed || typing) return;
    const userMessage: AiMessage = {
      id: newMessageId(),
      role: "user",
      text: trimmed,
      at: new Date().toISOString(),
    };
    setMessages((prev) => [...prev, userMessage]);
    setInput("");
    setTyping(true);
    const reply = generateReply(trimmed, context);
    replyTimeout.current = window.setTimeout(() => {
      const assistantMessage: AiMessage = {
        id: newMessageId("-reply"),
        role: "assistant",
        text: reply,
        at: new Date().toISOString(),
      };
      setMessages((prev) => [...prev, assistantMessage]);
      setTyping(false);
      replyTimeout.current = null;
    }, 800);
  }

  function reset() {
    if (replyTimeout.current !== null) {
      window.clearTimeout(replyTimeout.current);
      replyTimeout.current = null;
    }
    setTyping(false);
    setMessages([]);
    setInput("");
  }

  return { ready, input, setInput, typing, messages, send, reset };
}
