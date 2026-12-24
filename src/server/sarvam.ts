import "server-only";

import { z } from "zod";

const BASE_URL = "https://api.sarvam.ai";
const TIMEOUT_MS = 12_000;
const MAX_TOKENS = 700;

async function call(path: string, body: FormData | object): Promise<unknown> {
  const key = process.env.SARVAM_API_KEY;
  if (!key) throw new Error("SARVAM_API_KEY is not set");
  const isForm = body instanceof FormData;
  const response = await fetch(BASE_URL + path, {
    method: "POST",
    headers: { "api-subscription-key": key, ...(isForm ? {} : { "content-type": "application/json" }) },
    body: isForm ? body : JSON.stringify(body),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`Sarvam ${path} answered ${response.status}`);
  return response.json();
}

const chatSchema = z.object({ choices: z.array(z.object({ message: z.object({ content: z.string() }) })).min(1) });

type Message = { role: "system" | "user" | "assistant"; content: string };

/**
 * Asks sarvam-105b for an answer in a fixed shape.
 * @param messages the conversation
 * @param shape what the answer must look like; anything else is an error
 * @param temperature 0 for facts, higher for wit
 * @param maxTokens a ceiling on the length of the answer
 * @returns the checked answer
 * @throws if Sarvam fails or the answer has the wrong shape
 */
export async function askForData<T extends z.ZodType>(messages: Message[], shape: T, temperature: number, maxTokens = MAX_TOKENS): Promise<z.infer<T>> {
  const schema = z.toJSONSchema(shape, { target: "draft-7" });
  const answer = chatSchema.parse(await call("/v2/chat/completions", {
    model: "sarvam-105b",
    messages,
    temperature,
    max_tokens: maxTokens,
    reasoning_effort: "low",
    response_format: { type: "json_schema", json_schema: { name: "answer", strict: true, schema } },
  }));
  return shape.parse(JSON.parse(answer.choices[0].message.content));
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
