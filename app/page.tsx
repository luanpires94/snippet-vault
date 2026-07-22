import Link from "next/link";
import { getSession } from "@/lib/auth";

export default async function Home() {
  const session = await getSession();

  return (
    <main className="flex-1 flex flex-col items-center justify-center px-6 text-center py-16">
      <div className="max-w-2xl space-y-8">
        <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-accent/30 bg-accent/10 text-accent text-sm">
          <span className="h-1.5 w-1.5 rounded-full bg-accent" />
          Fullstack · Next.js · MongoDB · JWT
        </div>

        <h1 className="text-4xl md:text-6xl font-bold tracking-tight">
          Seu cofre de <span className="text-accent">snippets</span> de código
        </h1>

        <p className="text-lg text-[var(--muted-foreground)] leading-relaxed">
          Salve, organize e encontre rapidamente seus trechos de código. Com
          autenticação, tags, busca e filtros por linguagem — tudo em um app
          fullstack.
        </p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center pt-2">
          {session ? (
            <Link
              href="/dashboard"
              className="px-6 py-3 rounded-lg bg-accent text-background font-semibold hover:opacity-90 transition-opacity"
            >
              Ir para o app
            </Link>
          ) : (
            <>
              <Link
                href="/login?mode=register"
                className="px-6 py-3 rounded-lg bg-accent text-background font-semibold hover:opacity-90 transition-opacity"
              >
                Criar conta grátis
              </Link>
              <Link
                href="/login"
                className="px-6 py-3 rounded-lg border border-accent/40 text-accent font-semibold hover:bg-accent/10 transition-colors"
              >
                Entrar
              </Link>
            </>
          )}
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 pt-8 text-left">
          {[
            { t: "Autenticação", d: "Login seguro com JWT e senha criptografada." },
            { t: "Organização", d: "Tags e linguagem para categorizar tudo." },
            { t: "Busca", d: "Encontre por título, conteúdo ou tag." },
          ].map((f) => (
            <div key={f.t} className="p-4 rounded-lg border border-border bg-card">
              <h3 className="font-semibold text-sm text-accent mb-1">{f.t}</h3>
              <p className="text-xs text-[var(--muted-foreground)]">{f.d}</p>
            </div>
          ))}
        </div>
      </div>
    </main>
  );
}
