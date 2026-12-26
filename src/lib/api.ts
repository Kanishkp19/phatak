import type { z } from "zod";

import type { Language } from "./categories";
import { budgetReply, type ConvinceReply, convinceReply, type ConvinceRequest, listenReply, sortReply, spendReply } from "./contracts";

const TIMEOUT_MS = 25_000;

async function send(path: string, body: object | FormData): Promise<Response> {
  const isForm = body instanceof FormData;
  const response = await fetch(`/api/${path}`, {
    method: "POST",
    headers: isForm ? undefined : { "content-type": "application/json" },
    body: isForm ? body : JSON.stringify(body),
    signal: AbortSignal.timeout(TIMEOUT_MS),
  });
  if (!response.ok) throw new Error(`${path} answered ${response.status}`);
  return response;
}

async function sendFor<T extends z.ZodType>(path: string, body: object | FormData, shape: T): Promise<z.infer<T>> {
  return shape.parse(await (await send(path, body)).json());
}

/** Each call throws if our server or Sarvam does not answer; callers show a way to carry on. */
export const api = {
  sort: async (payee: string, shopCode: string | null) => (await sendFor("sort", { payee: payee.slice(0, 120), shopCode }, sortReply)).category,
  budget: (text: string) => sendFor("budget", { text }, budgetReply),
  spend: async (text: string) => (await sendFor("spend", { text }, spendReply)).items,
  convince: (request: ConvinceRequest): Promise<ConvinceReply> => sendFor("convince", request, convinceReply),
  listen: async (audio: File) => {
    const form = new FormData();
    form.set("audio", audio);
    return (await sendFor("listen", form, listenReply)).text;
  },
  speak: async (language: Language, text: string) => (await send("speak", { language, text })).blob(),
};
