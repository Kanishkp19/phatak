// Translates the app with Sarvam, using the English and Hindi as references.
// Usage: node --env-file=.env.local scripts/translate.mjs [language code] [--check file]
// 105B translates, code checks every gap, digit and letter, then Sarvam Translate turns it back into English for a person to review.
import { existsSync, readFileSync, writeFileSync } from "node:fs";

import { en } from "../src/lib/locales/en.ts";
import { hi } from "../src/lib/locales/hi.ts";

const URL_BASE = "https://api.sarvam.ai";
const CHUNK = 14;
const RETRY_CHUNK = 3;
const BACK_CHUNK = 12;
const TRIES = 4;
const LANGUAGES = {
  bn: ["Bengali", /[\u0980-\u09ff]/], ta: ["Tamil", /[\u0b80-\u0bff]/], te: ["Telugu", /[\u0c00-\u0c7f]/], mr: ["Marathi", /[\u0900-\u097f]/],
  gu: ["Gujarati", /[\u0a80-\u0aff]/], kn: ["Kannada", /[\u0c80-\u0cff]/], ml: ["Malayalam", /[\u0d00-\u0d7f]/],
  pa: ["Punjabi", /[\u0a00-\u0a7f]/], od: ["Odia", /[\u0b00-\u0b7f]/],
};

const pause = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

async function call(path, body) {
  for (let attempt = 1; ; attempt += 1) {
    const response = await fetch(URL_BASE + path, {
      method: "POST",
      headers: { "content-type": "application/json", "api-subscription-key": process.env.SARVAM_API_KEY },
      body: JSON.stringify(body),
    });
    if (response.ok) return response.json();
    if (response.status !== 429 || attempt === TRIES) throw new Error(`${path} answered ${response.status}`);
    await pause(attempt * 8000);
  }
}

const flatten = (node, path = []) => Object.entries(node).flatMap(([key, value]) => (typeof value === "string" ? [[[...path, key].join("."), value]] : flatten(value, [...path, key])));

function unflatten(pairs) {
  const root = {};
  for (const [path, value] of pairs) {
    const keys = path.split(".");
    keys.slice(0, -1).reduce((node, key) => (node[key] ??= {}), root)[keys.at(-1)] = value;
  }
  return root;
}

const gaps = (text) => (text.match(/\{\w+\}/g) ?? []).sort().join();
const digits = (text) => (text.match(/\d+/g) ?? []).sort().join();
const KEEP_ENGLISH = new Set(["QR", "UPI", "ID", "PIN", "AI", "Google", "Pay", "Chrome", "Sarvam", "Tele", "MANAS"]);
const strayEnglish = (text) => (text.replace(/\{\w+\}/g, "").match(/[A-Za-z]+/g) ?? []).some((word) => !KEEP_ENGLISH.has(word));
const isExample = (key) => key.endsWith("Example");

function problem(key, source, text, letters) {
  if (!text?.trim()) return "missing";
  if (gaps(text) !== gaps(source)) return "gaps differ";
  if (!isExample(key) && digits(text) !== digits(source)) return "digits differ";
  if (!letters.test(text)) return "wrong script";
  if (strayEnglish(text)) return "stray English";
  return text.length > source.length * 2.2 + 25 ? "too long" : null;
}

const instructions = (name) => `You translate a phone app into everyday spoken ${name}, in ${name} script. Return one entry per key.

The app, Phatak, is a budget guard for UPI payments. It speaks as a friendly railway crossing guard, in the first person, politely to one adult. A "phatak" is a railway level crossing barrier: write the name Phatak in ${name} script.

Rules:
- Translate the meaning the way a native speaker would say it, not word for word. Use the Hindi to understand what a short English label means.
- Buttons and labels must be short. Say what tapping does.
- Some texts have placeholders in curly brackets, such as {over} or {name}. Keep each one exactly, and never add one that is not in the English. They are filled with amounts, names and numbers, so do not attach endings that change with the word.
- Every answer must be in ${name} script. Never copy the English back.
- Keep QR, UPI ID, PIN, AI, Google Pay, Chrome and Sarvam in English letters. Keep digits as 0-9. Write every other word in ${name} script, including browser, phone, photo and payment.
- Common English words Indians use, such as budget, demo, scan and app, may be written in ${name} script.
- Keys ending in "Example" show a person speaking: write amounts as spoken words, not digits.`;

