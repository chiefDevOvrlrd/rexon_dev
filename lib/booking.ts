import { getCallSlots } from "@/lib/callSlots";

export type BookedLead = {
  name: string;
  number: string;
  call: string;
  project: string;
  business: string;
  package: string;
  email: string;
};

export function bookingPrompt() {
  // Don't offer calls we have no way of delivering.
  if (!process.env.AGENT_URL || !process.env.LEAD_API_KEY) {
    return 'Do not offer or claim to book a call. Point them to the quote form. "lead" is always null.';
  }
  const slots = getCallSlots().map((s) => s.label);
  return `BOOKING A CALL
- Only after you know what they want built and they agree it fits, offer a ~15 minute WhatsApp call with Joe.
- Offer exactly these times, never "when are you free?": ${slots.join(" or ") || "(none, ask what day and time suits them)"}.
- If neither works, ask what day and time suits them (Lagos time unless they say otherwise).
- After they pick, ask for their name and WhatsApp number in one message (email optional).
- Never send a booking link. Never say the call is booked yourself: the system confirms it.
- If they don't want a call, don't push and leave "lead" as null.`;
}

const text = (value: unknown) => (typeof value === "string" ? value.trim().slice(0, 300) : "");

/** A lead counts only when the call is picked and the visitor really typed the number. */
export function readLead(value: unknown, userMessages: string[]): BookedLead | null {
  if (!value || typeof value !== "object") return null;
  const o = value as Record<string, unknown>;
  const lead: BookedLead = {
    name: text(o.name),
    number: text(o.number),
    call: text(o.call),
    project: text(o.project),
    business: text(o.business),
    package: text(o.package),
    email: text(o.email),
  };
  const digits = lead.number.replace(/\D/g, "");
  const typed = userMessages.join(" | ").replace(/[^\d|]/g, "");
  if (!lead.name || !lead.project || !lead.call || /^(no|none)\b/i.test(lead.call)) return null;
  if (digits.length < 10 || digits.length > 15 || !typed.includes(digits.slice(-10))) return null;
  return lead;
}

export const confirmation = (lead: BookedLead) =>
  `Locked in, ${lead.name}. Joe will call you ${lead.call} on ${lead.number}.`;

/** Sends the lead to the WhatsApp agent, which messages Joe from the agency number. */
export async function sendLead(lead: BookedLead): Promise<boolean> {
  const url = process.env.AGENT_URL?.replace(/\/+$/, "");
  const key = process.env.LEAD_API_KEY;
  if (!url || !key) {
    console.warn("Lead not sent: AGENT_URL or LEAD_API_KEY is missing");
    return false;
  }
  try {
    const response = await fetch(`${url}/web-lead`, {
      method: "POST",
      headers: { Authorization: `Bearer ${key}`, "Content-Type": "application/json" },
      body: JSON.stringify(lead),
      signal: AbortSignal.timeout(8000),
    });
    if (!response.ok) console.error(`Agent returned ${response.status} for a website lead`);
    return response.ok;
  } catch (error) {
    console.error("Could not reach the agent with a website lead", error);
    return false;
  }
}
