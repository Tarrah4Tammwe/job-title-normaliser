import { NextRequest, NextResponse } from "next/server";
import { normaliseTitle } from "@/lib/normalise";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { title } = body;

    if (!title || typeof title !== "string") {
      return NextResponse.json(
        { error: "Missing required field: title (string)" },
        { status: 400 }
      );
    }

    const trimmed = title.trim();
    if (trimmed.length === 0) {
      return NextResponse.json(
        { error: "title must not be empty" },
        { status: 400 }
      );
    }
    if (trimmed.length > 200) {
      return NextResponse.json(
        { error: "title must be 200 characters or fewer" },
        { status: 400 }
      );
    }

    const result = normaliseTitle(trimmed);

    return NextResponse.json({
      ...result,
      processed_at: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body" },
      { status: 400 }
    );
  }
}
