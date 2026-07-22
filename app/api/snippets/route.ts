import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Snippet from "@/models/Snippet";
import { getSession } from "@/lib/auth";

// GET /api/snippets?q=...&tag=...&language=...
export async function GET(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  await connectDB();

  const { searchParams } = new URL(req.url);
  const q = searchParams.get("q")?.trim();
  const tag = searchParams.get("tag")?.trim();
  const language = searchParams.get("language")?.trim();

  const filter: Record<string, unknown> = { user: session.userId };
  if (q) {
    filter.$or = [
      { title: { $regex: q, $options: "i" } },
      { description: { $regex: q, $options: "i" } },
      { code: { $regex: q, $options: "i" } },
    ];
  }
  if (tag) filter.tags = tag;
  if (language) filter.language = language;

  const snippets = await Snippet.find(filter).sort({ updatedAt: -1 }).lean();
  return NextResponse.json({ snippets });
}

// POST /api/snippets
export async function POST(req: NextRequest) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  try {
    const body = await req.json();
    const { title, description, code, language, tags } = body;

    if (!title || !code) {
      return NextResponse.json(
        { error: "Título e código são obrigatórios." },
        { status: 400 }
      );
    }

    await connectDB();

    const snippet = await Snippet.create({
      user: session.userId,
      title,
      description: description ?? "",
      code,
      language: language || "plaintext",
      tags: normalizeTags(tags),
    });

    return NextResponse.json({ snippet }, { status: 201 });
  } catch (err) {
    console.error("create snippet error", err);
    return NextResponse.json({ error: "Erro interno." }, { status: 500 });
  }
}

function normalizeTags(tags: unknown): string[] {
  if (Array.isArray(tags)) {
    return tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean);
  }
  if (typeof tags === "string") {
    return tags
      .split(",")
      .map((t) => t.trim().toLowerCase())
      .filter(Boolean);
  }
  return [];
}
