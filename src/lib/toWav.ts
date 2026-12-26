const RATE = 24_000;
const HEADER_BYTES = 44;
const SAMPLE_BYTES = 2;
const LOUDEST = 32_767;
/** Sarvam's voice cloning takes at most 15 seconds. */
const MAX_SECONDS = 14.5;

function writeHeader(view: DataView, dataBytes: number): void {
  const text = (at: number, letters: string) => [...letters].forEach((letter, i) => view.setUint8(at + i, letter.charCodeAt(0)));
  text(0, "RIFF");
  view.setUint32(4, HEADER_BYTES - 8 + dataBytes, true);
  text(8, "WAVEfmt ");
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true);
  view.setUint16(22, 1, true);
  view.setUint32(24, RATE, true);
  view.setUint32(28, RATE * SAMPLE_BYTES, true);
  view.setUint16(32, SAMPLE_BYTES, true);
  view.setUint16(34, SAMPLE_BYTES * 8, true);
  text(36, "data");
  view.setUint32(40, dataBytes, true);
}

/** @returns a WAV file of one-channel sound, with samples from -1 to 1 */
export function wavFrom(samples: Float32Array): Blob {
  const view = new DataView(new ArrayBuffer(HEADER_BYTES + samples.length * SAMPLE_BYTES));
  writeHeader(view, samples.length * SAMPLE_BYTES);
  samples.forEach((sample, i) => view.setInt16(HEADER_BYTES + i * SAMPLE_BYTES, Math.max(-1, Math.min(1, sample)) * LOUDEST, true));
  return new Blob([view.buffer], { type: "audio/wav" });
}

/**
 * Turns a browser recording into WAV, because phones record in formats voice cloning cannot read.
 * @throws if the browser cannot open the recording
 */
export async function toWav(clip: Blob): Promise<Blob> {
  const sound = await new OfflineAudioContext(1, 1, RATE).decodeAudioData(await clip.arrayBuffer());
  const mixer = new OfflineAudioContext(1, Math.ceil(Math.min(sound.duration, MAX_SECONDS) * RATE), RATE);
  const source = mixer.createBufferSource();
  source.buffer = sound;
  source.connect(mixer.destination);
  source.start();
  return wavFrom((await mixer.startRendering()).getChannelData(0));
}
