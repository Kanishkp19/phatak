import "server-only";

import { z } from "zod";

const BASE_URL = "https://api.sarvam.ai";
const TIMEOUT_MS = 12_000;
const MAX_TOKENS = 700;
const MAIN_MODEL = "sarvam-105b";
/** An open model on Sarvam's Token Factory, with its own request limit. */
const BACKUP_MODEL = "gemma4";
const BUSY = [429, 500, 502, 503, 504];

/** Sarvam answered, but not with a result. */
class SarvamError extends Error {
  constructor(path: string, readonly status: number) {
    super(`Sarvam ${path} answered ${status}`);
  }
}

/**
 * Calls one Sarvam address with our key.
 * @param path the address after api.sarvam.ai
 * @param body what to send; leave it out to only read
 * @returns the reply, not yet checked
 * @throws if Sarvam does not answer in time or answers with an error
 */
export async function call(path: string, body?: FormData | object): Promise<unknown> {
  const key = process.env.SARVAM_API_KEY;
  if (!key) throw new Error("SARVAM_API_KEY is not set");
  const isForm = body instanceof FormData;
  const response = await fetch(BASE_URL + path, {
    method: body ? "POST" : "GET",
    headers: { "api-subscription-key": key, ...(isForm || !body ? {} : { "content-type": "application/json" }) },
    body: isForm || !body ? body : JSON.stringify(body),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new SarvamError(path, response.status);
  return response.json();
}

const chatSchema = z.object({ choices: z.array(z.object({ message: z.object({ content: z.string() }) })).min(1) });

type Message = { role: "system" | "user" | "assistant"; content: string };

/**
 * Asks sarvam-105b for an answer in a fixed shape. If it is busy, an open model on Token Factory answers instead.
 * @param messages the conversation
 * @param shape what the answer must look like; anything else is an error
 * @param temperature 0 for facts, higher for wit
 * @param maxTokens a ceiling on the length of the answer
 * @returns the checked answer
 * @throws if Sarvam fails or the answer has the wrong shape
 */
export async function askForData<T extends z.ZodType>(messages: Message[], shape: T, temperature: number, maxTokens = MAX_TOKENS): Promise<z.infer<T>> {
  try {
    return await askModel(MAIN_MODEL, messages, shape, temperature, maxTokens);
  } catch (error) {
    if (!(error instanceof SarvamError) || !BUSY.includes(error.status)) throw error;
    return askModel(BACKUP_MODEL, messages, shape, temperature, maxTokens);
  }
}

async function askModel<T extends z.ZodType>(model: string, messages: Message[], shape: T, temperature: number, maxTokens: number): Promise<z.infer<T>> {
  const schema = z.toJSONSchema(shape, { target: "draft-7" });
  const answer = chatSchema.parse(await call("/v2/chat/completions", {
    model,
    messages,
    temperature,
    max_tokens: maxTokens,
    ...(model === MAIN_MODEL && { reasoning_effort: "low" }),
    response_format: { type: "json_schema", json_schema: { name: "answer", strict: true, schema } },
  }));
  return shape.parse(JSON.parse(answer.choices[0].message.content));
}

/**
 * Reads a list out of what someone said. If sarvam-105b fails or finds nothing, a different model takes a second look.
 * @param instructions what to look for
 * @param text what they said
 * @param shape what the answer must look like
 * @param isEmpty whether an answer found nothing
 * @returns the checked answer, which may still be empty
 * @throws if both models fail
 */
export async function readList<T extends z.ZodType>(instructions: string, text: string, shape: T, isEmpty: (answer: z.infer<T>) => boolean): Promise<z.infer<T>> {
  const messages: Message[] = [{ role: "system", content: instructions }, { role: "user", content: text }];
  const first = await askForData(messages, shape, 0).catch(() => null);
  return first && !isEmpty(first) ? first : askModel(BACKUP_MODEL, messages, shape, 0, MAX_TOKENS);
}

const prismSchema = z.object({
  answers: z.object({ pick: z.object({ choice: z.string(), probabilities: z.record(z.string(), z.number()) }) }),
});

/**
 * Asks Sarvam Prism to pick one option.
 * @param state the facts to decide from
 * @param instructions the question
 * @param options option name to what it covers
 * @returns the pick and how likely it is, from 0 to 1
 * @throws if Sarvam fails
 */
export async function pickOne(state: object, instructions: string, options: Record<string, string>) {
  const { answers } = prismSchema.parse(await call("/v2/systemone", {
    model: "sarvam-prism",
    state,
    questions: { pick: { type: "choice", instructions, criteria: options } },
  }));
  return { choice: answers.pick.choice, probability: answers.pick.probabilities[answers.pick.choice] ?? 0 };
}

/**
 * Translates a short line with Sarvam Translate.
 * @param text up to 2,000 characters
 * @param from language code such as "en-IN"
 * @param to language code such as "ta-IN"
 * @returns the translation
 * @throws if Sarvam fails
 */
export async function translate(text: string, from: string, to: string): Promise<string> {
  const reply = await call("/translate", { input: text, source_language_code: from, target_language_code: to, model: "sarvam-translate:v1" });
  return z.object({ translated_text: z.string() }).parse(reply).translated_text.trim();
}

/**
 * Turns speech into text with Saaras, in whatever language was spoken.
 * @param audio a recording of up to 30 seconds
 * @returns the words, empty if nothing was heard
 * @throws if Sarvam fails
 */
export async function hear(audio: File): Promise<string> {
  const form = new FormData();
  form.set("file", audio);
  form.set("model", "saaras:v4");
  form.set("mode", "transcribe");
  form.set("language_code", "unknown");
  return z.object({ transcript: z.string() }).parse(await call("/speech-to-text", form)).transcript.trim();
}

/** Without this, "200 on an auto, no wait, 250" loses the auto. */
const KEEP_THE_REASON = "When the speaker corrects an amount, keep only the corrected amount, but always keep what the money was for.";

/**
 * Writes down what someone meant with Dictate: "200, no wait, 250" becomes 250. If Dictate fails, Saaras listens instead.
 * @param audio a recording of up to 30 seconds
 * @returns the finished words, empty if nothing was heard
 * @throws if Dictate and Saaras both fail
 */
export async function hearFinal(audio: File): Promise<string> {
  const form = new FormData();
  form.set("file", audio);
  form.set("style", JSON.stringify({ preset: "clean", rules: KEEP_THE_REASON }));
  try {
    return z.object({ text: z.string() }).parse(await call("/v2/dictate", form)).text.trim();
  } catch (error) {
    console.error("[dictate]", error instanceof Error ? error.message : "unknown error");
    return hear(audio);
  }
}

/**
 * Turns text into speech with Bulbul.
 * @param text what to say
 * @param languageCode such as "hi-IN"
 * @param speaker a Bulbul voice
 * @returns MP3 bytes
 * @throws if Sarvam fails
 */
export async function say(text: string, languageCode: string, speaker: string): Promise<Uint8Array<ArrayBuffer>> {
  const reply = await call("/text-to-speech", {
    model: "bulbul:v4-flash", text, language_code: languageCode, speaker, output_audio_codec: "mp3",
  });
  const { audios } = z.object({ audios: z.array(z.string()).min(1) }).parse(reply);
  return Uint8Array.from(Buffer.concat(audios.map((audio) => Buffer.from(audio, "base64"))));
}

/**
 * Says something in the voice from a recording, with Sarvam's voice cloning. The recording goes with this one request; no voice is saved under our account.
 * @param voice up to 15 seconds of one person speaking
 * @param text what to say
 * @param languageCode such as "hi-IN"
 * @returns MP3 bytes
 * @throws if Sarvam fails
 */
export async function sayAs(voice: File, text: string, languageCode: string): Promise<Uint8Array<ArrayBuffer>> {
  const form = new FormData();
  form.set("ref_audio", voice);
  form.set("text", text);
  form.set("language_code", languageCode);
  form.set("output_audio_codec", "mp3");
  const { audio_b64 } = z.object({ audio_b64: z.string().min(1) }).parse(await call("/voices/clone", form));
  return Uint8Array.from(Buffer.from(audio_b64, "base64"));
}
