
import { useState } from "react";
import { Link } from "react-router-dom";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import {
  getDocuments,
  uploadDocument,
  processDocument,
} from "../api/documents";

export default function Documents() {
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");

  const queryClient = useQueryClient();

  const {
    data: documents = [],
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["documents"],
    queryFn: getDocuments,
  });

  const uploadMutation = useMutation({
    mutationFn: uploadDocument,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents"] });
      setSelectedFile(null);
    },
  });

  const processMutation = useMutation({
    mutationFn: processDocument,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["documents"] });
    },
  });

  const processedCount = documents.filter(
    (doc) => doc.status.toLowerCase() === "processed"
  ).length;

  const pendingCount = documents.length - processedCount;

  const filteredDocuments = documents.filter((doc) => {
    const matchesSearch = doc.filename
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesStatus =
      statusFilter === "all" ||
      (statusFilter === "processed" &&
        doc.status.toLowerCase() === "processed") ||
      (statusFilter === "pending" &&
        doc.status.toLowerCase() !== "processed");

    return matchesSearch && matchesStatus;
  });

  const handleUpload = () => {
    if (selectedFile) {
      uploadMutation.mutate(selectedFile);
    }
  };

  const formatSize = (size: number) => {
    return size < 1024 * 1024
      ? `${(size / 1024).toFixed(1)} KB`
      : `${(size / (1024 * 1024)).toFixed(2)} MB`;
  };

  const getStatusBadge = (status: string) => {
    if (status.toLowerCase() === "processed") {
      return "bg-emerald-50 text-emerald-700 ring-1 ring-emerald-200";
    }

    return "bg-amber-50 text-amber-700 ring-1 ring-amber-200";
  };

  return (
    <div className="mx-auto max-w-7xl space-y-8 pb-10">

      {/* Page Header */}
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <p className="text-sm font-medium text-blue-600">
            WORKSPACE / DOCUMENTS
          </p>
          <h1 className="mt-2 text-3xl font-bold tracking-tight text-slate-900">
            Documents
          </h1>
          <p className="mt-2 text-sm text-slate-500">
            Upload, organize, and analyze your documents with AI.
          </p>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white px-4 py-2 text-sm text-slate-600 shadow-sm">
          <span className="mr-2 inline-block h-2 w-2 rounded-full bg-emerald-500" />
          Workspace active
        </div>
      </div>

      {/* Statistics */}
      <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Total Documents
            </p>
            <div className="rounded-lg bg-blue-50 p-2 text-blue-600">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="M7 3h7l5 5v13H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z M14 3v6h5 M9 14h6 M9 18h6" />
              </svg>
            </div>
          </div>
          <p className="mt-4 text-3xl font-bold text-slate-900">
            {documents.length}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Documents in your workspace
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Processed
            </p>
            <div className="rounded-lg bg-emerald-50 p-2 text-emerald-600">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" d="m5 12 4 4L19 6" />
              </svg>
            </div>
          </div>
          <p className="mt-4 text-3xl font-bold text-slate-900">
            {processedCount}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Ready for AI analysis
          </p>
        </div>

        <div className="rounded-xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="flex items-center justify-between">
            <p className="text-sm font-medium text-slate-500">
              Pending Processing
            </p>
            <div className="rounded-lg bg-amber-50 p-2 text-amber-600">
              <svg className="h-5 w-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <circle cx="12" cy="12" r="9" strokeWidth="1.8" />
                <path strokeWidth="1.8" strokeLinecap="round" d="M12 7v5l3 2" />
              </svg>
            </div>
          </div>
          <p className="mt-4 text-3xl font-bold text-slate-900">
            {pendingCount}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Waiting for document processing
          </p>
        </div>

      </div>

      {/* Upload Section */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">
        <div className="border-b border-slate-100 px-6 py-5">
          <h2 className="text-lg font-semibold text-slate-900">
            Upload a document
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            Add a PDF to start extracting and analyzing its contents.
          </p>
        </div>

        <div className="p-6">
          <div className="rounded-xl border-2 border-dashed border-slate-300 bg-slate-50 px-6 py-9 text-center transition hover:border-blue-400 hover:bg-blue-50/30">

            <div className="mx-auto flex h-12 w-12 items-center justify-center rounded-xl bg-blue-100 text-blue-600">
              <svg className="h-6 w-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="M12 16V4m0 0L7 9m5-5 5 5M4 16v3a1 1 0 0 0 1 1h14a1 1 0 0 0 1-1v-3" />
              </svg>
            </div>

            <p className="mt-4 text-sm font-semibold text-slate-800">
              Select a PDF document
            </p>
            <p className="mt-1 text-xs text-slate-500">
              PDF files only · Maximum file size 10 MB
            </p>

            <div className="mt-5 flex flex-col items-center gap-3 sm:flex-row sm:justify-center">
              <label className="cursor-pointer rounded-lg border border-slate-300 bg-white px-5 py-2.5 text-sm font-medium text-slate-700 shadow-sm transition hover:bg-slate-50">
                Browse files
                <input
                  type="file"
                  accept=".pdf,application/pdf"
                  className="hidden"
                  onChange={(event) =>
                    setSelectedFile(event.target.files?.[0] ?? null)
                  }
                />
              </label>

              <button
                type="button"
                onClick={handleUpload}
                disabled={!selectedFile || uploadMutation.isPending}
                className="rounded-lg bg-blue-600 px-6 py-2.5 text-sm font-medium text-white shadow-sm transition hover:bg-blue-700 disabled:cursor-not-allowed disabled:opacity-50"
              >
                {uploadMutation.isPending ? "Uploading..." : "Upload PDF"}
              </button>
            </div>

            {selectedFile && (
              <div className="mx-auto mt-5 flex max-w-md items-center justify-between rounded-lg border border-blue-100 bg-white p-3 text-left">
                <div className="min-w-0">
                  <p className="truncate text-sm font-medium text-slate-800">
                    {selectedFile.name}
                  </p>
                  <p className="text-xs text-slate-500">
                    {formatSize(selectedFile.size)}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setSelectedFile(null)}
                  className="ml-3 text-sm text-slate-400 hover:text-red-500"
                >
                  Remove
                </button>
              </div>
            )}
          </div>

          {uploadMutation.isSuccess && (
            <p className="mt-4 text-sm text-emerald-600">
              Document uploaded successfully.
            </p>
          )}

          {uploadMutation.isError && (
            <p className="mt-4 text-sm text-red-600">
              Upload failed: {uploadMutation.error.message}
            </p>
          )}
        </div>
      </section>

      {/* Documents Table */}
      <section className="overflow-hidden rounded-xl border border-slate-200 bg-white shadow-sm">

        <div className="flex flex-col justify-between gap-4 border-b border-slate-100 px-6 py-5 lg:flex-row lg:items-center">
          <div>
            <h2 className="text-lg font-semibold text-slate-900">
              Your Documents
            </h2>
            <p className="mt-1 text-sm text-slate-500">
              Manage and view your uploaded files.
            </p>
          </div>

          <div className="flex flex-col gap-3 sm:flex-row">
            <div className="relative">
              <svg className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <circle cx="11" cy="11" r="7" strokeWidth="1.8" />
                <path strokeWidth="1.8" strokeLinecap="round" d="m16 16 4 4" />
              </svg>
              <input
                type="text"
                value={search}
                onChange={(event) => setSearch(event.target.value)}
                placeholder="Search documents..."
                className="w-full rounded-lg border border-slate-200 py-2.5 pl-9 pr-3 text-sm outline-none transition focus:border-blue-400 focus:ring-2 focus:ring-blue-100 sm:w-56"
              />
            </div>

            <select
              value={statusFilter}
              onChange={(event) => setStatusFilter(event.target.value)}
              className="rounded-lg border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-700 outline-none focus:border-blue-400"
            >
              <option value="all">All statuses</option>
              <option value="processed">Processed</option>
              <option value="pending">Pending</option>
            </select>
          </div>
        </div>

        {isLoading && (
          <div className="px-6 py-16 text-center text-sm text-slate-500">
            Loading documents...
          </div>
        )}

        {isError && (
          <div className="px-6 py-12 text-center">
            <p className="font-medium text-red-600">
              Failed to load documents.
            </p>
            <p className="mt-1 text-sm text-slate-500">
              Check whether your backend is running.
            </p>
          </div>
        )}

        {!isLoading && !isError && documents.length === 0 && (
          <div className="px-6 py-16 text-center">
            <div className="mx-auto flex h-14 w-14 items-center justify-center rounded-full bg-slate-100 text-slate-500">
              <svg className="h-7 w-7" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" d="M7 3h7l5 5v13H7a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2Z M14 3v6h5" />
              </svg>
            </div>
            <h3 className="mt-4 font-semibold text-slate-800">
              No documents yet
            </h3>
            <p className="mt-1 text-sm text-slate-500">
              Upload your first PDF to get started with DocuFlow AI.
            </p>
          </div>
        )}

        {!isLoading && !isError && documents.length > 0 && (
          <>
            <div className="overflow-x-auto">
              <table className="w-full min-w-[750px] text-left text-sm">
                <thead className="bg-slate-50 text-xs uppercase tracking-wide text-slate-500">
                  <tr>
                    <th className="px-6 py-4 font-medium">Document</th>
                    <th className="px-6 py-4 font-medium">File Size</th>
                    <th className="px-6 py-4 font-medium">Status</th>
                    <th className="px-6 py-4 font-medium">Uploaded</th>
                    <th className="px-6 py-4 text-right font-medium">Actions</th>
                  </tr>
                </thead>

                <tbody className="divide-y divide-slate-100">
                  {filteredDocuments.map((document) => (
                    <tr
                      key={document.id}
                      className="transition hover:bg-slate-50/70"
                    >
                      <td className="px-6 py-4">
                        <div className="flex items-center gap-3">
                          <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-red-50 text-xs font-bold text-red-600">
                            PDF
                          </div>
                          <div className="min-w-0">
                            <p className="max-w-xs truncate font-medium text-slate-800">
                              {document.filename}
                            </p>
                            <p className="mt-1 text-xs text-slate-400">
                              Document #{document.id}
                            </p>
                          </div>
                        </div>
                      </td>

                      <td className="px-6 py-4 text-slate-600">
                        {formatSize(document.file_size)}
                      </td>

                      <td className="px-6 py-4">
                        <span
                          className={`inline-flex rounded-full px-2.5 py-1 text-xs font-medium ${getStatusBadge(document.status)}`}
                        >
                          {document.status.toLowerCase() === "processed"
                            ? "Processed"
                            : "Pending"}
                        </span>
                      </td>

                      <td className="px-6 py-4 text-slate-500">
                        {new Date(document.created_at).toLocaleDateString()}
                      </td>

                      <td className="px-6 py-4">
                        <div className="flex items-center justify-end gap-3">
                          <Link
                            to={`/documents/${document.id}`}
                            className="text-sm font-medium text-blue-600 hover:text-blue-800"
                          >
                            View
                          </Link>

                          {document.status.toLowerCase() !== "processed" && (
                            <button
                              type="button"
                              onClick={() => processMutation.mutate(document.id)}
                              disabled={processMutation.isPending}
                              className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white transition hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-50"
                            >
                              {processMutation.isPending
                                ? "Processing..."
                                : "Process"}
                            </button>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}

                  {filteredDocuments.length === 0 && (
                    <tr>
                      <td colSpan={5} className="px-6 py-12 text-center">
                        <p className="font-medium text-slate-700">
                          No matching documents found
                        </p>
                        <p className="mt-1 text-sm text-slate-500">
                          Try changing your search or status filter.
                        </p>
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>

            <div className="border-t border-slate-100 px-6 py-4">
              <p className="text-xs text-slate-500">
                Showing {filteredDocuments.length} of {documents.length} documents
              </p>
            </div>
          </>
        )}

        {processMutation.isError && (
          <p className="border-t border-slate-100 px-6 py-4 text-sm text-red-600">
            Processing failed: {processMutation.error.message}
          </p>
        )}

        {processMutation.isSuccess && (
          <p className="border-t border-slate-100 px-6 py-4 text-sm text-emerald-600">
            Document processed successfully.
          </p>
        )}
      </section>
    </div>
  );
}
