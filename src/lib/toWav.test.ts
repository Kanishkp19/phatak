import { expect, it } from "vitest";

import { wavFrom } from "./toWav";

it("should write a WAV that players can read, and keep loud samples in range", async () => {
  const view = new DataView(await wavFrom(new Float32Array([0, 1, -2])).arrayBuffer());
  const text = (at: number) => String.fromCharCode(...[0, 1, 2, 3].map((i) => view.getUint8(at + i)));
  expect([text(0), text(8), text(36)]).toEqual(["RIFF", "WAVE", "data"]);
  expect(view.getUint32(24, true)).toBe(24000);
  expect(view.getUint32(40, true)).toBe(6);
  expect([44, 46, 48].map((at) => view.getInt16(at, true))).toEqual([0, 32767, -32767]);
});
