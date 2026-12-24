"use client";

import { type ChangeEvent, useEffect, useEffectEvent, useRef, useState } from "react";

import { readQr } from "@/lib/readQr";

const FRAME_GAP_MS = 150;

type Props = { onText: (text: string) => void; onProblem: (message: string) => void };

/** Reads a QR code from the camera, or from a picture the user picks. */
export function QrScanner({ onText, onProblem }: Props) {
  const [cameraOn, setCameraOn] = useState(false);

  async function readPicture(event: ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (!file) return;
    try {
      const picture = await createImageBitmap(file);
      const text = readQr(picture, picture.width, picture.height, document.createElement("canvas"));
      picture.close();
      if (text) onText(text);
      else onProblem("I could not find a QR code in that picture. Try cropping it closer to the code.");
    } catch {
      onProblem("I could not open that picture. Try a screenshot or a photo.");
    }
  }

  return (
    <div className="grid gap-3">
      {cameraOn && (
        <Camera
          onText={(text) => { setCameraOn(false); onText(text); }}
          onProblem={(message) => { setCameraOn(false); onProblem(message); }}
        />
      )}
      <button type="button" className="button-main" onClick={() => setCameraOn(!cameraOn)}>
        {cameraOn ? "Stop camera" : "Scan QR code"}
      </button>
      <label className="button-plain">
        Choose a QR picture
        <input type="file" accept="image/*" className="sr-only" onChange={readPicture} />
      </label>
    </div>
  );
}

function Camera({ onText, onProblem }: Props) {
  const video = useRef<HTMLVideoElement>(null);
  const found = useEffectEvent(onText);
  const failed = useEffectEvent(onProblem);

  useEffect(() => {
    let stopped = false;
    let stream: MediaStream | null = null;
    let timer = 0;
    const canvas = document.createElement("canvas");

    function look() {
      const view = video.current;
      if (stopped || !view) return;
      const text = readQr(view, view.videoWidth, view.videoHeight, canvas);
      if (text) found(text);
      else timer = window.setTimeout(look, FRAME_GAP_MS);
    }

    async function start() {
      try {
        const opened = await navigator.mediaDevices.getUserMedia({ video: { facingMode: "environment" } });
        if (stopped || !video.current) return opened.getTracks().forEach((track) => track.stop());
        stream = opened;
        video.current.srcObject = opened;
        await video.current.play();
        look();
      } catch {
        if (!stopped) failed("The camera did not open. Allow camera access for this site, or choose a QR picture instead.");
      }
    }

    void start();
    return () => {
      stopped = true;
      window.clearTimeout(timer);
      stream?.getTracks().forEach((track) => track.stop());
    };
  }, []);

  return (
    <video ref={video} playsInline muted aria-label="Camera view. Point it at the QR code."
      className="aspect-square w-full rounded-2xl bg-ink object-cover" />
  );
}
