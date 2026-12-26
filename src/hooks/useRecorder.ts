"use client";

import { useEffect, useRef, useState } from "react";

const USUAL_SECONDS = 20;
const TICK_MS = 1000;

type Recording = { recorder: MediaRecorder; timer: number };

/**
 * Records a short clip from the microphone. It stops by itself when the time is up.
 * @param onClip called with the finished recording
 * @param onBlocked called when the microphone cannot be used
 * @param maxSeconds the longest clip
 */
export function useRecorder(onClip: (clip: File) => void, onBlocked: () => void, maxSeconds = USUAL_SECONDS) {
  const [secondsLeft, setSecondsLeft] = useState<number | null>(null);
  const current = useRef<Recording | null>(null);
  const starting = useRef(false);

  function release() {
    const recording = current.current;
    current.current = null;
    if (!recording) return;
    window.clearInterval(recording.timer);
    recording.recorder.stream.getTracks().forEach((track) => track.stop());
  }

  useEffect(() => () => {
    const recording = current.current;
    if (!recording) return;
    recording.recorder.onstop = null;
    release();
  }, []);

  function stop() {
    if (current.current?.recorder.state === "recording") current.current.recorder.stop();
  }

  async function start() {
    if (current.current || starting.current) return;
    starting.current = true;
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ audio: true });
      const recorder = new MediaRecorder(stream);
      const parts: Blob[] = [];
      recorder.ondataavailable = (event) => parts.push(event.data);
      recorder.onstop = () => {
        release();
        setSecondsLeft(null);
        const type = (recorder.mimeType || "audio/webm").split(";")[0];
        onClip(new File(parts, "speech", { type }));
      };
      recorder.start();
      let left = maxSeconds;
      setSecondsLeft(left);
      const timer = window.setInterval(() => {
        left -= 1;
        setSecondsLeft(left);
        if (left <= 0) stop();
      }, TICK_MS);
      current.current = { recorder, timer };
    } catch {
      onBlocked();
    } finally {
      starting.current = false;
    }
  }

  return { secondsLeft, start, stop };
}
