import "server-only";

import { setTimeout as wait } from "node:timers/promises";

import { z } from "zod";

import { call } from "./sarvam";

const JOBS = "/doc-ai/v1/job";
const POLL_MS = 1_000;
const MAX_POLLS = 30;
const WORKING = ["pending", "queued", "running", "processing", "in_progress"];
const DONE = ["completed", "partially_completed"];

const jobSchema = z.object({ job_id: z.string().regex(/^[\w-]+$/), status: z.string() });

/**
 * Reads chosen facts off a picture with Sarvam Document AI.
 * @param picture a JPG or PNG
 * @param schema a JSON Schema naming the facts to find
 * @param shape what the answer must look like
 * @returns the checked facts
 * @throws if Sarvam fails, takes too long, or the answer has the wrong shape
 */
export async function readPicture<T extends z.ZodType>(picture: File, schema: object, shape: T): Promise<z.infer<T>> {
  const form = new FormData();
  form.set("file", picture);
  form.set("schema", JSON.stringify(schema));
  form.set("language", "en-IN");
  form.set("output_format", "json");
  const job = jobSchema.parse(await call(`${JOBS}/extract`, form));
  await finish(`${JOBS}/${job.job_id}`);
  const { result } = z.object({ result: z.unknown() }).parse(await call(`${JOBS}/${job.job_id}/results`));
  return shape.parse(result);
}

async function finish(path: string): Promise<void> {
  for (let poll = 0; poll < MAX_POLLS; poll += 1) {
    await wait(POLL_MS);
    const { status } = jobSchema.parse(await call(`${path}/status`));
    if (DONE.includes(status)) return;
    if (!WORKING.includes(status)) throw new Error(`Document AI job ended as ${status}`);
  }
  throw new Error("Document AI took too long");
}
