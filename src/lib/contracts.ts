import { z } from "zod";

import { CATEGORY_IDS } from "./categories";
import { LANGUAGES } from "./languages";

const MAX_SPEECH = 600;
const MAX_PAYEE = 120;
const language = z.enum(LANGUAGES);
const category = z.enum(CATEGORY_IDS);
const paise = z.number().int().nonnegative().max(1e10);

/** What the browser sends to our server, and what it gets back. */
export const sortRequest = z.object({ payee: z.string().min(1).max(MAX_PAYEE), shopCode: z.string().regex(/^\d{4}$/).nullable() });
export const sortReply = z.object({ category: category.nullable() });

export const budgetRequest = z.object({ text: z.string().trim().min(1).max(MAX_SPEECH) });
export const budgetReply = z.object({ incomePaise: paise, budgets: z.partialRecord(category, paise) });

export const spendRequest = budgetRequest;
export const spendReply = z.object({ items: z.array(z.object({ what: z.string(), category: category.nullable(), paise })) });

export const goalRequest = budgetRequest;
/** targetPaise is 0 when no amount was said. */
export const goalReply = z.object({ name: z.string(), targetPaise: paise, by: z.string().nullable() });

export const MAX_LOOKUPS = 3;
export const LOOKUP_KINDS = ["afford", "left", "spent", "goal", "kept", "other"] as const;
const lookup = z.object({ kind: z.enum(LOOKUP_KINDS), category: category.nullable(), paise });
export const askRequest = z.object({ text: z.string().trim().min(1).max(MAX_SPEECH), before: z.array(z.string().max(MAX_SPEECH)).max(2) });
export const askReply = z.object({ lookups: z.array(lookup).max(MAX_LOOKUPS), crisis: z.boolean() });

export const convinceRequest = z.object({
  language,
  category,
  amountPaise: paise,
  overPaise: paise,
  daysLeft: z.number().int().min(1).max(31),
  sources: z.array(z.object({ category, leftPaise: paise })).max(CATEGORY_IDS.length),
  turns: z.array(z.object({ said: z.string().trim().min(1).max(MAX_SPEECH), reply: z.string().max(MAX_SPEECH).nullable() })).min(1).max(2),
});
/** joke is the AI part of reply, sent back on the next turn so it does not repeat itself. serious means this is no moment for a nudge to save. */
export const convinceReply = z.object({ reply: z.string(), joke: z.string(), source: category.nullable(), essential: z.boolean(), serious: z.boolean() });

export const speakRequest = z.object({ language, text: z.string().trim().min(1).max(MAX_SPEECH) });
const MAX_GOAL = 40;
/** Sent as a form, with the recording. */
export const futureRequest = z.object({ readIn: language, language, goal: z.string().trim().min(1).max(MAX_GOAL) });
export const listenReply = z.object({ text: z.string() });

export type GoalReply = z.infer<typeof goalReply>;
export type Lookup = z.infer<typeof lookup>;
export type AskReply = z.infer<typeof askReply>;
export type ConvinceRequest = z.infer<typeof convinceRequest>;
export type ConvinceReply = z.infer<typeof convinceReply>;
