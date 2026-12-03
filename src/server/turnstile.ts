import "server-only";

import { NextResponse } from "next/server";

import type { TurnstileAction } from "@/lib/turnstile";

import { getVar } from "./config";
import { clientIdentifier } from "./rate-limit";

const VERIFY_URL = "https://challenges.cloudflare.com/turnstile/v0/siteverify";
const MAX_TOKEN_LENGTH = 2048;

/** Cloudflare's published always-pass and always-fail secrets. They report no real hostname or action. */
const TEST_SECRET = /^[123]x0000000000000000000000000000000AA$/;

interface VerifyResult {
  success?: boolean;
  action?: string;
  hostname?: string;
}

async function allowedHostnames(): Promise<Set<string>> {
  const configured = ((await getVar("TURNSTILE_HOSTNAMES")) || "")
    .split(",")
    .map((hostname) => hostname.trim())
    .filter(Boolean);

  // The live site must never accept a token that was earned on someone's own computer.
  const local = process.env.NODE_ENV === "production" ? [] : ["localhost", "127.0.0.1"];
  return new Set([...configured, ...local]);
}

async function isHuman(request: Request, token: unknown, action: TurnstileAction, secret: string): Promise<boolean> {
  if (typeof token !== "string" || !token || token.length > MAX_TOKEN_LENGTH) return false;

  try {
    const body = new URLSearchParams({ secret, response: token });
    const ip = clientIdentifier(request);
    if (ip !== "unknown") body.set("remoteip", ip);

    const response = await fetch(VERIFY_URL, { method: "POST", body, signal: AbortSignal.timeout(10_000) });
    if (!response.ok) return false;

    const result = (await response.json()) as VerifyResult;
    if (result.success !== true) return false;
    if (process.env.NODE_ENV !== "production" && TEST_SECRET.test(secret)) return true;

    return result.action === action && (await allowedHostnames()).has(result.hostname ?? "");
  } catch {
    // Cloudflare could not be reached or answered with something unreadable: refuse.
    return false;
  }
}

/**
 * Checks a public form's Turnstile token. Returns the response to send back when
 * it fails, or null when the request may continue.
 *
 * Without a secret, development skips the check and production refuses.
 */
export async function rejectBots(
  request: Request,
  token: unknown,
  action: TurnstileAction,
): Promise<NextResponse | null> {
  const secret = await getVar("TURNSTILE_SECRET");

  if (!secret) {
    if (process.env.NODE_ENV !== "production") return null;
    return NextResponse.json({ message: "The security check is not set up." }, { status: 503 });
  }

  if (await isHuman(request, token, action, secret)) return null;
  return NextResponse.json({ message: "The security check failed. Please try again." }, { status: 403 });
}
