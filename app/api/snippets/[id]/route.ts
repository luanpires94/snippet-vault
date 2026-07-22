import { NextRequest, NextResponse } from "next/server";
import { connectDB } from "@/lib/mongodb";
import Snippet from "@/models/Snippet";
import { getSession } from "@/lib/auth";

type Params = { params: Promise<{ id: string }> };

function normalizeTags(tags: unknown): string[] {
  if (Array.isArray(tags)) {
    return tags.map((t) => String(t).trim().toLowerCase()).filter(Boolean);
  }
  if (typeof tags === "string") {
    return tags.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean);
  }
  return [];
}

export async function GET(_req: NextRequest, { params }: Params) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  const { id } = await params;
  await connectDB();

  const snippet = await Snippet.findOne({ _id: id, user: session.userId }).lean();
  if (!snippet) {
    return NextResponse.json({ error: "Snippet não encontrado." }, { status: 404 });
  }
  return NextResponse.json({ snippet });
}

export async function PUT(req: NextRequest, { params }: Params) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  const { id } = await params;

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

    const snippet = await Snippet.findOneAndUpdate(
      { _id: id, user: session.userId },
      {
        title,
        description: description ?? "",
        code,
        language: language || "plaintext",
        tags: normalizeTags(tags),
      },
      { new: true }
    );

    if (!snippet) {
      return NextResponse.json({ error: "Snippet não encontrado." }, { status: 404 });
    }
    return NextResponse.json({ snippet });
  } catch (err) {
    console.error("update snippet error", err);
    return NextResponse.json({ error: "Erro interno." }, { status: 500 });
  }
}

export async function DELETE(_req: NextRequest, { params }: Params) {
  const session = await getSession();
  if (!session) {
    return NextResponse.json({ error: "Não autenticado." }, { status: 401 });
  }

  const { id } = await params;
  await connectDB();

  const deleted = await Snippet.findOneAndDelete({ _id: id, user: session.userId });
  if (!deleted) {
    return NextResponse.json({ error: "Snippet não encontrado." }, { status: 404 });
  }
  return NextResponse.json({ ok: true });
}
