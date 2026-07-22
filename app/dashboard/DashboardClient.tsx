"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import SnippetForm from "./SnippetForm";

export interface Snippet {
  _id: string;
  title: string;
  description?: string;
  code: string;
  language: string;
  tags: string[];
  updatedAt: string;
}

export default function DashboardClient({
  user,
}: {
  user: { name: string; email: string };
}) {
  const router = useRouter();
  const [snippets, setSnippets] = useState<Snippet[]>([]);
  const [loading, setLoading] = useState(true);
  const [query, setQuery] = useState("");
  const [langFilter, setLangFilter] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Snippet | null>(null);

  const fetchSnippets = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (query) params.set("q", query);
    if (langFilter) params.set("language", langFilter);
    const res = await fetch(`/api/snippets?${params.toString()}`);
    if (res.ok) {
      const data = await res.json();
      setSnippets(data.snippets);
    }
    setLoading(false);
  }, [query, langFilter]);

  useEffect(() => {
    const t = setTimeout(fetchSnippets, 250);
    return () => clearTimeout(t);
  }, [fetchSnippets]);

  const languages = useMemo(() => {
    const set = new Set(snippets.map((s) => s.language).filter(Boolean));
    return Array.from(set).sort();
  }, [snippets]);

  async function handleLogout() {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/login");
    router.refresh();
  }

  async function handleDelete(id: string) {
    if (!confirm("Excluir este snippet?")) return;
    const res = await fetch(`/api/snippets/${id}`, { method: "DELETE" });
    if (res.ok) setSnippets((prev) => prev.filter((s) => s._id !== id));
  }

  function openCreate() {
    setEditing(null);
    setFormOpen(true);
  }

  function openEdit(s: Snippet) {
    setEditing(s);
    setFormOpen(true);
  }

  return (
    <div className="flex-1 flex flex-col">
      {/* Header */}
      <header className="border-b border-border sticky top-0 bg-background/90 backdrop-blur z-10">
        <div className="max-w-5xl mx-auto px-6 py-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <span className="text-accent font-mono font-bold text-lg">{"</>"}</span>
            <span className="font-semibold">SnippetVault</span>
          </div>
          <div className="flex items-center gap-4">
            <span className="text-sm text-[var(--muted-foreground)] hidden sm:inline">
              {user.name}
            </span>
            <button
              onClick={handleLogout}
              className="text-sm text-[var(--muted-foreground)] hover:text-foreground transition-colors"
            >
              Sair
            </button>
          </div>
        </div>
      </header>

      <main className="flex-1 max-w-5xl w-full mx-auto px-6 py-8">
        {/* Toolbar */}
        <div className="flex flex-col sm:flex-row gap-3 sm:items-center justify-between mb-8">
          <div>
            <h1 className="text-2xl font-bold">Meus snippets</h1>
            <p className="text-sm text-[var(--muted-foreground)]">
              {snippets.length} {snippets.length === 1 ? "snippet" : "snippets"}
            </p>
          </div>
          <button
            onClick={openCreate}
            className="px-4 py-2.5 rounded-lg bg-accent text-background font-semibold hover:opacity-90 transition-opacity"
          >
            + Novo snippet
          </button>
        </div>

        {/* Filters */}
        <div className="flex flex-col sm:flex-row gap-3 mb-8">
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Buscar por título, código ou descrição..."
            className="flex-1 px-4 py-2.5 rounded-lg border border-border bg-card focus:border-accent focus:outline-none focus:ring-2 focus:ring-accent/20 transition"
          />
          <select
            value={langFilter}
            onChange={(e) => setLangFilter(e.target.value)}
            className="px-4 py-2.5 rounded-lg border border-border bg-card focus:border-accent focus:outline-none transition"
          >
            <option value="">Todas as linguagens</option>
            {languages.map((l) => (
              <option key={l} value={l}>
                {l}
              </option>
            ))}
          </select>
        </div>

        {/* List */}
        {loading ? (
          <p className="text-[var(--muted-foreground)]">Carregando…</p>
        ) : snippets.length === 0 ? (
          <div className="text-center py-20 border border-dashed border-border rounded-xl">
            <p className="text-[var(--muted-foreground)] mb-4">
              Nenhum snippet ainda.
            </p>
            <button
              onClick={openCreate}
              className="text-accent hover:underline font-medium"
            >
              Criar o primeiro
            </button>
          </div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2">
            {snippets.map((s) => (
              <article
                key={s._id}
                className="p-5 rounded-xl border border-border bg-card hover:border-accent/50 transition-colors flex flex-col"
              >
                <div className="flex items-start justify-between gap-3 mb-2">
                  <h3 className="font-semibold">{s.title}</h3>
                  <span className="shrink-0 px-2 py-0.5 rounded-md bg-accent/10 text-accent text-xs font-mono">
                    {s.language}
                  </span>
                </div>
                {s.description && (
                  <p className="text-sm text-[var(--muted-foreground)] mb-3">
                    {s.description}
                  </p>
                )}
                <pre className="text-xs bg-background border border-border rounded-lg p-3 overflow-x-auto mb-3 font-mono max-h-40">
                  <code>{s.code}</code>
                </pre>
                {s.tags.length > 0 && (
                  <div className="flex flex-wrap gap-1.5 mb-4">
                    {s.tags.map((t) => (
                      <span
                        key={t}
                        className="px-2 py-0.5 rounded-full bg-muted text-[var(--muted-foreground)] text-xs"
                      >
                        #{t}
                      </span>
                    ))}
                  </div>
                )}
                <div className="flex gap-3 mt-auto pt-2 text-sm">
                  <button
                    onClick={() => openEdit(s)}
                    className="text-accent hover:underline"
                  >
                    Editar
                  </button>
                  <button
                    onClick={() => handleDelete(s._id)}
                    className="text-red-400 hover:underline"
                  >
                    Excluir
                  </button>
                </div>
              </article>
            ))}
          </div>
        )}
      </main>

      {formOpen && (
        <SnippetForm
          initial={editing}
          onClose={() => setFormOpen(false)}
          onSaved={() => {
            setFormOpen(false);
            fetchSnippets();
          }}
        />
      )}
    </div>
  );
}
