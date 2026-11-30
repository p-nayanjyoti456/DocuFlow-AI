import { useState } from "react";
import { useMutation } from "@tanstack/react-query";
import apiClient from "../api/client";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
interface AgentResponse {
  message: string;
}

export default function Assistant() {
  const [message, setMessage] = useState("");
  const [conversation, setConversation] = useState<
    { role: "user" | "assistant"; content: string }[]
  >([]);

  const chatMutation = useMutation({
    mutationFn: async (userMessage: string) => {
      const response = await apiClient.post<AgentResponse>(
        "/documents/agent/chat",
        { message: userMessage },
      );
      return response.data;
    },
    onSuccess: (data, userMessage) => {
      setConversation((previous) => [
        ...previous,
        { role: "user", content: userMessage },
        { role: "assistant", content: data.message },
      ]);
      setMessage("");
    },
  });

  const handleSend = () => {
    const trimmedMessage = message.trim();

    if (!trimmedMessage || chatMutation.isPending) return;

    chatMutation.mutate(trimmedMessage);
  };

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col">
      <div className="mb-6">
        <h2 className="text-3xl font-bold text-slate-800">AI Assistant</h2>
        <p className="mt-2 text-slate-500">
          Ask questions and analyze your documents using DocuFlow AI.
        </p>
      </div>

      <div className="flex flex-1 flex-col overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="flex-1 space-y-5 overflow-y-auto p-6">
          {conversation.length === 0 && (
            <div className="flex h-full flex-col items-center justify-center text-center">
              <div className="mb-4 rounded-full bg-blue-50 p-4 text-3xl">
                ✨
              </div>
              <h3 className="text-xl font-semibold text-slate-800">
                How can I help you?
              </h3>
              <p className="mt-2 max-w-md text-sm text-slate-500">
                Ask me to search documents, identify risks, or compare contracts
                against company policies.
              </p>
            </div>
          )}

          {conversation.map((item, index) => (
            <div
              key={index}
              className={`flex ${
                item.role === "user" ? "justify-end" : "justify-start"
              }`}
            >
              <div
                className={`max-w-[80%] whitespace-pre-wrap rounded-2xl px-5 py-3 text-sm leading-6 ${
                  item.role === "user"
                    ? "bg-blue-600 text-white"
                    : "bg-slate-100 text-slate-800 [&>*:last-child]:mb-0"
                }`}
              >
                {item.role === "assistant" ? (
                  <ReactMarkdown
                    remarkPlugins={[remarkGfm]}
                    components={{
                      h1: ({ children }) => (
                        <h1 className="mb-1 text-lg font-bold">{children}</h1>
                      ),
                      h2: ({ children }) => (
                        <h2 className="mb-1 mt-2 text-base font-semibold">
                          {children}
                        </h2>
                      ),
                      h3: ({ children }) => (
                        <h3 className="mb-1 mt-2 font-semibold">{children}</h3>
                      ),
                      p: ({ children }) => (
                        <p className="mb-1 leading-6">{children}</p>
                      ),
                      strong: ({ children }) => (
                        <strong className="font-semibold">{children}</strong>
                      ),
                      ol: ({ children }) => (
                        <ol className="mb-1 list-decimal space-y-1 pl-5">
                          {children}
                        </ol>
                      ),
                      ul: ({ children }) => (
                        <ul className="mb-1 list-disc space-y-1 pl-5">
                          {children}
                        </ul>
                      ),
                      li: ({ children }) => (
                        <li className="leading-6">{children}</li>
                      ),
                    }}
                  >
                    {item.content}
                  </ReactMarkdown>
                ) : (
                  item.content
                )}
              </div>
            </div>
          ))}

          {chatMutation.isPending && (
            <div className="text-sm text-slate-500">
              AI Assistant is thinking...
            </div>
          )}

          {chatMutation.isError && (
            <div className="rounded-lg bg-red-50 p-3 text-sm text-red-600">
              Failed to get a response. Please try again.
            </div>
          )}
        </div>

        <div className="border-t border-slate-200 p-4">
          <div className="flex gap-3">
            <input
              type="text"
              value={message}
              onChange={(event) => setMessage(event.target.value)}
              onKeyDown={(event) => {
                if (event.key === "Enter") handleSend();
              }}
              placeholder="Ask something about your documents..."
              className="min-w-0 flex-1 rounded-lg border border-slate-300 px-4 py-3 text-sm outline-none focus:border-blue-500 focus:ring-2 focus:ring-blue-100"
            />

            <button
              type="button"
              onClick={handleSend}
              disabled={!message.trim() || chatMutation.isPending}
              className="rounded-lg bg-blue-600 px-6 py-3 text-sm font-medium text-white transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
            >
              {chatMutation.isPending ? "Sending..." : "Send"}
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
