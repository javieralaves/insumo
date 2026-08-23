import { get, put } from "@vercel/blob";

const WAITLIST_PATH = "waitlist.json";

export type WaitlistEntry = {
  email: string;
  createdAt: string;
};

export type WaitlistData = {
  emails: WaitlistEntry[];
};

const EMAIL_RE =
  /^[a-z0-9.!#$%&'*+/=?^_`{|}~-]+@[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?(?:\.[a-z0-9](?:[a-z0-9-]{0,61}[a-z0-9])?)+$/i;

export function normalizeEmail(raw: string): string {
  return raw.trim().toLowerCase();
}

export function isValidEmail(email: string): boolean {
  return email.length > 3 && email.length <= 254 && EMAIL_RE.test(email);
}

export async function readWaitlist(): Promise<WaitlistData> {
  const result = await get(WAITLIST_PATH, {
    access: "private",
    useCache: false,
  });

  if (!result) {
    return { emails: [] };
  }

  const text = await new Response(result.stream).text();
  if (!text.trim()) {
    return { emails: [] };
  }

  const parsed = JSON.parse(text) as WaitlistData;
  if (!parsed || !Array.isArray(parsed.emails)) {
    return { emails: [] };
  }

  return { emails: parsed.emails };
}

export async function writeWaitlist(data: WaitlistData): Promise<void> {
  await put(WAITLIST_PATH, JSON.stringify(data), {
    access: "private",
    allowOverwrite: true,
    addRandomSuffix: false,
    contentType: "application/json",
  });
}

/** Add email if new. Returns whether a new row was written. Idempotent for duplicates. */
export async function addEmail(email: string): Promise<{ created: boolean }> {
  const data = await readWaitlist();
  if (data.emails.some((entry) => entry.email === email)) {
    return { created: false };
  }

  data.emails.push({ email, createdAt: new Date().toISOString() });
  await writeWaitlist(data);
  return { created: true };
}
