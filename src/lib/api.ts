import type { z } from "zod";

import type { Language } from "./categories";
import { askReply, budgetReply, type ConvinceReply, convinceReply, type ConvinceRequest, goalReply, listenReply, sortReply, spendReply } from "./contracts";

const TIMEOUT_MS = 25_000;
const PICTURE_TIMEOUT_MS = 50_000;

async function send(path: string, body: object | FormData, timeoutMs = TIMEOUT_MS): Promise<Response> {
  const isForm = body instanceof FormData;
  const response = await fetch(`/api/${path}`, {
    method: "POST",
    headers: isForm ? undefined : { "content-type": "application/json" },
    body: isForm ? body : JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs),
  });
  if (!response.ok) throw new Error(`${path} answered ${response.status}`);
  return response;
}

async function sendFor<T extends z.ZodType>(path: string, body: object | FormData, shape: T, timeoutMs?: number): Promise<z.infer<T>> {
  return shape.parse(await (await send(path, body, timeoutMs)).json());
}

/** Each call throws if our server or Sarvam does not answer; callers show a way to carry on. */
export const api = {
  sort: async (payee: string, shopCode: string | null) => (await sendFor("sort", { payee: payee.slice(0, 120), shopCode }, sortReply)).category,
  budget: (text: string) => sendFor("budget", { text }, budgetReply),
  spend: async (text: string) => (await sendFor("spend", { text }, spendReply)).items,
  goal: (text: string) => sendFor("goal", { text }, goalReply),
  ask: (text: string, before: string[]) => sendFor("ask", { text, before }, askReply),
  bill: async (picture: File) => {
    const form = new FormData();
    form.set("picture", picture);
    return (await sendFor("bill", form, spendReply, PICTURE_TIMEOUT_MS)).items;
  },
  convince: (request: ConvinceRequest): Promise<ConvinceReply> => sendFor("convince", request, convinceReply),
  /** corrected keeps only the final version of what they said: "200, no wait, 250" becomes 250. */
  listen: async (audio: File, corrected: boolean) => {
    const form = new FormData();
    form.set("audio", audio);
    if (corrected) form.set("corrected", "yes");
    return (await sendFor("listen", form, listenReply)).text;
  },
  /** @returns the reminder in their own voice, or null if the consent sentence was not heard */
  future: async (voice: Blob, readIn: Language, language: Language, goal: string) => {
    const form = new FormData();
    form.set("audio", new File([voice], "voice.wav", { type: "audio/wav" }));
    form.set("readIn", readIn);
    form.set("language", language);
    form.set("goal", goal);
    const response = await send("future", form);
    return response.status === 204 ? null : response.blob();
  },
  speak: async (language: Language, text: string) => (await send("speak", { language, text })).blob(),
};
