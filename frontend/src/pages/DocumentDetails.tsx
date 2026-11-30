import { useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import { useMutation, useQuery } from "@tanstack/react-query";
import { getDocument, askDocumentQuestion } from "../api/documents";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";

export default function DocumentDetails() {
  const { documentId } = useParams();
  const navigate = useNavigate();
  const [question, setQuestion] = useState("");

  const askMutation = useMutation({
    mutationFn: (question: string) =>
      askDocumentQuestion(Number(documentId), question),
  });

  const {
    data: document,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["document", documentId],
    queryFn: () => getDocument(Number(documentId)),
    enabled: !!documentId,
  });

  if (isLoading) {
    return <p className="text-gray-500">Loading document...</p>;
  }

  if (isError || !document) {
    return <p className="text-red-600">Failed to load document.</p>;
  }
  const formattedExtractedText = document.extracted_text
    ?.replace(/\r\n/g, "\n")
    .replace(/\n{2,}/g, "\u0000")
    .replace(/\n/g, " ")
    .replace(/\u0000/g, "\n\n");

  return (
    <div className="space-y-6">
      <button
        onClick={() => navigate("/documents")}
        className="text-blue-600 hover:underline"
      >
        ← Back to Documents
      </button>

      <div>
        <h2 className="text-3xl font-bold text-slate-800">
          {document.filename}
        </h2>
        <p className="mt-2 text-gray-500">Document ID: {document.id}</p>
      </div>

      <section className="rounded-xl bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-slate-800">
          Document Information
        </h3>

        <div className="mt-4 grid gap-4 sm:grid-cols-2">
          <div>
            <p className="text-sm text-gray-500">Status</p>
            <p className="font-medium">{document.status}</p>
          </div>

          <div>
            <p className="text-sm text-gray-500">File Size</p>
            <p className="font-medium">
              {(document.file_size / (1024 * 1024)).toFixed(2)} MB
            </p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Content Type</p>
            <p className="font-medium">{document.content_type}</p>
          </div>

          <div>
            <p className="text-sm text-gray-500">Uploaded At</p>
            <p className="font-medium">
              {new Date(document.created_at).toLocaleString()}
            </p>
          </div>
        </div>
      </section>

      <section className="rounded-xl border border-slate-200 bg-white p-6 shadow-sm">
        <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
          <div>
            <h3 className="text-lg font-semibold text-slate-800">
              Extracted Text
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Preview of the text extracted from your document
            </p>
          </div>

          <span className="w-fit rounded-full bg-green-50 px-3 py-1 text-xs font-medium text-green-700">
            {document.extracted_text ? "Text available" : "Not processed"}
          </span>
        </div>

        {document.extracted_text ? (
          <div className="mt-5 overflow-hidden rounded-lg border border-slate-200 bg-slate-50">
            <div className="flex items-center justify-between border-b border-slate-200 bg-white px-4 py-3">
              <span className="text-xs font-medium uppercase tracking-wide text-slate-500">
                Document content
              </span>
              <span className="text-xs text-slate-400">
                {document.extracted_text.length.toLocaleString()} characters
              </span>
            </div>

            <div className="max-h-[600px] overflow-y-auto rounded-lg border border-slate-200 bg-slate-50 px-8 py-6">
              <div className="mx-auto max-w-4xl whitespace-pre-wrap break-words text-left font-sans text-base leading-8 text-slate-700">
                {formattedExtractedText}
              </div>
            </div>
          </div>
        ) : (
          <div className="mt-5 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-6 py-10 text-center">
            <p className="font-medium text-slate-700">
              No extracted text available
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Process this document to view its extracted content.
            </p>
          </div>
        )}
      </section>

      <section className="rounded-xl bg-white p-6 shadow-sm">
        <h3 className="text-lg font-semibold text-slate-800">
          Ask AI about this document
        </h3>

        <div className="mt-4 flex flex-col gap-3 sm:flex-row">
          <input
            type="text"
            value={question}
            onChange={(event) => setQuestion(event.target.value)}
            onKeyDown={(event) => {
              if (event.key === "Enter" && question.trim()) {
                askMutation.mutate(question.trim());
              }
            }}
            placeholder="Ask a question about this document..."
            className="flex-1 rounded-lg border border-gray-300 px-4 py-2.5 outline-none focus:border-blue-500"
          />

          <button
            type="button"
            onClick={() => askMutation.mutate(question.trim())}
            disabled={!question.trim() || askMutation.isPending}
          >
            {askMutation.isPending ? "Thinking..." : "Ask AI"}
          </button>
        </div>

        {askMutation.isError && (
          <p className="mt-4 text-sm text-red-600">
            Failed to get an answer. Please try again.
          </p>
        )}

        {askMutation.data && (
          <div className="mt-6 space-y-4">
            <div>
              <h4 className="font-semibold text-slate-800">AI Answer</h4>
              <div className="mt-2 text-sm leading-7 text-slate-700">
                <ReactMarkdown
                  remarkPlugins={[remarkGfm]}
                  components={{
                    p: ({ children }) => <p className="mb-3">{children}</p>,
                    ul: ({ children }) => (
                      <ul className="mb-3 list-disc space-y-1 pl-6">
                        {children}
                      </ul>
                    ),
                    ol: ({ children }) => (
                      <ol className="mb-3 list-decimal space-y-1 pl-6">
                        {children}
                      </ol>
                    ),
                    strong: ({ children }) => (
                      <strong className="font-semibold text-slate-900">
                        {children}
                      </strong>
                    ),
                    h1: ({ children }) => (
                      <h1 className="mb-3 text-xl font-bold">{children}</h1>
                    ),
                    h2: ({ children }) => (
                      <h2 className="mb-2 text-lg font-semibold">{children}</h2>
                    ),
                    h3: ({ children }) => (
                      <h3 className="mb-2 font-semibold">{children}</h3>
                    ),
                  }}
                >
                  {askMutation.data.answer.replace(/\\([*_`#])/g, "$1")}
                </ReactMarkdown>
              </div>
            </div>

            <div>
              <h4 className="font-semibold text-slate-800">
                Sources ({askMutation.data.sources.length})
              </h4>

              <div>
                <details className="mt-4 rounded-lg border border-slate-200 bg-white">
                  <summary className="cursor-pointer px-4 py-3 text-sm font-medium text-slate-700 hover:bg-slate-50">
                    View supporting sources ({askMutation.data.sources.length})
                  </summary>

                  <div className="space-y-3 border-t border-slate-200 p-4">
                    {askMutation.data.sources.map((source) => (
                      <div
                        key={source.chunk_id}
                        className="rounded-md bg-slate-50 p-3"
                      >
                        <p className="mb-2 text-xs font-semibold text-slate-500">
                          Chunk #{source.chunk_id}
                        </p>

                        <p className="whitespace-pre-wrap text-left text-sm leading-6 text-slate-700">
                          {source.content}
                        </p>
                      </div>
                    ))}
                  </div>
                </details>
              </div>
            </div>
          </div>
        )}
      </section>
    </div>
  );
}
