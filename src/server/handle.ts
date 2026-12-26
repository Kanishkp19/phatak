import "server-only";

import { z } from "zod";

const WINDOW_MS = 60_000;
const MAX_PER_WINDOW = 40;
const MAX_VISITORS = 5000;
const MAX_JSON_BYTES = 10_000;
const MAX_AUDIO_BYTES = 2_000_000;
const MAX_FORM_BYTES = MAX_AUDIO_BYTES + 10_000;

// Held in memory, so each server copy counts separately. It slows abuse; it is not a hard cap.
const visits = new Map<string, { count: number; resetAt: number }>();

function tooMany(request: Request): boolean {
  const visitor = request.headers.get("x-forwarded-for")?.split(",")[0].trim() ?? "unknown";
  const now = Date.now();
  if (visits.size > MAX_VISITORS) visits.clear();
  const seen = visits.get(visitor);
  if (!seen || seen.resetAt < now) {
    visits.set(visitor, { count: 1, resetAt: now + WINDOW_MS });
    return false;
  }
  seen.count += 1;
  return seen.count > MAX_PER_WINDOW;
}

function fail(status: number, error: string): Response {
  return Response.json({ error }, { status });
}

/**
 * Guards a route: our own pages only, a request limit, and no internal details in errors.
 * @param name used in the server log
 * @param request the incoming request
 * @param work what to do once it is allowed
 */
export async function guarded(name: string, request: Request, work: () => Promise<Response>): Promise<Response> {
  if (request.headers.get("sec-fetch-site") !== "same-origin") return fail(403, "Only the Phatak page can use this.");
  if (tooMany(request)) return fail(429, "Too many requests. Wait a minute.");
  try {
    return await work();
  } catch (error) {
    if (error instanceof z.ZodError || error instanceof SyntaxError) return fail(400, "That request was not understood.");
    console.error(`[${name}]`, error instanceof Error ? error.message : "unknown error");
    return fail(502, "Sarvam did not answer. Try again.");
  }
}

/** Reads and checks a small JSON body. */
export async function readJson<T extends z.ZodType>(request: Request, shape: T): Promise<z.infer<T>> {
  const text = await request.text();
  if (text.length > MAX_JSON_BYTES) throw new SyntaxError("Body too large");
  return shape.parse(JSON.parse(text));
}

/**
 * Reads a form that carries a recording.
 * @returns the recording, and the rest of the form
 * @throws if there is no usable recording in it
 */
export async function readRecording(request: Request): Promise<{ audio: File; form: FormData }> {
  if (Number(request.headers.get("content-length") ?? Infinity) > MAX_FORM_BYTES) throw new SyntaxError("Audio too large");
  const form = await request.formData();
  const audio = form.get("audio");
  if (!(audio instanceof File) || !audio.size || audio.size > MAX_AUDIO_BYTES || !audio.type.startsWith("audio/")) {
    throw new SyntaxError("Not a usable recording");
  }
  return { audio, form };
}
