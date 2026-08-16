"use client";

import ChatProductCard from "@/components/Assistant/ChatProductCard";
import { getGuestCart } from "@/lib/guestCart";
import type {
  AssistantHistoryItem,
  AssistantProductCard,
  AssistantResponse,
} from "@/lib/assistant/types";
import { useSession } from "next-auth/react";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { FiMessageCircle, FiSend, FiTrash2, FiX } from "react-icons/fi";

type ChatMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
  products?: AssistantProductCard[];
  suggestions?: string[];
};

const QUICK_SUGGESTIONS = [
  "Find a product",
  "Recommend a product",
  "Help me choose",
  "View my cart",
];

const WELCOME: ChatMessage = {
  id: "welcome",
  role: "assistant",
  content:
    "Hi! I’m your FreshCart assistant. Ask me to find products, recommend something, compare options, or check your cart.",
  suggestions: QUICK_SUGGESTIONS,
};

function extractProductId(pathname: string) {
  const match = pathname.match(/^\/products\/([^/]+)/);
  return match?.[1] ?? undefined;
}

export default function ShoppingAssistant() {
  const pathname = usePathname();
  const { status } = useSession();
  const [open, setOpen] = useState(false);
  const [input, setInput] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [messages, setMessages] = useState<ChatMessage[]>([WELCOME]);
  const listRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    if (!open) return;
    const node = listRef.current;
    if (node) node.scrollTop = node.scrollHeight;
  }, [messages, open, loading]);

  useEffect(() => {
    if (open) {
      window.setTimeout(() => inputRef.current?.focus(), 50);
      // Warm catalog + compile /api/assistant before the first message
      void fetch("/api/assistant", { method: "GET" }).catch(() => undefined);
    }
  }, [open]);

  async function sendMessage(raw: string) {
    const text = raw.trim();
    if (!text || loading) return;

    setError(null);
    setInput("");

    const userMessage: ChatMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: text,
    };

    setMessages((prev) => [...prev, userMessage]);
    setLoading(true);

    const history: AssistantHistoryItem[] = [...messages, userMessage]
      .filter((m) => m.id !== "welcome")
      .slice(-8)
      .map((m) => ({ role: m.role, content: m.content }));

    const controller = new AbortController();
    const timeoutId = window.setTimeout(() => controller.abort(), 18000);

    try {
      const productId = extractProductId(pathname);
      const guestCart =
        status === "authenticated"
          ? undefined
          : getGuestCart().map((item) => ({
              productId: item.productId,
              count: item.count,
              title: item.title,
              price: item.price,
              imageCover: item.imageCover,
            }));

      const response = await fetch("/api/assistant", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        signal: controller.signal,
        body: JSON.stringify({
          message: text,
          history,
          context: {
            pathname,
            productId,
          },
          guestCart,
        }),
      });

      const data = (await response.json()) as AssistantResponse & {
        reply?: string;
      };

      if (!response.ok) {
        throw new Error(data.reply || "Assistant request failed");
      }

      setMessages((prev) => [
        ...prev,
        {
          id: `a-${Date.now()}`,
          role: "assistant",
          content: data.reply,
          products: data.products,
          suggestions: data.suggestions,
        },
      ]);
    } catch (err) {
      const timedOut =
        err instanceof DOMException && err.name === "AbortError";
      const message = timedOut
        ? "The assistant took too long (shop API is slow). Please try again."
        : err instanceof Error
          ? err.message
          : "Something went wrong";
      setError(message);
      setMessages((prev) => [
        ...prev,
        {
          id: `a-err-${Date.now()}`,
          role: "assistant",
          content: timedOut
            ? "That took too long — the product API is slow right now. Try “Help me choose” or ask again in a moment."
            : "I couldn’t reach the assistant service. Please try again in a moment.",
          suggestions: QUICK_SUGGESTIONS,
        },
      ]);
    } finally {
      window.clearTimeout(timeoutId);
      setLoading(false);
    }
  }

  function clearChat() {
    setMessages([WELCOME]);
    setError(null);
    setInput("");
  }

  const latestSuggestions =
    [...messages]
      .reverse()
      .find((m) => m.role === "assistant" && m.suggestions?.length)?.suggestions ??
    QUICK_SUGGESTIONS;

  return (
    <>
      <button
        type="button"
        aria-label={open ? "Close shopping assistant" : "Open shopping assistant"}
        onClick={() => setOpen((prev) => !prev)}
        className="fixed end-4 bottom-4 z-[60] flex size-14 items-center justify-center rounded-full bg-[#0aad0a] text-white shadow-lg shadow-green-700/25 transition hover:scale-105 hover:bg-[#099409] focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#0aad0a]/40 sm:end-6 sm:bottom-6"
        suppressHydrationWarning
      >
        {open ? <FiX className="size-6" /> : <FiMessageCircle className="size-6" />}
      </button>

      {open && (
        <div
          className="fixed inset-x-0 bottom-0 z-[59] flex justify-end p-0 sm:inset-auto sm:end-6 sm:bottom-24 sm:p-0"
          role="dialog"
          aria-label="FreshCart shopping assistant"
        >
          <div className="flex h-[min(78vh,640px)] w-full flex-col overflow-hidden rounded-t-2xl border border-gray-200 bg-white shadow-2xl sm:h-[min(72vh,620px)] sm:w-[390px] sm:rounded-2xl">
            <header className="flex items-center justify-between gap-3 border-b border-gray-100 bg-[#0aad0a] px-4 py-3 text-white">
              <div className="min-w-0">
                <p className="text-sm font-bold">Shopping Assistant</p>
                <p className="truncate text-xs text-white/85">
                  Ask about products, deals, or your cart
                </p>
              </div>
              <div className="flex items-center gap-1">
                <button
                  type="button"
                  aria-label="Clear chat"
                  onClick={clearChat}
                  className="rounded-lg p-2 text-white/90 transition hover:bg-white/15"
                  suppressHydrationWarning
                >
                  <FiTrash2 className="size-4" />
                </button>
                <button
                  type="button"
                  aria-label="Close"
                  onClick={() => setOpen(false)}
                  className="rounded-lg p-2 text-white/90 transition hover:bg-white/15 sm:hidden"
                  suppressHydrationWarning
                >
                  <FiX className="size-4" />
                </button>
              </div>
            </header>

            <div
              ref={listRef}
              className="flex-1 space-y-3 overflow-y-auto bg-gray-50 px-3 py-4"
            >
              {messages.map((message) => (
                <div
                  key={message.id}
                  className={`flex ${
                    message.role === "user" ? "justify-end" : "justify-start"
                  }`}
                >
                  <div
                    className={`max-w-[92%] rounded-2xl px-3.5 py-2.5 text-sm leading-relaxed shadow-sm ${
                      message.role === "user"
                        ? "rounded-br-md bg-[#0aad0a] text-white"
                        : "rounded-bl-md border border-gray-100 bg-white text-gray-800"
                    }`}
                  >
                    <p className="whitespace-pre-wrap">{message.content}</p>

                    {message.products && message.products.length > 0 && (
                      <div className="mt-3 space-y-2">
                        {message.products.map((product) => (
                          <ChatProductCard
                            key={product.id}
                            product={product}
                            onNavigate={() => setOpen(false)}
                          />
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              ))}

              {loading && (
                <div className="flex justify-start">
                  <div className="rounded-2xl rounded-bl-md border border-gray-100 bg-white px-4 py-3 shadow-sm">
                    <div className="flex items-center gap-2">
                      <div className="flex items-center gap-1.5">
                        <span className="size-2 animate-bounce rounded-full bg-[#0aad0a] [animation-delay:-0.2s]" />
                        <span className="size-2 animate-bounce rounded-full bg-[#0aad0a] [animation-delay:-0.1s]" />
                        <span className="size-2 animate-bounce rounded-full bg-[#0aad0a]" />
                      </div>
                      <span className="text-xs text-gray-500">Thinking…</span>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {error && (
              <p className="border-t border-red-50 bg-red-50 px-4 py-2 text-xs text-red-600">
                {error}
              </p>
            )}

            <div className="border-t border-gray-100 bg-white px-3 pt-2 pb-2">
              <div className="mb-2 flex gap-2 overflow-x-auto pb-1">
                {latestSuggestions.map((suggestion) => (
                  <button
                    key={suggestion}
                    type="button"
                    disabled={loading}
                    onClick={() => void sendMessage(suggestion)}
                    className="shrink-0 rounded-full border border-green-100 bg-green-50 px-3 py-1.5 text-xs font-semibold text-[#0aad0a] transition hover:bg-green-100 disabled:opacity-60"
                    suppressHydrationWarning
                  >
                    {suggestion}
                  </button>
                ))}
              </div>

              <form
                className="flex items-center gap-2"
                onSubmit={(e) => {
                  e.preventDefault();
                  void sendMessage(input);
                }}
              >
                <input
                  ref={inputRef}
                  type="text"
                  value={input}
                  onChange={(e) => setInput(e.target.value)}
                  placeholder="Ask about products, price, cart..."
                  disabled={loading}
                  className="h-11 flex-1 rounded-xl border border-gray-200 bg-gray-50 px-3.5 text-sm text-gray-900 outline-none transition placeholder:text-gray-400 focus:border-[#0aad0a] focus:bg-white focus:ring-2 focus:ring-[#0aad0a]/15 disabled:opacity-60"
                  suppressHydrationWarning
                />
                <button
                  type="submit"
                  disabled={loading || !input.trim()}
                  aria-label="Send message"
                  className="flex size-11 items-center justify-center rounded-xl bg-[#0aad0a] text-white transition hover:bg-[#099409] disabled:cursor-not-allowed disabled:opacity-50"
                  suppressHydrationWarning
                >
                  <FiSend className="size-4" />
                </button>
              </form>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
