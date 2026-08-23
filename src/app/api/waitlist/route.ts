import { NextResponse } from "next/server";
import {
  addEmail,
  isValidEmail,
  normalizeEmail,
  readWaitlist,
} from "@/lib/waitlist";

export const runtime = "nodejs";

function authorized(request: Request): boolean {
  const expected = process.env.WAITLIST_READ_KEY;
  if (!expected) {
    return false;
  }

  const headerKey =
    request.headers.get("x-waitlist-read-key") ??
    request.headers.get("authorization")?.replace(/^Bearer\s+/i, "");
  const url = new URL(request.url);
  const queryKey = url.searchParams.get("key");
  const provided = headerKey || queryKey;

  return Boolean(provided && provided === expected);
}

export async function POST(request: Request) {
  let body: unknown;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid JSON body" }, { status: 400 });
  }

  const raw =
    typeof body === "object" &&
    body !== null &&
    "email" in body &&
    typeof (body as { email: unknown }).email === "string"
      ? (body as { email: string }).email
      : null;

  if (raw === null) {
    return NextResponse.json({ error: "Email is required" }, { status: 400 });
  }

  const email = normalizeEmail(raw);
  if (!isValidEmail(email)) {
    return NextResponse.json({ error: "Invalid email" }, { status: 400 });
  }

  try {
    await addEmail(email);
  } catch (error) {
    console.error("waitlist persist failed", error);
    return NextResponse.json(
      { error: "Could not save email" },
      { status: 500 },
    );
  }

  // Same response for new and already-signed-up — do not leak which.
  return NextResponse.json({ ok: true }, { status: 200 });
}

export async function GET(request: Request) {
  if (!authorized(request)) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  try {
    const data = await readWaitlist();
    return NextResponse.json({
      emails: data.emails.map((entry) => entry.email),
      count: data.emails.length,
    });
  } catch (error) {
    console.error("waitlist read failed", error);
    return NextResponse.json(
      { error: "Could not read waitlist" },
      { status: 500 },
    );
  }
}
