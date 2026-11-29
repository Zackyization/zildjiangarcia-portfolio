import { NextResponse } from "next/server";
import {
  getLeaderboard,
  submitLeaderboardScore,
  validateSubmission,
} from "@/lib/leaderboard";

export const dynamic = "force-dynamic";

export async function GET() {
  try {
    const result = await getLeaderboard();
    return NextResponse.json(result, {
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Could not load leaderboard right now." },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    const body = await request.json();
    const validation = validateSubmission(body);

    if (!validation.ok) {
      return NextResponse.json({ error: validation.error }, { status: 400 });
    }

    const result = await submitLeaderboardScore({
      nickname: validation.nickname,
      score: validation.score,
      length: validation.length,
    });

    return NextResponse.json(result, {
      status: result.updated ? 201 : 200,
      headers: {
        "Cache-Control": "no-store, max-age=0",
      },
    });
  } catch {
    return NextResponse.json(
      { error: "Something broke saving that score." },
      { status: 500 },
    );
  }
}
