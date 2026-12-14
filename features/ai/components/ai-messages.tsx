"use client";

import { BotIcon } from "@/shared/components/icons";
import type { AiMessage } from "@/features/ai/lib/ai-chat";

export function MessageBubble({
  message,
  expanded = false,
}: {
  message: AiMessage;
  expanded?: boolean;
}) {
  const isUser = message.role === "user";
  return (
    <div className={`flex ${isUser ? "justify-end" : "justify-start"}`}>
      <div
        className={`rounded-2xl px-3 py-2 leading-relaxed transition-all duration-300 ${
          expanded ? "max-w-[95%] text-[12.5px]" : "max-w-[85%] text-[12px]"
        } ${
          isUser
            ? "bg-forest-olive text-white"
            : "border border-zinc-200 bg-white text-zinc-800"
        }`}
      >
        {message.text.split("\n").map((line, index) => (
          <p key={index} className="whitespace-pre-line">
            {line}
          </p>
        ))}
      </div>
    </div>
  );
}

export function TypingBubble() {
  return (
    <div className="flex justify-start">
      <div className="flex items-center gap-1.5 rounded-2xl border border-zinc-200 bg-white px-3 py-3">
        <BotIcon className="h-3.5 w-3.5 text-zinc-400" />
        <span className="flex gap-1">
          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-400 [animation-delay:0ms]" />
          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-400 [animation-delay:150ms]" />
          <span className="h-1.5 w-1.5 animate-bounce rounded-full bg-zinc-400 [animation-delay:300ms]" />
        </span>
      </div>
    </div>
  );
}
