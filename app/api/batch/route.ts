import { NextRequest, NextResponse } from "next/server";
import { normaliseTitle } from "@/lib/normalise";

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { titles } = body;

    if (!titles || !Array.isArray(titles)) {
      return NextResponse.json(
        { error: "Missing required field: titles (array of strings)" },
        { status: 400 }
      );
    }
    if (titles.length === 0) {
      return NextResponse.json(
        { error: "titles array must not be empty" },
        { status: 400 }
      );
    }
    if (titles.length > 100) {
      return NextResponse.json(
        { error: "Maximum 100 titles per batch request" },
        { status: 400 }
      );
    }

    const results = titles.map((title: unknown, index: number) => {
      if (typeof title !== "string") {
        return {
          index,
          error: `Item at index ${index} must be a string`,
        };
      }
      const trimmed = title.trim();
      if (trimmed.length === 0) {
        return { index, error: `Item at index ${index} is empty` };
      }
      if (trimmed.length > 200) {
        return { index, error: `Item at index ${index} exceeds 200 characters` };
      }
      return { index, ...normaliseTitle(trimmed) };
    });

    return NextResponse.json({
      count: results.length,
      results,
      processed_at: new Date().toISOString(),
    });
  } catch {
    return NextResponse.json(
      { error: "Invalid JSON body" },
      { status: 400 }
    );
  }
}