async function translateChunk(code, entries) {
  const [name, letters] = LANGUAGES[code];
  const hindi = Object.fromEntries(flatten(hi));
  let left = entries;
  const done = [];
  for (let attempt = 1; left.length && attempt <= TRIES; attempt += 1) {
    const schema = { type: "object", properties: Object.fromEntries(left.map(([key]) => [key, { type: "string" }])), required: left.map(([key]) => key), additionalProperties: false };
    const answer = await call("/v2/chat/completions", {
      model: "sarvam-105b", temperature: attempt === 1 ? 0 : 0.4, max_tokens: 6000, reasoning_effort: "low",
      messages: [{ role: "system", content: instructions(name) }, { role: "user", content: JSON.stringify(left.map(([key, english]) => ({ key, english, hindi: hindi[key] }))) }],
      response_format: { type: "json_schema", json_schema: { name: "translation", strict: true, schema } },
    });
    let got = {};
    try { got = JSON.parse(answer.choices[0].message.content); } catch { /* cut short: every key is tried again */ }
    const wrong = left.filter(([key, english]) => problem(key, english, got[key], letters));
    done.push(...left.filter((entry) => !wrong.includes(entry)).map(([key]) => [key, got[key].trim()]));
    if (attempt === TRIES) for (const [key, english] of wrong) console.error(`${code} ${key}: ${problem(key, english, got[key], letters)}: ${got[key]}`);
    left = wrong;
  }
  return done;
}

const chunks = (list, size) => Array.from({ length: Math.ceil(list.length / size) }, (_, i) => list.slice(i * size, (i + 1) * size));

async function backToEnglish(code, pairs) {
  const lines = [];
  for (const chunk of chunks(pairs, BACK_CHUNK)) {
    const { translated_text } = await call("/translate", { input: chunk.map(([, text]) => text).join("\n"), source_language_code: `${code}-IN`, target_language_code: "en-IN", model: "sarvam-translate:v1" });
    const back = translated_text.split("\n");
    lines.push(...chunk.map(([key], i) => `${code}\t${key}\t${back.length === chunk.length ? back[i] : `(lines moved) ${translated_text}`}`));
  }
  return lines;
}

async function run(code) {
  const file = new URL(`../src/lib/locales/${code}.json`, import.meta.url);
  const source = flatten(en);
  const kept = existsSync(file) ? Object.fromEntries(flatten(JSON.parse(readFileSync(file, "utf8")))) : {};
  const missing = source.filter(([key]) => !kept[key]);
  for (const chunk of await Promise.all(chunks(missing, missing.length > CHUNK * 2 ? CHUNK : RETRY_CHUNK).map((entries) => translateChunk(code, entries)))) Object.assign(kept, Object.fromEntries(chunk));
  const pairs = source.filter(([key]) => kept[key]).map(([key]) => [key, kept[key]]);
  writeFileSync(file, `${JSON.stringify(unflatten(pairs), null, 2)}\n`);
  console.log(`${code}: ${pairs.length}/${source.length}`);
  return checkFile ? backToEnglish(code, pairs) : [];
}

const checkAt = process.argv.indexOf("--check");
const checkFile = checkAt > 0 ? process.argv[checkAt + 1] : null;
const wanted = process.argv.slice(2).filter((arg) => arg in LANGUAGES);
const lines = [];
for (const group of chunks(wanted.length ? wanted : Object.keys(LANGUAGES), 3)) lines.push(...(await Promise.all(group.map(run))).flat());
if (checkFile) writeFileSync(checkFile, `${lines.join("\n")}\n`);
